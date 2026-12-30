#!/usr/bin/env node
/**
 * ブログ記事内の図解（オンブランド）を satori + sharp で生成するスクリプト。
 * 出力先: public/images/blog/<name>.png（記事から ![](...) で参照）
 *
 * 使い方: node scripts/gen-blog-figures.mjs
 * 図版を追加したいときは FIGURES に定義を足して再実行する。
 */
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import sharp from 'sharp';

const ROOT = process.cwd();
const FONT_700 = fs.readFileSync(path.join(ROOT, 'src/assets/fonts/NotoSansJP-700.woff'));
const FONT_400 = fs.readFileSync(path.join(ROOT, 'src/assets/fonts/NotoSansJP-400.woff'));
const OUT_DIR = path.join(ROOT, 'public/images/blog');

const C = { navy: '#1B3A6B', navyDeep: '#14315a', green: '#2E8B2E', ink: '#1f2a3a', gray: '#5a6b82', cardBg: '#f4f7fb', border: '#e2e8f0', white: '#ffffff' };

async function render(element, width, height, name) {
  const svg = await satori(element, {
    width, height,
    fonts: [
      { name: 'Noto Sans JP', data: FONT_700, weight: 700, style: 'normal' },
      { name: 'Noto Sans JP', data: FONT_400, weight: 400, style: 'normal' },
    ],
  });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  await sharp(Buffer.from(svg)).png().toFile(path.join(OUT_DIR, `${name}.png`));
  console.log('  生成:', `public/images/blog/${name}.png`, `(${width}x${height})`);
}

// 図1：3つの方法の全体像（横3カード）
function overviewMethods(methods) {
  const card = (m) => ({
    type: 'div',
    props: {
      style: { display: 'flex', flexDirection: 'column', flex: 1, background: C.cardBg, border: `1px solid ${C.border}`, borderRadius: 16, padding: '26px 24px', gap: '14px' },
      children: [
        {
          type: 'div',
          props: {
            style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
            children: [
              { type: 'div', props: { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 46, height: 46, borderRadius: 999, background: m.cost === '有料' ? C.green : C.navy, color: C.white, fontSize: 26, fontWeight: 700 }, children: m.n } },
              { type: 'div', props: { style: { display: 'flex', background: m.cost === '有料' ? C.navy : C.green, color: C.white, fontSize: 17, fontWeight: 700, padding: '5px 14px', borderRadius: 999 }, children: m.cost } },
            ],
          },
        },
        { type: 'div', props: { style: { display: 'flex', fontSize: 26, fontWeight: 700, color: C.navy }, children: m.name } },
        { type: 'div', props: { style: { display: 'flex', fontSize: 18, fontWeight: 400, color: C.gray, lineHeight: 1.65 }, children: m.desc } },
      ],
    },
  });
  return {
    type: 'div',
    props: {
      style: { width: 1000, height: 330, display: 'flex', flexDirection: 'row', gap: '24px', padding: '36px', background: C.white, fontFamily: 'Noto Sans JP' },
      children: methods.map(card),
    },
  };
}

// 図2：横フロー（ステップ → ステップ）
function flow(steps) {
  const box = (label) => ({
    type: 'div',
    props: {
      style: { display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', width: 196, height: 92, background: C.navy, color: C.white, borderRadius: 14, padding: '0 14px', fontSize: 19, fontWeight: 700, lineHeight: 1.4 },
      children: label,
    },
  });
  // 矢印は確実に描画できる ASCII の ">" を太字で（緑）
  const arrow = () => ({ type: 'div', props: { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 30, color: C.green, fontSize: 40, fontWeight: 700, paddingBottom: '4px' }, children: '>' } });
  const children = [];
  steps.forEach((s, i) => { children.push(box(s)); if (i < steps.length - 1) children.push(arrow()); });
  return {
    type: 'div',
    props: {
      style: { width: 1000, height: 164, display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '0 36px', background: C.white, fontFamily: 'Noto Sans JP' },
      children,
    },
  };
}

// 図3：縦の早見図（番号バッジ＋名称＋一言＋費用チップ）
// 既定は5行ぶんの高さ。行数が違う図では第2引数で高さを渡す。
function overview5(rows, h = 596) {
  const row = (r) => ({
    type: 'div',
    props: {
      style: { display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '20px', background: C.cardBg, border: `1px solid ${C.border}`, borderRadius: 14, padding: '18px 22px' },
      children: [
        { type: 'div', props: { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 44, height: 44, borderRadius: 999, background: r.paid ? C.green : C.navy, color: C.white, fontSize: 22, fontWeight: 700 }, children: r.n } },
        {
          type: 'div',
          props: {
            style: { display: 'flex', flexDirection: 'column', flex: 1, gap: '4px' },
            children: [
              { type: 'div', props: { style: { display: 'flex', fontSize: 23, fontWeight: 700, color: C.navy }, children: r.name } },
              { type: 'div', props: { style: { display: 'flex', fontSize: 17, fontWeight: 400, color: C.gray, lineHeight: 1.5 }, children: r.desc } },
            ],
          },
        },
        { type: 'div', props: { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 150, background: r.paid ? C.navy : C.green, color: C.white, fontSize: 18, fontWeight: 700, padding: '8px 16px', borderRadius: 999 }, children: r.tag } },
      ],
    },
  });
  return {
    type: 'div',
    props: {
      style: { width: 1000, height: h, display: 'flex', flexDirection: 'column', gap: '14px', padding: '36px', background: C.white, fontFamily: 'Noto Sans JP' },
      children: rows.map(row),
    },
  };
}

// 図4：2枚パネルの対比（社内○ / 社外×）
function contrastPanel(left, right) {
  const panel = (p, ok) => ({
    type: 'div',
    props: {
      style: { display: 'flex', flexDirection: 'column', flex: 1, gap: '14px', background: C.cardBg, border: `2px solid ${ok ? C.green : '#d9627a'}`, borderRadius: 16, padding: '28px 26px' },
      children: [
        {
          type: 'div',
          props: {
            style: { display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '14px' },
            children: [
              { type: 'div', props: { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 52, height: 52, borderRadius: 999, background: ok ? C.green : '#d9627a', color: C.white, fontSize: 22, fontWeight: 700 }, children: ok ? 'OK' : 'NG' } },
              { type: 'div', props: { style: { display: 'flex', fontSize: 24, fontWeight: 700, color: C.navy }, children: p.title } },
            ],
          },
        },
        { type: 'div', props: { style: { display: 'flex', fontSize: 19, fontWeight: 400, color: C.gray, lineHeight: 1.6 }, children: p.desc } },
      ],
    },
  });
  return {
    type: 'div',
    props: {
      style: { width: 1000, height: 300, display: 'flex', flexDirection: 'row', gap: '24px', padding: '36px', background: C.white, fontFamily: 'Noto Sans JP' },
      children: [panel(left, true), panel(right, false)],
    },
  };
}

// 図5：横フロー＋下部キャプション（色指定可）
function flowCaptioned(steps, color, caption) {
  const box = (label) => ({
    type: 'div',
    props: {
      style: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', flex: 1, height: 96, background: color, color: C.white, borderRadius: 14, padding: '0 14px', fontSize: 19, fontWeight: 700, lineHeight: 1.4 },
      // "\n" in a label forces the line break where it reads naturally
      children: label.includes('\n') ? label.split('\n').map((t) => ({ type: 'div', props: { style: { display: 'flex' }, children: t } })) : label,
    },
  });
  const arrow = () => ({ type: 'div', props: { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 34, color, fontSize: 40, fontWeight: 700, paddingBottom: '4px' }, children: '>' } });
  const rowChildren = [];
  steps.forEach((s, i) => { rowChildren.push(box(s)); if (i < steps.length - 1) rowChildren.push(arrow()); });
  return {
    type: 'div',
    props: {
      style: { width: 1000, height: 210, display: 'flex', flexDirection: 'column', gap: '18px', padding: '32px 36px', background: C.white, fontFamily: 'Noto Sans JP' },
      children: [
        { type: 'div', props: { style: { display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '6px' }, children: rowChildren } },
        { type: 'div', props: { style: { display: 'flex', alignItems: 'center', gap: '12px' }, children: [
          { type: 'div', props: { style: { display: 'flex', width: 10, height: 26, background: color, borderRadius: 3 } } },
          { type: 'div', props: { style: { display: 'flex', fontSize: 18, fontWeight: 700, color: C.ink }, children: caption } },
        ] } },
      ],
    },
  };
}

// Fig 6: rows evaluated top-down; the first matching row wins, the rows below are skipped.
// rows: [{ n, who, perm, state: 'hit' | 'skip' | 'miss' }], head: the person being checked
function firstMatch(head, rows, caption, h = 560) {
  const tone = { hit: { bg: '#e8f5e9', bd: C.green, chip: C.green, label: 'この行が効く' }, skip: { bg: '#f1f3f6', bd: C.border, chip: '#9aa7b8', label: '評価されない' }, miss: { bg: C.white, bd: C.border, chip: '#c3ccd8', label: '当てはまらない' } };
  const row = (r) => {
    const t = tone[r.state];
    return {
      type: 'div',
      props: {
        style: { display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '18px', background: t.bg, border: `2px solid ${t.bd}`, borderRadius: 12, padding: '14px 20px', opacity: r.state === 'skip' ? 0.75 : 1 },
        children: [
          { type: 'div', props: { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 999, background: r.state === 'hit' ? C.green : C.navy, color: C.white, fontSize: 20, fontWeight: 700 }, children: r.n } },
          { type: 'div', props: { style: { display: 'flex', flex: 1, fontSize: 22, fontWeight: 700, color: r.state === 'skip' ? C.gray : C.navy }, children: r.who } },
          { type: 'div', props: { style: { display: 'flex', width: 230, fontSize: 19, fontWeight: 400, color: C.ink }, children: r.perm } },
          { type: 'div', props: { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 170, background: t.chip, color: C.white, fontSize: 17, fontWeight: 700, padding: '7px 0', borderRadius: 999 }, children: t.label } },
        ],
      },
    };
  };
  return {
    type: 'div',
    props: {
      style: { width: 1000, height: h, display: 'flex', flexDirection: 'column', gap: '12px', padding: '30px 36px', background: C.white, fontFamily: 'Noto Sans JP' },
      children: [
        { type: 'div', props: { style: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }, children: [
          { type: 'div', props: { style: { display: 'flex', background: C.navy, color: C.white, fontSize: 17, fontWeight: 700, padding: '6px 16px', borderRadius: 999 }, children: '確認する人' } },
          { type: 'div', props: { style: { display: 'flex', fontSize: 22, fontWeight: 700, color: C.ink }, children: head } },
        ] } },
        ...rows.map(row),
        { type: 'div', props: { style: { display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }, children: [
          { type: 'div', props: { style: { display: 'flex', width: 10, height: 26, background: C.green, borderRadius: 3 } } },
          { type: 'div', props: { style: { display: 'flex', fontSize: 18, fontWeight: 700, color: C.ink }, children: caption } },
        ] } },
      ],
    },
  };
}

const FIGURES = [
  {
    name: 'kintone-mail-soushin-hikaku-overview',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: '標準の通知メール', desc: '社内ユーザーへ更新・期限を自動通知。外部宛には送れない。', tag: '無料', paid: false },
      { n: '2', name: 'メーラー起動方式', desc: 'レコードからお使いのメーラーを開く。1通ずつ・少人数一斉に。', tag: '無料', paid: false },
      { n: '3', name: 'サーバー直送（kMailer）', desc: '配信サーバーから直接送信。大量配信・自動/予約に強い。', tag: '月18,000円〜', paid: true },
      { n: '4', name: 'メール共有（メールワイズ）', desc: '受信メールをチームで共有・対応。問い合わせ管理向け。', tag: '月600円/人〜', paid: true },
      { n: '5', name: '自作（開発）', desc: 'JS＋外部API/GASで独自送信。自由だが開発・保守コスト。', tag: '開発要', paid: true },
    ]),
  },
  {
    name: 'kintone-mail-soushin-hikaku-standard',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: '社内のkintoneユーザー', desc: '条件通知・リマインダーで、更新や期限を自動でメール通知できる。' },
      { title: '社外の取引先・顧客', desc: '標準の通知メールでは、レコードを差し込んだ本文を外部宛に送れない。' }
    ),
  },
  {
    name: 'kintone-mail-soushin-hikaku-server',
    w: 1000, h: 210,
    el: flowCaptioned(['kintoneのレコード', 'kMailer配信サーバー', '大量・自動で送信'], C.navy, '人を介さず、配信サーバーが直接メールを送信する'),
  },
  {
    name: 'kintone-mail-soushin-hikaku-mailwise',
    w: 1000, h: 210,
    el: flowCaptioned(['取引先からの受信', 'チームで共有・担当', '差し込んで返信'], C.green, '受信を含む双方向のやり取りを、チームで共有して管理する'),
  },
  {
    name: 'kintone-mail-soushin-hikaku-jisaku',
    w: 1000, h: 210,
    el: flowCaptioned(['JSカスタマイズ', '外部送信API・GAS', 'メール送信'], C.navy, '自由度は最も高いが、開発と保守のコストが継続的にかかる'),
  },
  {
    name: 'kintone-cyouhyou-pdf-output-overview',
    w: 1000, h: 330,
    el: overviewMethods([
      { n: '1', name: '標準印刷でPDF', desc: 'レコード画面をそのままPDF保存。1件・社内確認に。', cost: '無料' },
      { n: '2', name: 'CSV＋Excel', desc: 'CSVを書き出しExcel帳票に反映。無料できれいに。', cost: '無料' },
      { n: '3', name: '帳票プラグイン', desc: 'PDF/Excelを一括・指定様式で。大量・継続に。', cost: '有料' },
    ]),
  },
  {
    name: 'kintone-cyouhyou-pdf-output-overview4',
    w: 1000, h: 490,
    el: overview5([
      { n: '1', name: '標準の印刷でPDF', desc: 'レコード画面をブラウザーでPDF保存。1件・社内の控えに。', tag: '無料', paid: false },
      { n: '2', name: 'CSV＋Excelで帳票', desc: 'CSVをExcelのひな形に流し込む。無料で体裁を整えたいときに。', tag: '無料', paid: false },
      { n: '3', name: 'JavaScriptで自作', desc: 'jsPDFなどでPDFを組み立てる。開発と保守ができる体制向け。', tag: '開発が必要', paid: true },
      { n: '4', name: '帳票プラグイン', desc: '指定の様式で一括出力・添付保存まで。大量・継続の運用に。', tag: '有料（無料枠あり）', paid: true },
    ], 490),
  },
  {
    name: 'kintone-cyouhyou-pdf-output-jisaku',
    w: 1000, h: 210,
    el: flowCaptioned(['画面に\nボタンを置く', 'レコードの\n値を読む', 'jsPDFで\nPDFを組み立てる', '表示・保存'], C.navy, '日本語フォントの用意と、明細の改ページ処理まで自分で書く必要がある'),
  },
  {
    name: 'kintone-cyouhyou-pdf-output-flow',
    w: 1000, h: 164,
    el: flow(['kintone一覧で絞り込み', 'CSVで書き出し', 'Excel帳票に反映', 'PDFで保存']),
  },
  {
    name: 'kintone-2026-06-update-overview',
    w: 1000, h: 330,
    el: overviewMethods([
      { n: 'AI', name: 'kintone AI 正式提供', desc: '検索AI・アプリ作成AIなど6機能を正式リリース。今回の目玉。', cost: '目玉' },
      { n: '検', name: '検索の強化', desc: 'OR検索が追加。全体検索のREST APIも試行可能に。', cost: '新機能' },
      { n: 'API', name: '開発者向け拡張', desc: 'レコード削除イベントを追加。モバイル基盤も刷新。', cost: 'API' },
    ]),
  },
  {
    name: 'kintone-2026-06-update-ai-flow',
    w: 1000, h: 164,
    el: flow(['管理者が歯車からkintone AI管理', '機能全体を有効化', '使う機能を選択', 'ユーザーが利用開始']),
  },
  {
    name: 'kintone-muryou-plugin-osusume-map',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: '一覧画面', desc: '検索・集計・列固定・一覧編集など。毎日眺める画面を見やすく速く。', tag: '無料8種', paid: false },
      { n: '2', name: 'レコード画面', desc: 'タブ整理・目次・変更履歴・付箋メモなど。長い詳細画面を快適に。', tag: '無料6種', paid: false },
      { n: '3', name: '入力支援', desc: '自動入力・条件分岐・サジェストなど。入力ミスと手戻りを防ぐ。', tag: '無料7種', paid: false },
      { n: '4', name: '装飾', desc: '背景色・罫線・テーマ統一。画面を整えて「使いにくい」を解消。', tag: '無料3種', paid: false },
      { n: '5', name: '出力・連携', desc: 'CSV出力・メール作成。kintoneの外へデータや連絡をスムーズに。', tag: '無料2種', paid: false },
    ]),
  },
  {
    name: 'kintone-muryou-plugin-osusume-contrast',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: 'kintone標準で十分なこと', desc: 'アプリ作成・一覧やグラフ表示・プロセス管理・通知など、業務の土台は標準機能で完結します。' },
      { title: 'あと一歩が欲しくなること', desc: '横スクロールでキー列が消える。添付の中身が一覧で見えない。入力順がバラバラ。毎日の小さなストレスが積もります。' }
    ),
  },
  {
    name: 'kintone-muryou-plugin-osusume-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['困っている画面を1つ決める', '無料プラグインで試す', '効果を確認して横展開'], C.green, '無料だから、小さく試して効いた所だけ広げられる'),
  },
  {
    name: 'kintone-keisan-field-limit',
    w: 1000, h: 210,
    el: flowCaptioned(['4月にレコードを保存', '7月に一覧を開く', '経過日数は4月のまま'], C.navy, '計算は保存した瞬間だけ。開き直さない限り、経過日数や年齢は止まったまま'),
  },
  {
    name: 'kintone-keisan-field-methods',
    w: 1000, h: 330,
    el: overviewMethods([
      { n: '1', name: '標準の工夫', desc: '定期的に開いて保存し直す。手間はかかるが費用ゼロ。少件数向け。', cost: '無料' },
      { n: '2', name: 'JavaScript', desc: '表示時に今日基準で計算。自由だが開発と保守のコストが続く。', cost: '開発要' },
      { n: '3', name: 'プラグイン', desc: '設定だけで今日基準を自動維持。コード不要で確実に運用できる。', cost: '有料' },
    ]),
  },
  {
    name: 'kintone-keisan-field-solution',
    w: 1000, h: 210,
    el: flowCaptioned(['基準日フィールド', '開くたびに今日で再計算', '一覧・詳細に最新の値'], C.green, '経過計算アシストなら、開くたびに今日基準へ自動で計算し直す'),
  },
  {
    name: 'kintone-record-copy-reuse-flow',
    w: 1000, h: 164,
    el: flow(['詳細画面を開く', 'レコードを再利用する', '値がコピーされた追加画面', '直して保存']),
  },
  {
    name: 'kintone-record-copy-reuse-problem',
    w: 1000, h: 210,
    el: flowCaptioned(['コピーできる項目を全部転記', 'いらない項目を手で消す', '消し忘れのリスク'], C.navy, '標準の再利用は、残したい項目も入れ直す項目も区別なくコピーする'),
  },
  {
    name: 'kintone-record-copy-reuse-solution',
    w: 1000, h: 210,
    el: flowCaptioned(['「残す」項目にチェック', '再利用画面を開く', 'チェック以外は自動で空欄'], C.green, 'レコード再利用コントロールなら、残す項目だけ引き継いで、あとは自動で空にする'),
  },
  {
    name: 'kintone-backup-overview',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: 'CSV書き出し（標準）', desc: 'レコードの値を手動で書き出す。添付ファイルやコメント・変更履歴は対象外。', tag: '無料', paid: false },
      { n: '2', name: 'テンプレート（標準）', desc: 'アプリの設定を保存する仕組み。中のレコード（データ）は含まれない。', tag: '無料', paid: false },
      { n: '3', name: 'アプリ・スペース復旧', desc: '削除から14日以内なら管理者が復旧できる可能性。1レコード単体は不可。', tag: '14日以内', paid: false },
      { n: '4', name: '専用サービス（kBackup等）', desc: '全データを自動でバックアップし添付も保全。特定時点の状態へ復元できる。', tag: '月1万円〜', paid: true },
      { n: '5', name: '削除レコード復元', desc: '削除の瞬間に内容と添付を退避し、履歴からワンクリックで戻す。誤削除に特化。', tag: '基本無料', paid: false },
    ]),
  },
  {
    name: 'kintone-backup-concept',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: 'サーバー障害・災害（サイボウズが保全）', desc: 'データはクラウドで厳重に管理される。ただし障害復旧用で、利用者が任意のタイミングで戻すことはできない。' },
      { title: '誤削除・誤上書き（利用者が備える）', desc: 'うっかり削除や上書きは、自分でバックアップを用意していない限り、元に戻せない。' }
    ),
  },
  {
    name: 'kintone-backup-csv-flow',
    w: 1000, h: 164,
    el: flow(['一覧で対象を絞り込み', 'CSVで書き出し', '保管場所に保存', '必要時にインポートで復元']),
  },
  {
    name: 'kintone-backup-recovery-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['レコードを削除', '内容＋添付を自動で退避', '履歴からワンクリック復元'], C.green, '削除レコード復元なら、消した瞬間に内容と添付を退避し、あとから元の位置に戻せる'),
  },
  {
    name: 'kintone-tempu-file-limit',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: '1ファイル1GBまで・件数は無制限', desc: '添付できる件数に上限はない。先に当たるのはディスク容量。', tag: '公式仕様', paid: false },
      { n: '2', name: '拡張子やサイズは制限できない', desc: '種類を問わず添付できる仕様。PDFだけに絞る設定はない。', tag: '標準では不可', paid: true },
      { n: '3', name: '一覧では中身が分からない', desc: '画像の小さなサムネイルのみ。PDFやExcelは有無も見えない。', tag: '標準では不可', paid: true },
      { n: '4', name: '一括ダウンロードができない', desc: '公式ヘルプが明言。1件ずつ落とすか、APIを使う。', tag: '標準では不可', paid: true },
      { n: '5', name: 'CSV書き出しに含まれない', desc: 'エクスポート対象外。CSVを保管しても中身は残らない。', tag: '標準では不可', paid: true },
    ]),
  },
  {
    name: 'kintone-tempu-file-download',
    w: 1000, h: 510,
    el: overview5([
      { n: '1', name: '1件ずつ手動', desc: '詳細画面でファイル名をクリック。数件なら結局これが最短。', tag: '無料', paid: false },
      { n: '2', name: 'プラグイン（添付ファイル出力）', desc: '一覧の絞り込み結果や選んだ行を、フォルダ分けしたZIPで取得。', tag: '無料', paid: false },
      { n: '3', name: 'cli-kintone', desc: 'サイボウズ公式のコマンドラインツール。全レコードの添付を一括取得。', tag: '無料', paid: false },
      { n: '4', name: 'バックアップサービス', desc: '添付まで自動で継続保全。復元も含めて任せたい場合の選択肢。', tag: '有料', paid: true },
    ], 510),
  },
  {
    name: 'kintone-bi-tool-dashboard-subtable',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: '合計・平均・最大値・最小値', desc: '明細行の単位で計算される。全レコードの全行が対象。区分Aが1レコード（明細2行・数量10と20）なら、平均は30ではなく15（30÷2行）になる。' },
      { title: 'レコード数は行数にならない', desc: '明細行が何行あってもレコードは1件として数える。明細6行あってもレコード3件なら結果は3。行数を数える集計方法は標準にない。' }
    ),
  },
  {
    name: 'kintone-2026-08-update-overview',
    w: 1000, h: 596,
    el: overview5([
      { n: 'API', name: 'ルックアップでchangeが発生', desc: 'confirmed / recordId が追加。クリア連動が組めるように。', tag: '開発者', paid: false },
      { n: '状', name: '組織ごとの利用状況', desc: '利用が定着していない組織を特定できるようになる。', tag: 'システム管理者', paid: false },
      { n: 'ポ', name: 'ポータルが10枚まで', desc: '従来3枚から拡大。部門別・案件別に作り分けできる。', tag: 'ワイドコース', paid: true },
      { n: 'AI', name: 'スレッド要約AIがAndroidへ', desc: 'モバイルアプリで議論の要点を追える。iOSは今後。', tag: '全ユーザー', paid: false },
      { n: '基', name: 'モバイル基盤の刷新', desc: '検索・未処理・設定画面。見た目の変更はない。', tag: 'モバイル', paid: true },
    ]),
  },
  {
    name: 'kintone-2026-08-update-lookup',
    w: 1000, h: 210,
    el: flowCaptioned(['取得を確定', 'クリアした', 'フォーカスが外れた'], C.green, '8月9日から、この3つのタイミングでルックアップ自身の change が発火する'),
  },
  {
    name: 'kintone-tsuuchi-settei-overview',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: 'アプリの条件通知', desc: '追加・編集・コメント・ステータス更新を条件に通知。文面は固定。', tag: 'アプリの設定', paid: false },
      { n: '2', name: 'レコードの条件通知', desc: 'フィールドの値が条件を満たしたとき。通知文を自分で書ける。', tag: 'アプリの設定', paid: false },
      { n: '3', name: 'リマインダーの条件通知', desc: '日付を基準に何日前・何日後で通知。期限のリマインドに。', tag: 'アプリの設定', paid: false },
      { n: '4', name: 'コメントとメンション', desc: '@付きの書き込みで、指定した相手に自分宛として届く。', tag: 'レコード画面', paid: true },
      { n: '5', name: 'スペースとスレッド', desc: 'フォロー中のスレッドへの投稿を知らせる。設定は不要。', tag: 'スペース', paid: true },
    ]),
  },
  {
    name: 'kintone-tsuuchi-settei-reach',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: '通知が届く操作', desc: '自分以外のユーザーが画面からレコードを追加・編集した。コメントを書き込んだ。プロセス管理のステータスを進めた。' },
      { title: '通知が届かない操作', desc: '自分自身が行った操作。レコードの条件通知はExcel・CSV読み込みでは対象外。動作テスト環境での操作。いずれも公式に明記された仕様。' }
    ),
  },
  {
    name: 'kintone-tsuuchi-settei-triage',
    w: 1000, h: 210,
    el: flowCaptioned(['ポータルに通知は出ているか', '出ていなければアプリ側', '出ていればメール側'], C.navy, 'ポータルに届いていなければ、メール通知も届かない。まずここで切り分ける'),
  },
  {
    name: 'kintone-tsuuchi-settei-steps',
    w: 1000, h: 210,
    el: flowCaptioned(['歯車からアプリの設定', '通知タブで種類を選ぶ', '条件と通知先を指定', 'アプリを更新'], C.green, '保存だけでは反映されない。最後の［アプリを更新］まで進めて完了'),
  },
  {
    name: 'kintone-tsuuchi-settei-limits',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: '件名の形式は変えられない', desc: '［kintone］［アプリ名］…の形は固定。変えられるのは一部だけ。', tag: '標準では不可', paid: true },
      { n: '2', name: 'kintoneを見ない人に届かない', desc: '現場や社外の関係者は、ポータルもメールも開かないことが多い。', tag: '標準では不可', paid: true },
      { n: '3', name: '読まれたかが分からない', desc: '通知を送った側から、相手が見たかどうかを確認できない。', tag: '標準では不可', paid: true },
      { n: '4', name: '一括登録では通知されない', desc: 'CSV・Excel読み込みでの追加や更新は、条件を満たしても対象外。', tag: '公式仕様', paid: false },
      { n: '5', name: 'リマインダーは1回500件まで', desc: 'レコード番号が大きい順。501件以上は条件を分けて設定する。', tag: '公式仕様', paid: false },
    ]),
  },
  {
    name: 'kintone-tsuuchi-settei-chat',
    w: 1000, h: 210,
    el: flowCaptioned(['レコードを追加・更新', '設定した条件に合致', 'Teams・Slackへ自動投稿'], C.green, 'チャット通知なら、本文に項目を差し込んだ通知を普段使うチャットへ送れる'),
  },
  {
    name: 'kintone-tsuuchi-settei-measures',
    w: 1000, h: 330,
    el: overviewMethods([
      { n: '1', name: '条件を絞る', desc: '本当に見るべき通知だけに限定。まず標準設定の見直しから。', cost: '無料' },
      { n: '2', name: 'チャットへ送る', desc: '普段開いているTeams・Slackへ。気づかれない問題を解消。', cost: '有料' },
      { n: '3', name: '既読を可視化', desc: '誰がいつ見たかを記録。送った側から確認できる。', cost: '有料' },
    ]),
  },
  {
    name: 'kintone-tempu-file-visible',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: '開かずに分かる（プラグイン併用）', desc: '一覧に拡張子アイコンと件数バッジが並び、ファイル名クリックでその場にプレビューが開く。詳細画面を開く回数が減る。' },
      { title: '毎回開いて確認（標準のまま）', desc: '一覧に出るのは画像の小さなサムネイルだけ。PDFやExcelは詳細画面を開き、さらにダウンロードしないと中身が分からない。' }
    ),
  },
  {
    name: 'kintone-record-list-formats',
    w: 1000, h: 330,
    el: overviewMethods([
      { n: '1', name: '表形式', desc: '項目を列で並べる標準の形式。並び替え・インライン編集ができる。', cost: '標準' },
      { n: '2', name: 'カレンダー形式', desc: '日付フィールドを基準にカレンダーへ配置。期限や予定の俯瞰に。', cost: '標準' },
      { n: '3', name: 'カスタマイズ', desc: 'HTMLとJSで自由に描画。作成にkintoneシステム管理権限が必要。', cost: '要権限' },
    ]),
  },
  {
    name: 'kintone-record-list-steps',
    w: 1000, h: 210,
    el: flowCaptioned(['歯車からアプリの設定', '一覧タブで追加', '表示項目・条件・ソート', 'アプリを更新'], C.navy, '［保存］だけでは反映されない。［アプリを更新］まで実行して初めて全員に見える'),
  },
  {
    name: 'kintone-record-list-solutions',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: '人によって見える一覧を変える', desc: '一覧はそのまま残し、関係のない人の切替ドロップダウンからだけ外す。最初に開く一覧も担当ごとに指定できる。' },
      { title: '一覧を削除して減らす', desc: '使っている人がいるかもしれないので消せない。「消す／残す」の二択しかなく、結局放置される。全員に同じ一覧が並び続ける。' }
    ),
  },
  {
    name: 'kintone-table-tsukaikata-tsukaiwake',
    w: 1000, h: 330,
    el: overviewMethods([
      { n: '1', name: 'テーブル', desc: '見積の明細のように、親と一緒に保存したい可変の行。1レコードの中に持つ。', cost: '同じレコード' },
      { n: '2', name: '別アプリ＋関連レコード', desc: '行を検索・集計・権限で分けたいとき。行を独立したレコードとして持つ。', cost: '別レコード' },
      { n: '3', name: '普通のフィールド', desc: '行数が2〜3で増えないなら、テーブルにせず並べたほうが扱いやすい。', cost: '行数が固定' },
    ]),
  },
  {
    name: 'kintone-table-tsukaikata-dekinaikoto',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: '一覧に常に表示できない', desc: '［表示する］を押した1レコードぶんだけ開く。複数レコードは同時に見られない。', tag: '公式仕様', paid: false },
      { n: '2', name: '行の並べ替えができない', desc: 'できるのは行の追加と削除だけ。順番を直すには消して入れ直すしかない。', tag: '標準では不可', paid: true },
      { n: '3', name: 'テーブル内の項目でソート不可', desc: '一覧の並び替え条件にテーブル内のフィールドは指定できない。', tag: '公式仕様', paid: false },
      { n: '4', name: '計算式はSUMとCONTAINSだけ', desc: 'テーブル外の計算式から明細を参照するとき、この2つ以外の関数は使えない。', tag: '公式仕様', paid: false },
      { n: '5', name: '列ごとの権限が設定できない', desc: 'テーブル内のフィールドにフィールドのアクセス権は設定できない。', tag: '公式仕様', paid: false },
    ]),
  },
  {
    name: 'kintone-table-tsukaikata-sumif',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: '全行の合計（SUM）', desc: 'テーブルの外に計算フィールドを置き、計算式に SUM(金額) と書けば明細の全行が合計される。ここまでは標準機能だけで完結する。' },
      { title: '条件付きの合計（SUMIF）', desc: 'kintone に SUMIF はない。テーブル内に IF(CONTAINS(区分,"請求"),金額,0) の計算列を1本足して、それを SUM する回避策が必要になる。' }
    ),
  },
  {
    name: 'kintone-table-tsukaikata-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['テーブルにチェック列を1つ', '集計先の数値フィールド', 'プラグインで対応づけ', 'チェックした行だけ集計'], C.green, '作業用の計算列も関数式も足さずに、条件付きの合計を実データとして書き込める'),
  },
  {
    name: 'kintone-mail-soushin-hikaku-setup',
    w: 1000, h: 210,
    el: flowCaptioned(['共通管理', 'アカウント', '利用者設定', '管理者設定', 'kintone連携'], C.navy, '共通管理での許可とオプション側の利用者設定は別物。片方だけでは使えるようにならない'),
  },
  {
    name: 'kintone-shukei-flow',
    w: 1000, h: 164,
    el: flow(['一覧を絞り込む', '分類する項目を選ぶ', '集計方法を選ぶ', 'グラフの種類を選ぶ']),
  },
  {
    name: 'kintone-shukei-overview',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: 'レコード一覧で合計を見る', desc: '一覧に合計行は出せない。数字を見るにはグラフ画面へ移動する。', tag: '標準では不可', paid: true },
      { n: '2', name: 'テーブル（明細）を集計する', desc: '標準グラフで集計できる。ただし合計・平均は明細行、レコード数はレコード単位。', tag: '標準で可能', paid: false },
      { n: '3', name: '関連レコード一覧を集計する', desc: 'データを保持していないため、集計・自動計算・CSV書き出しの対象外。', tag: '標準では不可', paid: true },
      { n: '4', name: '複数アプリを横断して集計する', desc: 'グラフは1アプリの中で完結する。別アプリの数字は合算できない。', tag: '標準では不可', paid: true },
      { n: '5', name: 'ポータルに集計を常設する', desc: 'ポータルに貼れるのはリンクまで。集計結果そのものは置けない。', tag: '標準では不可', paid: true },
    ]),
  },
  {
    name: 'kintone-shukei-contrast',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: 'テーブル（サブテーブル）', desc: '標準のグラフで集計できる。分類する項目にも集計対象にも選べる。合計・平均・最大・最小は明細行単位、レコード数はレコード単位で数えられる。' },
      { title: '関連レコード一覧', desc: '公式ヘルプに「集計、自動計算、アプリ内検索の操作の対象になりません」と明記。条件に合うレコードを映しているだけで、値を保持していないため。' }
    ),
  },
  {
    name: "kintone-nenrei-keisan-seconds",
    w: 1000, h: 210,
    el: flowCaptioned(["日付フィールド", "式の中では秒数", "60*60*24 で割る", "日数になる"], C.navy, "1日 = 86,400秒。日付どうしの引き算は秒で返ってくるので、割ってから使う"),
  },
  {
    name: "kintone-nenrei-keisan-twostep",
    w: 1000, h: 210,
    el: flowCaptioned(["1段目：年・月・日を取り出す", "それぞれ別の計算フィールドへ", "2段目：その6つを参照", "誕生日判定つきの年齢"], C.green, "DATE_FORMATは式の中で計算に使えない。いったんフィールドに出してから参照する"),
  },
  {
    name: "kintone-nenrei-keisan-three",
    w: 1000, h: 330,
    el: overviewMethods([
      { n: "1", name: "365.2425で割る", desc: "式は1本で済む。誕生日当日だけ1歳ずれる年がある（45件中2件）。", cost: "概算" },
      { n: "2", name: "DATE_FORMATを式に混ぜる", desc: "保存はできるが、値が空になる。計算にも比較にも使えない。", cost: "不可" },
      { n: "3", name: "2段構えにする", desc: "年・月・日を別フィールドに出して参照。45件すべて一致した。", cost: "厳密" },
    ]),
  },
  {
    name: "kintone-nenrei-keisan-limits",
    w: 1000, h: 596,
    el: overview5([
      { n: "1", name: "TODAY関数が無い", desc: "式に書くと「TODAY関数は使用できません」。NOW・YEARも同じ。", tag: "標準では不可", paid: true },
      { n: "2", name: "計算は保存した瞬間だけ", desc: "開き直しても再計算されない。昨日の数字がそのまま残る。", tag: "公式仕様", paid: false },
      { n: "3", name: "DATE_FORMATは式に混ぜられない", desc: "単独なら数字が出るが、引き算や比較の項にすると空になる。", tag: "実機で確認", paid: false },
      { n: "4", name: "空の日付は1970/1/1", desc: "退職日が空のまま引き算すると −16,161日のような値になる。", tag: "実機で確認", paid: false },
      { n: "5", name: "祝日を除く営業日は出せない", desc: "kintoneは祝日を持っていない。土日だけを除いた営業日数なら出せる。", tag: "標準では不可", paid: true },
    ]),
  },
  {
    name: "kintone-shonin-flow-plugin-hikaku-limits",
    // 4番目の説明が2行に折り返すぶん、5番目のカードが 596px では下で切れる（旧版は切れたまま公開していた）
    w: 1000, h: 648,
    el: overview5([
      { n: "1", name: "一覧からまとめて承認できない", desc: "一覧のステータスはただの文字。1件ずつ開いて押すしかない。", tag: "標準では不可", paid: true },
      { n: "2", name: "代理承認は設定しないと止まる", desc: "作業者以外でも実行できるアクションを設定すれば代理承認できる。", tag: "標準設定で可能", paid: false },
      { n: "3", name: "段階ごとの入力チェックができない", desc: "標準の必須は常に必須。「承認に回すときだけ必須」は組めない。", tag: "標準では不可", paid: true },
      { n: "4", name: "承認後の編集制限は組めるが手間", desc: "レコードのアクセス権の条件にステータスを指定すれば塞げる。アプリごとの保守は要る。", tag: "アクセス権で可能", paid: false },
      { n: "5", name: "承認依頼に気づかれない", desc: "通知はkintoneを開く人にしか届かず、件名の形式も変えられない。", tag: "標準では不可", paid: true },
    ]),
  },
  {
    name: "kintone-shonin-flow-plugin-hikaku-approach",
    w: 1000, h: 330,
    el: overviewMethods([
      { n: "1", name: "まとめて進める", desc: "一覧から複数レコードのステータスを一括で更新する。滞留も見える。", cost: "一括承認" },
      { n: "2", name: "手前で止める", desc: "承認の実行前に条件を判定し、足りない項目をその場で埋めさせる。", cost: "実行時チェック" },
      { n: "3", name: "後を固める", desc: "承認後は自動ロックし、誰がいつ何を変えたかを履歴に残す。", cost: "ロック・履歴" },
    ]),
  },
  {
    name: "kintone-shonin-flow-plugin-hikaku-contrast",
    w: 1000, h: 300,
    el: contrastPanel(
      { title: "一括承認を入れたあと", desc: "一覧で対象を絞り、現在のステータスごとにアクションを選んで一度に進める。次の作業者は遷移先の設定から自動で決まる。30件でも操作は数回。" },
      { title: "kintone標準のまま", desc: "レコードを開いてアクションを押し、一覧へ戻る。これを件数ぶん繰り返す。月末に30件たまっていれば、その往復を30回する。" }
    ),
  },
  {
    name: "kintone-shonin-flow-plugin-hikaku-caution",
    w: 1000, h: 210,
    el: flowCaptioned(["一覧で一括実行", "REST APIでステータス更新", "詳細画面のJSは動かない", "チェックが素通りする"], C.navy, "一括実行はサーバー側の更新なので、詳細画面に仕込んだJSカスタマイズの検証は走らない"),
  },
  {
    name: "kintone-ikkatsu-koushin-overview",
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: '一覧のインライン編集', desc: '一覧の上でその場で直せる。ただし1件ずつ。5〜10件までの手段。', tag: '標準', paid: false },
      { n: '2', name: 'CSVの再インポート', desc: '書き出して直して読み込む。更新キーでひも付け。数千件も可。', tag: '標準', paid: false },
      { n: '3', name: '一括更新プラグイン', desc: '絞り込んだ結果に同じ値をまとめて反映・クリア。数クリックで完了。', tag: '無料あり', paid: false },
      { n: '4', name: 'グリッド編集・貼り付け', desc: '一覧を表計算のように編集。レコードごとに違う値を入れられる。', tag: '無料あり', paid: false },
      { n: '5', name: 'JavaScriptで自作', desc: 'REST APIで更新。一度に100件まで・失敗時は丸ごとキャンセル。', tag: '開発要', paid: true },
    ]),
  },
  {
    name: "kintone-ikkatsu-koushin-inline-limit",
    w: 1000, h: 330,
    el: overviewMethods([
      { n: '1', name: '操作は1件ずつ', desc: '編集アイコンは行ごと。複数行をまとめて直す手段はない。', cost: '制約' },
      { n: '2', name: '型に制限がある', desc: '文字列・数値・選択系・日付・ユーザー選択など13種のみ。', cost: '制約' },
      { n: '3', name: '効かない場所がある', desc: 'テーブル内、ルックアップ設定や関連レコードの条件に使う項目。', cost: '制約' },
    ]),
  },
  {
    name: "kintone-ikkatsu-koushin-updatekey",
    w: 1000, h: 300,
    el: contrastPanel(
      { title: '更新キーが一意', desc: 'レコード番号や受注番号のように、アプリ内で値が重複しない項目。ファイルの各行が1レコードに確実にひも付き、意図どおり上書きされる。' },
      { title: '更新キーが重複・空', desc: '同じ値のレコードが複数あると、行とレコードを1対1でひも付けられない。空欄の行も同じ。公式が「重複しない項目を」と案内する理由。' }
    ),
  },
  {
    name: "kintone-ikkatsu-koushin-api-limit",
    w: 1000, h: 210,
    el: flowCaptioned(['対象を100件ずつに分割', '1リクエストを送信', '1件でも失敗したら', 'その100件は丸ごと未反映'], C.navy, 'REST APIは一度に100件まで。途中で止まると「前半だけ更新済み」が残るので再実行できる作りにする'),
  },
  {
    name: "kintone-ikkatsu-koushin-csv-flow",
    w: 1000, h: 210,
    el: flowCaptioned(['一覧で対象を絞り込む', 'CSVを書き出す', '変えたい列だけ直す', '更新キーを指定して読み込む'], C.navy, '書き出したファイルを元に編集する。更新キーにはレコード番号が使える'),
  },
  {
    name: "kintone-ikkatsu-koushin-contrast",
    w: 1000, h: 300,
    el: contrastPanel(
      { title: 'プラグインを入れたあと', desc: '一覧で対象を絞り、値を選んで一度に反映。実行前に件数を確認でき、間違えても取り消せる。40件でも数クリック。' },
      { title: 'kintone標準のまま', desc: 'レコードを開いて値を直し、保存して一覧へ戻る。これを件数ぶん繰り返す。月末に40件たまっていれば、その往復を40回する。' }
    ),
  },
  {
    name: 'kintone-calendar-plugin-hikaku-overview',
    w: 1000, h: 330,
    el: overviewMethods([
      { n: '1', name: '標準のカレンダー', desc: '一覧の表示形式を切り替えるだけ。月表示で、日付ごとに件名が並ぶ。', cost: '無料' },
      { n: '2', name: 'プラグインを入れる', desc: '週・日の時間表示、期間の帯、ドラッグでの日程変更、色分けを足す。', cost: '無料〜有料' },
      { n: '3', name: '外部の予定表へ', desc: 'Googleカレンダーなどへ予定を送る。普段の予定表で見たいときに。', cost: '連携' },
    ]),
  },
  {
    name: 'kintone-calendar-plugin-hikaku-standard-limit',
    w: 1000, h: 330,
    el: overviewMethods([
      { n: '1', name: '日付は1つだけ', desc: '基準日のマスに1回出るだけ。3日間の研修も、1マスにしか載らない。', cost: '制約' },
      { n: '2', name: '月表示だけ', desc: '週・日の時間軸がない。午前と午後の予定の重なりは読み取れない。', cost: '制約' },
      { n: '3', name: '見るだけ', desc: '色分けもドラッグでの日程変更もない。直すには詳細画面を開く。', cost: '制約' },
    ]),
  },
  {
    name: 'kintone-calendar-plugin-hikaku-criteria',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: '表示の種類', desc: '月だけで足りるか。週・日の時間表示、年表示、リスト表示が要るか。', tag: '基本', paid: false },
      { n: '2', name: '期間と時刻', desc: '開始〜終了を帯で出せるか。時刻を持つ予定を時間枠に並べられるか。', tag: '基本', paid: false },
      { n: '3', name: '人・部屋の軸', desc: '担当者や会議室を縦に並べて、空きと重なりを横の時間軸で見られるか。', tag: '業務次第', paid: true },
      { n: '4', name: 'スマホと環境', desc: 'kintoneモバイルで開けるか。ゲストスペースで動くか。', tag: '要確認', paid: true },
      { n: '5', name: '価格と試し方', desc: '月額・年額・買い切りのどれか。無料のまま使える範囲と試用期間。', tag: '予算', paid: true },
    ]),
  },
  {
    name: 'kintone-calendar-plugin-hikaku-contrast',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: 'レコードがそのまま予定表', desc: '登録した予定がカレンダーに並ぶ。日程の変更はドラッグで済み、書き換えた内容はレコードに戻る。予定表は1つだけ。' },
      { title: '予定表が別の場所にある', desc: 'kintoneに登録したあと、ホワイトボードやExcelの予定表に同じことを書き写す。どちらかが古くなり、会議室の二重予約が起きる。' }
    ),
  },
  {
    name: 'kintone-calendar-plugin-hikaku-setup',
    w: 1000, h: 210,
    el: flowCaptioned(['プラグインを読み込む', 'アプリに追加', 'ビューを作成', '開始・終了・件名を選ぶ', '保存して表示'], C.navy, 'HTMLは書かない。ビュー（カスタマイズの一覧）は設定画面のボタン1つで作られる'),
  },
  {
    name: 'kintone-calendar-plugin-hikaku-choose',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: '月の締切が見えればいい', desc: '期限・納期・訪問日を月で俯瞰するだけなら、標準のカレンダー形式で足りる。', tag: '標準', paid: false },
      { n: '2', name: '週・日の時間で見たい', desc: '時刻のある予定、数日にまたがる予定。ドラッグで日程も直したい。', tag: '無料あり', paid: false },
      { n: '3', name: '会議室・担当者の空き', desc: '人や部屋ごとの時間軸で、空きと重なりを見て予約を入れたい。', tag: '有料が中心', paid: true },
      { n: '4', name: '工程を行ごとに並べたい', desc: '1件の案件が持つ工程（テーブルの行）を、それぞれ予定として出したい。', tag: '対応製品が少ない', paid: true },
      { n: '5', name: '普段の予定表で見たい', desc: 'Googleカレンダーなどに予定を送り、スマホの予定表で確認したい。', tag: '連携サービス', paid: true },
    ]),
  },
  {
    name: 'kintone-status-henkou-overview',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: 'まとめて進めたい', desc: '標準の画面では1件ずつ。プラグインかREST APIで一括実行する。', tag: '標準では不可', paid: true },
      { n: '2', name: '前に戻したい・完了から戻したい', desc: '戻す道もアクションとして設定する。設定が無い遷移は管理者でもできない。', tag: '設定で可', paid: false },
      { n: '3', name: 'ボタンが出ない・変更できない', desc: '作業者ではない・実行条件・アクションが無い・次の作業者を未選択。', tag: '原因は4つ', paid: false },
      { n: '4', name: 'いつ誰が変えたか知りたい', desc: 'レコード画面の［ステータスの履歴］。JavaScriptでも取得できる。', tag: '標準で可', paid: false },
      { n: '5', name: '一覧や件数で状況を見たい', desc: '一覧の列・絞り込み・グラフのどれもステータスを扱える。', tag: '標準で可', paid: false },
    ]),
  },
  {
    name: 'kintone-status-henkou-revert-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['課長承認待ち', '承認して完了', '完了', '承認を\n取り消す', '課長承認待ち'], C.navy, '戻る方向のアクションを1本足すと、完了から戻せる。足していない遷移はREST APIでも実行できない'),
  },
  {
    name: 'kintone-status-henkou-revert-guard',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: '完了に作業者を置く', desc: '完了の作業者に管理担当を設定すると、「承認を取り消す」を押せるのはその人だけになる。申請者や承認者は戻せない。' },
      { title: '完了の作業者が空のまま', desc: '作業者がいないステータスのアクションは、レコードを見られる全員が実行できる。戻すアクションを足すと、誰でも完了を取り消せてしまう。' }
    ),
  },
  {
    name: 'kintone-status-henkou-cannot',
    w: 1000, h: 490,
    el: overview5([
      { n: '1', name: '作業者ではない', desc: 'アクションは原則として作業者だけが実行できる。管理者でも例外ではない。', tag: 'いちばん多い', paid: true },
      { n: '2', name: '実行条件を満たしていない', desc: '［アクションが実行できる条件］に合わないと、ボタン自体が表示されない。', tag: 'ボタンが出ない', paid: true },
      { n: '3', name: 'その遷移のアクションが無い', desc: '戻す・飛ばすなど、設定していない方向にはどの方法でも動かせない。', tag: '設定の追加', paid: true },
      { n: '4', name: '次の作業者を選んでいない', desc: '作業者を選ぶ設定のステータスへ進むときは、候補から1人を選ぶ必要がある。', tag: '選べば進む', paid: false },
    ], 490),
  },
  {
    name: 'kintone-status-henkou-admin-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['止まった\nレコードを開く', '現在の作業者を\n変更', '後任か自分を\n選ぶ', 'その人が\nアクションを実行'], C.green, '休職・異動で止まったレコードは、アプリ管理者が作業者を付け替えて進める'),
  },
  {
    name: 'kintone-record-bangou-overview',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: '番号を書き換えたい', desc: '画面でもCSVでもREST APIでも変更できない。読み取り専用の値。', tag: 'できない', paid: true },
      { n: '2', name: '消した番号を詰めたい', desc: '削除した番号は欠番のまま。全件削除しても続きの番号から振られる。', tag: 'できない', paid: true },
      { n: '3', name: '1から振り直したい', desc: 'アプリを再利用して作り直し、CSVでレコードを読み込み直す。', tag: '作り直しで可', paid: false },
      { n: '4', name: '頭に記号を付けたい', desc: 'アプリコードを設定すると「TOI-8」の形になる。アプリで1種類だけ。', tag: '標準で可', paid: false },
      { n: '5', name: '計算式で使いたい', desc: '「"Q-" & レコード番号」のような式は保存できない。採番は別の方法で。', tag: 'できない', paid: true },
    ]),
  },
  {
    name: 'kintone-record-bangou-renumber-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['アプリを\n再利用して作る', '元のアプリから\nCSVを書き出す', '新しいアプリへ\n追加で読み込む', '番号が\n1から振られる'], C.navy, '新しいアプリでは番号が1から。アプリコード・APIトークン・プラグインの設定は引き継がれない'),
  },
  {
    name: 'kintone-record-bangou-vs-field',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: '番号用のフィールドを足す', desc: '文字列や数値のフィールドに番号を持たせる。採番プラグインなら、区分ごと・年度ごとの連番も作れる。' },
      { title: 'レコード番号を変える', desc: '開始番号の指定も書き換えもリセットもできない。計算式にも使えない。' }
    ),
  },
  {
    name: 'kintone-jouken-bunki-overview',
    w: 1000, h: 330,
    el: overviewMethods([
      { n: '1', name: '標準の工夫', desc: 'グループ・ラベル・アプリ分割で迷いを減らす。入れ忘れは止められない。', cost: '設定のみ' },
      { n: '2', name: 'JavaScript', desc: 'setFieldShownで表示を切替。自由だが書く人と保守が要る。', cost: 'コード' },
      { n: '3', name: 'プラグイン', desc: '条件と動作を選ぶだけ。必須・選択肢の絞り込みまで設定で。', cost: '設定のみ' },
    ]),
  },
  {
    name: 'kintone-jouken-bunki-standard',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: '人によって出し分ける', desc: 'フィールドのアクセス権で、ユーザー・組織・グループごとに閲覧や編集を制限できる。' },
      { title: '入力値によって出し分ける', desc: '「区分が法人なら会社名を出す」のような設定は、フォームの設定にはない。' }
    ),
  },
  {
    name: 'kintone-jouken-bunki-js-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['画面を開く\n(show)', '条件の値を変える\n(change)', 'setFieldShownで\n表示を切り替え', '保存時に確かめる\n(submit)'], C.navy, '表示の切り替えは show と change、必須のチェックは submit のイベントで書く'),
  },
  {
    name: 'kintone-jouken-bunki-js-pitfalls',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: '隠した項目の値は残る', desc: '入力してから条件を変えても、値はそのまま保存される。', tag: '値のクリア', paid: true },
      { n: '2', name: 'change が起きない型がある', desc: '計算・文字列（複数行）・リッチエディター・リンクは入力中に反応しない。', tag: '型を選ぶ', paid: true },
      { n: '3', name: 'ラベル・罫線は要素IDが要る', desc: '2026年2月から隠せるようになった。フォームの設定で要素IDを付ける。', tag: '要素ID', paid: false },
      { n: '4', name: 'モバイルは別に書く', desc: 'kintone.mobile.app.record.setFieldShown とモバイル用のイベントが要る。', tag: 'PCと別', paid: false },
      { n: '5', name: '標準の必須とは合わせない', desc: '標準で必須にした項目は条件で任意に戻せない。必須は保存時に確かめる。', tag: '必須の設計', paid: true },
    ]),
  },
  {
    name: 'kintone-jouken-bunki-plugin-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['条件を選ぶ\n例：確度が100%', '動作を選ぶ\n例：必須にする', '適用する画面\nを選ぶ', '保存して\nアプリを更新'], C.green, 'ルールを足すだけで、コードを書かずに条件分岐を増やせる'),
  },
  {
    name: 'kintone-jouken-bunki-hide-vs-acl',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: '情報を守るならアクセス権', desc: 'フィールドのアクセス権は、閲覧できない人には値そのものを渡さない。給与や原価などに。' },
      { title: '非表示は見た目だけ', desc: '隠した項目の値は保存され、CSVの書き出しやAPIでは読める。秘密を守る用途には使わない。' }
    ),
  },
  {
    name: 'kintone-portal-customize-types',
    w: 1000, h: 330,
    el: overviewMethods([
      { n: '1', name: '1枚目のポータル', desc: 'ログイン直後の画面。5つのエリアの表示、名前、カバー画像を変えられる。', cost: '全員共通' },
      { n: '2', name: '2枚目以降', desc: 'ウィジェットを並べて作る追加のポータル。スタンダードは3枚、ワイドは10枚まで。', cost: '全員共通' },
      { n: '3', name: 'スペースのポータル', desc: 'スペースのトップ。本文・スレッド・アプリ・メンバーなどの表示を選べる。', cost: 'スペース単位' },
    ]),
  },
  {
    name: 'kintone-portal-customize-methods',
    w: 1000, h: 330,
    el: overviewMethods([
      { n: '1', name: '標準の設定', desc: '表示する項目・お知らせ掲示板・ウィジェットで整える。追加費用なし。', cost: '標準' },
      { n: '2', name: 'JavaScript', desc: 'ポータルのAPIで自由に描く。全体のカスタマイズに登録して使う。', cost: '要開発' },
      { n: '3', name: 'プラグイン', desc: '画面で組み立てる。人ごとの出し分けや入力も、コードを書かずに。', cost: '有料' },
    ]),
  },
  {
    name: 'kintone-app-renkei-scenes',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: '受注を承認したら在庫を減らす', desc: '在庫アプリを開き、商品ごとに数量を手で引いている。', tag: '受注 > 在庫', paid: false },
      { n: '2', name: '案件が完了したら請求を作る', desc: '完了した案件を探して、顧客・金額・担当を請求に写している。', tag: '案件 > 請求', paid: false },
      { n: '3', name: '日報の工数を案件に集計する', desc: '月末に日報を案件ごとに絞り込み、合計を書き写している。', tag: '日報 > 案件', paid: false },
      { n: '4', name: '入金を請求に反映する', desc: '入金のたびに請求を探し、入金済の金額を電卓で足している。', tag: '入金 > 請求', paid: false },
      { n: '5', name: '本社と拠点の顧客をそろえる', desc: '住所や電話番号の変更を、2つのアプリでそれぞれ直している。', tag: '双方向', paid: false },
    ]),
  },
  {
    name: 'kintone-app-renkei-standard',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: 'ルックアップ', desc: '取得した時点の値をコピーするだけ。元のアプリを直しても自動では変わらない。', tag: '読むだけ', paid: true },
      { n: '2', name: '関連レコード一覧', desc: '条件に合う他のアプリのレコードを表示する。値の書き込みや集計はできない。', tag: '見るだけ', paid: true },
      { n: '3', name: 'アプリアクション', desc: 'ボタンで他のアプリの新規作成画面を開き、値を写す。保存は人が行う。', tag: '作成だけ', paid: true },
      { n: '4', name: 'プロセス管理', desc: '承認の流れを作れるが、動かせるのはそのアプリのレコードだけ。', tag: 'アプリ内', paid: true },
      { n: '5', name: 'Webhook', desc: '更新を外部のサービスへ知らせる仕組み。受け取って書き込む側が別に要る。', tag: '外部へ通知', paid: true },
    ]),
  },
  {
    name: 'kintone-app-renkei-methods',
    w: 1000, h: 330,
    el: overviewMethods([
      { n: '1', name: 'JavaScriptで自作', desc: 'REST APIで他のアプリを読み書きする。自由だが、書く人と保守が要る。', cost: '要開発' },
      { n: '2', name: '外部の連携サービス', desc: 'kintoneの外でデータを処理して書き戻す。定期の一括処理に強い。', cost: '別契約' },
      { n: '3', name: 'プラグイン', desc: 'アプリの設定画面でルールを組む。保存やアクションと同時に動く。', cost: '設定のみ' },
    ]),
  },
  {
    name: 'kintone-app-renkei-rule',
    w: 1000, h: 210,
    el: flowCaptioned(['1 きっかけ\nいつ動かすか', '2 条件\nどんなときに', '3 動かす内容\n何をするか'], C.navy, '例：［承認する］を実行した後に、いつも、在庫アプリの在庫数から明細の数量を引く'),
  },
  {
    name: 'kintone-app-renkei-stock-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['受注で\n［承認する］', '在庫アプリで\n同じ商品を探す', '明細の行ごとに\n在庫数から引く', '［取消］なら\n同じ数を足す'], C.navy, '承認と同時に在庫が減る。取り消しのルールも並べておけば、在庫が戻る'),
  },
  {
    name: 'kintone-app-renkei-billing-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['案件で\n［完了にする］', '請求アプリに\nレコードを作る', '顧客・金額・担当\nを写す', '請求番号は\n採番プラグインで'], C.green, '完了にした時点で請求ができる。書き込み先のアプリの採番も同時に当てられる'),
  },
  {
    name: 'kintone-app-renkei-hours-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['案件の一覧で\nボタンを押す', '日報を\n案件番号で集める', '工数を\n合計する', '案件の\n実績工数へ'], C.navy, '絞り込んだ案件の実績工数を、日報からまとめて集計し直す'),
  },
  {
    name: 'kintone-app-renkei-payment-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['入金を\n新規で保存', '請求アプリで\n請求番号を探す', '入金済額に\n入金額を足す', '締めた請求は\nロックで守る'], C.green, '新規作成の保存だけで動かすので、あとから入金を開いて保存しても二重には足さない'),
  },
  {
    name: 'kintone-app-renkei-safety',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: '動かした人の権限で書く', desc: 'その人が編集できないレコードは書き換えない。権限の設計はそのまま効く。', tag: '権限', paid: false },
      { n: '2', name: '書き込む前に試せる', desc: '今あるレコードで、どのルールが何をどこへ書くかを、書き込まずに確かめる。', tag: 'ルールを試す', paid: false },
      { n: '3', name: '失敗は記録して再実行', desc: '書き込めなかったものは理由とともに残り、原因を直してからやり直せる。', tag: '実行の記録', paid: false },
      { n: '4', name: 'CSVで入れた分はあとから流す', desc: '画面を通らずに入ったレコードにも、条件で絞ってルールをまとめて当てる。', tag: 'あとから流す', paid: false },
      { n: '5', name: 'つながりを図で確かめる', desc: 'どのアプリを読み、どこへ書くかを一覧にし、輪になる連鎖は警告する。', tag: '連携の流れ', paid: false },
    ]),
  },
  {
    name: 'kintone-access-rights-layers',
    w: 1000, h: 510,
    el: overview5([
      { n: '1', name: 'スペース', desc: '非公開のスペースは、参加メンバーしか中に入れない。中のアプリも開けない。', tag: 'スペースの設定', paid: false },
      { n: '2', name: 'アプリのアクセス権', desc: 'レコードの閲覧・追加・編集・削除と、アプリの管理をだれに許すか。', tag: 'アプリ単位', paid: false },
      { n: '3', name: 'レコードのアクセス権', desc: '条件に当てはまるレコードだけ、閲覧・編集・削除できる人を絞る。', tag: 'レコード単位', paid: false },
      { n: '4', name: 'フィールドのアクセス権', desc: '単価や評価など、項目ごとに閲覧・編集できる人を決める。', tag: 'フィールド単位', paid: false },
    ], 510),
  },
  {
    name: 'kintone-access-rights-gates',
    w: 1000, h: 210,
    el: flowCaptioned(['スペースに\n入れるか', 'アプリで\nレコード閲覧', 'レコードの\n条件で閲覧', 'フィールドを\n閲覧できるか'], C.navy, 'どこか1つで止まれば見えない。後ろの設定で、前の制限を広げることはできない'),
  },
  {
    name: 'kintone-access-rights-first-match',
    w: 1000, h: 560,
    el: firstMatch('鈴木さん（営業二課。営業部の下の課）', [
      { n: '1', who: '管理者（ユーザー）', perm: 'すべて', state: 'miss' },
      { n: '2', who: '営業一課', perm: '閲覧・追加・編集・削除', state: 'miss' },
      { n: '3', who: '営業部（継承あり）', perm: '閲覧・追加', state: 'hit' },
      { n: '4', who: '営業二課', perm: '閲覧・編集・削除', state: 'skip' },
      { n: '5', who: 'Everyone', perm: '閲覧', state: 'skip' },
    ], '4行目で編集を許しても、先に3行目に当てはまるので、鈴木さんは編集できない'),
  },
  {
    name: 'kintone-access-rights-first-match-fixed',
    w: 1000, h: 560,
    el: firstMatch('鈴木さん（営業二課。営業部の下の課）', [
      { n: '1', who: '管理者（ユーザー）', perm: 'すべて', state: 'miss' },
      { n: '2', who: '営業一課', perm: '閲覧・追加・編集・削除', state: 'miss' },
      { n: '3', who: '営業二課', perm: '閲覧・編集・削除', state: 'hit' },
      { n: '4', who: '営業部（継承あり）', perm: '閲覧・追加', state: 'skip' },
      { n: '5', who: 'Everyone', perm: '閲覧', state: 'skip' },
    ], '狭い組織（課）を上、広い組織（部）を下へ。これで営業二課の行が効く'),
  },
  {
    name: 'kintone-access-rights-record-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['確度Aの\nレコード', '条件1（確度A）に\n当てはまる', '条件1の対象者に\n佐藤さんがいない', '閲覧できない'], '#c0392b', '下にある条件2（すべてのレコード・営業部は閲覧可）は、このレコードでは見られない'),
  },
  {
    name: 'kintone-access-rights-mistakes',
    w: 1000, h: 612,
    el: overview5([
      { n: '1', name: '広い組織の行が上にある', desc: '「営業部（継承あり）」が「営業二課」より上だと、課の行は一度も効かない。', tag: '並び順', paid: true },
      { n: '2', name: '［アクセス権の継承］の付け忘れ', desc: '部の行だけに権限を付けても、継承がなければ課の人には効かない。', tag: '継承', paid: true },
      { n: '3', name: '条件の対象者に入れ忘れ', desc: '上の条件に当てはまったレコードは、その条件に書いた人しか見られない。', tag: 'レコード', paid: true },
      { n: '4', name: '「すべてのレコード」が上にある', desc: 'すべてのレコードが当てはまるので、それより下の条件は評価されない。', tag: 'レコード', paid: true },
      { n: '5', name: 'Everyone の権限が初期のまま', desc: '作った直後のアプリは、Everyone が閲覧・追加・編集・削除できる。', tag: 'Everyone', paid: true },
    ], 612),
  },
  {
    name: 'kintone-access-rights-check-methods',
    w: 1000, h: 400,
    el: overview5([
      { n: '1', name: '確認用のアカウントでログインし直す', desc: '権限ごとにアカウントを用意する。確実だが、手間とライセンスがかかる。', tag: '手間がかかる', paid: true },
      { n: '2', name: 'アクセス可能なユーザー数（標準）', desc: '共通管理者がアプリの一覧で人数を見る。誰が何をできるかは分からない。', tag: '人数だけ', paid: true },
      { n: '3', name: 'アクセス権チェッカー', desc: '指定した人の画面を管理者のまま再現し、効いている設定の行まで示す。', tag: 'プラグイン', paid: false },
    ], 400),
  },
  {
    name: 'kintone-yuubin-bangou-jusho-overview',
    w: 1000, h: 400,
    el: overview5([
      { n: '1', name: 'ルックアップ＋郵便番号マスタ', desc: '日本郵便のデータをアプリに入れ、標準のルックアップで引く。', tag: '標準・無料', paid: false },
      { n: '2', name: 'JavaScript＋郵便番号API', desc: '入力に合わせて外部APIに問い合わせ、住所の欄に書き込む。', tag: '開発が必要', paid: true },
      { n: '3', name: 'プラグイン', desc: '郵便番号を入れるだけで自動入力。逆引きや地図も設定だけで。', tag: '設定だけ', paid: false },
    ], 400),
  },
  {
    name: 'kintone-yuubin-bangou-jusho-lookup-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['日本郵便の\nCSVを入手', '10万行以下に\n分けて読み込む', '郵便番号\nマスタアプリ', 'ルックアップで\n［取得］'], C.navy, '約12万件あるので、CSVの読み込みは2回に分ける（1回10万件まで）'),
  },
  {
    name: 'kintone-yuubin-bangou-jusho-api-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['郵便番号を\n入力', 'changeイベント\nで検知', '郵便番号APIに\n問い合わせ', '住所の欄に\n書き込む'], C.green, '問い合わせは非同期。取得後に kintone.app.record.set で書き込む'),
  },
  {
    name: 'kintone-yuubin-bangou-jusho-overwrite',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: '合う住所なら残す', desc: '郵便番号と同じ地域の住所が入っていれば触らない。番地や建物名はそのまま。' },
      { title: '常に上書きする', desc: '郵便番号を入れ直すたびに町名までの住所に戻り、手で足した番地が消える。' }
    ),
  },
  {
    name: 'kintone-yuubin-bangou-jusho-pitfalls',
    w: 1000, h: 596,
    el: overview5([
      { n: '1', name: 'ハイフンの有無がそろわない', desc: 'マスタが「1000001」で入力が「100-0001」だと、ルックアップで一致しない。', tag: 'ルックアップ', paid: true },
      { n: '2', name: '1つの郵便番号に町域が複数', desc: '同じ番号に複数の町名がある地域がある。候補から選ぶ前提で設計する。', tag: '全方式', paid: true },
      { n: '3', name: '「以下に掲載がない場合」', desc: '町域が決まらない番号では、この文言が町名の位置に入っている。', tag: 'マスタ', paid: true },
      { n: '4', name: 'Excelで開くと先頭の0が消える', desc: '「0600042」が「600042」になる。CSVは文字列のまま扱う。', tag: 'マスタ', paid: true },
      { n: '5', name: '新しい郵便番号に追いつかない', desc: '日本郵便のデータは毎月更新。マスタは入れ直さないと古くなる。', tag: 'マスタ', paid: true },
    ]),
  },
  {
    name: 'kintone-juufuku-check-overview',
    w: 1000, h: 400,
    el: overview5([
      { n: '1', name: '重複チェック用の欄に手で入力する', desc: '項目をつないだ値を1つの欄に入れ、「値の重複を禁止する」で止める。', tag: '標準・手入力', paid: true },
      { n: '2', name: '自動計算でつなぎ、グラフで探す', desc: '項目を自動でつなぎ、同じ値が2件以上あるものを表のグラフで見つける。', tag: '標準・後から発見', paid: true },
      { n: '3', name: 'プラグインで組み合わせを確かめる', desc: 'キーの項目を選ぶだけ。入力中に知らせ、保存するときに確認を出す。', tag: '保存前に防ぐ', paid: false },
    ], 400),
  },
  {
    name: 'kintone-juufuku-check-key-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['訪問日・訪問先・\n時間帯を入力', '自動計算で\n1つの値につなぐ', '表のグラフで\n値ごとに数える', '2件以上なら\n重複'], C.navy, '保存は止まらない。登録したあとに重複を見つけるための仕組み'),
  },
  {
    name: 'kintone-juufuku-check-pitfalls',
    w: 1000, h: 633,
    el: overview5([
      { n: '1', name: 'すでに重複したデータがある', desc: '重複が残っているフィールドには「値の重複を禁止する」を設定できない。', tag: '標準', paid: true },
      { n: '2', name: '登録済みのレコードはキーが空', desc: '自動計算の欄をあとから足しても、保存し直すまで値が入らない。', tag: '自動計算', paid: true },
      { n: '3', name: 'レコードの再利用で同じ値が残る', desc: '日付や担当者もコピーされ、直し忘れるとそのまま二重登録になる。', tag: '再利用', paid: true },
      { n: '4', name: 'CSV読み込みとAPI', desc: 'プラグインの確認は画面での入力だけ。読み込んだ分はグラフで確かめる。', tag: 'プラグイン', paid: true },
      { n: '5', name: '表記ゆれは別の値になる', desc: '全角と半角、大文字と小文字、スペースの有無が違うと重複にならない。', tag: '全方式', paid: true },
    ], 633),
  },
  {
    name: 'kintone-getsumatsu-eigyoubi-overview',
    w: 1000, h: 400,
    el: overview5([
      { n: '1', name: '標準の計算式で出す', desc: 'N日後と月末まで。祝日は除けず、計算結果は手で直せない。', tag: '標準・自動', paid: true },
      { n: '2', name: '候補ボタンで入れる（日付入力アシスト）', desc: '先月末・翌月末・3営業日後など。祝日と会社休日を除いて数える。', tag: 'ワンクリック', paid: false },
      { n: '3', name: '自動で入れる（経過計算アシスト）', desc: '開始日を入れると、同じ月や翌月の末日が終了日に入る。', tag: '末日を自動入力', paid: false },
    ], 400),
  },
  {
    name: 'kintone-getsumatsu-eigyoubi-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['基準：請求日\n11月20日', '月：翌月\n12月20日', '日：末日\n12月31日', '前の営業日\n12月28日'], C.navy, '12月29日から31日を会社休日に登録している場合（2026年の例）'),
  },
  {
    name: 'kintone-getsumatsu-eigyoubi-pitfalls',
    w: 1000, h: 633,
    el: overview5([
      { n: '1', name: '候補の日付は押したときだけ入る', desc: '保存時やCSV読み込みでは計算しない。基準の日付を直したら押し直す。', tag: '日付入力アシスト', paid: true },
      { n: '2', name: '祝日データには対象の年がある', desc: '同梱は2020年から2035年まで。会社休日は毎年自分で登録する。', tag: '日付入力アシスト', paid: true },
      { n: '3', name: 'モバイルで使える範囲が違う', desc: '日付入力アシストはメニューだけ。経過計算アシストは対応していない。', tag: 'モバイル', paid: true },
      { n: '4', name: '「稼働日」は土日だけを除く', desc: '経過計算アシストの稼働日の日数は、祝日と会社休日を含めて数える。', tag: '経過計算アシスト', paid: true },
      { n: '5', name: 'ボタンで入れた日付では自動入力が動かない', desc: 'ほかのプラグインやルックアップが入れた開始日では計算されない。', tag: '組み合わせ', paid: true },
    ], 633),
  },
  {
    name: 'kintone-douji-henshuu-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['Aさんが\n編集画面を開く', 'Bさんも\n同じ画面を開く', 'Bさんが\n先に保存', 'Aさんは\n保存できない'], C.navy, '先に開いた人ではなく、先に保存した人の内容が残る'),
  },
  {
    name: 'kintone-douji-henshuu-overview',
    w: 1000, h: 633,
    el: overview5([
      { n: '1', name: 'Kintone標準の更新のお知らせ', desc: '古い内容での上書きは防げる。気づけるのは相手が保存したあと。', tag: '保存されたあと', paid: true },
      { n: '2', name: '足あと「編集中のお知らせ」', desc: '誰がいつから編集しているかを、書き始める前に知らせる。', tag: '編集を始める前', paid: false },
      { n: '3', name: '自動保存アシスト', desc: '操作が途切れたら保存して、編集画面の開きっぱなしを減らす。', tag: '席を外したとき', paid: false },
      { n: '4', name: 'シート編集', desc: 'ほかの人が更新済みなら上書きせずに警告。入力した値は残る。', tag: '一覧で編集', paid: false },
      { n: '5', name: 'レコードロック', desc: '承認後などの条件で編集を止める。編集中かどうかは見ていない。', tag: '確定したあと', paid: false },
    ], 633),
  },
  {
    name: 'kintone-douji-henshuu-pitfalls',
    w: 1000, h: 633,
    el: overview5([
      { n: '1', name: 'お知らせだけで、編集は止めない', desc: '帯が出ていても編集も保存もできる。声をかける約束を決めておく。', tag: '運用', paid: true },
      { n: '2', name: '急に閉じると、しばらく残る', desc: 'ブラウザの強制終了などでは、最大4分ほど表示が残ることがある。', tag: '表示', paid: true },
      { n: '3', name: '「記録しない人」の編集は知らせない', desc: '「足あとを見られる人」を指定したときは、その人だけに表示する。', tag: '設定', paid: true },
      { n: '4', name: 'ほかのプラグインやAPIの更新は対象外', desc: '知らせるのは、人が編集画面か一覧のその場編集を開いているとき。', tag: '対象', paid: true },
      { n: '5', name: '足あと管理アプリと対応コース', desc: '記録用のアプリを最初に作る。スタンダードコース以上が必要。', tag: '準備', paid: true },
    ], 633),
  },
  {
    name: 'kintone-settei-copy-flow',
    w: 1000, h: 210,
    el: flowCaptioned(['手順1\nフィールドをそろえる', '手順2\nプラグイン設定をコピー', '手順3\n見え方を確かめる'], C.navy, 'プラグインの設定はフィールドコードを頼りに動くので、フィールドが先'),
  },
  {
    name: 'kintone-settei-copy-standard',
    w: 1000, h: 300,
    el: contrastPanel(
      { title: '新しいアプリを作るとき', desc: 'アプリの再利用とテンプレートが使える。フォームや一覧は引き継がれるが、プラグインの設定は入れ直す。' },
      { title: '稼働中のアプリへ足すとき', desc: 'ほかのアプリのフィールドは複製できない。プラグインの設定も、アプリごとに設定画面で入力する。' },
    ),
  },
  {
    name: 'kintone-settei-copy-pitfalls',
    w: 1000, h: 633,
    el: overview5([
      { n: '1', name: 'フィールドコードが違う', desc: 'フィールド名が同じでも、コードが違うとプラグインの設定は効かない。', tag: 'コピーの前', paid: true },
      { n: '2', name: '［アプリを更新］を押し忘れる', desc: '設定画面では正しく見えても、運用中のアプリには反映されていない。', tag: 'コピーのあと', paid: true },
      { n: '3', name: 'APIキーを入れ直していない', desc: '設定とは別に保存される情報は写らない。コピー先で入力する。', tag: 'コピーのあと', paid: true },
      { n: '4', name: '絞っていたフィールドが全員に見える', desc: 'フィールドのアクセス権は写らない。更新の前に設定しておく。', tag: '更新の前', paid: true },
      { n: '5', name: 'コピー先だけの設定が消える', desc: 'プラグインの設定は置き換わる。必要なら控えから元に戻せる。', tag: 'コピーの前', paid: true },
    ], 633),
  },
];

// The bundled Noto Sans JP WOFF is a subset without arrows and similar symbols;
// satori silently renders them as tofu boxes. Fail the build instead of shipping that.
const UNSUPPORTED = /[←-⇿⤀-⥿⇐-⇙➜➡]/;
for (const f of FIGURES) {
  const text = JSON.stringify(f.el);
  const hit = text.match(UNSUPPORTED);
  if (hit) {
    console.error(`図版 ${f.name} に、同梱フォントに無い文字「${hit[0]}」（U+${hit[0].codePointAt(0).toString(16).toUpperCase()}）が含まれています。豆腐（□）になるので、言葉に置き換えてください。`);
    process.exit(1);
  }
}

const only = process.argv[2];
for (const f of FIGURES) {
  if (only && !f.name.includes(only)) continue;
  await render(f.el, f.w, f.h, f.name);
}
console.log('完了');
