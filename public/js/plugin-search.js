/*
 * Shared keyword search for /plugins/ and /plugins/problems/.
 *
 * - Matches the card's own text (data-search) first; when that misses, it looks in
 *   /plugins/search-index.json (the product pages' sentences, built by
 *   scripts/gen-plugin-search-index.mjs) and returns the sentence that matched, so
 *   the card can show where the feature is described.
 * - Normalises width, case and katakana -> hiragana on both sides, so
 *   「フリガナ」「ふりがな」「ＣＳＶ」「csv」 match each other.
 * - Terms are ANDed; each term is expanded with a small synonym list (OR).
 * The index is fetched once, on first use. Without it (dev server, offline) the
 * search still works on the card text alone.
 */
(function () {
  'use strict';

  function normalize(s) {
    s = String(s || '');
    if (s.normalize) s = s.normalize('NFKC');
    s = s.toLowerCase();
    // Katakana (ァ-ヶ) -> hiragana. ー is left as is on both sides.
    return s.replace(/[ァ-ヶ]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0x60);
    });
  }

  // Each group is a set of words that mean the same thing to a visitor. Typing any
  // word of a group matches any other. Keep entries specific: a short, common word
  // (「かな」「読み」) would match unrelated text (「わずかな」「読み込む」). Katakana is
  // folded to hiragana, so short katakana words also match across word boundaries:
  // 「ルビ」 hit 「…するビュー」 and 「ガント」 hit 「エレガント」 — both were removed.
  var SYNONYMS = [
    ['ふりがな', 'よみがな', '読み仮名', '読みの欄', '読みの自動'],
    ['採番', '連番', '自動番号', '番号を振'],
    ['csv', 'エクスポート', '書き出'],
    ['インポート', '取り込'],
    ['合計', '集計', '小計'],
    ['色分け', '配色', '背景色', '文字色'],
    ['非表示', '隠す', '隠し'],
    ['必須', '入力必須'],
    ['一括', 'まとめて'],
    ['通知', 'お知らせ'],
    ['重複', '二重'],
    ['帳票', '印刷', 'pdf'],
    ['履歴', '変更履歴'],
    ['複製', 'コピー'],
    ['ステータス', 'プロセス管理'],
    ['添付', 'ファイル'],
    ['予定', 'スケジュール', 'カレンダー'],
    ['スマホ', 'モバイル', 'スマートフォン'],
    ['郵便番号', '住所'],
    ['アクセスログ', '操作履歴', '足あと', '閲覧履歴'],
    ['テーブル', 'サブテーブル']
  ].map(function (g) { return g.map(normalize); });

  function expand(term) {
    var alts = [term];
    SYNONYMS.forEach(function (g) {
      if (g.indexOf(term) !== -1) {
        g.forEach(function (w) { if (alts.indexOf(w) === -1) alts.push(w); });
      }
    });
    return alts;
  }

  /** "一覧 合計" -> [[一覧], [合計, 集計, 小計]]. */
  function parse(q) {
    return normalize(q)
      .split(/[\s　]+/)
      .filter(function (t) { return t.length > 0; })
      .map(expand);
  }

  function hasGroup(hay, group) {
    for (var i = 0; i < group.length; i++) if (hay.indexOf(group[i]) !== -1) return true;
    return false;
  }

  function matchText(hay, groups) {
    for (var i = 0; i < groups.length; i++) if (!hasGroup(hay, groups[i])) return false;
    return true;
  }

  var index = null; // { slug: { raw: [...], norm: [...], all: '...' } }
  var loading = null;

  function load() {
    if (index) return Promise.resolve(index);
    if (loading) return loading;
    loading = fetch('/plugins/search-index.json', { credentials: 'omit' })
      .then(function (r) { return r.ok ? r.json() : { pages: {} }; })
      .catch(function () { return { pages: {} }; })
      .then(function (data) {
        var out = {};
        var pages = (data && data.pages) || {};
        Object.keys(pages).forEach(function (slug) {
          var raw = pages[slug] || [];
          var norm = raw.map(normalize);
          out[slug] = { raw: raw, norm: norm, all: norm.join('\n') };
        });
        index = out;
        return index;
      });
    return loading;
  }

  /**
   * Finds the sentence that best explains the match: the one holding the most term
   * groups, earliest on the page on a tie (the UPDATE box and the lead come first).
   * Returns null when the page as a whole does not hold every group.
   */
  function findInPage(slug, groups) {
    var page = index && index[slug];
    if (!page || !matchText(page.all, groups)) return null;
    var best = -1;
    var bestScore = 0;
    for (var i = 0; i < page.norm.length; i++) {
      var score = 0;
      for (var g = 0; g < groups.length; g++) if (hasGroup(page.norm[i], groups[g])) score++;
      if (score > bestScore) {
        best = i;
        bestScore = score;
        if (score === groups.length) break;
      }
    }
    return best === -1 ? null : page.raw[best];
  }

  /**
   * Renders `sentence` into `el` with the matched words wrapped in <mark>. Works on
   * the normalised copy (NFKC keeps Japanese text the same length in practice; when it
   * does not, the sentence is shown without marks rather than with misplaced ones).
   */
  function renderSnippet(el, sentence, groups, maxLen) {
    var text = sentence;
    var norm = normalize(text);
    var ranges = [];
    if (norm.length === text.length) {
      groups.forEach(function (group) {
        group.forEach(function (w) {
          var from = 0;
          var at;
          while (w && (at = norm.indexOf(w, from)) !== -1) {
            ranges.push([at, at + w.length]);
            from = at + w.length;
          }
        });
      });
    }
    ranges.sort(function (a, b) { return a[0] - b[0]; });

    // Trim long sentences around the first hit.
    var start = 0;
    var end = text.length;
    if (maxLen && text.length > maxLen) {
      var first = ranges.length ? ranges[0][0] : 0;
      start = Math.max(0, Math.min(first - 20, text.length - maxLen));
      end = Math.min(text.length, start + maxLen);
    }

    el.textContent = '';
    if (start > 0) el.appendChild(document.createTextNode('…'));
    var pos = start;
    ranges.forEach(function (r) {
      var a = Math.max(r[0], pos);
      var b = Math.min(r[1], end);
      if (b <= a) return;
      if (a > pos) el.appendChild(document.createTextNode(text.slice(pos, a)));
      var m = document.createElement('mark');
      m.textContent = text.slice(a, b);
      el.appendChild(m);
      pos = b;
    });
    if (pos < end) el.appendChild(document.createTextNode(text.slice(pos, end)));
    if (end < text.length) el.appendChild(document.createTextNode('…'));
  }

  window.KWPluginSearch = {
    normalize: normalize,
    parse: parse,
    matchText: matchText,
    load: load,
    isLoaded: function () { return !!index; },
    findInPage: findInPage,
    renderSnippet: renderSnippet
  };
})();
