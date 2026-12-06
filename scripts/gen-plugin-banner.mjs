#!/usr/bin/env node
/**
 * プラグイン製品バナー（1200x630）を生成する。
 *
 * 既存バナー（card-board / record-recovery など）と同じ意匠に揃える：
 *   ティールの斜めグラデ ＋ 左上の金色ストライプ ＋ 右下の金色ハニカム
 *   ＋ プラグインアイコン ＋ キャッチコピー ＋ 製品名 ＋ 3点訴求 ＋ KIZUNA ロゴ
 *
 * 使い方:
 *   node scripts/gen-plugin-banner.mjs chat-notify
 *
 * 新しいプラグインを足すときは BANNERS に定義を追加する。
 * アイコンは public/images/<slug>-icon.png を使う（無ければ iconSrc を指定）。
 */
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'public', 'images');

const W = 1200, H = 630;
const FONT = "'Noto Sans JP', 'Yu Gothic UI', 'Yu Gothic', Meiryo, sans-serif";
const CYAN = '#3fd8e8';
const GOLD = '#c9a961';

/** 定義。iconSide は 'left' | 'right'（既存バナーも左右どちらもある）。 */
const BANNERS = {
  'admin-assist': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-admin-assist/kw-admin-assist_icon512.png',
    iconSide: 'right',
    catch: ['組織変更のあとの、', '作業者の外れを', '見つける。'],
    name: '管理者アシスト for kintone',
    nameSize: 40,
    bullets: [
      ['組織図とプロセスの', 'フロー図', 'を1画面で'],
      ['作業者の', '設定チェック', 'で外れを洗い出す'],
      ['記録した', '過去と今', 'を比べる']
    ]
  },
  'due-alert': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-due-alert/kw-due-alert_icon512.png',
    iconSide: 'right',
    catch: ['通知を増やさず、', '期限に気づける。'],
    name: '期限アラート for kintone',
    nameSize: 44,
    bullets: [
      ['一覧の', '色と目印', 'で期限を知らせる'],
      ['超過・今日・', '件数の帯', 'で押して絞る'],
      ['詳細画面の', 'お知らせ', 'と期限タブ']
    ]
  },
  // ★ drive-connect は 2026-08-28 に手動バナー（Gemini生成）へ差し替え済み。
  //    このスクリプトを実行すると public/images/drive-connect-banner.png を上書きしてしまうため、
  //    定義を無効化してある。作り直す場合は手動バナーを退避してから戻すこと。
  '_drive-connect_DISABLED': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-drive-connect/icon_512_kizuna.png',
    iconSide: 'right',
    catch: ['添付は、ドライブへ。', 'kintone にはリンクだけ。'],
    name: 'ドライブ連携 for kintone',
    nameSize: 42,
    bullets: [
      ['保存すると', 'Google ドライブへ自動転送', ''],
      ['レコードごとの', 'フォルダを自動生成', ''],
      ['転送後は', 'kintone から削除', 'して容量を節約']
    ]
  },
  'record-acl-assist': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-record-acl-assist/file-user_512.png',
    iconSide: 'right',
    catch: ['レコードの内容に合わせて、', '見られる組織・人を', '自動で設定。'],
    name: 'レコード権限アシスト for kintone',
    nameSize: 36,
    bullets: [
      ['関わる組織が複数でも', '全員が見られる', ''],
      ['上の組織にも', '自動で見せる', ''],
      ['内容が変われば', '見られる人も自動で変わる', '']
    ]
  },
  // ★ box-connect は 2026-10-23 に手動バナー（Gemini生成）へ差し替え済み。実行すると上書きされるため無効化。
  '_box-connect_DISABLED': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-box-connect/icon_800.png',
    iconSide: 'right',
    catch: ['添付は、Box へ。', 'kintone にはリンクだけ。'],
    name: 'Box連携 for kintone',
    nameSize: 46,
    bullets: [
      ['添付ファイルを', 'Box へ転送', ''],
      ['レコードごとの', 'フォルダを自動生成', ''],
      ['転送後の', 'kintone 側削除', 'も選べる']
    ]
  },
  'chat-notify': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-chat-notify/kw-chat-notify_icon_512.png',
    iconSide: 'left',
    catch: ['気づかれない更新を、', 'なくす。'],
    name: 'チャット通知 for kintone',
    // [前半(白), 強調(シアン), 後半(白)]
    bullets: [
      ['', 'Slack・Teams・Google Chat', ''],
      ['条件で絞って', '自動通知', ''],
      ['中継サーバー', '不要', '']
    ]
  },
  'barcode-assist': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-barcode-assist/kw-barcode-assist_icon_512.png',
    iconSide: 'right',
    catch: ['かざすだけで、', '台帳がそろう。'],
    name: 'バーコードアシスト for kintone',
    nameSize: 42,
    bullets: [
      ['スマホのカメラで', '読む・探す', ''],
      ['予定と実績を', '照合', ''],
      ['コード生成〜', 'A4ラベル印刷', '']
    ]
  },
  'lottery-roulette': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-lottery-roulette/kw-lottery-roulette_ticket-star_512.png',
    iconSide: 'right',
    catch: ['kintone に、', '遊び心を。'],
    name: '抽選ルーレット for kintone',
    nameSize: 42,
    bullets: [
      ['担当・当番・区分を', '公平に自動決定', ''],
      ['件数を数えて', '少ない人へ', ''],
      ['ルーレット演出', '9種類', '']
    ]
  },
  'clip-assist': {
    iconSrc: 'SECRET/kintone_plugin_release/kw-clip-assist_release/kw-clip-assist_icon_512.png',
    iconSide: 'right',
    catch: ['貼った先に、', 'ちょうどいい形で。'],
    name: 'コピーアシスト for kintone',
    nameSize: 44,
    bullets: [
      ['一覧の複数レコードを ', '表', ' のままコピー'],
      ['Excel に貼れば ', 'そのまま集計', ' できる'],
      ['フィールド／レコード／明細 ', 'の3単位', '']
    ]
  },
  'file-export': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-file-export/kw-file-export_icon_512.png',
    iconSide: 'right',
    catch: ['解いたら、そのまま', '使える形で。'],
    name: '添付ファイル出力 for kintone',
    nameSize: 45,
    bullets: [
      ['添付ファイルを', 'ZIPで一括', '出力'],
      ['', 'フォルダ階層・ファイル名', 'を指定'],
      ['事前見積り＋', '自動分割', '・中止']
    ]
  },
  'lookup-filter': {
    // iconSrc は必須（冒頭コメントの「無ければ」は実装されていない。205行目で必ず読む）
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-lookup-filter/kw-lookup-filter_512.png',
    iconSide: 'right',
    catch: ['候補は、入力中の', 'レコードが決める。'],
    name: 'ルックアップ絞り込み for kintone',
    nameSize: 38,
    bullets: [
      ['', 'レコードの値', 'で候補を絞る'],
      ['場面ごとに', '絞り方を切り替え', ''],
      ['条件に合わない値は', '保存を中止', '']
    ]
  },
  'free-lookup': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-free-lookup/kw-free-lookup_icon_512.png',
    iconSide: 'right',
    catch: ['ルックアップの「できない」を、', '［取得］ボタンで解決。'],
    name: 'フリールックアップ for kintone',
    nameSize: 38,
    bullets: [
      ['', '同じアプリ', 'の別のレコードから取れる'],
      ['区分ごとに', '参照先アプリを切り替え', ''],
      ['コードが', '重複', 'しても候補から選べる'],
      ['CSV で取り込んでも', '参照エラーなし', '']
    ]
  },
  'lookup-add': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-lookup-add/kw-lookup-add_icon_512.png',
    iconSide: 'left',
    catch: ['候補に無いなら、', 'その場で登録。'],
    name: 'ルックアップ新規登録 for kintone',
    nameSize: 36,
    bullets: [
      ['入力中の画面から', '参照先アプリへ登録', ''],
      ['登録したら', 'そのまま取得', 'まで自動'],
      ['打った文字と', '条件を引き継いで', '入力']
    ]
  },
  'annotation': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-annotation/kw-annotation_icon_512.png',
    iconSide: 'right',
    catch: ['ラベルを置けない場所に、', '説明を貼る。'],
    name: '注釈アシスト for kintone',
    nameSize: 40,
    bullets: [
      ['ボタンの隣・画面の上部へ', '自由に配置', ''],
      ['見せ方は', '常時・ホバー・クリック', ''],
      ['注釈ごとに', '言語を出し分け', '']
    ]
  },
  // ★ footprint は 2026-10-01 に手動バナーへ差し替え済み。実行すると
  //    public/images/footprint-banner.png を上書きしてしまうため、定義を無効化してある。
  '_footprint_DISABLED': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-footprint/kw-footprint_icon_512.png',
    iconSide: 'left',
    catch: ['誰が来て、どこを触ったか。', '一覧でひと目で。'],
    name: '足あと for kintone',
    nameSize: 42,
    bullets: [
      ['一覧に', '閲覧と編集の足あと', ''],
      ['フィールドごとに', '直した人', 'が分かる'],
      ['新しさを', '4段階の濃さ', 'で表示']
    ]
  },
  // ★ quick-filter は 2026-10-11 に手動バナーへ差し替え済み。実行すると
  //    public/images/quick-filter-banner.png を上書きしてしまうため、定義を無効化してある。
  '_quick-filter_DISABLED': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-quick-filter/icon_512.png',
    iconSide: 'right',
    catch: ['値を選ぶだけで、', '一覧が絞れる。'],
    name: 'クイックフィルター for kintone',
    nameSize: 40,
    bullets: [
      ['件数つきの候補から', '選ぶだけ', ''],
      ['複数の窓が', '同時に効く', ''],
      ['テーブル・別アプリの値', 'でも', '絞り込める']
    ]
  },
  // ★ sheets-sync は 2026-09-29 に手動バナーへ差し替え済み。実行すると
  //    public/images/sheets-sync-banner.png を上書きしてしまうため、定義を無効化してある。
  '_sheets-sync_DISABLED': {
    iconSrc: 'SECRET/kintone_plugin_workspace/kw-sheets-sync/kw-sheets-sync_icon_512.png',
    iconSide: 'right',
    catch: ['シートと kintone を、', '双方向に同期する。'],
    name: 'スプレッドシート連携 for kintone',
    nameSize: 36,
    bullets: [
      ['社外の相手は', 'シートのまま入力', ''],
      ['列ごとに', '入力する側を決める', ''],
      ['両方の変更を', '前回の値と比べてそろえる', '']
    ]
  }
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * 左上の金色ストライプ。
 * transform の rotate だと画面外へ逃げやすいので、平行四辺形を直接描いて
 * 左上の三角形にクリップする。
 */
function stripes() {
  const SHIFT = 430;   // 下辺を右へずらす量＝傾き
  let s = '';
  for (let i = 0; i < 8; i++) {
    const top = -300 + i * 58;
    const w = 18;
    s += `<polygon points="${top},-10 ${top + w},-10 ${top + w + SHIFT},640 ${top + SHIFT},640" ` +
      `fill="${GOLD}" opacity="${(0.6 - i * 0.055).toFixed(2)}"/>`;
  }
  return `<clipPath id="tl"><polygon points="0,0 620,0 0,620"/></clipPath>` +
    `<g clip-path="url(#tl)">${s}</g>`;
}

/** 右下の金色ハニカム */
function honeycomb() {
  const hex = (cx, cy, r) => {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 180 * (60 * i - 30);
      pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return `<polygon points="${pts.join(' ')}" fill="none" stroke="${GOLD}" stroke-width="2.4" opacity="0.5"/>`;
  };
  let s = '';
  const r = 46, dx = r * Math.sqrt(3), dy = r * 1.5;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      const cx = 900 + col * dx + (row % 2 ? dx / 2 : 0);
      const cy = 380 + row * dy;
      if (cx < W + 60 && cy < H + 60) s += hex(cx, cy, r);
    }
  }
  return `<g>${s}</g>`;
}

async function build(slug) {
  const cfg = BANNERS[slug];
  if (!cfg) throw new Error('定義がありません: ' + slug);

  const iconSize = 330;
  const iconX = cfg.iconSide === 'left' ? 96 : W - iconSize - 96;
  const iconY = (H - iconSize) / 2;
  const textX = cfg.iconSide === 'left' ? 470 : 72;

  // --- テキスト ---
  let y = 132;
  let text = '';
  cfg.catch.forEach(line => {
    text += `<text x="${textX}" y="${y}" font-family="${FONT}" font-size="52" font-weight="900" fill="#ffffff">${esc(line)}</text>`;
    y += 64;
  });
  y += 22;
  text += `<text x="${textX}" y="${y}" font-family="${FONT}" font-size="${cfg.nameSize || 50}" font-weight="900" fill="${CYAN}">${esc(cfg.name)}</text>`;
  y += 62;
  cfg.bullets.forEach(([a, hi, b]) => {
    text += `<text x="${textX}" y="${y}" font-family="${FONT}" font-size="33" font-weight="700" fill="#ffffff">` +
      `<tspan fill="${CYAN}">・</tspan>${esc(a)}<tspan fill="${CYAN}">${esc(hi)}</tspan>${esc(b)}</text>`;
    y += 48;
  });

  const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#093c4f"/>
      <stop offset="55%" stop-color="#155c69"/>
      <stop offset="100%" stop-color="#35bab6"/>
    </linearGradient>
    <filter id="sh" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="10" stdDeviation="16" flood-color="#000" flood-opacity="0.35"/>
    </filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${stripes()}
  ${honeycomb()}
  ${text}
</svg>`;

  const base = await sharp(Buffer.from(svg)).png().toBuffer();

  // --- アイコン（角丸＋影）---
  const iconPath = path.join(ROOT, cfg.iconSrc);
  const iconRaw = await sharp(iconPath).resize(iconSize, iconSize, { fit: 'cover' }).png().toBuffer();
  const mask = Buffer.from(
    `<svg width="${iconSize}" height="${iconSize}"><rect width="${iconSize}" height="${iconSize}" rx="72" fill="#fff"/></svg>`
  );
  const icon = await sharp(iconRaw)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png().toBuffer();

  // --- KIZUNA ロゴ（白背景の角丸に載せる）---
  const logoBoxW = 232, logoBoxH = 92;
  const logoImg = await sharp(path.join(ROOT, 'public/images/logo.png'))
    .resize({ width: logoBoxW - 28, height: logoBoxH - 24, fit: 'inside' }).png().toBuffer();
  const logoMeta = await sharp(logoImg).metadata();
  const logoBox = await sharp({
    create: { width: logoBoxW, height: logoBoxH, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } }
  })
    .composite([{
      input: logoImg,
      left: Math.round((logoBoxW - logoMeta.width) / 2),
      top: Math.round((logoBoxH - logoMeta.height) / 2)
    }])
    .png().toBuffer();

  const out = path.join(OUT, slug + '-banner.png');
  await sharp(base)
    .composite([
      { input: icon, left: iconX, top: Math.round(iconY) },
      { input: logoBox, left: W - logoBoxW - 40, top: H - logoBoxH - 34 }
    ])
    .png({ compressionLevel: 9 })
    .toFile(out);

  // アイコン（200x200・ランキング/ヒーロー用）も併せて出す
  const iconOut = path.join(OUT, slug + '-icon.png');
  await sharp(iconPath).resize(200, 200, { fit: 'cover' }).png().toFile(iconOut);

  const m = await sharp(out).metadata();
  console.log(`✓ ${slug}-banner.png  ${m.width}×${m.height}`);
  console.log(`✓ ${slug}-icon.png    200×200`);
}

const slug = process.argv[2];
if (!slug) {
  console.log('使い方: node scripts/gen-plugin-banner.mjs <slug>');
  console.log('定義済み: ' + Object.keys(BANNERS).join(', '));
  process.exit(1);
}
await build(slug);
