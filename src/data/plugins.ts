// Single source of truth for Kintone plugins.
// Add a new entry here and the plugins index grid, supporter form, and JSON-LD update automatically.

import type { PluginCategory } from './pluginCategories';

export type PluginStatus = 'available' | 'coming-soon';

export interface Plugin {
  /** Plugin ID matching GAS license master (e.g., 'field-styler'). */
  id: string;
  /**
   * The 32-char plugin ID Kintone assigns, derived deterministically from the
   * plugin's `private.ppk` and fixed for the life of the plugin. Emitted into
   * `versions.json` so the KW Plugin Updater browser extension can match the
   * plugins installed in a Kintone environment against our catalogue.
   *
   * Held here as static data on purpose: the ppk files live in the untracked
   * `SECRET/` directory, so deriving this at build time would fail in CI.
   * Regenerate with the snippet in the extension's design doc (§9.1).
   */
  pluginId?: string;
  /** Display name shown on the grid card heading. */
  name: string;
  /**
   * Value sent in the supporter application form's `pluginName` field
   * (and shown as the select option label). GAS maps this back to `id`.
   */
  formName: string;
  /** English/sub heading shown under `name` on the grid card. */
  subtitle: string;
  /** URL slug. Page lives at `/plugins/<slug>/`. */
  slug: string;
  /** Short description shown on the grid card. */
  description: string;
  /**
   * Purpose categories, 1-3 of them. List the plugin's main purpose first; the
   * order is authoring intent only, since every chip renders identically in its
   * own category colour. All of them are matched by the filter bar on /plugins/.
   * See `pluginCategories.ts` for the list and the assignment rule.
   */
  categories: [PluginCategory, ...PluginCategory[]];
  /** Card image (absolute path under /public). */
  image: string;
  /** Optional WebP version of the card image; when set the grid serves it via <picture> (PNG stays the fallback). */
  imageWebp?: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  status: PluginStatus;
  /**
   * Distribution tier. 'standard' (default) = 無料の「ちょこっとプラグイン」。
   * 'premium' = プレミアムプラグイン（単品販売なし／プレミアム年間サポーターに含む）。
   * Premium plugins live in the separate `premiumPlugins` array so existing
   * consumers of `plugins` (homepage showcase, supporter individual select, etc.)
   * are unaffected.
   * 'pro' = KIZUNA Pro プラグイン（プレミアム年間サポーター＋KIZUNA Pro 拡張パック）。
   * Kept inside `premiumPlugins` because the build tooling and plugin-lint treat that
   * array as "gated products"; pages split them with `proPlugins` / `premiumOnlyPlugins`.
   */
  tier?: 'standard' | 'premium' | 'pro';
  /** Numeric price in JPY for the free badge row. Omit for coming-soon / premium. */
  price?: number;
  /**
   * Short, punchy description for the homepage compact showcase card.
   * Keep to ~50–80 Japanese characters; avoid SEO keyword stuffing.
   */
  cardDescription: string;
  /**
   * Problem statement title shown in bold on the 課題リスト.
   * Phrase as the user's pain (not the solution).
   */
  problemTitle: string;
  /** Problem detail rendered after the em dash on the same item. */
  problemDesc: string;
  /**
   * Picks the entry for the homepage 課題セクション, which shows representative
   * pains only — the full set for every product lives on /plugins/problems/, so
   * that section stops growing with the lineup (it had reached 53 items / 27
   * rows before the split).
   *
   * Keep it at ~9 entries, three per filter-bar group (入力・制御／画面／
   * データ・運用) so the grid reads across all three, and prefer ちょこっと
   * products: the section closes with 「すべて無料のプラグインで解決できます」.
   */
  problemFeatured?: boolean;
  /**
   * Public release date in ISO format (YYYY-MM-DD). Used as the tiebreaker for
   * /plugins/ranking/ when install counts are equal — older releases rank higher.
   * Should match the `pubDate` of the corresponding `plugin-*-release.md` news entry.
   */
  releaseDate?: string;
  /**
   * Plugin version whose feature set `description` / `cardDescription` (and the
   * product page hero copy) already describe. `scripts/check-plugin-summaries.mjs`
   * compares its major.minor with `softwareVersion` in the product page JSON-LD and
   * reports a mismatch, so a feature-adding release cannot ship with a stale summary.
   * Bump it (only) after rewriting the summaries. Patch releases do not need a bump.
   */
  summaryVersion?: string;
  /**
   * Set only when the plugin ITSELF was newly developed because a supporter
   * asked for it. Renders the 「リクエストから誕生」 badge on the grid card, the
   * homepage showcase and the product page, and feeds the count shown on
   * /plugins/ and /plugins/supporter/.
   *
   * Do NOT set it for a plugin that merely gained a feature from a request —
   * those are covered by the UPDATE box on the product page. Keeping the two
   * apart is what makes the badge worth trusting.
   */
  bornFrom?: 'supporter-request';
  /**
   * What this product does together with KIZUNA Bridge (one sentence, plain words).
   * Set only when the PUBLISHED version of the product answers the bridge. Renders the
   * 「ブリッジ連携」 badge and the partner list on /plugins/bridge/.
   * Never name partner companies or describe how the bridge talks to the product.
   */
  bridge?: string;
  /**
   * Set only when the PUBLISHED version shows its screens in Japanese, English and
   * Simplified Chinese (switching on the Kintone user's language). Renders the
   * 「多言語対応」 badge on the product page hero (the lists state it once for all plugins).
   */
  multilingual?: true;
  /**
   * Set only when the PUBLISHED version was tested in an app inside a guest space (main feature,
   * not just the settings screen). Renders the 「ゲストスペース対応」 badge on the product page
   * hero; remaining limits must be written in the notes of that page. Omit when it cannot be
   * installed there (kw-admin-assist needs its log app outside guest spaces).
   */
  guestSpace?: true;
  /**
   * Smartphone support of the PUBLISHED version. 'full' = the main feature works on mobile
   * Kintone; 'partial' = only some features do (the product page must say which). Omit when
   * nothing works there. Renders the 「スマホ対応」/「スマホ一部対応」 badge on the cards.
   */
  mobile?: 'full' | 'partial';
  /**
   * KIZUNA Pro products only: the standalone plugins this Pro product bundles, with the
   * role each one plays inside it. Single source for the 「収録」 list on the Pro page and
   * the 「KIZUNA Pro 版あり」 badge on every bundled product (grid card, product hero,
   * ranking). List only products whose features the Pro ships as-is — partners that are
   * merely called from the Pro (e.g. bulk update from Search Pro) do not belong here.
   */
  bundles?: { id: string; role: string }[];
}

export const plugins: Plugin[] = [
  {
    id: 'kw-field-styler',
    pluginId: 'ipchbdojeajjialmgeebicbdnbfecljh',
    name: 'フィールドスタイラー for Kintone',
    formName: 'フィールドスタイラー for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'field-styler',
    multilingual: true,
    guestSpace: true,
    categories: ['装飾・配色', '表示・編集制御', '自動入力'],
    description:
      '背景色・文字色・フォントサイズ・条件付きスタイル・入力制御など全14機能をノーコードで設定できるプラグイン。フィールド名（見出し）にも背景色・文字色・太字を付けられ、入力担当者が区分けをひと目で見分けられます。チェックボックス・複数選択・リンク欄の値の装飾・プレースホルダー・入力文字種制限、設定のまとめコピー、漢字の読み（ひらがな・カタカナ・ローマ字）の自動入力にも対応。条件付きスタイルは「今月・先月・来月」でも判定でき、塗りつぶしの代わりに丸いラベルなどで表示することもできます。比較値はドロップダウン・チェックボックス・プロセス管理のステータスなどの選択肢から選べ、ステータスの色分けにも対応します。設定画面のプレビューで、詳細画面と追加・編集画面の見え方を確かめながら設定できます。設定ごとに「画面と印刷」の出し分けができ、Kintone の印刷画面にも適用。色の指定欄にはカラーパレットが付き、日本語・英語・中国語（簡体字）の表示に対応。文字数制限・入力文字種制限はサブテーブル内の列にも設定可。',
    image: '/images/field-styler-banner.png',
    imageWebp: '/images/field-styler-banner.webp',
    imageAlt:
      'フィールドスタイラー for Kintone バナー — Kintoneのフィールドを見やすく、わかりやすく',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      '背景色・文字色・文字サイズ・条件付きスタイルなど14機能をノーコード設定。TODAY 基準の日付・今月／先月／来月・プロセス管理のステータスなど最大10件の条件で自動色分け（丸いラベル表示も可）。フィールド名の色付け、読み（ローマ字も）の自動入力、画面と印刷の出し分け、設定画面のプレビューにも対応。',
    problemTitle: 'フィールドの色分け・入力の長さ制限',
    problemDesc: '項目の区分けを見出しの色でひと目で分かるようにしたい。帳票の枠に収まる長さで入力させたい',
    problemFeatured: true,
    releaseDate: '2026-04-16',
    summaryVersion: '2.15.0',
  },
  {
    id: 'kw-conditional-numbering',
    pluginId: 'fjahacomgeimpbmoaophfgmhielmfblp',
    name: '条件分岐自動採番 for Kintone',
    formName: '条件分岐自動採番 for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'kw-conditional-numbering',
    multilingual: true,
    guestSpace: true,
    bridge: 'ブリッジが他のアプリに作った・変えたレコードにも、保存したときと同じように採番します。',
    categories: ['自動入力', '一括処理', '入力チェック'],
    description:
      '部署・担当者などフィールドの値で採番ルールを自動で切り替えるプラグイン。商品IDごとに001から振る枝番、最大3フィールドの同時採番、条件別の連番、CSVインポート後の一括採番、重複番号の振り直し、次に振られる連番の確認、日付パーツの基準日の指定と4桁の年（YYYY）の書式、条件を満たしたときの発番、ルックアップ新規登録からの採番、アクセス権で一部しか見られない人が保存してもアプリ全体の最大値から採番する読み込み範囲の選択、アプリの動作テストで本番と重ならない番号を振る設定に対応します。日本語・英語・中国語（簡体字）に対応。',
    image: '/images/conditional-numbering-banner.png',
    imageAlt:
      '条件分岐自動採番プラグイン — フィールドの条件に応じて採番ルールを自動切替',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      '条件に応じて採番ルールを自動切替。商品IDごとの枝番（PRD-00001-001）・最大3フィールド同時採番・CSV一括採番・重複番号の振り直し・次に振られる連番の確認・日付フィールドを基準にした日付パーツ・4桁の年（YYYY）の日付書式・条件を満たしたときの発番・アクセス権で一部しか見られない人が保存してもアプリ全体の最大値から採番する設定・アプリの動作テストで本番と重ならない番号を振る設定に対応。',
    problemTitle: '採番ルールを条件で切り替え、枝番も自動で振りたい',
    problemDesc: '商品IDごとの -001 連番やCSVインポート後の一括採番も自動化したい。移行後にどこから続くかの確認や、保存した日と別の日付での番号づくりや、受付日が入ってからの発番や、アクセス権で見られないレコードとの番号の重なりへの対応も必要',
    releaseDate: '2026-04-18',
    summaryVersion: '2.8.0',
  },
  {
    id: 'kw-form-deco',
    pluginId: 'mjilkibkkpekdmdoebgbnailkkphaaeo',
    name: 'FormDeco for Kintone',
    formName: 'FormDeco for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'form-deco',
    multilingual: true,
    guestSpace: true,
    categories: ['装飾・配色'],
    description:
      'レコード詳細画面の罫線スタイルと、スペースフィールドの装飾（背景色・テキスト・画像・コールアウト・リンク／ボタン）をノーコードで設定するプラグイン。折りたたみ見出し・上部に固定・改ページ、画面と印刷の出し分け、カラーパレット、日本語・英語・中国語（簡体字）に対応。',
    image: '/images/form-deco-banner.png',
    imageAlt:
      'FormDecoプラグイン — 罫線とスペースフィールドの装飾サンプル',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      '詳細画面の罫線と、スペースの装飾（背景色・テキスト・画像・コールアウト・リンク／ボタン）をノーコードで設定。折りたたみ見出し・上部に固定・改ページ、画面と印刷の出し分け、カラーパレットにも対応します。',
    problemTitle: 'レコード詳細画面の見た目を整えたい',
    problemDesc: '罫線やスペース要素を JavaScript なしで装飾したい',
    releaseDate: '2026-04-18',
    summaryVersion: '1.2.0',
  },
  {
    id: 'kw-lookup-suggest',
    mobile: 'full',
    pluginId: 'lepnkidknipkkicliackimcjphfnicaj',
    name: 'ルックアップサジェスト for Kintone',
    formName: 'ルックアップサジェスト for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'lookup-suggest',
    multilingual: true,
    guestSpace: true,
    categories: ['自動入力'],
    description:
      'ルックアップに、入力中の候補をその場で表示するライブサジェスト機能を追加するプラグイン。別画面に切り替える手間がなくなり、候補は ↓↑ と Enter キーだけで選べ、複数フィールドの横断検索で同名顧客の取り違えも防げます。候補の項目と並びは Kintone のルックアップの設定どおりで、選択肢・数値・ユーザーなど文字列以外でも探せます。品番や区切りの無い英数字のコードを途中まで入れても絞り込め、ルックアップ絞り込みと併用すれば候補をレコードの値で限定できます。候補に出る数値や日時は、参照先のフィールドの設定どおりに表示します。最大表示件数は 1〜500 件まで設定できます。参照先に名前が重なるレコードがあって値を取得できなかったときは、Kintone の選択画面を自動で開きます。候補の文字の大きさと太字にする項目も選べます。サブテーブル内・スマホ対応。',
    image: '/images/lookup-suggest-banner.png',
    imageAlt:
      'ルックアップサジェストプラグイン — 入力中に候補リストを表示し、画面遷移なしで取得完結',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      'ルックアップへの入力中に候補を表示。↓↑・Enter キーだけで選べて、画面遷移なしで取得まで完結。候補の項目と並びは Kintone の設定どおりで、選択肢・数値・ユーザーなども検索可。ルックアップ絞り込みと併用で候補をレコードの値で限定。値を取得できなかったときは案内を表示。候補の文字の大きさも選べる。サブテーブル内・スマホ対応。',
    problemTitle: 'ルックアップ入力を高速化',
    problemDesc: '入力中に候補表示でクリック数を減らしたい',
    problemFeatured: true,
    releaseDate: '2026-04-18',
    summaryVersion: '3.9.0',
  },
  {
    id: 'kw-quick-search',
    pluginId: 'pijepbcgdjdeaidfoompdabcfnpcapnl',
    name: 'クイックサーチ for Kintone',
    formName: 'クイックサーチ for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'quick-search',
    multilingual: true,
    guestSpace: true,
    categories: ['検索・閲覧'],
    description:
      '一覧画面のフィルター/ソートアイコン横にインライン検索バーを追加するプラグイン。AND/OR切替・複数キーワードで複数フィールドを横断検索でき、「"商品A 赤"」の語句検索と「=」の完全一致、関連レコード一覧の案件名・担当者名の検索にも対応。書き方は「?」ボタンで確認でき、期間絞り込み（対象の日付フィールドは好きな順に並べ替え可）も使えます。検索窓の大きさも選べます。ユーザー選択・組織選択・グループ選択・作成者・更新者の欄も、名前やコードで検索できます。添付ファイルの欄は、ファイル名の一部で検索できます（文字を読み取れるPDFなどは中身の文字でも該当）。表示は日本語・英語・中国語（簡体字）に対応します。',
    image: '/images/quick-search-banner.png',
    imageAlt:
      'クイックサーチプラグイン — 一覧画面のツールバー横にインライン検索バーを設置し、複数キーワードでレコードを素早く絞り込み',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      '一覧画面にインライン検索バーを設置。AND/OR切替・複数キーワードの横断検索に加え、語句検索・完全一致、関連レコード一覧の項目の検索、期間絞り込み（対象の日付フィールドの並べ替え）、検索窓の大きさの変更、ユーザー・組織・グループの名前での検索、添付ファイルのファイル名での検索に対応。',
    problemTitle: '複数フィールドを横断検索',
    problemDesc: '標準の絞り込みパネルでは操作が面倒。「商品A 赤」のような語句や完全一致で探せない。関連レコードの案件名や担当者名、ユーザー選択の欄の名前や、添付ファイルのファイル名からも、元のレコードを探せない',
    releaseDate: '2026-05-03',
    summaryVersion: '1.9.1',
  },
  {
    id: 'kw-file-icon-marker',
    pluginId: 'klagkokfidjdnmkigkflfimijfjnfhja',
    name: '添付ファイルアイコン表示 for Kintone',
    formName: '添付ファイルアイコン表示 for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'file-icon-marker',
    categories: ['検索・閲覧', '一覧表示'],
    description:
      '一覧画面で添付ファイルの有無・種別・件数をアイコンで可視化するプラグイン。PDF/Excel/画像など28種類の拡張子別アイコンと件数バッジを表示し、レコード詳細を開かずに、どんなファイルが付いているかをひと目で把握できます。',
    image: '/images/file-icon-marker-banner.png',
    imageAlt:
      '添付ファイルアイコン表示プラグイン — 一覧画面に拡張子別アイコンと件数バッジを表示し、添付ファイルの有無と種類をひと目で判別',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      '一覧画面で添付ファイルの有無・種別・件数をアイコンで表示。PDF・Excel・画像など28種類の拡張子別アイコンと件数バッジで、レコードを開かずに、どんなファイルが付いているかをひと目で把握できます。',
    problemTitle: '添付ファイルの中身が一覧で分からない',
    problemDesc: '詳細画面を毎回開いて確認している',
    releaseDate: '2026-05-03',
    summaryVersion: '1.1.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-quick-side-view',
    pluginId: 'bjbbhhmdogglkcijefmglmkdjmajlglb',
    name: 'クイックサイドビュー for Kintone',
    formName: 'クイックサイドビュー for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'quick-side-view',
    categories: ['検索・閲覧', '一覧表示'],
    description:
      '一覧画面で行をクリックすると右側にサイドバーが開き、レコードの詳細を表示するプラグイン。詳細画面へ遷移せず一覧のビューを保ったまま、最大5件を並べて閲覧・編集でき、レコード同士の比較や並行作業がスムーズになります。',
    image: '/images/quick-side-view-banner.png',
    imageAlt:
      'クイックサイドビュープラグイン — 一覧画面で行をクリックすると右側サイドバーが開き、最大5件のレコードを並べて閲覧・編集',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      '一覧で行をクリックすると右側にサイドバーが開き、レコードの詳細を表示・編集できます。詳細画面へ移らず一覧のビューを保ったまま、最大5件を並べて見比べられるので、レコード同士の比較や並行作業がはかどります。',
    problemTitle: '詳細画面と一覧の往復が多い',
    problemDesc: '内容確認のたびに開いて戻るのが面倒・複数レコードの比較もしづらい',
    releaseDate: '2026-04-18',
    summaryVersion: '1.1.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-record-lock',
    mobile: 'full',
    pluginId: 'maeelgojcoehjhfflbghhfkfbgkaljmb',
    name: 'レコードロック for Kintone',
    formName: 'レコードロック for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'record-lock',
    multilingual: true,
    guestSpace: true,
    bridge: 'ブリッジが他のアプリのレコードを変える前に、ロックを確かめます。ロック中のレコード・欄は書きません。',
    categories: ['表示・編集制御'],
    description:
      'ステータス・日付・フィールド値などの条件を満たすレコードを自動でロック。ロック設定を複数作れ、ステータスごとに入力できる人と欄を変えられます。範囲はレコード全体・選んだ欄だけ・選んだ欄以外すべて。本人捺印のロック、ロックアイコンの選択、除外ユーザー（除外された人にもロック中を表示できる）、ロック中は変更履歴から戻せない、スマホにも対応。',
    image: '/images/record-lock-banner.png',
    imageAlt:
      'レコードロックプラグイン — 条件を満たすKintoneレコードを自動ロックして編集を制限',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      '条件を満たすレコードを自動ロック。ステータスごとにロック設定を分けて、入力できる人と欄を変えられる。ロックのアイコンも設定ごとに選べ、除外された人にもロック中を表示でき、変更履歴からも戻せない。スマホ・本人捺印にも対応。',
    problemTitle: '受注済みレコードの編集を防ぎ、段階ごとに入力者を限定したい',
    problemDesc: '受注済み・完了したレコードの編集を防ぎ、承認や工程の段階ごとに、担当者だけが担当の欄を入力できるようにしたい',
    releaseDate: '2026-05-16',
    summaryVersion: '1.5.0',
  },
  {
    id: 'kw-field-comment',
    pluginId: 'oenlpfgidpcoicjkfpoehcamkdoijjkc',
    name: 'フィールドコメント for Kintone',
    formName: 'フィールドコメント for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'field-comment',
    multilingual: true,
    guestSpace: true,
    categories: ['入力チェック', '画面レイアウト'],
    description:
      'フィールド名やグループの見出し、フォームのラベルの横にヘルプアイコンや常時表示のコメントを追加するプラグイン。ホバー／クリック／常時表示の3モードで、編集・新規作成画面にも表示。見出しに1つ付ければ、まとまった項目の説明も1か所で伝えられます。テーブルの名前や列見出しにも付けられます。色の欄はマイカラーを登録できるカラーパレット付きで、画面表示は日本語・英語・中国語（簡体字）に対応。',
    image: '/images/field-comment-banner.png',
    imageAlt:
      'フィールドコメントプラグイン — Kintoneのフィールド名横にヘルプアイコンや常時表示コメントを追加。ホバー・クリック・常時表示の3モード対応',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      'フィールド名・グループの見出し・ラベルの横に、ヘルプアイコンや常時表示のコメントを追加。ホバー／クリック／常時表示の3モードで、入力ルールを担当者に伝えます。見出しに1つ付ければ、下の項目へまとめて説明できます。テーブルの名前・列見出しにも付けられます。',
    problemTitle: 'フィールドに入力ルールを表示したい',
    problemDesc: 'フィールド名だけでは伝わらないヘルプや注意書きを、欄ごと・見出しごと・テーブルの列ごとに簡単に出したい',
    releaseDate: '2026-05-18',
    summaryVersion: '1.5.0',
  },
  {
    id: 'kw-theme-styler',
    pluginId: 'plgngjmfdelienlgcbmmhblipieglacn',
    name: 'テーマスタイラー for Kintone',
    formName: 'テーマスタイラー for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'theme-styler',
    multilingual: true,
    guestSpace: true,
    categories: ['装飾・配色', '一覧表示'],
    description:
      'アプリのテーマカラーをヘッダー・行・罫線・フォーム背景まで一括で着色。色はアプリ名／レコード詳細画面／明細ヘッダーと場所ごとに指定でき、変わる場所は設定画面のプレビューで確認できます。グループの枠やテーブル名の帯も同じ色に揃い、画面と印刷のどちらに出すかも選べます。タイトル帯には関連アプリ・社内ポータル・外部サイトへのリンクを集約。色の欄にはカラーパレット（マイカラー登録）が付き、設定画面は日本語・英語・中国語（簡体字）に対応。',
    image: '/images/theme-styler-banner.png',
    imageAlt:
      'テーマスタイラープラグイン — Kintone アプリにテーマカラーと、関連アプリ・社内ポータル・外部サイトへのクイックリンクをまとめて配置',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      'アプリのテーマ色をヘッダー・行・罫線・フォーム背景まで1色で統一。アプリ名・詳細画面・明細ヘッダーは場所ごとに色を指定でき、印刷にも反映。タイトル帯には関連アプリや社内ポータルへのリンクを集約できます。',
    problemTitle: '関連アプリ・マニュアル・外部サイトへの行き来が面倒',
    problemDesc: 'タイトル帯にテキストとボタンで最大6個のリンクを集約してワンクリック遷移できるようにしたい',
    releaseDate: '2026-05-22',
    summaryVersion: '1.4.1',
  },
  {
    id: 'kw-address-assist',
    pluginId: 'lipbgmdjanokobonljglfahpfgfodcop',
    name: '住所アシスト for Kintone',
    formName: '住所アシスト for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'address-assist',
    bridge: 'ブリッジが他のアプリに書いたレコードでも、地図のリンクを作り直します。',
    categories: ['自動入力'],
    description:
      '郵便番号から住所、住所から郵便番号を双方向で自動入力し、Googleマップのプレビューをレコード詳細に埋め込み、住所のワンクリックコピーまで行うプラグイン。請求先・配送先など複数の住所セットやサブテーブルの行ごとの入力にも対応し、入力済みの住所を残す設定もあります。住所から地方や独自のエリアを自動で分類し、一覧からまとめて更新することもできます。',
    image: '/images/address-assist-banner.png',
    imageAlt:
      '住所アシスト for Kintone プラグイン — 郵便番号入力で住所自動入力＋レコード詳細画面に Google マップを直接プレビュー表示',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      '郵便番号と住所を双方向で自動入力し、詳細画面に Google マップのプレビューを表示、住所はワンクリックでコピー。請求先・配送先など複数の住所セットやサブテーブルの行にも対応し、入力済みの住所を残す設定も可能。住所から地方や営業エリアを自動で分類できます。',
    problemTitle: '住所入力と地図確認の往復が面倒',
    problemDesc: '郵便番号入力で住所を自動入力し、レコードを開いた瞬間に地図プレビューまで一気に見たい。番地まで入った住所は消したくない。住所から地方や営業エリアを自動で振り分けたい',
    releaseDate: '2026-05-23',
    summaryVersion: '1.5.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-quick-history-view',
    pluginId: 'dpafdongccmbjebcdndfhdeeejhhiodg',
    name: 'クイック履歴ビュー for Kintone',
    formName: 'クイック履歴ビュー for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'quick-history-view',
    categories: ['履歴・復元'],
    description:
      'レコード保存のたびに、いつ・誰が・どのフィールドを何から何に変えたかを自動で記録し、詳細画面に時系列の表形式で表示するプラグイン。テーブルの行の変更・追加・削除も記録でき、「すべて」「新規登録を除く」「書き換えのみ」で表示を切り替えられます。記録対象のフィールド、1レコードあたりの保存件数の上限、表示の色・サイズも設定できます。',
    image: '/images/quick-history-view-banner.png',
    imageAlt:
      'クイック履歴ビュー for Kintone プラグイン — レコードの変更前後をフィールド単位で自動記録し、詳細画面に時系列テーブルで表示',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      '保存のたびに、いつ・誰が・どのフィールドを何から何に変えたかを自動で記録し、詳細画面に時系列の表で表示。テーブルの行の変更・追加・削除も記録し、書き換えた部分だけに表示を切り替えられます。記録するフィールドや保存件数の上限、表示の色・サイズも設定できます。',
    problemTitle: 'いつ誰が何を変えたか分からない',
    problemDesc: 'レコードの変更前後を自動で記録し、詳細画面で時系列の変更履歴テーブルとして見たい。テーブル内の行の変更や、書き換えた部分だけの表示にも対応したい',
    releaseDate: '2026-05-24',
    summaryVersion: '1.2.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-related-record-popup',
    pluginId: 'dailocfmjmnjmobgchjpefnjeaalkmdh',
    name: '関連レコードポップアップ表示 for Kintone',
    formName: '関連レコードポップアップ表示 for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'related-record-popup',
    categories: ['検索・閲覧', '一覧表示'],
    description:
      '一覧画面の各行に置いたアイコンにホバーするだけで、関連レコード一覧をポップアップ表示するプラグイン。詳細画面へ遷移せず関連情報をその場で確認でき、複数の関連一覧はタブで切り替え、件数が多い場合は自動でページネーションされます。',
    image: '/images/related-record-popup-banner.png',
    imageAlt:
      '関連レコードポップアップ表示 for Kintone プラグイン — 一覧画面のアイコンにホバーすると関連レコード一覧をポップアップ表示',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      '一覧画面の各行のアイコンにホバーするだけで、関連レコード一覧をポップアップ表示。詳細画面へ移らずに関連情報をその場で確認できます。複数の関連一覧はタブで切り替え、件数が多いときは自動でページ送り。',
    problemTitle: '関連レコード確認のたびに詳細を開きたくない',
    problemDesc: '一覧画面のままホバーで関連レコードを素早く確認したい',
    releaseDate: '2026-05-29',
    summaryVersion: '1.1.1',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-summary-bar',
    pluginId: 'hinppcebblkimejognfkibmkgpgnfkdc',
    name: '集計サマリーバー for Kintone',
    formName: '集計サマリーバー for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'summary-bar',
    multilingual: true,
    guestSpace: true,
    categories: ['集計・計算', '一覧表示'],
    description:
      '一覧画面のヘッダーに、合計・平均・最大・最小・件数の集計カードを並べて表示するプラグイン。絞り込みに連動して即時に再集計し、勤務時間などの時間も「〇時間〇分」で集計できます。カードごとの条件集計では、「本日以前」「本日より後」のように開いた日を基準に絞り込めるほか、「が空」「が空でない」も条件にできます。集計値の小数桁と丸め方（四捨五入・切り捨て・切り上げ）もカードごとに選べます。集計値による条件付きの色分けにも対応。カードごとの配色の上書きには、マイカラーが使えます。',
    image: '/images/summary-bar-banner.png',
    imageAlt:
      '集計サマリーバー for Kintone プラグイン — レコード一覧のヘッダーに合計・平均・件数などの集計カードを並べて表示',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      '一覧のヘッダーに合計・平均・最大・最小・件数の集計カードを表示。絞り込みに連動して即時に再集計し、勤務時間などは「〇時間〇分」で集計。カードごとの条件集計（「本日以前」「本日より後」など開いた日が基準の期間や、「が空」も可）と、小数桁・丸め方の指定、集計値による条件付きの色分けにも対応。',
    problemTitle: '絞り込んだ一覧の合計や件数をすぐ見たい',
    problemDesc: 'グラフ画面に移動せず、一覧の上でそのまま集計を確認したい。勤務時間などの時間も「〇時間〇分」で合計したい',
    problemFeatured: true,
    releaseDate: '2026-05-30',
    summaryVersion: '3.0.0',
  },
  {
    id: 'kw-csv-export',
    pluginId: 'gpaobgkbgmcminhdgobmkbagigjaniac',
    name: 'かんたんCSV出力 for Kintone',
    formName: 'かんたんCSV出力 for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'csv-export',
    categories: ['出力・帳票'],
    description:
      '絞り込み結果を用途別テンプレート（列・ヘッダー名・文字コード・条件）でワンクリックCSV出力。一覧で並べ替えた順や指定した項目順で出せ、関連レコード一覧の内容・明細の行展開・最大500列に対応。テンプレートごとに出力できる人を限定でき、日付・日時をExcelで桁を保って出すこともできます。Shift-JIS/UTF-8で文字化けも防止。',
    image: '/images/csv-export-banner.png',
    imageAlt:
      'かんたんCSV出力 for Kintone プラグイン — レコード一覧の絞り込み結果を用途別テンプレートでワンクリックCSV出力',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      '一覧の絞り込み結果を用途別テンプレートでワンクリックCSV出力。並べ替えた順や指定した項目順で出せ、関連レコード一覧の内容も出力できます。テンプレートごとに出力できる人を限定でき、Excel で日付の桁も保てます。',
    problemTitle: 'いつものフォーマットでCSVを書き出したい',
    problemDesc: '毎回フィールドを選び直さず、絞り込んで並べ替えた結果を、関連レコードの内容も含めてテンプレートで一発出力したい',
    problemFeatured: true,
    releaseDate: '2026-06-03',
    multilingual: true,
    guestSpace: true,
    summaryVersion: '1.8.0',
  },
  {
    id: 'kw-quick-tab',
    pluginId: 'igbhhoaagcgmedbjefcofckpgdgdjiac',
    name: 'クイックタブ for Kintone',
    formName: 'クイックタブ for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'quick-tab',
    categories: ['画面レイアウト'],
    description:
      '項目数の多いレコードの詳細・作成・編集画面を、フォーム上のスペース要素を境界にしてタブへ自動分割するプラグイン。フィールドの手動割当は不要で、全項目を見る「すべて」タブ、必須エラー時のタブ自動追従、タブバーの固定、どのタブでも常に表示するフッター、編集・保存のあとも開いていたタブを維持する設定、フィールドの値に応じてタブを隠す条件、タブごとの閲覧できるユーザーの指定、ユーザーごとの初期表示タブ、複数のタブを1つにまとめて表示するまとめたタブにも対応します。タブは30件まで追加でき、1段に収まらないときは自動で折り返します。見出し用のスペースが無くても、最初のタブのすぐ上にタブを出せます。分割ビュー・アコーディオンタブ・クイック目次と同じ画面で併用できます。',
    image: '/images/quick-tab-banner.png',
    imageAlt:
      'クイックタブ for Kintone プラグイン — レコード画面のフィールドをスペース要素を境界にタブへ自動分割して整理',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      'レコード詳細/編集のフィールドをスペース境界でタブに自動整理。「すべて」タブ・必須エラー追従・スクロール固定・常時表示のフッター・編集後も開いていたタブを維持・条件でタブを非表示・タブごとに閲覧ユーザーを指定・人ごとの初期表示タブ・複数タブをまとめて表示・タブは30件まで・スタイル20種。見出し用のスペースが無くてもタブを出せます。分割ビューなどと同じ画面で併用できます。',
    problemTitle: '項目が多くてレコード画面のスクロールが長い',
    problemDesc: 'フィールドを手動で割り当てず、タブでスッキリ整理して目的の項目に素早くたどり着きたい',
    releaseDate: '2026-06-05',
    multilingual: true,
    guestSpace: true,
    summaryVersion: '1.8.0',
  },
  {
    id: 'kw-file-preview',
    pluginId: 'bdlbnngfgnimdkemgabmlnngplbcegoa',
    name: '添付ファイルプレビュー for Kintone',
    formName: '添付ファイルプレビュー for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'file-preview',
    multilingual: true,
    guestSpace: true,
    categories: ['検索・閲覧'],
    description:
      '添付された画像・PDF・Excel・Word・PowerPoint・テキストを、ダウンロードや画面遷移なしで、その場のフルスクリーンモーダルでプレビューするプラグイン。サブテーブル内（一覧で「表示する」を押して展開したテーブルも含む）や関連レコード一覧に表示した参照先アプリの添付にも対応し、同じ欄の複数ファイルを連続で閲覧できます。PDF・画像はその場で印刷でき、拡大・縮小もできます。PDF はプレビューのまま中の語を検索でき、リンクを押したり、文字や段落（トリプルクリック）を選んでコピーしたりもできます。見ているファイル・ページ・検索語、PDF では選んだ文字の箇所を指す「この箇所のリンク」を、詳細画面・一覧画面のプレビューからコピーして共有でき、リンクを開くとその箇所でプレビューが開きます。PDF・画像・テキストは別タブでも開け、ファイル名をクリックしたときの開き方（プレビューかブラウザの別タブ）も選べます。パスワード付きのPDF・Excel・Wordもブラウザ内で復号して表示できます。',
    image: '/images/file-preview-banner.png',
    imageAlt:
      '添付ファイルプレビュー for Kintone プラグイン — 添付ファイル名のクリックで画像・PDF・Excel・Word・テキストを全画面モーダルでプレビュー',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      '添付の画像・PDF・Excel・Word・PowerPoint・テキストを、ファイル名クリックでその場プレビュー。PDF・画像は拡大・縮小・印刷ができ、PDF は中の語の検索・リンク・文字の選択とコピーもプレビューのまま。見ている箇所や選んだ文字の箇所のリンクを（一覧画面からも）コピーして共有でき、別タブでも開け、クリック時の開き方も選べます。サブテーブル内（一覧の展開にも対応）・関連レコード一覧・パスワード付きにも対応。',
    problemTitle: '添付ファイルの中身を見るのにダウンロードや画面遷移が面倒',
    problemDesc: '一覧・詳細・関連レコード一覧のファイル名クリックで、その場のモーダルか別タブで素早く中身を確認し、PDF・画像はそのまま印刷したい。見てほしいページや語を、リンクで相手に伝えたい',
    releaseDate: '2026-06-05',
    summaryVersion: '2.14.0',
  },
  {
    id: 'kw-quick-toc',
    pluginId: 'geilcniligalcmgbobkjebffkdgjcjmh',
    name: 'クイック目次 for Kintone',
    formName: 'クイック目次 for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'quick-toc',
    categories: ['画面レイアウト'],
    description:
      'レコードの詳細・編集・新規作成画面の左側に、セクション単位の目次サイドメニューを常時表示するプラグイン。項目クリックで該当セクションへ移動でき、その目次のエリアだけを表示することもできます。ステータスや値の条件で目次を出し分け、スペースパーツの見出し、ステータスの色分けバッジ、ヘッダー追従にも対応します。クイックタブ・アコーディオンタブと併用すると、別のタブや閉じた区画の項目も、押すだけで開いて移動します。分割ビューの左右の枠の中でも使え、クイックタブ・アコーディオンタブとも同じ画面で併用できます。',
    image: '/images/quick-toc-banner.png',
    imageAlt:
      'クイック目次 for Kintone プラグイン — レコード画面の左側にセクション目次を常時表示し、項目クリックで該当セクションへジャンプ',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      'レコードの詳細・編集・新規作成画面の左に、セクション単位の目次を常時表示。項目クリックでその場所へ移動し、その目次のエリアだけを表示することも可能。ステータスや値の条件で目次を出し分けられます。ステータスの色分けバッジ、配色テーマにも対応。クイックタブ・アコーディオンタブと併用でき、別のタブや閉じた区画の項目へも移動します。分割ビューの枠の中でも使えます。',
    problemTitle: '縦に長いレコードのスクロールが大変',
    problemDesc: '左の目次から目的のセクションへワンクリックで移動し、必要なエリアだけを表示したい',
    releaseDate: '2026-06-05',
    summaryVersion: '1.7.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-list-styler',
    pluginId: 'mlcnodejgponlkpfmmgpkfiagpkfhgij',
    name: '一覧スタイラー for Kintone',
    formName: '一覧スタイラー for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'list-styler',
    categories: ['一覧表示'],
    description:
      'テーブル（サブテーブル）の明細を一覧の行としてまとめて表示できるプラグイン。左端のキー列（0〜3列）または選んだ列（最大3列）を固定でき、ゼブラ・行番号・行ホバーにも対応。日付・日時のTODAY・今月／先月／来月や選択肢・空欄の有無の条件で行を色分けでき、明細以外の列の縦結合にも対応。色はカラーコードでも指定できます。',
    image: '/images/list-styler-banner.png',
    imageAlt:
      '一覧スタイラー for Kintone プラグイン — 横長のレコード一覧で左端の列を固定し、ゼブラ・行番号・条件付き行色分けで見やすく整える',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      'テーブルの明細を一覧の行としてまとめて表示。左端列（または選んだ列）の固定・ゼブラ2色・行番号に対応し、明細以外の列は縦結合も可能。条件付きの行色分けは今月／先月／来月・空欄の有無でも判定でき、カラーコードでも指定可能。',
    problemTitle: '一覧が見づらい・明細の中身が見比べられない',
    problemDesc: 'テーブルの明細を開くのが1レコードずつで比べられない・明細のあるレコードの区切りが分かりにくい・横スクロールでキー列が消える・状態や期限・入力漏れを一目で把握したい',
    problemFeatured: true,
    releaseDate: '2026-06-07',
    summaryVersion: '1.6.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-input-assist',
    mobile: 'partial',
    pluginId: 'gpchcdgbjjbonekcognaeieeabfndeon',
    name: '入力アシスト for Kintone',
    formName: '入力アシスト for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'input-assist',
    multilingual: true,
    guestSpace: true,
    categories: ['自動入力', '入力チェック'],
    description:
      '過去に入力した値やほかのアプリの値を候補表示して選ぶだけで入力できるプラグイン。貼り付けた値や手入力した値の表記ゆれは、フィールドごとの辞書で自動的にそろえます（先頭だけ・末尾だけなど置き換える位置や、辞書を使う条件も指定可）。狭い入力欄は大きなダイアログで開いて全文を見ながら書けます。いずれもサブテーブル内に対応。入力順を色で誘導するガイド、未入力チェック（項目ごとにステータスで絞り込み可・フィールドの値に応じて対象を切り替えるパターンも可・非表示にした項目は自動で対象外・追加画面ではラジオボタンなど初期値のある選択欄を選ぶまで未入力として扱う）も備えます。重複チェックは、入力中の確認に加え、請求日・取引先・金額や作業日・担当者のように、複数のフィールドの値が同じレコードを、保存時に確認できます（ユーザー選択・組織選択・グループ選択は1つでも同じなら同じ値・取引先ごとなど条件つき・保存させない設定も可・スマートフォンでも保存時に確認）。',
    image: '/images/input-assist-banner.png',
    imageAlt:
      '入力アシスト for Kintone プラグイン — 過去の入力値やほかのアプリの値を候補表示して入力でき、入力順ガイド・未入力チェック・入力中の重複チェックで入力の手間とミスを防ぐ',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      '過去の入力値やほかのアプリの値を候補表示して入力。貼り付けた値の表記ゆれは辞書で自動変換（位置・条件の指定可）。狭い欄は大きなダイアログで入力（サブテーブル内対応）。入力順ガイド・未入力チェック（ステータス・フィールドの値で切り替え可・追加画面では初期値のある選択欄も選ぶまで未入力）、担当者なども含む複数フィールドの組み合わせの重複チェック（スマートフォンでも保存時に確認）も。',
    problemTitle: '打ち直し・表記ゆれ・入力漏れ・二重登録と、狭い欄の入力',
    problemDesc: '過去に入れた値を毎回手入力して表記もばらつく・貼り付けた値の全角半角や「（株）」「3,000円」を手で直している・明細表の狭い欄では入力中の全文が見えない・入力漏れや重複に保存後まで気づけない・請求日と取引先と金額が同じ請求書を二重に登録してしまい標準の「値の重複を禁止する」では1項目しか見られない・同じ作業日に同じ担当者の予定を二重に登録してしまう・新規作成では空欄でよい項目にまで未入力の警告が出る・区分などの値によって入力する項目が違うのに、入力順ガイドと未入力チェックは全項目に出てしまう・初期値の入るラジオボタンを入力済みとみなして入力順ガイドが飛ばしてしまう・条件分岐フォームで非表示にした項目にまでガイドが止まる',
    releaseDate: '2026-06-08',
    summaryVersion: '2.10.0',
  },
  {
    id: 'kw-conditional-form',
    mobile: 'full',
    pluginId: 'njedbadpjojklmcimokndljdeilbpepg',
    name: '条件分岐フォーム for Kintone',
    formName: '条件分岐フォーム for kintone',
    subtitle: 'Kintone プラグイン',
    multilingual: true,
    guestSpace: true,
    slug: 'conditional-form',
    categories: ['表示・編集制御', '自動入力'],
    description:
      '区分・ステータス・入力値や対象ユーザーの条件で、フィールドの表示/非表示・必須化・読み取り専用・自動入力・選択肢の絞り込みを切り替え。説明のラベルや罫線も一緒に出し分けでき、隠した項目は印刷画面でも隠せます。値のコピーはコピー元の変更に追従可能。ルールごとの停止や、適用しない対象外ユーザーの指定もできます。計算フィールドを条件にしたルールも入力中に反応します。グループの開閉や入力形式のチェック（半角数字のみ・文字数・正規表現など）もでき、条件を作らず常に適用することも可能。表示／非表示・必須化・読み取り専用・入力形式のチェックはテーブル内の項目も対象にでき、必須にする行も選べます。読み取り専用は、テーブルの行ごとの条件でも切り替えられます。テーブルの［＋］［－］ボタンを隠すこともできます。保存・承認・削除の前に止める・確認もでき、モバイル対応。',
    image: '/images/conditional-form-banner.png',
    imageAlt:
      '条件分岐フォーム for Kintone プラグイン — 区分・ステータス・入力値の条件でフィールドを表示/非表示・必須化・読み取り専用・自動入力・選択肢の絞り込みに切り替える動的フォーム制御',
    imageWidth: 1200,
    imageHeight: 675,
    status: 'available',
    price: 0,
    cardDescription:
      '条件でフィールドの表示/非表示・必須化・読み取り専用・自動入力・選択肢の絞り込みを制御。説明のラベルや罫線も一緒に隠せ、保存・承認前のチェック、グループの開閉、入力形式のチェックにも対応。表示／非表示・必須化・読み取り専用・入力形式のチェックはテーブル内の項目も選べ、読み取り専用は行ごとの条件も指定でき、テーブルの［＋］［－］ボタンも隠せます。',
    problemTitle: '1アプリで入力項目を出し分けたい',
    problemDesc: '区分やステータスで見せる項目・必須・入れる値・選べる選択肢を変えたいが、標準ではできずアプリを分けがち',
    releaseDate: '2026-06-09',
    summaryVersion: '3.10.0',
  },
  {
    id: 'kw-sheet-edit',
    pluginId: 'knamdadkimkldneeklpabmlgeehmgpde',
    name: 'シート編集 for Kintone',
    formName: 'シート編集 for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'sheet-edit',
    multilingual: true,
    guestSpace: true,
    categories: ['一括処理', '一覧表示', '出力・帳票'],
    description:
      '一覧（カスタマイズビュー）を表計算風グリッドに置き換え、表示中フィールドをその場で直接編集・保存できます。サブテーブル（明細）の行展開・行ごとの編集にも対応。コピペ・範囲一括編集・連番オートフィル・競合検知、条件に合う行の色付け・編集不可（日付は今月／先月／来月も指定可）、表の上の検索窓（AND／OR）、列の絞り込みは全件が対象（空欄／空欄でない・日付の期間・テーブルの列・ログインユーザー・作業者）、初期ソートは最大3条件、左の列の固定、列ごとの幅と折り返し、2つ目のテーブルの表示、Excel出力まで一覧上で完結。',
    image: '/images/sheet-edit-banner.png',
    imageAlt:
      'シート編集 for Kintone プラグイン — レコード一覧（カスタマイズビュー）を表計算風グリッドに置き換え、表示中フィールドをその場で直接編集・保存できる',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      '一覧を表計算風グリッドに置き換え、その場で直接編集・保存。条件に合う行の色付け・編集不可、表の上の検索窓、全件対象の列の絞り込み（空欄／空欄でない・日付の期間・ログインユーザー・作業者）、初期ソートは最大3条件、キー移動で表示が追従、左の列の固定、列ごとの幅と折り返し、2つ目のテーブルの表示、サブテーブル明細の展開編集・範囲一括編集・連番オートフィル・Excel出力まで一覧上で完結。',
    problemTitle: '一覧のまま複数レコードを直接編集したい',
    problemDesc: '1件ずつ詳細画面を開く往復が多い・Excel 感覚で一覧上のまま連続して値を更新したい・連番や日付を1件ずつ手で入れている・条件に合う行を色で見分けたい／触らせたくない行を編集不可にしたい・顧客名や備考をまたいでキーワードで行を探したい・記入漏れ（空欄）を確認したい',
    releaseDate: '2026-06-12',
    summaryVersion: '1.12.0',
    bridge: 'シート編集で保存したことをきっかけに、ブリッジのルールを動かせます。',
  },
  {
    id: 'kw-sticky-board',
    pluginId: 'cmbgkloakciopfbbgnbelnkcphhbibbb',
    name: '付箋ボード for Kintone',
    formName: '付箋ボード for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'sticky-board',
    categories: ['情報共有', '一覧表示'],
    description:
      '付箋に宛先を指定すると、宛先の人の［確認しました］が貼った人に届き、付箋の中で返信し合えるプラグイン（コメントは残りません）。アクションなどで作ったレコードへ、元のレコードの付箋を返信ごと引き継げます（引き継いだあとの元の付箋は、残す・引き継ぎ済みにする・削除するから選べます）。宛先は組織・グループからまとめて追加でき、［並べて表示］でカテゴリごとの列に日付順・期限順で読めます。付箋には期限を付けて期限切れを赤で表示し、件数バーに「うち期限切れ」を出して期限順に並べられます。邪魔な付箋は最小化して、画面の下のトレイにカテゴリの色ごとにまとめられます。未対応のまま日数がたった付箋は、画面と件数から外せます。レコード詳細にカテゴリ付きの付箋メモを自由な位置で貼り、貼った場所にピンを残して線で結びます。一覧の上部でカテゴリ別の未対応件数、一覧の行に付箋マークと件数を表示。付箋から対象レコードへジャンプやその場で対応済みにでき、通知やコメントでは埋もれる申し送りを見える化します。KIZUNAブリッジと組み合わせると、付箋を貼った・確認しました・対応済みにしたことを、保管アプリのチャット通知で Slack・Teams・Google Chat・LINE WORKS・Chatwork へ送れます。',
    image: '/images/sticky-board-banner.png',
    imageAlt:
      '付箋ボード for Kintone プラグイン — レコード詳細にカテゴリ付き付箋を自由配置し、一覧上部でカテゴリ別の未対応件数を集計表示',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      '付箋に宛先を指定し、［確認しました］が貼った人に届く（コメントは残さない）。付箋の中で返信し合え、アクションで作ったレコードへ元のレコードの付箋を引き継げ（元の付箋は引き継ぎ済みや削除にもできる）、宛先は組織・グループからまとめて追加でき、［並べて表示］でカテゴリごとに日付順・期限順で読める。付箋に期限（期限切れは赤）を付けて期限順に並べ、付箋を最小化して画面の下にカテゴリの色ごとにまとめられる。レコード詳細に付箋を自由配置し、貼った場所にピンと線を残す。一覧上部で未対応件数、行に付箋マークと件数を表示。個人付箋は作成者のみ秘匿。KIZUNAブリッジと組み合わせると、貼った・確認・対応済みをチャットへ通知。',
    problemTitle: '申し送り・気づきが埋もれず、相手が見たかも分かるようにしたい',
    problemDesc: 'コメントは埋もれて一覧では気づけない・残したメモを相手が見たか分からない・どのレコードに未対応が残っているか俯瞰できない・メモを動かすとどの項目への指摘か分からなくなる・付箋を貼ったことがチャットで伝わらず気づいてもらえない・相手先ごとのやり取りがコメントで混ざって流れる・付箋に期限がなく、確認したあと未対応のまま長く残って急ぐものが分からない・付箋が項目を覆って邪魔・元のレコードでやり取りした付箋が、アクションで作った次のレコードに付いてこない・引き継いだあとも元のレコードの付箋が未対応のまま残り、元のアプリの件数に残り続ける',
    releaseDate: '2026-06-14',
    summaryVersion: '1.7.0',
    multilingual: true,
    guestSpace: true,
    bridge: 'ブリッジのルールで、付箋を貼った・確認しました・対応済みにしたことを、保管アプリのチャット通知で知らせます。',
  },
  {
    id: 'kw-mail-assist',
    pluginId: 'fkdedmcmckedbglcibhckofcmkfgjfnn',
    name: 'メールアシスト for Kintone',
    formName: 'メールアシスト for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'mail-assist',
    categories: ['通知・メール'],
    description:
      'レコード値を差し込んで件名・本文・宛先を組み立て、ワンクリックでメーラーを起動するプラグイン。宛先は複数のフィールドを指定可、テンプレートはほかのアプリから取り込めます。下書きファイル方式なら表つきの本文と添付も。差し込む数値・日時はフィールドの設定どおりに表示でき、サブテーブルの値も差し込めます。BCC一斉にも対応。',
    image: '/images/mail-assist-banner.png',
    imageAlt:
      'メールアシスト for Kintone プラグイン — レコードの値を差し込んで件名・本文・宛先を組み立て、ワンクリックでメーラーを起動。詳細から個別に、一覧から BCC 一斉に送信',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      'レコードの値を差し込んで件名・本文・宛先を組み立て、ワンクリックでメーラーを起動。宛先は複数のフィールドを指定でき、テンプレートはほかのアプリから取り込めます。書式つき本文と添付、BCC一斉にも対応。差し込む数値・日時はフィールドの設定どおりに表示でき、サブテーブルの値も差し込めます。',
    problemTitle: 'レコードから定型メールを毎回手作業で作っている',
    problemDesc: '宛先・会社名・担当者名をメーラーにコピペし、定型文を打ち直している・申請者や承認者など関係者の宛先を毎回そろえている・アプリごとに同じテンプレートを作り直している・表や添付を毎回つけ直している・同じ案内を全員に送るのが手間',
    releaseDate: '2026-06-26',
    summaryVersion: '2.2.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-comment-control',
    pluginId: 'lhgfciapegnoldcgglceadhllljckbmp',
    name: 'コメントコントロール for Kintone',
    formName: 'コメントコントロール for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'comment-control',
    categories: ['情報共有', '一覧表示'],
    description:
      'レコード詳細・編集でコメント／変更履歴サイドバーを閉じた状態で開いて画面を広く使い、一覧では各レコードのコメント件数を色分けバッジで表示するプラグイン。バッジのホバーでコメントを全文プレビュー（ページ送り対応）でき、自分宛メンションの強調表示も任意で有効にできます。',
    image: '/images/comment-control-banner.png',
    imageAlt:
      'コメントコントロール for Kintone プラグイン — 詳細・編集でコメントサイドバーを閉じて開き、一覧ではコメント件数バッジを色分け。自分宛メンションを強調し、ホバーでコメントを全文プレビュー',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      '詳細・編集画面でコメント欄を閉じた状態で開き、画面を広く使えます。一覧では各レコードのコメント件数を色分けバッジで表示し、ホバーで全文をプレビュー（ページ送り対応）。自分宛メンションの強調も任意で設定可能。',
    problemTitle: 'コメント欄が毎回開いて画面が狭い・自分宛の見落としが起きる',
    problemDesc: '詳細を開くたびコメント欄が場所を取り、一覧ではどれにコメントが付いているか・自分宛があるか分からず毎回開いて確認している',
    releaseDate: '2026-06-27',
    summaryVersion: '1.1.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-user-autofill',
    pluginId: 'hbehnimgcahjolboiddemedifnkhmnla',
    name: 'ユーザーオートフィル for Kintone',
    formName: 'ユーザーオートフィル for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'user-autofill',
    multilingual: true,
    guestSpace: true,
    categories: ['自動入力'],
    description:
      'ユーザー選択で選んだ人の組織・役職・メール・従業員IDなどを対応フィールドへ自動転記（テーブルの行ごとの転記にも対応）。プロフィールカードや承認欄の捺印をスペースに表示し、印刷・PDFにも出力。担当者本人が押すまで印を出さない本人捺印にも対応。印刷でも色を保ち、カラーパレットと日本語・英語・中国語（簡体字）の表示に対応。',
    image: '/images/user-autofill-banner.png',
    imageAlt:
      'ユーザーオートフィル for Kintone プラグイン — ユーザー選択で選んだ人の組織・役職・従業員IDなどを自動転記し、プロフィールカードや承認欄の捺印として表示',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      'ユーザー選択で選んだ人の組織・役職・メール・従業員IDなどを自動転記（テーブルの行ごとにも対応）。プロフィールカードや承認欄の捺印を表示し、印刷・PDFにも色を保って出力できます。本人が押すまで印を出さない設定にも対応。',
    problemTitle: '担当者の部署・連絡先を毎回手入力・承認欄を手書きしている',
    problemDesc: '日報や申請で報告者＝自分の部署・役職・連絡先を毎回調べて入力し、組織は文字列でばらつき、承認欄は手書きやハンコで運用している。印刷すると承認欄が空欄のまま出てくるうえ、本人が確認したのかも分からない',
    releaseDate: '2026-06-29',
    summaryVersion: '1.5.0',
  },
  {
    id: 'kw-bulk-update',
    pluginId: 'fbinihdnlbcjllmcpbbgapompicbjenc',
    name: 'かんたん一括更新 for Kintone',
    formName: 'かんたん一括更新 for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'bulk-update',
    multilingual: true,
    guestSpace: true,
    bridge: 'ブリッジのルールから一括更新を実行できます。一括更新したレコードにもブリッジのルールが動きます。',
    categories: ['一括処理', '履歴・復元'],
    description:
      '標準のレコード一覧で絞り込んだ結果に、フィールドを1つ選んで値を一括更新・一括クリアできるプラグイン。数値は加算・減算にも対応し、クイックサーチ等の絞り込みに連動。実行直後のUndoに加え、変更前後を保管アプリに記録して設定画面の履歴からいつでも元に戻せます。更新するフィールドを設定画面で1つに絞り、選び間違いも防げます。',
    image: '/images/bulk-update-banner.png',
    imageAlt:
      'かんたん一括更新 for Kintone プラグイン — 標準のレコード一覧で絞り込んだ結果にフィールドを1つ選んで値を一括更新・一括クリア。数値は加算・減算、実行直後のUndoと履歴からの復元に対応',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      '絞り込んだ一覧の1フィールドを、まとめて更新・クリア。数値は加算・減算もでき、クイックサーチの絞り込みに連動し1万件超にも対応。実行直後の Undo に加え、変更の履歴からいつでも元に戻せます。',
    problemTitle: '複数レコードの同じ項目を1件ずつ詳細画面で直している',
    problemDesc: 'ステータス・担当者・金額などを絞り込んだ何十件にまとめて反映したいのに、1件ずつ開いて編集・保存を繰り返していて時間がかかる',
    problemFeatured: true,
    releaseDate: '2026-07-03',
    summaryVersion: '1.2.0',
  },
  {
    id: 'kw-excel-paste',
    pluginId: 'ceoonbcoilajpkghgpimcjhfdpljldbg',
    name: 'エクセル一括貼り付け for Kintone',
    formName: 'エクセル一括貼り付け for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'excel-paste',
    multilingual: true,
    guestSpace: true,
    bornFrom: 'supporter-request',
    categories: ['一括処理', '自動入力'],
    description:
      'Excel等の表を貼り付けるだけで一括入力できるプラグイン。サブテーブルへ複数行、一覧から複数レコードを一括作成。¥1,234・1,234円・▲などの金額表示もそのまま数値に。プレビューで取り込む値を確認でき、見出し行は自動マッピング。取り込まない列にはフィールドの初期値が入ります。',
    image: '/images/excel-paste-banner.png',
    imageAlt:
      'エクセル一括貼り付け for Kintone プラグイン — Excelの表データを貼り付けてサブテーブルへ複数行、一覧から複数レコードを一括入力。プレビューで列とフィールドを対応、見出し行は自動マッピング',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      'Excel の表を貼り付けるだけで一括入力。サブテーブルへ複数行、一覧から複数レコードを作成できます。¥・円・▲付きの金額もそのまま数値に。プレビューで値を確かめられ、取り込まない列には初期値が入ります。',
    problemTitle: 'Excelの表をKintoneに1行ずつ手入力している',
    problemDesc: '見積・注文などの明細をExcelで先に作ってからKintoneへ転記していて、サブテーブルや複数レコードの入力や、金額の円マーク・桁区切りの手直しに毎回手間がかかる',
    releaseDate: '2026-07-05',
    summaryVersion: '1.3.0',
  },
  {
    id: 'kw-ambiguous-match',
    pluginId: 'cibfmffpmecmpcfhijdcbngejhgohgfn',
    name: 'あいまい照合 for Kintone',
    formName: 'あいまい照合 for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'ambiguous-match',
    categories: ['入力チェック'],
    description:
      '会社名・顧客名の入力中に、表記ゆれ（株式会社⇔（株）⇔㈱・全角半角・旧字体など）を吸収して似た既存レコードをその場でフローティング表示するプラグイン。標準の「値の重複を禁止する」（完全一致）では気づけない二重登録を保存前に確認でき、参照項目の併記・候補クリックで別タブ表示にも対応。',
    image: '/images/ambiguous-match-banner.png',
    imageAlt:
      'あいまい照合 for Kintone プラグイン — 会社名の入力中に表記ゆれ（株式会社⇔（株）⇔㈱等）を吸収して類似する既存レコードをフィールド直下に表示し、二重登録を保存前に防ぐ',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      '会社名・顧客名の入力中に、株式会社⇔（株）⇔㈱・全角半角・旧字体などの表記ゆれを吸収して、似た既存レコードをその場で表示。標準の重複禁止（完全一致）では気づけない二重登録に、保存前に気づけます。',
    problemTitle: '同じ取引先が別表記で二重登録される',
    problemDesc: '「株式会社◯◯」と「◯◯（株）」のような表記ゆれで、標準の重複禁止（完全一致）では防げない重複登録が起きている',
    releaseDate: '2026-07-06',
    summaryVersion: '1.2.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-status-bulk-action',
    mobile: 'full',
    pluginId: 'blbeilamoocikkaogkjkmiodgbfejooh',
    name: 'ステータス一括実行 for Kintone',
    formName: 'ステータス一括実行 for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'status-bulk-action',
    bridge: 'ブリッジのルールからステータスの一括実行を呼び出せます。一括で進めたレコードにもブリッジのルールが動きます。',
    multilingual: true,
    guestSpace: true,
    categories: ['一括処理', '一覧表示'],
    description:
      'プロセス管理のステータス・作業者を、標準のレコード一覧からまとめて一括実行できるプラグイン。対象を現在ステータスごとにグループ分けしてアクションを選ぶだけで、まとめて次に進められます。次の作業者は遷移先の設定（選択／全員／作成者／フィールド指定など）に応じて自動判定。独自条件（勤務時間 ≧ 8:30 のような時間の条件も可）を満たさないレコードは事前に除外し、現在ステータスの滞留日数も一覧に色で可視化（日付型の起算フィールドや、作業者だけが編集できるアプリでも記録）。モバイルでも実行できます。ボタンを出す一覧も選べます。表示は日本語・英語・中国語（簡体字）に対応します。',
    image: '/images/status-bulk-action-banner.png',
    imageAlt:
      'ステータス一括実行 for Kintone プラグイン — プロセス管理のステータス・作業者を標準のレコード一覧からまとめて一括実行。現在ステータスごとにグループ分けしてアクション選択、次の作業者は自動判定、滞留日数を色で可視化',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      'プロセス管理のステータス・作業者を一覧からまとめて実行。現在ステータスごとにグループ分けしてアクション選択、作業者は自動判定、時間の条件にも対応、滞留日数を色で可視化（記録できなかった理由も確認可）、ボタンを出す一覧も選べる。日本語・英語・中国語（簡体字）に対応。',
    problemTitle: '承認待ちのステータスを1件ずつ手作業で進めている',
    problemDesc: 'プロセス管理の承認・差し戻しを何十件も1レコードずつ開いて操作していて時間がかかる。承認待ちの放置にも気づきにくい',
    releaseDate: '2026-07-11',
    summaryVersion: '1.4.0',
  },
  {
    id: 'kw-accordion-tab',
    pluginId: 'edjjkigdcdchnodnfpepngiacodgpkea',
    name: 'アコーディオンタブ for Kintone',
    formName: 'アコーディオンタブ for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'accordion-tab',
    categories: ['画面レイアウト', '表示・編集制御'],
    description:
      'レコードの長いフォームを、スペース要素を見出しに自動でセクション分割してアコーディオン開閉。既定で折りたたみ必要な節だけ開いて入力。未入力・入力状況バッジ、スティッキー見出しに加え、セクションごとに開閉するフィールドを選ぶ設定、閲覧制限（ユーザー・組織・グループ）・パスワード表示制御にも対応。分割ビュー・クイックタブ・クイック目次と同じ画面で併用できます。',
    image: '/images/accordion-tab-banner.png',
    imageAlt:
      'アコーディオンタブ for Kintone プラグイン — 長いレコードフォームをスペース要素を見出しに自動セクション分割してアコーディオン開閉。既定で折りたたみ、必要な節だけ開いて入力。未入力・入力状況バッジ、スティッキー見出し、スライド開閉に対応',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      '長いフォームを、スペースを見出しにしてセクションに分け、折りたたんで整理。必要な節だけ開いて入力でき、入力状況バッジやスティッキー見出しも表示。閲覧制限（ユーザー・組織・グループ）・パスワード表示制御にも対応。分割ビューなどと同じ画面で併用できます。',
    problemTitle: 'フォームが縦に長く、目的の項目を探すのが大変',
    problemDesc: '項目数の多いアプリで、入力・確認したい箇所までスクロールで探すのに時間がかかり、フォーム全体の把握もしにくい。見出しの下にないフィールドも、同じ節にまとめて開閉したい',
    problemFeatured: true,
    releaseDate: '2026-07-13',
    summaryVersion: '2.3.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-elapsed-assist',
    pluginId: 'bdgmcdbdcnapokflohnhnkonchflogam',
    name: '経過計算アシスト for Kintone',
    formName: '経過計算アシスト for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'elapsed-assist',
    bridge: 'ブリッジが他のアプリに書いたレコードでも、経過日数を計算し直します。',
    categories: ['集計・計算', '自動入力'],
    description:
      '開始（日付・日時・時刻）を入れると終了へ「開始＋N（分／時間／日）」や「N か月後の末日」を自動で入れる時間加算に対応（テーブルの行ごとにも対応）。基準日フィールドから経過日数・経過年数・年齢・残日数・在籍期間（◯年◯ヶ月・英語や中国語の表記にも対応）など9パターンも自動計算し、一覧・詳細を開くたびに「今日」時点の値を再計算して表示、保存時には実フィールドへ書き込むので並び替え・絞り込み・集計にも使えます。',
    image: '/images/elapsed-assist-banner.png',
    imageAlt:
      '経過計算アシスト for Kintone プラグイン — 基準日フィールドから経過日数・年齢・在籍期間などを自動計算し、一覧・詳細を開くたびに今日時点の値を表示、保存時に実フィールドへ書き込む',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      '開始日時を入れると終了日時へ「開始＋1時間」や月末などを自動入力（テーブルの行ごとも可）。基準日から経過日数・年齢・在籍期間（英語表記も可）も自動計算し、開くたびに今日の値を表示、保存時に実フィールドへ書込。',
    problemTitle: '経過日数や年齢が、開いた日によって古いまま',
    problemDesc: '契約日や生年月日からの経過日数・年齢が、標準の計算では今日に追従せず古い値のまま。開始を入れても終了は毎回手入力。並び替えや集計にも使いたい',
    releaseDate: '2026-07-17',
    summaryVersion: '1.5.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-reuse-control',
    mobile: 'full',
    pluginId: 'kkceikbkapbhdldeeabdnjejenelmdig',
    name: 'レコード再利用コントロール for Kintone',
    formName: 'レコード再利用コントロール for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'reuse-control',
    categories: ['自動入力', '表示・編集制御'],
    description:
      'Kintone の「レコードを再利用する」で、フィールドごと・サブテーブルの列ごとに『残す（コピーする）』項目を選べるプラグイン。設定した項目だけを引き継ぎ、それ以外は再利用画面を開くと同時に自動で空欄化。ユーザー・組織・グループごとに残す項目のパターンを使い分けられます。ルックアップの入れ替えや、空にした表の初期値クリアにも対応します。',
    image: '/images/reuse-control-banner.png',
    imageWebp: '/images/reuse-control-banner.webp',
    imageAlt:
      'レコード再利用コントロール for Kintone プラグイン — 再利用時に「残す」項目だけを引き継ぎ、それ以外を自動で空欄化。フィールド単位・サブテーブルの列単位で選べる',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      'レコードの再利用で「残す」項目をフィールドごと・サブテーブルの列ごとに選び、ほかは再利用画面を開くと同時に自動で空欄に。不要な項目を毎回手で消す手間をなくします。ユーザー・組織・グループごとに残す項目を変えるパターンにも対応。ルックアップの入れ替えにも対応。',
    problemTitle: '再利用のたびに不要な項目を手で消している',
    problemDesc: '似た案件をテンプレとして再利用したいのに、標準では全項目がコピーされ、要らない項目を毎回手作業で消している。入力担当によって残したい項目も違う',
    releaseDate: '2026-07-20',
    summaryVersion: '1.2.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-record-recovery',
    pluginId: 'lmlcjppmjnjmedhohmldoaffiknahokl',
    name: '削除レコード復元 for Kintone',
    formName: '削除レコード復元 for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'record-recovery',
    categories: ['履歴・復元'],
    description:
      '削除したレコードを内容ごと元に戻せる Kintone プラグイン。削除の直前に添付ファイルまで保管アプリへ自動バックアップし、一覧画面や設定画面の履歴からワンクリックで復元できます。削除の成否に連動する二段階コミットで、バックアップだけが残る不整合を防ぎます。',
    image: '/images/record-recovery-banner.png',
    imageWebp: '/images/record-recovery-banner.webp',
    imageAlt:
      '削除レコード復元 for Kintone プラグイン — 削除の直前に内容と添付ファイルを保管アプリへ自動バックアップし、一覧画面や設定画面の履歴からワンクリックで復元できる',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      'うっかり削除したレコードを元に戻せます。削除の直前に添付ファイルまで保管アプリへ自動でバックアップし、一覧画面や設定画面の履歴からワンクリックで復元。バックアップだけが残る不整合も防ぎます。',
    problemTitle: '誤って削除したレコードが元に戻せない',
    problemDesc: 'Kintone には削除レコードを復元する標準機能がなく、うっかり消すと内容も添付ファイルも失われてしまう',
    problemFeatured: true,
    releaseDate: '2026-07-24',
    summaryVersion: '1.1.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-read-check',
    pluginId: 'khnleckinnefnkeadfpdncnnahpdapkn',
    name: '既読チェック for Kintone',
    formName: '既読チェック for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'read-check',
    bridge: 'ブリッジが他のアプリのレコードを変えたときも、画面で保存したときと同じように編集の記録に残します。',
    categories: ['情報共有'],
    description:
      'レコードを開いた人を自動で記録できる Kintone プラグイン。詳細画面を開くだけでログインユーザーを既読記録し、右サイドバーの「既読」タブ（コメント・変更履歴の並び）から誰が・いつ・何回読んだかを一覧表示。編集回数も別集計。レコード本体は汚さず保管アプリに分離。',
    image: '/images/read-check-banner.png',
    imageWebp: '/images/read-check-banner.webp',
    imageAlt:
      '既読チェック for Kintone プラグイン — レコード詳細画面を開いた人を自動で既読記録し、右サイドバーの「既読」タブから誰が・いつ・何回読んだかを一覧表示できる',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      '通達や回覧を誰が読んだか自動で記録。詳細画面を開くだけで既読を残し、サイドバーの「既読」タブで誰が・いつ・何回読んだかを一覧表示します。編集回数も別に集計し、記録は保管アプリに分けて保存します。',
    problemTitle: '誰がレコードを読んだのか分からない',
    problemDesc: '通達や回覧レコードを作っても、標準では閲覧記録が残らず、読んだかどうかを一人ずつ聞いて回っている',
    releaseDate: '2026-07-25',
    summaryVersion: '1.1.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-text-join',
    mobile: 'full',
    pluginId: 'kepofamplmoaicbelfanckelbdbobeck',
    name: '文字列結合 for Kintone',
    formName: '文字列結合 for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'text-join',
    multilingual: true,
    guestSpace: true,
    bridge: 'ブリッジが他のアプリに書いたレコードでも、結合した値を作り直します。',
    categories: ['自動入力', '入力チェック', '一括処理'],
    description:
      '計算フィールドでは扱えないドロップダウン・ユーザー選択・日付なども含めて、複数フィールドの値を書式を整えたうえで1つの文字列フィールドへ自動入力するプラグイン。テーブル明細を1行にまとめる集約結合、条件によるルールの使い分け、結合結果の重複チェック、既存レコードへの一括反映、出力先の値をコピーするボタンにも対応します。日付は年だけ・月だけの書式でも結合できます。',
    image: '/images/text-join-banner.png',
    imageAlt:
      '文字列結合 for Kintone プラグイン — ドロップダウン・ユーザー選択・日付なども含めた複数フィールドの値を書式を整えて1つの文字列フィールドへ自動入力し、テーブル明細の集約や重複チェックにも対応する',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      'ドロップダウン・ユーザー選択・日付なども含め、複数フィールドの値を書式を整えて1つの文字列へ自動入力。明細の集約結合、条件によるルールの使い分け、重複チェック、既存レコードへの一括反映、コピーボタンにも対応。',
    problemTitle: '計算フィールドでは結合できない項目がある',
    problemDesc:
      'ドロップダウンやユーザー選択、日付は計算式で連結できない。自動計算にすると「値の重複を禁止する」も選べず、複合キーとして使えない',
    releaseDate: '2026-08-02',
    summaryVersion: '1.5.0',
  },
  {
    id: 'kw-view-control',
    mobile: 'full',
    pluginId: 'jdmigbhjdejldnieeagmdeibjkamkjfe',
    name: '一覧コントロール for Kintone',
    formName: '一覧コントロール for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'view-control',
    categories: ['一覧表示', '表示・編集制御'],
    description:
      'レコード一覧・グラフの表示／非表示を、ユーザー・組織・グループ単位で出し分けるプラグイン。増えすぎた一覧切替から関係のない一覧を隠し、対象者ごとに「最初に開く」一覧も指定できます。直リンクのガード、マトリクスプレビュー、モバイル対応。',
    image: '/images/view-control-banner.png',
    imageAlt:
      '一覧コントロール for Kintone プラグイン — レコード一覧とグラフの表示／非表示をユーザー・組織・グループ単位で出し分け、対象者ごとに最初に開く一覧も指定できる',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      'レコード一覧・グラフを、ユーザー・組織・グループ単位で出し分け。増えすぎた一覧の切り替えから関係のない一覧を隠し、最初に開く一覧も対象者ごとに指定できます。直リンクのガード、モバイルにも対応。',
    problemTitle: '一覧が増えすぎて目的の一覧が探せない',
    problemDesc:
      '部署別・担当別に一覧を作った結果、切替ドロップダウンが20件超。Kintone では一覧にアクセス権を設定できず、既定の一覧もアプリに1つしか決められない',
    releaseDate: '2026-08-04',
    summaryVersion: '1.1.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-table-assist',
    mobile: 'partial',
    pluginId: 'mjjohecgmgfgnhbmflhilolnhfjnimbk',
    name: 'テーブルアシスト for Kintone',
    formName: 'テーブルアシスト for kintone',
    slug: 'table-assist',
    multilingual: true,
    guestSpace: true,
    bridge: 'ブリッジが他のアプリに書いたレコードでも、集計値と行番号を保存したときと同じように書き込みます。',
    categories: ['集計・計算'],
    description:
      'テーブルの行をドラッグ&ドロップと↑↓ボタンで並べ替え、値ごと複製、選んだ行をまとめて移動・削除できるプラグイン。さらにチェックを入れた行だけを合計・平均・件数・最大・最小で集計して数値フィールドへ自動入力します（作業時間などは〇時間〇分で集計）。行の「＋」で押した行の真上に追加（行の左にも「＋」を出せます）、一度に表示する行数を絞る折りたたみとページ送り、選択肢・年月のボタンで合う行だけを表示して表示中の行の合計も確かめる絞り込み表示、列見出しソート・ヘッダー固定・既存レコードへの一括反映にも対応。行番号は表示のほか、テーブル内のフィールドへ行の並びどおりに保存でき、テーブルを非表示にしたときは集計カードも隠せます。日本語・英語・中国語（簡体字）対応。',
    image: '/images/table-assist-banner.png',
    imageAlt:
      'テーブルアシスト for Kintone プラグイン — テーブルの行を並べ替え・複製・一括操作できるようにし、チェックを入れた行だけを集計して数値フィールドへ自動入力する',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    cardDescription:
      '明細の行を並べ替え・複製・まとめて操作。チェックした行だけの合計・平均・件数（時間は〇時間〇分）を数値フィールドへ自動入力します。行の並びどおりの番号の保存、行の左の［＋］、折りたたみとページ送り、ボタンでの絞り込み表示、列見出しソートにも対応。',
    problemTitle: '「選んだ行だけ」の合計が出せない',
    problemDesc:
      'Kintone に SUMIF はなく、回避策は作業用の計算列を1本足して IF(CONTAINS(…)) を合計すること。その列は非表示にできず CSV にも出る。行の並べ替えもできず、明細が増えると画面が縦に伸びる一方で、新しい行は必ず下にしか足せない',
    releaseDate: '2026-08-06',
    summaryVersion: '1.6.0',
  },
  {
    id: 'kw-file-export',
    pluginId: 'ldngaocacpegobfboelbbpijfplidolf',
    name: '添付ファイル出力 for Kintone',
    formName: '添付ファイル出力 for kintone',
    slug: 'file-export',
    categories: ['出力・帳票'],
    description:
      'レコード一覧の絞り込み結果や選択した行の添付ファイルを、フォルダ階層とファイル名を指定した ZIP でまとめてダウンロード。詳細画面では添付を縮小画像で並べ、原寸で確かめて必要な分だけ選べ、出力のたびにテンプレートも選べます。種別フィルタ・事前見積り・自動分割・中止・失敗一覧に対応。',
    image: '/images/file-export-banner.png',
    imageAlt:
      '添付ファイル出力 for Kintone プラグイン — レコード一覧の添付ファイルを、取引先別・月別などのフォルダに分けた ZIP でまとめてダウンロードする',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    cardDescription:
      '添付ファイルを、取引先別・月別などのフォルダに分けた ZIP で一括ダウンロード。ファイル名も指定でき、解いたらそのまま使えます。詳細画面では添付を縮小画像で並べ、必要な分だけ選べて、出力のたびにテンプレートも選べます。自動分割にも対応。',
    problemTitle: '添付ファイルを、必要な分だけ取り出せない',
    problemDesc:
      'Kintone に一括ダウンロードの機能はなく、レコードを開いて 1 件ずつ落とすしかない。まとめて ZIP に固める方法では、解いたあとの振り分けが残り、1 レコードに 10 点ある写真から報告書用の数枚だけを選ぶこともできない',
    releaseDate: '2026-08-08',
    summaryVersion: '1.3.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-after-save',
    mobile: 'full',
    pluginId: 'fklodgifdfbgampadilgcbaobdjhiben',
    name: '保存後ナビ for Kintone',
    formName: '保存後ナビ for kintone',
    slug: 'after-save',
    categories: ['表示・編集制御'],
    description:
      'レコードを保存した直後に開く画面を、詳細画面・レコード追加画面・一覧・指定した一覧・別アプリの追加画面・固定URLから指定できるプラグイン。新規作成後と編集後を別々に設定でき、実行ユーザーやレコードの値で遷移先を出し分けられます。連続登録の件数表示つき。',
    image: '/images/after-save-banner.png',
    imageWebp: '/images/after-save-banner.webp',
    imageAlt:
      '保存後ナビ for Kintone プラグイン — レコードを保存した直後に開く画面を、レコード追加画面・一覧・別アプリの追加画面などから指定して切り替える',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    cardDescription:
      '保存したら、そのまま次の入力へ。保存後に開く画面を詳細・追加・一覧・別アプリの追加画面など6種から指定でき、新規作成後と編集後で別々に設定可能。実行ユーザーやレコードの値で行き先を出し分けられます。',
    problemTitle: '保存のたびに詳細画面へ飛ばされる',
    problemDesc:
      '連続入力なのに毎回「戻る→追加」の2手が要る。追加権限だけのユーザーは保存できているのに詳細画面を開けずエラー画面に着き、現場からは不具合として報告される',
    releaseDate: '2026-08-11',
    summaryVersion: '1.1.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-lottery-roulette',
    mobile: 'full',
    pluginId: 'fjobdfdhjnkpeibbeafammgpbanphhfl',
    name: '抽選ルーレット for Kintone',
    formName: '抽選ルーレット for kintone',
    slug: 'lottery-roulette',
    categories: ['自動入力', '一括処理'],
    description:
      '担当者・当番・区分の割り当てを、完全ランダム／順番／件数平準化／重み付きの4方式で自動決定するプラグイン。いま抱えている件数を数えて最も少ない人へ配り、メンバーごとの重みも設定可能。ルーレット演出9種類で決定の瞬間を可視化し、一覧からまとめて配布もできます。',
    image: '/images/lottery-roulette-banner.png',
    imageWebp: '/images/lottery-roulette-banner.webp',
    imageAlt:
      '抽選ルーレット for Kintone プラグイン — 担当者・当番・区分の割り当てを4方式で公平に自動決定し、ルーレット演出つきで確定する',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    cardDescription:
      'Kintone に、遊び心を。担当・当番・区分を、ランダム・順番・件数平準化・重み付きの4方式で公平に自動決定。抱えている件数が少ない人へ配り、9種類の演出で決定の瞬間を見せられます。一覧からまとめて配布も可能。',
    problemTitle: '担当者や当番を決めるのに毎回気を遣う',
    problemDesc:
      '手が空いている人に頼むつもりが結局いつも同じ人に偏る。順番も誰が最後だったか台帳を見ないと分からず、決め方が不透明だと納得も得にくい',
    releaseDate: '2026-08-11',
    summaryVersion: '1.1.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-autosave-assist',
    pluginId: 'ommlnedeokgjkgicidendgplmcjfcbfm',
    name: '自動保存アシスト for Kintone',
    formName: '自動保存アシスト for kintone',
    slug: 'autosave-assist',
    categories: ['入力保護', '一覧表示'],
    description:
      'レコードの追加・編集画面を開いたまま操作が途切れた状態が続いたら、入力途中の内容を自動で保存するプラグイン。放置と判断するまでの時間は5〜60分から選べ、保存後は詳細画面へ移るかその場で編集を続けるかを指定。放置で保存されたレコードは一覧で色とバッジで見分けられます。',
    image: '/images/autosave-assist-banner.png',
    imageWebp: '/images/autosave-assist-banner.webp',
    imageAlt:
      '自動保存アシスト for Kintone バナー — レコードの入力途中、離席してももう内容は消えません。放置を検知して自動で保存、一覧でひと目にわかるバッジ表示、新規作成・編集どちらにも対応',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    cardDescription:
      '離席で入力が消える前に、自動で保存。追加・編集画面で操作が途切れて設定時間（5〜60分）が過ぎたら保存し、放置で保存されたレコードは一覧で色とバッジで分かります。保存後に開く画面も選べます。',
    problemTitle: '入力途中で離席して、書いた内容が消える',
    problemDesc:
      '電話や来客で席を立った間にセッションが切れ、長い対応記録がまるごと消える。書き直しになるうえ、編集中のまま放置されたレコードにも気づけない',
    problemFeatured: true,
    releaseDate: '2026-08-14',
    summaryVersion: '1.1.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-link-assist',
    pluginId: 'djaebfadlhobkdppfnbbhmanhjamghgk',
    name: 'リンクアシスト for Kintone',
    formName: 'リンクアシスト for kintone',
    slug: 'link-assist',
    multilingual: true,
    guestSpace: true,
    bridge: 'ブリッジが他のアプリに書いたレコードでも、保存したときと同じように URL を整えます。',
    categories: ['入力チェック', '一覧表示'],
    description:
      '保存時にURLの追跡パラメータ（utm_source等）を除き、http/https・www有無・末尾スラッシュ・クエリ順序をそろえて重複登録を防ぎます。日本語URLはエンコードでリンクを機能させ、メール・電話・長いURLもリンクにします。「MANUAL-1 経費精算の手順」のようなアプリコード付きの参照は、コピーと候補入力ができます。設定は別のアプリへコピーできます。',
    image: '/images/link-assist-banner.png',
    imageWebp: '/images/link-assist-banner.webp',
    imageAlt:
      'リンクアシスト for Kintone バナー — 汚れたURLも、壊れたリンクも、まるごとキレイに。追跡パラメータ除去・URL正規化、日本語URLもちゃんとリンクに、800文字超の長いURLもリンクに',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    cardDescription:
      '汚れたURLも、壊れたリンクも自動でキレイに。保存時に追跡パラメータを除き、http/https・www・末尾スラッシュなどの表記ゆれをそろえて重複登録を防ぎます。日本語URL・長いURL・メール・電話もリンクにし、「MANUAL-1 経費精算の手順」のコピーと候補入力、設定の別アプリへのコピーもできます。',
    problemTitle: 'URLが広告のゴミだらけで、同じページが重複登録される',
    problemDesc:
      '広告メールから貼ったURLに utm_source が付いたまま残り、http/https や www の違いだけで同じページが別レコードになる。日本語や長すぎるURLはクリックしても違う場所に飛ぶ',
    releaseDate: '2026-08-15',
    summaryVersion: '1.4.0',
  },
  {
    id: 'kw-clip-assist',
    pluginId: 'dogodhboieidbmobacjckikecccoanpn',
    name: 'コピーアシスト for Kintone',
    formName: 'コピーアシスト for kintone',
    slug: 'clip-assist',
    categories: ['出力・帳票'],
    description:
      '一覧の選択行・表示中・絞り込み結果の全件と、詳細画面のフィールド1つ／レコード全項目／サブテーブルの明細を、ボタン1つでクリップボードへ。Excel には金額が数値・日付が日付で入り、電話番号の先頭ゼロや18桁の番号も崩れません。',
    image: '/images/clip-assist-banner.png',
    imageWebp: '/images/clip-assist-banner.webp',
    imageAlt:
      'コピーアシスト for Kintone バナー — 貼った先に、ちょうどいい形で。一覧の複数レコードを表のままコピー、Excel に貼ればそのまま集計できる、フィールド／レコード／明細の3単位',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    cardDescription:
      '一覧の選択行・絞り込み結果の全件も、レコードの全項目も、明細表もボタン1つでクリップボードへ。Excel には金額が数値・日付が日付で入り、電話番号の先頭ゼロや18桁の番号も崩れずに貼り付けられます。',
    problemTitle: 'Excel に移すためだけに、CSV書き出しをしている',
    problemDesc:
      '一覧の10件を Excel に渡したいだけなのに、書き出し→ダウンロード→開くの3手順。画面からドラッグしてコピーすると1つのセルに固まり、電話番号の先頭ゼロは消え、金額は文字列になって合計できない',
    releaseDate: '2026-08-22',
    summaryVersion: '1.1.1',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-split-view',
    pluginId: 'blcklgnbapbhjlnlkbkdjifkjoplnldp',
    name: '分割ビュー for Kintone',
    formName: '分割ビュー for kintone',
    slug: 'split-view',
    categories: ['画面レイアウト', '検索・閲覧'],
    description:
      'フォームに置いたスペース要素2個を境界に、レコードの詳細・編集・新規作成画面を左右2ペインへ分割します。左右は独立してスクロールし、境目のドラッグで変えた幅は利用者ごとに記憶。連動スクロール、ペイン見出しの表示と配色指定にも対応します。クイックタブ・アコーディオンタブ・クイック目次と同じ画面で併用でき、左右の枠の中でそのまま動きます。',
    image: '/images/split-view-banner.png',
    imageWebp: '/images/split-view-banner.webp',
    imageAlt:
      '分割ビュー for Kintone バナー — 上下に長いフォームを、左右に並べて。スペース要素2個を境界にレコード画面を左右2ペインへ分割し、それぞれ独立してスクロール',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    cardDescription:
      '縦に長いレコード画面を、スペース2つを境に左右2ペインへ分割。左右が別々にスクロールするので、離れた項目を1画面で見比べながら入力できます。境目の幅は利用者ごとに記憶し、連動スクロールにも対応。クイックタブ・アコーディオンタブ・クイック目次とも併用できます。',
    problemTitle: '離れた項目を見比べるたび、レコード画面を上下に往復している',
    problemDesc:
      '顧客情報を見て明細へスクロールし、また戻る。入力しながら別のセクションを参照したいのに、スクロールすると入力欄が画面から消える。かといって運用中のフォームは組み替えられない',
    releaseDate: '2026-09-01',
    summaryVersion: '1.3.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-table-preview',
    pluginId: 'jaofhhbminbaecfofcblhoknbicpcigd',
    name: 'テーブルプレビュー for Kintone',
    formName: 'テーブルプレビュー for kintone',
    slug: 'table-preview',
    categories: ['一覧表示', '集計・計算'],
    description:
      'レコード一覧に列を1本足し、テーブル（サブテーブル）の明細件数と集計値（作業時間などは〇時間〇分）をバッジで表示します。バッジにマウスを乗せると明細がポップアップで開き、見出しクリックで並べ替え、クリックで固定すればその場で値を直して保存できます。出す一覧も選べます。列ごとに見せる人も絞れます。数値は桁区切り・単位をフィールドの設定どおりに、日時はユーザーのタイムゾーンで表示します。',
    image: '/images/table-preview-banner.png',
    imageWebp: '/images/table-preview-banner.webp',
    imageAlt:
      'テーブルプレビュー for Kintone バナー — 一覧のまま、明細が見える。直せる。サブテーブルの件数と合計をバッジで表示し、ポップアップで明細を開いてその場で編集',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    cardDescription:
      '一覧に明細の件数と合計（時間は〇時間〇分）をバッジで表示。マウスを乗せれば明細がポップアップで開き、見出しクリックで並べ替え、クリックで固定すればその場で値を直して保存できます。出す一覧も選べ、列ごとに見せる人も絞れます。数値は桁区切り・単位をフィールドの設定どおりに、日時はユーザーのタイムゾーンで表示します。',
    problemTitle: '明細の中身を見るために、レコードを1件ずつ開いて戻っている',
    problemDesc:
      '一覧では明細が何行あるかも合計いくらかも分からない。数字を1つ確かめるだけで詳細画面を開いて戻る往復が続き、金額の大きい行を探すにも明細を上から読むことになる',
    releaseDate: '2026-09-05',
    summaryVersion: '1.4.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-image-compress',
    mobile: 'full',
    pluginId: 'afpkgjmmcmbnfdplopejhaaejbjignci',
    name: '画像圧縮 for Kintone',
    formName: '画像圧縮 for kintone',
    slug: 'image-compress',
    multilingual: true,
    guestSpace: true,
    bridge: 'ブリッジが他のアプリに書いたレコードの画像も、設定どおりに圧縮します。',
    bornFrom: 'supporter-request',
    categories: ['一括処理'],
    description:
      'レコードを保存した直後に、添付された画像を自動で圧縮して差し替えます。強さは軽量・標準・高画質から選ぶほか、長辺と品質、または1枚あたりの容量を指定できます。サブテーブル内の写真も対象で、登録済みのレコードはまとめて圧縮できます。',
    image: '/images/image-compress-banner.png',
    imageWebp: '/images/image-compress-banner.webp',
    imageAlt:
      '画像圧縮 for Kintone バナー — 添付写真を自動で圧縮。サブテーブルも、溜まった分もまとめて',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    cardDescription:
      '保存した直後に添付画像を自動で圧縮して差し替えます。強さは軽量・標準・高画質から選ぶほか、長辺と品質、1枚あたりの容量でも指定可能。サブテーブル内の写真も対象で、登録済みのレコードはまとめて圧縮できます。',
    problemTitle: 'スマホで撮った写真がそのまま溜まって、ディスク容量が足りない',
    problemDesc:
      '4MB の写真が何百枚と積み上がるのに、PC 版の Kintone には画像を小さくする機能がない。モバイルアプリの縮小は利用者が毎回選ぶ形で、管理者から一律に決められない',
    releaseDate: '2026-09-05',
    summaryVersion: '1.1.0',
  },
  {
    id: 'kw-footprint',
    mobile: 'partial',
    pluginId: 'hflicpcacdoblelkcbkbiglcoabljfen',
    name: '足あと for Kintone',
    formName: '足あと for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'footprint',
    bridge: 'ブリッジが他のアプリに作った・変えたレコードも、変更の履歴に残します。',
    categories: ['情報共有', '履歴・復元', '一覧表示'],
    description:
      '一覧に足あと列を1本足し、誰が見て誰が直したかを閲覧・編集のマークで表示します。乗せると人と日時・直した項目が出て、詳細画面ではフィールドの横にもマーク。担当者など見てほしい人のうち、まだ見ていない人が分かり、そのレコードだけに絞り込めます。誰かが編集中なら、開いた人の画面にお知らせも出せます。',
    image: '/images/footprint-banner.png',
    imageWebp: '/images/footprint-banner.webp',
    imageAlt:
      '足あと for Kintone バナー — 誰が見て、誰が直したか。一覧でひと目でわかる。一覧の専用列に閲覧と編集の足あと、直したフィールドの横にもマーク、新しいほど濃い4段階で表示',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      '一覧とフィールドの横に、誰が見て誰が直したかを足あとマークで表示。マークに乗せると人と日時・直した項目が出ます。見てほしい人のうち、まだ見ていない人が分かり、そのレコードだけに絞り込めます。誰かが編集中なら、開いた人の画面にお知らせも出せます。',
    problemTitle: '登録したレコードを、誰か見てくれたのか分からない',
    problemDesc:
      '上司や担当者が確認したかは聞いてみるしかなく、担当者のうち誰がまだ見ていないのかも分からない。誰がどの項目を直したかもレコードを1件ずつ開いて変更履歴をたどるしかなく、最近動いた案件と放置された案件の区別も一覧ではつかない。同じレコードを誰かが編集中かも、開いて保存するまで分からない',
    releaseDate: '2026-10-01',
    summaryVersion: '1.5.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-date-assist',
    mobile: 'partial',
    pluginId: 'fmigofnchnfflpjlkblohkmmlljojdca',
    name: '日付入力アシスト for Kintone',
    formName: '日付入力アシスト for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'date-assist',
    multilingual: true,
    guestSpace: true,
    bornFrom: 'supporter-request',
    categories: ['自動入力'],
    description:
      '日付・日時・時刻フィールドの入力を速くする Kintone プラグイン。欄ごとに表示月を選べる（請求日なら先月から開く）カレンダー、「先月末」「翌月第3営業日」などをワンクリックで入れる候補ボタン（欄の右に5個まで）と▼メニュー、1108・R8.11.8・+3 のような略記入力に対応します。時刻は、現在時刻・9:00・現在時刻から30分後などの候補（開始・終了・刻みを決めた範囲でまとめて作ることも可）と、930・午後3時・+1h のような略記で入力できます。候補は基準・月（前後50年まで）・日・営業日・休日の調整を組み合わせて作り、別の日付フィールドを基準にもできます。契約開始日の N 年後の前日（満了日）も入れられます。日付の欄ごとに、マスタのアプリに登録した日だけを選べるように限定でき、カレンダーの［クリア］で日付を消せます。カレンダーの見出しの年・月はプルダウンで選べ、年をまたぐ日付へ1回で移れます。選んだ日付・日時の欄は、詳細・一覧・印刷で和暦（令和8年11月8日など）に表示でき、編集・新規では入力欄の下に和暦を添えます。設定は JSON に書き出して別のアプリに読み込め、フィールドは自動で対応づけます。会社の休日・出勤日・祝日、カレンダービューの非稼働日マスタを営業日の計算に反映。テーブル内の欄にも対応し、モバイルでは「よく使う日付」「よく使う時刻」メニューから入力できます。',
    image: '/images/date-assist-banner.png',
    imageAlt:
      '日付入力アシスト for Kintone プラグイン — 先月から開けるカレンダーと、先月末・翌月第3営業日などをワンクリックで入れる候補ボタン、1108 や R8.11.8 のような略記入力に対応する',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      '先月から開けるカレンダーと、先月末・翌月第3営業日などをワンクリックで入れる候補ボタン。時刻の候補（8:00〜17:00・30分刻みのような範囲も可）と 930・+1h の略記、1108・R8.11.8 の日付の略記、契約開始日の N 年後の前日（満了日）にも対応。別のアプリ（マスタ）に登録した日だけを選べるように限定でき、カレンダーの［クリア］で日付を消せます。カレンダーの年・月はプルダウンで選べ、年をまたぐ日付へ1回で移れます。選んだ日付の欄は、詳細・一覧・印刷で和暦にもできます。設定は別のアプリへ書き出して読み込めます。',
    problemTitle: '先月末や先月15日を入れるたびに、カレンダーの月を戻している',
    problemDesc:
      '請求日に先月末を入れるたびに標準カレンダーの月を戻し、翌月第3営業日のような日付は数えて選んでいる。支払期限を請求日から手計算する手間も毎回かかる。契約の終了日も、開始日の1年後・5年後の前日をうるう年に気をつけて数えている。年をまたぐ日付は、カレンダーの月を1か月ずつ送って選んでいる。詳細や一覧、印刷で日付が西暦でしか出ず、和暦に読み替えている。時刻も、9:00 や現在時刻を毎回打ち込み、30分刻みの時刻を1つずつ登録している。銀行振込ができる支払日や締め日のように選べる日が決まっている欄も、標準の入力では誤った日を入れられてしまう。同じ設定を別のアプリにも入れたいときは、候補を1つずつ作り直している',
    releaseDate: '2026-11-08',
    summaryVersion: '1.6.1',
  },
  {
    id: 'kw-my-shortcut',
    pluginId: 'bgmjillbibnhfneaioinfikoaigidicj',
    name: 'マイショートカット for Kintone',
    formName: 'マイショートカット for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'my-shortcut',
    multilingual: true,
    guestSpace: true,
    categories: ['自動入力'],
    description:
      'よく使う値（あいさつ文・住所・定型文など）を自分のショートカットキーに登録し、フィールドでキーを押すだけで入力できる Kintone プラグイン。登録は Ctrl+I、一覧は Ctrl+P（設定で変更可）。画面にボタンは置かず、フィールドにカーソルを入れたときだけ印が出ます（登録の無いフィールドにも出せます）。キーを決めずに登録し、一覧から選んで入力することもできます。本人だけが見える個人の登録と、設定で指定した管理者が作る全員共通の登録があり、1件の値は最大 5,000 字。文字列・複数行・リッチエディター（カーソル位置に差し込み）・数値などと、テーブル内のフィールドに対応。除外するフィールドも設定できます。印の位置・マーク・色・大きさは設定で変えられます。登録は保管アプリに保存（ゲストスペースではそのスペース内に作成）。多言語対応。',
    image: '/images/my-shortcut-banner.png',
    imageAlt:
      'マイショートカット for Kintone プラグイン — よく使う値を自分のショートカットキーに登録し、フィールドでキーを押すだけで入力できる',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      'よく使う値を自分のショートカットキーに登録し、フィールドでキーを押すだけで入力。個人の登録と全員共通の登録、キーを決めない登録、テーブル内のフィールドにも対応。',
    problemTitle: '同じあいさつ文や住所を、毎回打ち直している',
    problemDesc:
      '見積や日報で、あいさつ文・住所・部署名・定型の説明文を毎回コピーして貼り付けている。人によってよく使う文が違うので管理者が一律には設定できず、社内で決まった文を全員に使わせたくても徹底できない。明細行で同じ値を何度も入れる手間もかかる',
    releaseDate: '2026-11-20',
    summaryVersion: '1.2.0',
  },
  {
    id: 'kw-option-search',
    mobile: 'full',
    pluginId: 'kklaiopkggcpmljkbhpiapcjghiidndg',
    name: '選択肢サーチ for Kintone',
    formName: '選択肢サーチ for kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'option-search',
    multilingual: true,
    guestSpace: true,
    categories: ['自動入力'],
    description:
      'ドロップダウン・複数選択・チェックボックスの選択肢を、文字を打って絞り込み、キーボードだけで選べる Kintone プラグイン。全角・半角、大文字・小文字、ひらがな・カタカナの違いは区別せず、スペースで区切ると「関 支店」のようにすべての語を含む選択肢だけに絞れます。「東京都」に「とうきょう」「tokyo」「13」のような読み・コードなどの別名を登録すると、どれを打っても見つかります。複数選択・チェックボックスは選んだ値をチップで表示し、縦に長いチェックボックスも1行にまとまります。検索欄が空のときは最近使った選択肢を最大5件上に表示。表示方式は、標準の入力部分を検索欄に置き換える方式と、虫めがねボタンで検索パネルを開く方式から欄ごとに選べます。テーブル内の欄にも対応し、スマートフォンでは全画面の検索パネルで選べます。多言語対応。',
    image: '/images/option-search-banner.png',
    imageAlt:
      '選択肢サーチ for Kintone プラグイン — ドロップダウン・複数選択・チェックボックスの選択肢を、文字を打って絞り込み、読みやコードなどの別名でも探せる',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      '選択肢が多いドロップダウン・複数選択・チェックボックスを、文字を打って絞り込み、キーボードだけで選べます。読みやコードの別名でも探せ、最近使った選択肢を上に表示。テーブル内の欄とスマートフォンにも対応。',
    problemTitle: '選択肢が多くて、目的の値をスクロールして探している',
    problemDesc:
      'ドロップダウンの選択肢が何十件もあり、毎回スクロールして目的の値を探している。漢字の選択肢は読み仮名やコードでは探せず、チェックボックスは選択肢が多いとフォームが縦に長くなる。毎回同じ選択肢を選ぶのに、そのたびに探し直している',
    releaseDate: '2026-12-12',
    summaryVersion: '1.1.0',
  },
  {
    id: 'kw-view-tab',
    pluginId: 'chlnffdkpladpcobeleefdlkoblbeejh',
    name: '一覧タブ for Kintone',
    formName: '一覧タブ for Kintone',
    subtitle: 'Kintone プラグイン',
    slug: 'view-tab',
    multilingual: true,
    guestSpace: true,
    categories: ['一覧表示'],
    description:
      'レコード一覧画面の上に、アプリの一覧をタブで並べ、1クリックで切り替えられる Kintone プラグイン。出す一覧・順番・表示名を選べ、形8種・配色10種とカスタム色で見た目を合わせられます。長い一覧名も省略せずに表示できます。タブに入りきらない一覧は「他○件」にまとめる・折り返す・横にスクロールするから選べます。タブに件数、またはレコードの有無の印を表示することもできます（最大5個・既定はオフ）。一覧コントロールなどで隠した一覧はタブに出しません。多言語対応。',
    image: '/images/view-tab-banner.png',
    imageAlt:
      '一覧タブ for Kintone プラグイン — 一覧の切り替えをワンクリックに。一覧名をタブで横並びに表示し、並び順と色を設定でき、件数も表示できる',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    price: 0,
    cardDescription:
      'レコード一覧の上に一覧をタブで並べ、1クリックで切り替えられます。出す一覧・順番・表示名・色を選べ、長い一覧名の全文表示や、件数の表示もできます。',
    problemTitle: '一覧を切り替えるたびに、ドロップダウンから探している',
    problemDesc:
      '「出荷前」「出荷後」などの一覧を1日に何度も行き来するのに、毎回ドロップダウンを開いて一覧名を探している。どんな一覧があるかは開くまで分からず、今どれを見ているかも目に入りにくい',
    releaseDate: '2026-12-24',
    summaryVersion: '1.2.0',
    bornFrom: 'supporter-request',
  },
];

/**
 * プレミアムプラグイン（単品販売なし／プレミアム年間サポーターに含む）。
 * `plugins`（無料のちょこっとプラグイン）とは分離して管理し、プラグイン一覧ページの
 * 「プレミアムプラグイン」セクションでのみ表示する。今後ここに追加していく。
 */
export const premiumPlugins: Plugin[] = [
  {
    id: 'kw-bridge',
    mobile: 'full',
    pluginId: 'djieeeejenngldihbbjilfoiaigmgmji',
    name: 'KIZUNAブリッジ for Kintone',
    formName: 'KIZUNAブリッジ for kintone',
    subtitle: 'KIZUNA Pro プラグイン',
    slug: 'bridge',
    multilingual: true,
    guestSpace: true,
    categories: ['自動入力', '入力チェック', '一括処理'],
    description:
      '保存やボタンをきっかけに、他のアプリのレコードを作る・変える・ステータスを進める処理をルールで自動化し、当社のプラグインとも連携し、画面を通らずに保存したレコードへの採番の当て直しもできます。新規作成・編集の画面にボタンを置いて、日付や値をその場で入れることもできます（置き場所は実際の画面でドラッグして決め、グリッド線とガイドでそろえられ、種類・形・色・書体も選べます）。日付は「先月末日」「59か月後の末日」などを、関数を書かずに選ぶだけで入れられます。ルールの複製もできます。テーブルの列へ行ごとに値を入れる、テーブルの列を変えたときにその行だけを計算する、テーブルの列へ前の行の値を写して必要な行数だけ足す（前の行を直すと次の行も合わせて直る）、テーブルの日付を前の行の日付＋日数（営業日も可）で上から順に入れる、新しく足した行だけを対象にする、宛先を付けたコメントで担当者に通知する、他のアプリのテーブルの列を行を指定して書き換える（見つけた行の選んだ列だけを変える）、総額を回数で分けた請求予定など回数ぶんのレコードを他のアプリにまとめて作る（金額の按分と余り・日付を毎月などに進める・休みの日を避ける・作る前に予定の表で直せる）、他のアプリにレコードを作れたときだけ、このレコードにも値を入れる、付箋ボードなど他のプラグインが書き込んだレコードを書き込み先のチャット通知で送る、期限アラートが出す期限の段階や残り日数をルールの条件や本文の差し込みに使う（期限アラートの帯からルールなしでチャット通知へ渡すこともできる）、といったこともできます。ステータス一括実行で進めたレコードにも「アクションを実行した後」のルールを当てられます。不在カレンダーでの営業日の計算（日本の祝日を休みに数える設定つき）や、当社プラグインをまとめて最新版にする更新機能も備えます。',
    image: '/images/bridge-banner.png',
    imageWebp: '/images/bridge-banner.webp',
    imageAlt:
      'KIZUNAブリッジ for Kintone バナー — 保存したら、他のアプリも、当社プラグインも。条件に合うときだけ、自動で動かす。KIZUNA Pro プラグイン',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'pro',
    cardDescription:
      '保存やボタンをきっかけに、他のアプリのレコードの作成・更新・ステータスの進行を自動化し、当社プラグインとも連携する上位版。画面に置いたボタンでの値の入力、関数なしの日付指定、テーブルの行ごとの入力（前の行の値の写し・前の行を直すと次の行も追従・前の行の日付＋日数も）、コメントでの通知、他のアプリのテーブルの列の書き換え（行を指定）、総額を回数で分けた予定のレコードのまとめ作成、レコードを作れたときだけ元のレコードにも値を入れる設定、付箋ボードなどが書き込んだレコードのチャット通知、期限アラートの期限の段階の条件・差し込みにも対応。営業日の計算は日本の祝日にも対応し、ステータス一括実行で進めたレコードにもアクション後のルールを当てられます。',
    problemTitle: 'アプリをまたぐ更新を、毎回手で転記している',
    problemDesc:
      '受注を保存したら在庫を減らす、案件が完了したら請求のレコードを作る、といったアプリをまたぐ処理を、手作業の転記やアプリごとの JavaScript カスタマイズに頼っている。分割請求や定期の予定を、回数ぶん手で登録しているケースもある。条件や担当が変わるたびに直す手間もかかる',
    releaseDate: '2026-10-25',
    summaryVersion: '2.9.3',
  },
  {
    id: 'kw-search-pro',
    pluginId: 'fnibjdnjhlannncdmkkphekcdbnlhgoo',
    name: 'サーチ Pro for Kintone',
    formName: 'サーチ Pro for kintone',
    subtitle: 'KIZUNA Pro プラグイン',
    slug: 'search-pro',
    multilingual: true,
    guestSpace: true,
    categories: ['検索・閲覧', '集計・計算', '出力・帳票'],
    description:
      '検索・絞り込み・集計・CSV出力を、ひとつの条件でつなぎます。効いている条件は帯に並べて×で外せ、よく使う条件は保存して呼び出せます。集計カードを押して絞り込み、絞った結果はそのまま一括処理へ。4つの機能も1つの設定画面で。絞り込みの窓には、一覧を開いたときの初期値も決められます。窓の［絞り込む］ボタンで反映できます。検索窓の長さ・高さも選べ、ユーザー・組織・グループの名前や、添付ファイルのファイル名でも探せます。窓とカードの色の欄はマイカラーが使えます。CSV は出力できる人（ユーザー・組織・グループ。組織は直接所属している人だけ）を限定できます。指定した人には、検索窓と絞り込みの窓を大きな文字で表示できます。集計カードの絞り込みには、関連レコード一覧の項目と「が空」も使えます。使う機能は機能ごとに選べます。表示は日本語・英語・中国語（簡体字）に対応します。',
    image: '/images/search-pro-banner.png',
    imageWebp: '/images/search-pro-banner.webp',
    imageAlt:
      'サーチ Pro for Kintone バナー — 探す・絞る・集計する・書き出すを、1つに。KIZUNA Pro プラグイン',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'pro',
    cardDescription:
      '検索・絞り込み・集計・CSV出力をひとつの条件でつなぐ上位版。効いている条件は帯に並べて×で外せ、よく使う条件は保存して呼び出せます。集計カードから絞り込み、結果はそのまま一括処理へ。指定した人には入力を大きく表示。集計カードは関連レコードの項目でも絞り込め、小数桁と丸め方も選べます。CSV は出力できる人も限定可。',
    problemTitle: '一覧で探す・絞る・集計する・書き出すが、ばらばらに動く',
    problemDesc:
      '検索すると絞り込みの選択が消える、絞り込んだ結果と集計の数字がそろわない、今どんな条件で見ているのか分からない。毎回同じ条件を作り直し、CSV にしても条件がどこにも残らない',
    releaseDate: '2026-10-25',
    summaryVersion: '1.14.0',
    bridge: 'ブリッジのルールから、全員用の保存した検索の結果を CSV にして、レコードの添付ファイル欄に入れられます。',
    bundles: [
      { id: 'kw-quick-search', role: '検索バー' },
      { id: 'kw-quick-filter', role: '絞り込みの窓' },
      { id: 'kw-summary-bar', role: '集計カード' },
      { id: 'kw-csv-export', role: 'CSV出力' },
    ],
  },
  {
    id: 'kw-lookup-pro',
    mobile: 'partial',
    pluginId: 'niiiehblfbnfacbeimhecogljmalgkik',
    name: 'ルックアップ Pro for Kintone',
    formName: 'ルックアップ Pro for kintone',
    subtitle: 'KIZUNA Pro プラグイン',
    slug: 'lookup-pro',
    multilingual: true,
    guestSpace: true,
    categories: ['自動入力', '検索・閲覧', '入力チェック'],
    description:
      '入力中の候補表示・候補の絞り込み・マスターのその場登録・フリールックアップ・マスター更新の自動反映の5機能を1つの設定画面で使えます。欄ごとの一覧で設定を確認し、まとめて設定で候補表示とその場登録を一括作成。絞り込みの条件をその場登録に引き継ぎ、フリールックアップの取得元が更新されたら詳細画面で知らせます。ルックアップで取得したとき、取得元のテーブルの行をこのアプリのテーブルへまとめて写す「テーブルのコピー」と、追加画面を開いたときに値の入ったルックアップを自動で取得する「自動取得」にも対応。選んだルックアップは、編集画面を開いたときも取り直せます。新規登録のパネルでは漢字の欄に入力した読みを読みの欄へ自動入力でき、絞り込みの条件には作業者（プロセス管理）も指定できます。参照先に名前が重なるレコードがあって値を取得できなかったときは、Kintone の選択画面を自動で開きます。入力中の候補は、文字の大きさと太字にする項目も選べます。ルックアップの欄に打った文字の読みを、新規登録のパネルの読みの欄へ引き継ぐこともできます。機能ごとに「使う」を選べ、表示は日本語・英語・中国語（簡体字）に対応します。',
    image: '/images/lookup-pro-banner.png',
    imageWebp: '/images/lookup-pro-banner.webp',
    imageAlt:
      'ルックアップ Pro for Kintone バナー — ルックアップの入力・絞り込み・登録・自動反映を、1つのプラグインで。KIZUNA Pro プラグイン',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'pro',
    cardDescription:
      'ルックアップの入力・絞り込み・登録・自動反映を1つにまとめた上位版。欄ごとの一覧で設定を確認でき、まとめて設定や、フリールックアップの取得元の更新のお知らせ、取得元のテーブルの行を写すテーブルのコピー、追加画面で値の入ったルックアップを自動で取得し、選んだ欄は編集画面でも取り直せる自動取得に対応し、候補の文字の大きさも選べて、打った文字の読みもその場登録へ引き継げて、機能ごとに「使う」を選べます。',
    problemTitle: 'ルックアップまわりの設定が、機能ごとにばらばらで把握できない',
    problemDesc:
      '候補表示・絞り込み・マスターへの登録・マスター更新の反映を別々に設定していて、どの欄に何を設定したか分からない。同じ欄を何度も選び直す手間がかかり、絞り込みの条件に合わないマスターを登録してしまう。取得元のマスターが変わっても、コピーした値に気づけない。編集画面で［取得］を押し直すか、取り直しの JavaScript を欄ごとに書いている。ルックアップで取得できるのは値だけで、取得元のテーブルの行は手で入れ直している',
    releaseDate: '2026-10-25',
    summaryVersion: '1.14.0',
    bridge: 'ブリッジが他のアプリに書いたレコードでも、フリールックアップはキーに一致する 1 件から値をコピーします。テーブルのコピーも、キーに一致する取得元が 1 件なら、取得元のテーブルの行を写します。',
    bundles: [
      { id: 'kw-lookup-suggest', role: '入力中の候補表示' },
      { id: 'kw-lookup-filter', role: '候補の絞り込み' },
      { id: 'kw-lookup-add', role: 'マスターのその場登録' },
      { id: 'kw-free-lookup', role: 'フリールックアップ' },
      { id: 'kw-lookup-sync', role: 'マスター更新の自動反映' },
    ],
  },
  {
    id: 'kw-file-pro',
    mobile: 'partial',
    pluginId: 'lidjkapphnkccohbiiobeojdmpfdgijm',
    name: '添付ファイル Pro for Kintone',
    formName: '添付ファイル Pro for kintone',
    subtitle: 'KIZUNA Pro プラグイン',
    slug: 'file-pro',
    multilingual: true,
    guestSpace: true,
    categories: ['検索・閲覧', '出力・帳票', '一括処理'],
    description:
      '添付ファイルのプレビュー・一覧のアイコン表示・ZIP出力・画像圧縮・PDFへの書き込みを1つの設定画面で使えます。ZIP出力は、詳細画面で出力のたびにテンプレートを選べます。詳細画面の［このレコードの添付］でテーブル内も含む全添付を並べ、一覧の［添付の容量］で合計と大きいレコード、圧縮でおよそ減る量を確認できます（画像の一括圧縮は、設定でオンにしたときだけ）。ZIP に入れる画像だけを縮める、一覧の［添付を検索］でファイル名と中の語（Kintone の添付ファイルの検索で当たる範囲）から探す、PDF・画像を1つの PDF にまとめる、保存したとき新しく添付したファイルの名前をそろえる、形式・大きさ・点数のきまりで添付を確かめる、許可した人のほかは添付を保存できなくする「ダウンロードの制限」、にも対応します。使う機能は機能ごとに選べ、使わない機能は何も出しません。プレビューは拡大・縮小でき、PDF は中の語の検索・リンク・文字の選択とコピーもでき、見ている箇所（ファイル・PDF のページ・検索語、選んだ文字の箇所）のリンクをコピーして共有でき、画面の右に並べる・別ウインドウで開くこともでき、ファイル名をクリックしたときの開き方（プレビュー・別タブ・別ウインドウ）も選べ、設定でオンにすると、スマートフォン・タブレット（Kintone モバイル）のレコード詳細画面でもタップしてプレビューを開き、そのレコードの添付を前後に切り替えて見られます。表示は日本語・英語・中国語（簡体字）に対応します。',
    image: '/images/file-pro-banner.png',
    imageWebp: '/images/file-pro-banner.webp',
    imageAlt:
      '添付ファイル Pro for Kintone バナー — 見る・見分ける・まとめる・軽くする。添付ファイルの操作を、ひとつに。KIZUNA Pro プラグイン',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'pro',
    cardDescription:
      '添付ファイルのプレビュー・アイコン表示・ZIP出力・画像圧縮・PDFへの書き込みを1つにまとめた上位版。ZIP出力は詳細画面で出力のたびにテンプレートを選べます。添付の検索と容量の確認、ファイル名の統一、添付のきまり、許可した人だけに絞るダウンロードの制限にも対応。プレビューは PDF の中の検索や文字・段落の選択、見ている箇所・選んだ文字の箇所のリンクのコピー（一覧画面からも）もでき、別タブ・別ウインドウでも開け、クリック時の開き方も選べます。スマホ・タブレット（Kintone モバイル）の詳細画面でも、設定でオンにするとタップでプレビューを開けます。',
    problemTitle: '添付ファイルの扱いが、機能ごとにばらばらで把握できない',
    problemDesc:
      '見る・保存する・軽くする・PDFに書き込むを別々のプラグインで設定していて、どの欄に何が効いているか分からない。レコードに添付が散らばり、全部を見るのに手間がかかる。容量が増えても、どのレコードが大きいのか分からない。添付の名前や形式が人によってばらばらで、探すのも、1つの PDF にまとめるのも手作業になる。見せてよいが持ち出されたくない添付も、だれでも保存できてしまう',
    releaseDate: '2026-10-27',
    summaryVersion: '2.6.0',
    bundles: [
      { id: 'kw-file-preview', role: 'プレビュー' },
      { id: 'kw-file-icon-marker', role: 'アイコン表示' },
      { id: 'kw-file-export', role: 'ZIP出力' },
      { id: 'kw-image-compress', role: '画像圧縮' },
      { id: 'kw-pdf-edit', role: 'PDFへの書き込み' },
    ],
  },
  {
    id: 'kw-design-pro',
    mobile: 'partial',
    pluginId: 'iljihgmgbhknfelbemhjdhlpngghchld',
    name: 'デザイン Pro for Kintone',
    formName: 'デザイン Pro for kintone',
    subtitle: 'KIZUNA Pro プラグイン',
    slug: 'design-pro',
    multilingual: true,
    guestSpace: true,
    bornFrom: 'supporter-request',
    categories: ['装飾・配色', '表示・編集制御', '出力・帳票'],
    description:
      'フィールドスタイラー・FormDeco・テーマスタイラー・コメントコントロール・ユーザーオートフィル・帳票デザイナーの6つの機能を、1つの設定画面で使えます。詳細・編集・新規で見せる項目を、役割や場面に合わせてボタンで切り替える「表示パターン」（PC・モバイル。切り替えたパターンは次のレコードに引き継ぐか、開くたびに最初のパターンに戻すかを選べます）、［印刷 ▼］から選ぶ印刷パターン（画面のままの「見たまま」・印刷プレビュー上で整える「仕上げたレイアウト」・帳票テンプレート）、項目の位置・幅・文字の大きさ・改ページを印刷プレビュー上で仕上げるエディタ、一覧から複数件をまとめて印刷、PDF を作って添付ファイルに保存（印刷画面を開かず保存だけで終えることも可）、にも対応します。KIZUNAブリッジのルールから、PDF の作成と本人の押印も実行できます。漢字の氏名などの読みは、ひらがな・カタカナ・ローマ字で自動入力できます。使う機能は機能ごとに選べ、表示は日本語・英語・中国語（簡体字）に対応します。',
    image: '/images/design-pro-banner.png',
    imageWebp: '/images/design-pro-banner.webp',
    imageAlt:
      'デザイン Pro for Kintone バナー — 画面を整えて、そのまま好きなレイアウトで印刷。装飾・配色・承認印など6つのプラグインを1本に、表示パターンの切り替え、印刷プレビューでの仕上げ。KIZUNA Pro プラグイン',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'pro',
    cardDescription:
      '画面の装飾と帳票の6つの機能を1つにまとめた上位版。見せる項目をボタンで切り替える表示パターン（切り替えを次のレコードに引き継ぐかも選択可）、［印刷 ▼］で選ぶ印刷パターン、印刷プレビュー上での仕上げ、一覧からのまとめ印刷、PDF の添付保存に対応します。',
    problemTitle: '画面の見せ方と印刷が、役割や場面ごとに揃えられない',
    problemDesc:
      '項目が多い詳細画面が縦に長く、役割や場面によって見たい項目が違うのに、全員に同じ画面が出る。共用のパソコンで、前の人が切り替えた表示のまま次のレコードが開く。装飾・配色・帳票を別々のプラグインで設定していて、プラグインの枠も足りない。画面のままの体裁で印刷したいのに、帳票をテンプレートから作り直すことになる。印刷の様式を客先用と社内用で出し分けたい。一覧から複数件をまとめて印刷したい。印刷した内容を PDF にして、レコードの添付ファイルに残したい',
    releaseDate: '2026-11-02',
    summaryVersion: '1.13.0',
    bridge: 'ブリッジのルールから、デザイン Pro の PDF の作成（添付ファイルへの保存）と、実行した本人の押印を呼び出せます。',
    bundles: [
      { id: 'kw-field-styler', role: 'フィールドスタイラー' },
      { id: 'kw-form-deco', role: 'FormDeco' },
      { id: 'kw-theme-styler', role: 'テーマスタイラー' },
      { id: 'kw-comment-control', role: 'コメントコントロール' },
      { id: 'kw-user-autofill', role: 'ユーザーオートフィル' },
      { id: 'kw-report-designer', role: '帳票デザイナー' },
    ],
  },
  {
    id: 'kw-portal-pro',
    mobile: 'full',
    pluginId: 'falcfcbpbjfohggkbkdkolloegikdoem',
    name: 'ポータル Pro for Kintone',
    formName: 'ポータル Pro for kintone',
    subtitle: 'KIZUNA Pro プラグイン',
    slug: 'portal-pro',
    multilingual: true,
    guestSpace: true,
    categories: ['情報共有', '集計・計算', '装飾・配色'],
    description:
      'メインのポータルとスペースのポータルに、ウィジェットを並べた画面をドラッグ＆ドロップで組み立てます。アプリ一覧・お知らせ・ショートカット・画像・埋め込みのほか、レコード一覧・数値カード・グラフ・ゲージ・ランキング・カレンダー・カウントダウン・新着の流れ・一覧の表示・地図・チームスケジュールの予定表・自分の担当といったデータのウィジェットを置けます。開いた人ごとに「自分」「自分の組織」「今日」の条件で中身が変わり、ポータルからレコードを登録するクイック入力、［確認しました］で読んだ人を記録するお知らせ、よく使う順に並ぶアプリ一覧（スペースのアプリだけの表示と、分類に入れたアプリだけの表示にも対応。タイルは編集画面でドラッグして並べ替え、押したときに開く一覧は利用者ごとに選べます）と Ctrl+K のランチャーも備えます。期限アラートの設定を貼り付けて、期限の件数と期限が近いレコード、自分の期限のアプリ横断も出せます。画面作成ウィザードのひな形14種とスタイル20種、上のヒーロー帯・左メニュー（見出し・スペースのアプリ・よく使うアプリ・まとめて追加）・最大幅で、見た目まですぐに整えられます。表示する場所は名前の一覧から選べ、右の設定欄はタブで整理されています。スマホ用の画面も別に組め、ウィジェットごとに PC だけ・モバイルだけの出し分けもできます。管理者が許可した画面では、利用者が自分用にウィジェットの移動・大きさの変更・非表示・追加ができ（管理者が固定したウィジェットは動かせません）、アプリの区画を左・右・上から選べ、Kintone 標準の部品の表示・非表示も選べます（PC のみ）。文字の大きさは特大まで選べ、画像にはタイトルの見出しを出せ、レコード一覧では添付ファイルを押して詳細画面やファイルを開けます。左メニューは、見る人に権限の無いスペース・アプリへのリンクを出さず、ポイントしたときの背景色とグループ・見出しの文字色も選べます。「自分の担当」の［すべて見る］は、選んだ一覧で開けます。カレンダーは、見出しからアプリを開け、日付を押して予定を小窓で登録でき、予定も小窓で開けます。自分の担当は、管理者が決めた範囲のアプリから自動で探せます。スペースのお知らせの本文も表示でき、アプリ一覧はマイグループへのまとめて追加と自分用の名前に対応します。表示は日本語・英語・中国語（簡体字）に対応します。',
    image: '/images/portal-pro-banner.png',
    imageWebp: '/images/portal-pro-banner.webp',
    imageAlt:
      'ポータル Pro for Kintone バナー — 開いた人の今日が並び、そのまま仕事が始められるポータル。KIZUNA Pro プラグイン',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'pro',
    cardDescription:
      'メインのポータルとスペースのポータルを、ドラッグ＆ドロップで組み立てる上位版。開いた人ごとに中身が変わる「その人の今日」、ポータルから直接登録するクイック入力、確認ボタン付きのお知らせ、スタイル20種・ヒーロー帯・左メニューのデザインに対応します。マップビューの地図や、チームスケジュールの予定表も置けます。アプリ一覧は、スペースのアプリだけの表示、選んだアプリだけの表示、縦 1 列のメニュー向きのパターン、編集画面でのタイルの並べ替え、利用者ごとに開く一覧の選択にも対応します。ウィジェットの PC・モバイルの出し分けや、期限アラートの件数と期限が近いレコードも出せます。管理者が許可した画面では、利用者が自分用に並べ替え・追加（管理者が固定したウィジェットは動かせません）やアプリの区画の位置の選択もできます。左メニューは、見る人に権限の無いリンクを出さず、色も選べます。文字の大きさは特大まで選べます。カレンダーは日付を押して予定を小窓で登録でき、自分の担当は、アプリを自動で探せます。',
    problemTitle: 'ポータルが見るだけで、必要な情報も入口も散らばっている',
    problemDesc:
      'メインのポータルやスペースは標準のままで、目的のアプリを探すのに手間がかかる。部署ごとに見たい数字や予定が違うのに、全員に同じ画面が出る。重要なお知らせが読まれたかも分からず、日報や申請の登録はアプリを開いてから。スマホには使いやすいホーム画面が無い。利用者が自分の使いやすい並びに変えられない。スペースを開いても、そのスペースのアプリが探しにくい。左メニューに、自分には権限の無いスペースのリンクまで並ぶ。みんなの予定を見るたびに、予定表のアプリを開き直している',
    releaseDate: '2026-11-16',
    summaryVersion: '2.5.1',
  },
  {
    id: 'kw-sheet-pro',
    pluginId: 'kobaoifephbapobeinhbcfjegdpfjegk',
    name: 'シート Pro for Kintone',
    formName: 'シート Pro for kintone',
    subtitle: 'KIZUNA Pro プラグイン',
    slug: 'sheet-pro',
    multilingual: true,
    guestSpace: true,
    categories: ['一覧表示', '一括処理', '集計・計算'],
    description:
      'Kintone の一覧を Excel と同じ操作で使える表にします。範囲の選択・コピーと貼り付け・打ち始めで上書き・ユーザー・組織・グループ選択のセルの編集・フィル・行の追加と削除・検索と置換・集計行・計算列・テーブルの一致した行だけの表示・テーブルの欄を条件にした色付け・1 つの色付けルールに別の欄の条件を複数付けること（すべて満たす／いずれかを満たす）・初期ソートを 3 つの条件で指定すること・キーで移動したとき選んだセルが見える位置まで表示が動くこと・シートの上の検索窓での行の絞り込み・列の「空欄／空欄でない」の絞り込みに対応し、Excel ファイル（xlsx）の取り込み（一覧形式・見出し 2 段・テーブル付き・注文書などの定型の Excel）と、Excel で直して戻す機能、書き出しのひな形、集計表もこれ 1 つで。シート編集・エクセル一括貼り付け・コピーアシスト・横並びシート（絞り込み・区切り線・見出しの色分け）の 4 つを 1 つの設定画面にまとめ、ポータル Pro の「一覧の埋め込み」にも表示できます。日本語・英語・中国語（簡体字）に対応します。',
    image: '/images/sheet-pro-banner.png',
    imageWebp: '/images/sheet-pro-banner.webp',
    imageAlt:
      'シート Pro for Kintone バナー — Excel の操作で、Kintone の一覧を編集・取り込み・書き出し・集計。KIZUNA Pro プラグイン',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'pro',
    cardDescription:
      'Kintone の一覧を Excel と同じ操作で使える上位版。範囲選択・コピー貼り付け・検索置換・集計行・ユーザー選択などのセルの編集、テーブルの行の絞り込みと、複数の条件を組み合わせた色付け、初期ソートの複数指定、キー移動で選んだセルを追いかける表示、シートの上の検索窓、空欄／空欄でないの絞り込みに加え、Excel ファイルの取り込み（注文書などの定型も可）と、Excel で直して戻す機能、書き出しのひな形、集計表に対応。シート編集など 4 つのプラグインも 1 つにまとまります。',
    problemTitle: 'Excel でやっている表の入力・取り込み・集計を、Kintone でも同じ操作でしたい',
    problemDesc:
      '取引先から届く Excel の注文書を、レコードに手で写している。Excel で直したものを Kintone に戻すのに手間がかかり、書き出す Excel の体裁も毎回整え直している。一覧は見るだけで、目当ての行や記入漏れを探すのに時間がかかり、範囲のコピーや検索・置換、クロス集計のために別の Excel を作っている',
    releaseDate: '2026-11-25',
    summaryVersion: '1.8.0',
    bridge: 'シートで一括編集したことをきっかけに、ブリッジのルールを動かせます。',
    bundles: [
      { id: 'kw-sheet-edit', role: 'シート編集' },
      { id: 'kw-excel-paste', role: 'エクセル一括貼り付け' },
      { id: 'kw-clip-assist', role: 'コピーアシスト' },
      { id: 'kw-horizontal-sheet', role: '横並びシート' },
    ],
  },
  {
    id: 'kw-layout-pro',
    pluginId: 'pdlmefmkmfcknfjnjoajbcdndicggehm',
    name: 'レイアウト Pro for Kintone',
    formName: 'レイアウト Pro for kintone',
    subtitle: 'KIZUNA Pro プラグイン',
    slug: 'layout-pro',
    multilingual: true,
    guestSpace: true,
    categories: ['画面レイアウト', '検索・閲覧', '入力チェック'],
    description:
      'レコード画面の区切り方を、1 つの設定画面で組み立てます。区画ごとに「左の枠・右の枠」「タブ」「折りたたみ」を選び、目次の位置（左・上・右のサイドバー）も決められ、ライブプレビューで確かめながら作れます。新規作成は「次へ」で区画ごとに案内する入力ステップ、保存時に未入力の必須項目をまとめて示す一覧、区画を直接開くリンク、Alt＋矢印キーでの区画・タブの移動に対応。タブの見出し用のスペースが無くてもタブを出せ、タブは30件まで追加できます。クイック目次・クイックタブ・アコーディオンタブ・分割ビュー・サイドバー拡張の 5 つも 1 つにまとまります。',
    image: '/images/layout-pro-banner.png',
    imageWebp: '/images/layout-pro-banner.webp',
    imageAlt:
      'レイアウト Pro for Kintone バナー — レコード画面の区切り方を、1 か所で組み立てる。KIZUNA Pro プラグイン',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'pro',
    cardDescription:
      'レコード画面の区切り方を 1 つの設定画面で組み立てる上位版。左右の枠・タブ・折りたたみ・目次の位置を決め、新規作成は「次へ」で順に入力、未入力の必須項目は 1 か所に一覧、区画を直接開くリンクも作れます。見出し用のスペースが無くてもタブが出て、タブは30件まで作れます。目次・タブ・アコーディオン・分割ビュー・サイドバー拡張の 5 つも 1 つにまとまります。',
    problemTitle: '項目の多いレコード画面を、目次・タブ・分割を別々に設定していて、組み合わせが分かりにくい',
    problemDesc:
      '目次、タブ、折りたたみ、左右の分割をそれぞれ別のプラグインで設定していて、全体の見た目が想像しづらい。新規登録は項目が多く、どこまで入力したか迷う。保存したら必須の未入力がどのタブにあるか分からない。特定の区画を開いた状態のリンクを同僚に送りたい',
    releaseDate: '2026-11-30',
    summaryVersion: '1.2.0',
    bundles: [
      { id: 'kw-quick-toc', role: 'クイック目次' },
      { id: 'kw-quick-tab', role: 'クイックタブ' },
      { id: 'kw-accordion-tab', role: 'アコーディオンタブ' },
      { id: 'kw-split-view', role: '分割ビュー' },
      { id: 'kw-sidebar-enhancer', role: 'サイドバー拡張' },
    ],
  },
  {
    id: 'kw-input-guide-pro',
    mobile: 'partial',
    pluginId: 'igjbbdnhepopgmgofabboiidpceiompn',
    name: '入力ガイド Pro for Kintone',
    formName: '入力ガイド Pro for kintone',
    subtitle: 'KIZUNA Pro プラグイン',
    slug: 'input-guide-pro',
    multilingual: true,
    guestSpace: true,
    bornFrom: 'supporter-request',
    categories: ['入力チェック', '自動入力', '表示・編集制御'],
    description:
      '入力の手助けを、1 つの設定画面で組み立てます。入力アシスト・日付入力アシスト・フィールドコメント・注釈アシスト・選択肢サーチ・あいまい照合の 6 つを 1 本にまとめ、フィールドごとの一括設定もできます。保存前のまとめてチェック、表記ゆれの統一、フィールドの説明の自動表示、スクロールしても画面の上部に残る入力の進み具合バー、よく使う選択肢の優先表示に対応。組み合わせの重複チェックは、スマートフォンでも保存するときに確かめます。すでに単品を使っている場合は、設定を読み込んで引き継げます。',
    image: '/images/input-guide-pro-banner.png',
    imageWebp: '/images/input-guide-pro-banner.webp',
    imageAlt:
      '入力ガイド Pro for Kintone バナー — 入力の手助けを、1 か所で組み立てる。KIZUNA Pro プラグイン',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'pro',
    cardDescription:
      '入力の手助けを 1 つの設定画面で組み立てる上位版。入力アシスト・日付入力アシスト・フィールドコメント・注釈アシスト・選択肢サーチ・あいまい照合の 6 つが 1 つにまとまり、保存前のまとめてチェック、表記ゆれの統一、説明の自動表示、入力の進み具合バーを使えます。組み合わせの重複チェックはスマートフォンの保存時にも対応。単品の設定は読み込んで引き継げます。',
    problemTitle: '入力のルールや手助けを何本ものプラグインで設定していて、入力ミスや書き方のばらつきが残る',
    problemDesc:
      '入力の補助、日付の入力、項目の説明、注釈、選択肢の検索をそれぞれ別のプラグインで設定していて、画面の数も設定の手間も多い。保存してから入力漏れや表記のばらつきに気づく。項目が多いレコードで、どこまで入力したか分からない。',
    releaseDate: '2026-12-19',
    summaryVersion: '1.3.0',
    bundles: [
      { id: 'kw-input-assist', role: '入力アシスト' },
      { id: 'kw-date-assist', role: '日付入力アシスト' },
      { id: 'kw-field-comment', role: 'フィールドコメント' },
      { id: 'kw-annotation', role: '注釈アシスト' },
      { id: 'kw-option-search', role: '選択肢サーチ' },
      { id: 'kw-ambiguous-match', role: 'あいまい照合' },
    ],
  },
  {
    id: 'kw-report-designer',
    pluginId: 'cckpmebgmbdippgiicgldindkjlhhbci',
    name: '帳票デザイナー for Kintone',
    formName: '帳票デザイナー for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'report-designer',
    categories: ['出力・帳票'],
    description:
      'お手持ちのPDFや白紙の用紙にレコード値・明細をドラッグ配置して帳票化。図形・チェック欄・表（マスの結合可）・罫線と塗りを直接描け、選択肢は☑☐や○囲みで出せます。長い文字は枠で切る・縮めて収められ、決裁欄の印影は1クリック配置。保管アプリを共用するときは、テンプレートを見られる人をユーザー・組織・グループで限定できます。印刷画面を開かず PDF の添付保存だけで終える設定も選べます。一覧帳票の縞模様は、テーブルを展開した明細でレコードごとに色を変えることもできます。関連レコード一覧（顧客に紐づく案件など）も、明細の表として出せます。',
    image: '/images/report-designer-banner.png',
    imageAlt:
      '帳票デザイナー for Kintone プラグイン — 手持ちの PDF を背景に Kintone のデータをドラッグ配置して請求書・見積書などの帳票を印刷・PDF 保存',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '手持ちの PDF や白紙にレコードの値・明細をドラッグ配置して帳票化。図形・チェック欄・表・罫線を直接描け、選択肢は ☑☐ や ○ 囲みで出せます。決裁欄の印影は 1 クリック、PDF の添付保存にも対応。関連レコード一覧も明細の表として出せ、一覧帳票の縞模様はレコードごとにも。',
    problemTitle: '既存の PDF 帳票に Kintone のデータを流し込みたい／紙の様式の枠・表・チェック欄をそのまま再現したい',
    problemDesc: '請求書・見積書・稟議書を作り直さず 1 件ずつ印刷したい。申込書や点検表のように、枠・表・チェック欄（☑☐）が並ぶ紙の様式を、PDF を作り直さず再現したい。見積を修正して出し直すと添付が同じファイル名で並び、どちらが修正版か開かないと分からない。商品明細と作業明細のように表が 2 つある帳票を 1 枚に収めたい。別のアプリで作った様式を作り直さず使い回したい。申請書の押印欄に承認者の印影と押印日を入れたい。人によって出せる帳票を変えたい。絞り込んだ一覧を 1 枚の表にして印刷したい。テーブルを展開した一覧で、同じレコードの行を同じ色にして見分けやすくしたい。顧客に紐づく案件のような関連レコード一覧を、帳票の明細の表として出したい。備考が長いと下の要素に重なる、明細が少ないと備考との間が空く、表の見出しを複数列にまたがせたい。保管アプリを複数のアプリで共用していて、関係のないテンプレートを他の人に見せたくない。PDF を添付に残すだけなのに、印刷のたびに印刷画面が開いて閉じる手間がかかる',
    releaseDate: '2026-06-20',
    summaryVersion: '1.11.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-dashboard',
    pluginId: 'fdodfjefljonnenalifbgepbldmogoll',
    name: 'ダッシュボード for Kintone',
    formName: 'ダッシュボード for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'dashboard',
    categories: ['集計・計算', '一覧表示'],
    description:
      'グラフ・数値カード・クロス集計表を1枚に集約し、一覧のカスタマイズビューに常設の集計ダッシュボードを描画（勤務時間などは〇時間〇分で集計）。テーブル（サブテーブル）の明細も1行＝1件として集計でき、カードごとの条件で品目などに絞り込めます。期間セレクタで全ウィジェットを連動再集計し、アプリ横断集計・集計キャッシュに対応。クロス集計表は行合計・列合計を個別に表示でき、列合計は表の上端に固定して出すこともでき、ポータルには別々のボードのグラフを横並びに配置できます。条件には「空である」「空でない」のほか、日付の期間（本日・今月・本年など）と関連レコード一覧の項目も使えます。20日締め・9月決算でも、締め日で区切った月・四半期・半期・期で集計できます。ポータル Pro では、カードを1枚ずつ選んで置けます。グラフは、売上予定額と売上確定額のように複数の数値を月ごとに積み上げて表示でき、積み上げ棒には棒の上に合計も出せます。クロス集計表は、件数と成約件数のように複数の数値を各列の下に並べたり、行を2段にして小計を出したりできます。複数の数値の条件が必ず 0 になる設定は、設定画面が赤字で知らせます。日付の分類は、週（12月1週目のような月の何週目）でも集計できます。',
    image: '/images/dashboard-banner.png',
    imageAlt:
      'ダッシュボード for Kintone プラグイン — レコード一覧のカスタマイズビューにグラフ・数値カード・クロス集計表を1枚に集約した集計ダッシュボード',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      'グラフ・数値カード・クロス集計を1枚に集約。締め日で区切った期・月でも集計。時間は〇時間〇分で集計し、テーブルの明細も条件で絞って集計できます。期間セレクタで連動再集計、アプリ横断の集計に対応。ポータルには複数ボードのグラフを並べて常設。ポータル Pro ならカード1枚ずつも置けます。複数の数値を月ごとに積み上げ、合計を棒の上に出すグラフや、データラベルに件数を添える表示も作れます。クロス集計表は複数の数値を並べ、行を2段にもでき、列合計は表の上端にも出せます。必ず 0 になる条件は設定画面で知らせます。条件に日付の期間（今月・本年など）と関連レコードの項目も使えます。クロス集計やグラフは週（月の何週目）ごとにも集計できます。',
    problemTitle: '見たい数字が複数画面に散らばっている',
    problemDesc: '標準グラフは1グラフ1画面。明細テーブルの数値（特定の品目だけ等）も含めて、複数指標・複数アプリの数字を1枚で一望し、ポータルに常設したい',
    releaseDate: '2026-06-27',
    summaryVersion: '1.17.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-attribute-filter',
    pluginId: 'eecphkkockjmkkimmgogjgjnlgagahgl',
    name: '属性制御フィルター for Kintone',
    formName: '属性制御フィルター for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'attribute-filter',
    categories: ['表示・編集制御', '入力チェック'],
    description:
      'ユーザー選択・組織選択・グループ選択フィールドの候補を、所属組織・役職・他フィールドの値・ステータスで自動的に絞り込むプラグイン。準備用のアプリは不要で、所属組織ごとの出し分けは1行＝1組織の対応表で設定。候補外の値は保存時にブロックでき、サブテーブルにも対応。',
    image: '/images/attribute-filter-banner.png',
    imageAlt:
      '属性制御フィルター for Kintone プラグイン — ユーザー選択・組織選択・グループ選択の候補を役職や所属・申請種別などの条件で自動的に絞り込み、誤選択を防ぐ',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      'ユーザー・組織・グループ選択の候補を、所属組織・役職・ほかのフィールドの値・ステータスで自動的に絞り込み。準備用のアプリは不要で、所属組織ごとの出し分けは対応表で設定。候補外の値は保存時に止められます。',
    problemTitle: '担当者や申請先を、部署外まで含めた全員から選ばせたくない',
    problemDesc:
      '申請先組織や承認者を、所属組織・役職・申請種別に応じた候補だけに絞りたい。部署ごとに選べる先が違うのも設定で表現でき、候補外の人が入ったまま保存されるのも防ぎたい',
    releaseDate: '2026-07-01',
    summaryVersion: '2.3.1',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-lookup-sync',
    pluginId: 'ajmelgjgifcehodoklimhbalkjdndjdd',
    name: 'ルックアップ自動同期 for Kintone',
    formName: 'ルックアップ自動同期 for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'lookup-sync',
    categories: ['自動入力', '一括処理'],
    description:
      'ルックアップ元（マスター）の更新を、コピー済みの参照先レコードへ自動で追従。配送先の住所など、登録時点の値を残したい項目は自動更新から外せます。会社名など重複しうるキーにも2つの同期方式で対応し、対象は自動スキャンで検出。サブテーブル・既存データの全件同期・クリア時の戻し確認にも対応します。',
    image: '/images/lookup-sync-banner.png',
    imageAlt:
      'ルックアップ自動同期 for Kintone プラグイン — マスターのレコードを更新すると、その値をルックアップでコピーした参照先アプリの既存レコードを自動で追従更新する',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      'マスターを更新すると、ルックアップで値をコピーした参照先レコードを自動で最新化。配送先など残したい項目は自動更新から外せ、重複しうるキーにも2方式で対応。サブテーブルや既存データの全件同期もできます。',
    problemTitle: 'マスターを直しても、コピー済みの値が古いまま',
    problemDesc: '会社名や単価を直しても、過去にルックアップした参照先レコードは古いまま。まとめて最新化したい',
    releaseDate: '2026-07-04',
    summaryVersion: '2.5.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-related-enhancer',
    mobile: 'partial',
    pluginId: 'omdiblonbpnnkdlolocbmildpnljcocc',
    name: '関連レコード拡張 for Kintone',
    formName: '関連レコード拡張 for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'related-enhancer',
    bridge: '別のアプリの保存・削除をきっかけに、このアプリの集計を保存し直します（明細を保存したら親の合計を更新するなど）。',
    categories: ['集計・計算', '検索・閲覧', '一覧表示'],
    description:
      '関連レコード一覧を集計・見た目・検索で強化し、一覧フィールドが無くてもサブテーブルの行を表にして集計できるプラグイン。別アプリ（このアプリ自身も可）のレコードを照合キーで集め、サブテーブルの中の項目が一致した行だけを表示・合計。申請者を照合キーに、自分の過去の申請履歴も並べられます。グループ別小計・期間・条件書式・集計値の保存に対応し、グループ別の集計は最大5つのサブテーブルへ書き込めます（手入力の列を残して更新も可・プレミアム）。集計カード・時間（〇時間〇分）の集計・ステータス絞り込みも備え、集計値はカードごとに別の数値フィールドへ保存（書き込み保存・一括保存）できます。複数のアプリの関連レコードを1か所にまとめる「まとめ一覧」にも対応（プレミアム）。',
    image: '/images/related-enhancer-banner.png',
    imageAlt:
      '関連レコード拡張 for Kintone プラグイン — レコード詳細の関連レコード一覧に合計・平均・件数などの集計カードを表示し、見た目・検索/ソートを強化する',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '関連レコード一覧に集計カード・見た目・検索を追加。一覧フィールドが無くても、別アプリ（このアプリ自身も可）のサブテーブルの行を照合キーで集めて表にし合計できます。グループ別小計・時間の集計、集計値の保存やサブテーブルへの書き込みにも対応。',
    problemTitle: '関連レコード一覧では、サブテーブルの行を集めて集計できない',
    problemDesc: '関係する情報が複数のアプリに分かれていて、関連レコード一覧を並べると該当のないアプリも場所を取る。日報のサブテーブルに書いた案件ごとの作業時間を、案件の画面にその案件の分だけ集めて合計したい。休暇申請の画面に、自分の過去の申請履歴を並べたい（標準の関連レコード一覧はユーザー選択を条件にできない）。関連レコードの合計・件数を別アプリやExcelで出している。承認済みだけ・特定の区分だけ・表示外の項目やサブテーブルも集計したい。区分ごとの件数や合計を、別のサブテーブルに書き出したい（確認日などの手入力は残したまま）',
    releaseDate: '2026-07-11',
    multilingual: true,
    guestSpace: true,
    summaryVersion: '2.6.0',
  },
  {
    id: 'kw-card-board',
    pluginId: 'haefkbnglnmpoajgkipohcdjlfkkmooa',
    name: 'カードボード for Kintone',
    formName: 'カードボード for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'card-board',
    bridge: 'カードをドラッグしてフィールドの値やステータスを変えたときも、ブリッジのルールが動きます。カードの添付ファイル名をクリックすると、添付ファイルプレビュー・添付ファイル Pro のプレビューがその場で開きます。',
    multilingual: true,
    guestSpace: true,
    categories: ['一覧表示', '集計・計算'],
    description:
      'レコード一覧を「状態カード（上部）＋詳細カード（下部）」の2段カンバンに切替表示するプラグイン。詳細カードを状態カードや下段のレーンへドラッグ&ドロップしてステータス・選択肢・文字列の値を変更でき（ドラッグ中は画面が自動スクロール）、状態別の件数・集計値を全幅で俯瞰（勤務時間などの時間は〇時間〇分で集計）。連動（カンバン）/個別（ギャラリー）モード・添付サムネイル・ライブプレビュー付き設定に対応。カードに添付ファイル名を並べ、クリックで添付ファイルプレビューを開けます。選択式の欄は値ごとに文字色を変えられます。ユーザー・組織・グループごとのレーンに分けて、ドラッグで担当を付け替えられます。カードのドラッグで KIZUNAブリッジのルールを動かせ、日本語・英語・中国語（簡体字）で表示できます。',
    image: '/images/card-board-banner.png',
    imageAlt:
      'カードボード for Kintone プラグイン — レコード一覧を状態カード＋詳細カードの2段カンバンに切替え、ドラッグ&ドロップでステータスを変更し、状態別の件数・集計を俯瞰する',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '一覧を「状態カード＋詳細カード」の2段カンバンに切替。D&D（下段のレーンへも・ドラッグ中は自動スクロール）でステータス・選択肢・文字列を変更、状態別の件数・集計（時間は〇時間〇分）を俯瞰。連動/個別モード・添付サムネ・添付ファイル名からプレビュー・値ごとの文字色・ユーザー/組織/グループごとのレーン。ブリッジ連携・多言語対応。',
    problemTitle: '表の一覧では状態別の進捗が掴めない',
    problemDesc: '状態別の件数や合計が一目で分からず、ステータス変更も1件ずつ手作業。カードが多くても、ドラッグで動かせるボードにしたい',
    releaseDate: '2026-07-19',
    summaryVersion: '1.6.0',
  },
  {
    id: 'kw-chat-notify',
    pluginId: 'cfammdmfpjcmjlfhpofpllgkbkcihjmf',
    name: 'チャット通知 for Kintone',
    formName: 'チャット通知 for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'chat-notify',
    bridge: 'ブリッジが他のアプリに書いたレコードについても、書き込み先のアプリの通知ルールでチャットに通知します。',
    categories: ['通知・メール'],
    description:
      'レコードの追加・更新・削除・ステータス変更・手動送信・一括通知をきっかけに、Slack / Teams / Google Chat / LINE WORKS / Chatwork へ自動通知。最大5件の条件と変更検知で絞り込み、差し込みテンプレートで本文を組み立て、数値・日時はフィールドの設定どおりの書式で差し込めます。',
    image: '/images/chat-notify-banner.png',
    imageAlt:
      'チャット通知 for Kintone プラグイン — レコードの追加・更新・ステータス変更をきっかけに Slack・Microsoft Teams・Google Chat・LINE WORKS / Chatwork へ自動通知',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      'レコードの追加・更新・削除・ステータス変更・手動送信・一括通知をきっかけに、Slack / Teams / Google Chat / LINE WORKS / Chatwork へ自動通知。条件と変更検知で絞り込み、差し込みテンプレートで本文を組み立て、数値・日時はフィールドの設定どおりの書式で差し込めます。',
    problemTitle: 'Kintone を開くまで、更新に気づけない',
    problemDesc: '大事なレコードが登録されても担当者が気づかず対応が遅れる。かといって全部通知すると誰も読まなくなる',
    releaseDate: '2026-07-29',
    summaryVersion: '2.3.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-sidebar-enhancer',
    pluginId: 'fohbimdpjdledfljmghngkbimikfgnkk',
    name: 'サイドバー拡張 for Kintone',
    formName: 'サイドバー拡張 for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'sidebar-enhancer',
    categories: ['画面レイアウト'],
    description:
      'レコード詳細画面の右サイドバー（コメント・変更履歴の隣）に独自タブを5つ増設できるプラグイン。値を引き継いで他アプリへレコード追加、URL・地図・Box の共有リンクを画面を離れずプレビュー、プロセス管理のステータス履歴と滞留日数、ステータス別チェックリスト、アプリガイドを常設。変更履歴の「このバージョンに戻す」を表示する人も絞れます。期限アラートの「期限」タブも、サイドバーの中に並べられます。フォームのレイアウトは一切変更しません。他の製品のタブを、同じ右サイドバーに並べて置けます。',
    image: '/images/sidebar-enhancer-banner.png',
    imageWebp: '/images/sidebar-enhancer-banner.webp',
    imageAlt:
      'サイドバー拡張 for Kintone プラグイン — レコード詳細画面の右サイドバーにレコード追加・リンク・進捗（プロセス管理）・確認・ガイドの5タブを増設し、フォームのレイアウトは変えずに機能を追加できる',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '右サイドバーに5つのタブを増設。他アプリへのレコード追加・URL・地図・Box の共有リンクのプレビュー・プロセス管理のステータス履歴と滞留日数・チェックリスト・ガイドを、フォームを変えずに追加できます。変更履歴の「戻す」を出す人も指定できます。期限アラートの「期限」タブも並べられます。他の製品のタブも右サイドバーに並べられます。',
    problemTitle: 'レコードを開いたまま、次の作業ができない',
    problemDesc: '関連レコードの登録や地図の確認で別タブへ離脱し、戻ると一覧の位置を見失う。かといってフォームに項目は増やしたくない。編集できる人が誰でも履歴から過去の版に戻せるのも困る',
    releaseDate: '2026-07-30',
    summaryVersion: '1.4.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-input-template',
    mobile: 'full',
    pluginId: 'npnalkmflfpgbbhdlhhlcdigoojpocjg',
    name: '入力テンプレート for Kintone',
    formName: '入力テンプレート for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'input-template',
    categories: ['自動入力'],
    description:
      'あらかじめ登録した「値のセット」を選ぶだけで、複数フィールドとテーブル明細をまとめて入力できるプラグイン。共通テンプレートは、新規作成の画面を開くだけで値とテーブルの行が入るようにもできます。日付は「本日」、担当者は「ログインユーザー」で持てます。管理者が作る共通と、各ユーザーが詳細画面から作る個人テンプレートの2階層。個人テンプレートは、保存するときに値を書き換えることも、作ったあとに編集することもできます。ルックアップは適用するだけで参照先の値まで自動で取得します。値をまとめてコピーするコピーボタンも使えます。レコードごとに違う値を入れる欄は、テンプレートに記録しないよう除外できます。KIZUNAブリッジ v1.10.0 以降と組み合わせると、適用した値でもブリッジのルールが動きます。',
    image: '/images/input-template-banner.png',
    imageAlt:
      '入力テンプレート for Kintone プラグイン — 登録した値のセットを選ぶだけで複数フィールドとテーブル明細をまとめて入力し、共通テンプレートと個人テンプレートの2階層で管理する',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '登録した値のセットを選ぶだけで複数フィールドとテーブル明細を一括入力。新規作成の画面を開くだけで自動で入れる設定も。日付は「本日」、担当者は「ログインユーザー」で持てる。共通と個人の2階層。個人テンプレートは保存時に値を書き換え・あとから編集もできる。ルックアップも適用だけで自動取得。値をまとめてコピーするボタンも。記録しない欄の指定も。ブリッジのルールにも連動。',
    problemTitle: '毎回おなじ内容を打ち直している',
    problemDesc: '標準の初期値は1パターンだけで、テーブルの行数や行ごとの値は決めておけない。レコード再利用は元レコード探しと不要項目の消去が要り、定型の明細行も毎回手で足している',
    releaseDate: '2026-08-02',
    summaryVersion: '1.9.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-barcode-assist',
    mobile: 'full',
    pluginId: 'bahfobplbiddbjfgdifnpglofgelkgep',
    name: 'バーコードアシスト for Kintone',
    formName: 'バーコードアシスト for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'barcode-assist',
    categories: ['自動入力', '検索・閲覧', '出力・帳票'],
    description:
      'スマホのカメラやハンディスキャナでバーコード・QRを読み取り、レコードへ入力／検索／予定と実績の照合／一覧でまとめて更新。GS1 のロット・使用期限も分けて入れ、値からコードを作ってA4ラベル印刷まで。5機能は個別にオン／オフ。',
    image: '/images/barcode-assist-banner.png',
    imageWebp: '/images/barcode-assist-banner.webp',
    imageAlt:
      'バーコードアシスト for Kintone バナー — かざすだけで、台帳がそろう。スマホのカメラで読む・探す、予定と実績を照合、コード生成からA4ラベル印刷まで',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      'スマホのカメラやハンディスキャナでバーコード・QRを読み取り、入力・検索・予定と実績の照合・一覧でまとめて更新。GS1 のロット・使用期限も分けて入れ、値からコードを作ってA4ラベル印刷まで。',
    problemTitle: '現物とレコードの突き合わせが手打ち',
    problemDesc: '棚卸・検品・出荷で型番を目視で読んで手入力し、ステータスも1件ずつ更新している。桁ずれや入力漏れが起き、ラベルの発行も別ソフトで二重管理になっている',
    releaseDate: '2026-08-10',
    summaryVersion: '1.3.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-pdf-edit',
    mobile: 'partial',
    pluginId: 'bipolgklpkbelnpikabehboagbopofff',
    name: 'PDF編集アシスト for Kintone',
    formName: 'PDF編集アシスト for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'pdf-edit',
    bornFrom: 'supporter-request',
    categories: ['出力・帳票', '情報共有', '入力保護'],
    description:
      '添付PDFに押印画像・手書き・テキスト・図形9種・矢印をその場で書き加えて保存。スマホ対応のサイン専用モードは署名欄を最大10か所登録でき、欄ごとの案内つきで複数の項目を順番に書いてもらえます。白塗りでは残る情報を焼き直して物理削除する墨消し、原本を残す世代管理、パスワード付きPDFにも対応。',
    image: '/images/pdf-edit-banner.png',
    imageWebp: '/images/pdf-edit-banner.webp',
    imageAlt:
      'PDF編集アシスト for Kintone バナー — 印刷せず、その場で書き込む。そして、本当に消せる。添付PDFへの押印・手書き・テキスト・図形と、ページを焼き直す墨消し',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '添付PDFに押印・手書き・テキスト・図形をその場で書き加えて保存。スマホで書くサインは、署名欄（最大10か所）ごとの案内つきで、複数の項目を順番に書いてもらえます。白塗りでは残る情報を焼き直して消す墨消しつき。',
    problemTitle: '添付PDFへの押印や現場でのサインのたび、Kintoneの外へ出ている',
    problemDesc: '押印のために印刷してスキャンし直している。現場でお客様の署名をもらうのに確認書を紙で持ち出している。お客様欄と自社欄の2か所に署名する帳票で、2人目のサインを毎回動かしている。会社名・氏名・日付など書いてほしい項目が複数あり、何を書くかを口頭で説明している。金額や個人情報を白く塗って隠したつもりでも、元の文字はファイルに残っている',
    releaseDate: '2026-08-21',
    summaryVersion: '1.5.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-calendar-view',
    mobile: 'full',
    pluginId: 'oagclocaohgifopdddhfpamnbpdnlgim',
    name: 'カレンダービュー for Kintone',
    formName: 'カレンダービュー for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'calendar-view',
    multilingual: true,
    guestSpace: true,
    bridge: 'ブリッジの不在カレンダーを、人ごとの予定表（タイムライン）や月のカレンダーで見られます。カレンダー上で予定を動かした・追加したときも、ブリッジのルールが動きます。ブリッジで作成・更新したレコードにも、［時間帯で日時を決める］の設定を当てられます。',
    categories: ['一覧表示', '検索・閲覧', '入力チェック'],
    description:
      'レコードの開始・終了を、カレンダー（年/月/週/日/リスト）と担当者・会議室ごとのタイムラインに切り替えて表示。予定のない担当者も空白の行で常に表示。予定のバーに表示する項目も選べ、タイトルとの2段表示もできます。ドラッグで日程変更、空いている時間の検索、項目ごとに判定してどの操作でも効く重複警告、繰り返し予定、祝日同梱。サブテーブルの行も予定にでき、行ごとに色分けできます。予定の追加方法も選べ、追加モーダルから必須項目やルックアップも入力できます。日本語・英語・中国語（簡体字）で表示できます。日付と時間帯を選ぶだけで開始・終了が決まる使い方や、タイムラインの3か月・6か月・1年表示にも対応。予定の複製と、削除の取り消しもできます。月・週・日・リストごとに、バーへ出す項目も選べ、並べ替えもできます。週・日の時刻間隔は利用者ごとに切り替えられます。編集モーダルで添付ファイルの受け取りとコメントの確認もでき、タイムラインの行は開始が早い順にも並べられます。リストでは、コメントがある予定に印を付けたり、列の幅を変えたりできます。重複警告は他のアプリの予定とも判定でき、ログインユーザーの予定を目立たせたり、担当者ごとに自動で色分けしたりできます。追加モーダルから入力値ごと標準の追加画面へ移ることもできます。テーブルの行を予定にしている設定では、カレンダーから既存のレコードへ行の追加・削除・複製ができ、新しいレコードも作れます。重ねるレイヤーの予定は選択肢の値ごとに色分けでき、モーダルに出す欄は選択肢の値に応じて切り替えられ、フィールドの初期値も入ります。標準の追加画面で保存したあとは、カレンダーに戻せます。終日の予定の扱いも選べ、表示や保存のときの通信の回数も減らしました。削除は標準の詳細画面で行うこともでき、カレンダー上で削除したときは指定のURLへ削除の通知も送れます。1つの設定を複数の一覧で使え、設定の複製もできます。日時は Kintone のユーザー設定のタイムゾーンで表示し、表示中のタイムゾーンをツールバーに常に出して、日本など19都市とUTCへその場で切り替えられます。予定のドラッグ中は画面の端で自動スクロールします。ビューのHTMLはボタン1つで作成します。文字列（1行）の欄には、別のアプリのレコードを複数選んで区切り文字つきで入力でき、候補の並びはソート順で決められます。タイムラインは、3か月・6か月を日ごとの目盛りで見られ、左端に項目を列で並べて固定でき、文字の大きさも選べます。重ねたレイヤーの予定は、タイムラインで元の予定と同じ行に並べられ、祝日の日付の見出しには祝日名が出ます。タイムラインの行は、見出しのボタンや設定で、好きな項目の昇順・降順に並べ替えられます。',
    image: '/images/calendar-view-banner.png',
    imageWebp: '/images/calendar-view-banner.webp',
    imageAlt:
      'カレンダービュー for Kintone バナー — 誰がいつ空いているか、探せるカレンダー。ダブルブッキングは、その場で止める。年・月・週・日・リストとタイムライン',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '予定をカレンダーと、担当者・会議室ごとのタイムラインで表示。ドラッグで日程変更、空き時間の検索、どの操作でも効く重複警告つき。テーブルの行も予定にでき、カレンダーから行の追加や新しいレコードの作成もできます。繰り返し予定と祝日にも対応。削除の通知も送れます。1つの設定を複数の一覧でも使えます。表示中のタイムゾーンをツールバーに出し、その場で切り替えられます。ポータル Pro の「一覧の表示」に置くと、月表示が枠の高さに収まります。文字列の欄には、別のアプリのレコードを複数選んで入れられます。タイムラインは6か月まで見られ、日ごとの目盛りと左端の列にも対応します。重ねた予定を同じ工程の行に並べ、祝日名も表示できます。行は好きな項目で並べ替えられます。',
    problemTitle: '予定は Kintone にあるのに、予定表は別の場所にある',
    problemDesc:
      '一覧では予定の前後関係が読めず、誰がいつ空いているかも分からない。ホワイトボードやExcelの予定表に同じことを書き写し、会議室を二重に予約してしまう。レコードのテーブルに持つ相談や作業の行も、予定表では見るだけで、追加はレコードの画面を開き直している。該当するレコードがまだ無い予約は、先に別の画面でレコードを作ってから入れている。Kintone の Webhook で外部と連携しているのに、カレンダーから消した予定は連携先に残る。同じ設定で絞り込みだけ変えた一覧がほしいのに、設定をコピーできず、一から作り直している。海外の参加者と同じ予定を見るとき、いま何時基準で表示されているのか画面から分からない。別のアプリのマスタから複数のレコードを選んで1つの文字列の欄に入れたいが、手で打ち込んでいる。担当者・会議室ごとの予定を半年先まで日ごとに見たいが、タイムラインは週ごとの目盛りまでで、行の横に部署や用途の項目も並べられない。工程ごとの行に期間と特定の日の作業を並べたいが、重ねた別の予定は「未設定」の行にまとまってしまうタイムラインの行を納期などの項目の順で見たいが、並べ替えられない。',
    releaseDate: '2026-08-22',
    summaryVersion: '2.17.0',
  },
  {
    id: 'kw-drive-connect',
    pluginId: 'pehinebgobbkbkbgmlmcnadncgcnfgff',
    name: 'ドライブ連携 for Kintone',
    formName: 'ドライブ連携 for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'drive-connect',
    categories: ['一括処理', '自動入力', '情報共有'],
    description:
      'レコードの添付ファイルを Google ドライブへ転送し、Kintone にはリンクだけを残します。レコード単位のフォルダを命名ルールごと自動生成し、差分検知で二重転送を防止。転送後に Kintone 側を削除して容量を節約でき、一覧からの一括転送にも対応。手動ボタンの形と色も設定できます。フォルダ名に使う値が変わったときは、フォルダ名を合わせることもできます。',
    image: '/images/drive-connect-banner.png',
    imageWebp: '/images/drive-connect-banner.webp',
    imageAlt:
      'ドライブ連携 for Kintone バナー — 添付は、ドライブへ。Kintone にはリンクだけ。レコード単位のフォルダ自動生成と差分検知つき',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '添付ファイルを Google ドライブへ転送し、Kintone にはリンクだけを残します。レコード単位のフォルダを自動で作り、差分検知で二重転送を防止。転送後に Kintone 側を消して容量を節約でき、一覧からの一括転送にも対応。',
    problemTitle: '添付ファイルが増え続けて、Kintone の容量が足りない',
    problemDesc:
      '容量を買い増すか、古いレコードから手で消すかの二択。ドライブへ手で上げて共有URLを貼る運用も、件数が増えるとフォルダの命名がばらついて追えなくなる',
    releaseDate: '2026-08-30',
    summaryVersion: '1.3.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-lookup-filter',
    mobile: 'full',
    pluginId: 'fiiogbdfdclefnpehfckcohfkgnlbogj',
    name: 'ルックアップ絞り込み for Kintone',
    formName: 'ルックアップ絞り込み for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'lookup-filter',
    multilingual: true,
    guestSpace: true,
    categories: ['検索・閲覧', '表示・編集制御', '入力チェック'],
    description:
      'ルックアップの［取得］で開く選択画面を、打つたびに絞れる探しやすい検索画面にし、候補を入力中のレコードの値で絞り込みます。表示項目と並びは Kintone のルックアップの設定どおりで、数値は単位・桁区切りどおり、添付ファイルの画像はサムネイルで表示。選択肢・数値・ユーザーなど文字列以外や、数万件のマスタも探せます。選んだ値を Kintone が取得できなかったとき（参照先に名前が重なるレコードがあるとき）は、Kintone の選択画面を自動で開きます。',
    image: '/images/lookup-filter-banner.png',
    imageWebp: '/images/lookup-filter-banner.webp',
    imageAlt:
      'ルックアップ絞り込み for Kintone バナー — 入力中のレコードの値で候補を絞り込み、条件に合わない値は保存時に止める',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      'ルックアップの選択画面を探しやすくし、候補を入力中のレコードの値で絞り込みます。表示は Kintone の設定どおりで、数値の書式や添付画像のサムネイルにも対応。選択肢・数値・ユーザーなども探せ、数万件のマスタも全件から探せます。',
    problemTitle: 'ルックアップの選択画面が探しにくく、候補が多すぎる',
    problemDesc:
      '取引先を選ぶ画面に何百件も並び、目的の1件を探すのに時間がかかる。標準の選択画面は打ちながら絞れず、選択肢やユーザーの項目では探せない。絞り込みの初期設定は入力中のレコードの値を見られないので、案件の担当営業所や区分に応じて候補を変えられない。絞り込んだあとの画面も、Kintone のルックアップで決めた表示項目と並びのまま、選択肢やユーザーでも探したい',
    releaseDate: '2026-09-03',
    summaryVersion: '1.8.0',
  },
  {
    id: 'kw-form-connect',
    pluginId: 'gnhmdmgjogeamgcmjnlachccmcdjojce',
    name: 'フォーム連携 for Kintone',
    formName: 'フォーム連携 for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'form-connect',
    categories: ['自動入力', '一括処理'],
    description:
      'Google フォームの回答を、回答スプレッドシート経由で Kintone アプリへ取り込みます。列とフィールドの対応づけは設定画面の表だけで完結し、見出しとフィールド名が一致する列は自動で対応づけ。回答IDで二重登録を防ぎ、複数のフォームを1つのアプリへ集約できます。',
    image: '/images/form-connect-banner.png',
    imageWebp: '/images/form-connect-banner.webp',
    imageAlt:
      'フォーム連携 for Kintone バナー — 無料の Google フォームが、そのまま入力窓口になる。回答を自動でレコード化、GAS 不要・コード不要、複数フォームを1アプリに集約',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      'Google フォームの回答を、回答スプレッドシート経由で Kintone のレコードに取り込みます。列とフィールドの対応づけは設定画面の表だけで完結し、見出しが一致する列は自動で対応。回答IDで二重登録も防ぎます。',
    problemTitle: '社外から集めた回答を、Kintone へ手で打ち直している',
    problemDesc:
      'Google フォームで申込や問い合わせを受けているが、Kintone へ載せるには CSV を書き出して貼り付けるか、1件ずつ入力するしかない。GAS を書く手もあるが、作った人しか直せないものを業務に挟みたくない',
    releaseDate: '2026-09-11',
    summaryVersion: '1.1.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-lookup-add',
    pluginId: 'eceebgmaoamfpbobbjkjcmlncibfmpnp',
    name: 'ルックアップ新規登録 for Kintone',
    formName: 'ルックアップ新規登録 for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'lookup-add',
    multilingual: true,
    guestSpace: true,
    bornFrom: 'supporter-request',
    categories: ['自動入力', '入力チェック'],
    description:
      'ルックアップの候補に無いレコードを、入力中の画面を離れずに参照先アプリへ登録し、そのまま取得まで終わらせます。打った文字・このレコードの値・絞り込みの条件を引き継いで入力欄に入れ、キーや会社名など選んだ項目で似ているレコードを先に見せるので重複登録も防げます。漢字の氏名を入力すると読みの欄にひらがな／カタカナを自動で入れることもでき（最大5組）、ルックアップの欄に打った文字の読みも引き継げます。',
    image: '/images/lookup-add-banner.png',
    imageWebp: '/images/lookup-add-banner.webp',
    imageAlt:
      'ルックアップ新規登録 for Kintone バナー — ルックアップで「探しても無い」を、その場の登録で終わらせる。［取得］の隣に「＋新規登録」／フォーム編集は不要、似たレコードを先に表示して二重登録を防ぐ、登録から取得まで自動／サブテーブル内も対応',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      'ルックアップの候補に無いレコードを、入力中の画面を離れずに登録し、取得まで終わらせます。打った文字や絞り込みの条件を引き継ぎ、キーや会社名など選んだ項目で似ているレコードを先に出して重複も防ぎます。氏名の読みの自動入力にも対応し、打った苗字の読みも引き継げます。',
    problemTitle: 'ルックアップで探しても、まだ参照先アプリに無い',
    problemDesc:
      '見積を入力している途中で取引先が参照先アプリに無いと気づき、別のアプリを開いて登録し、戻って探し直すことになる。入力中の内容が消えるのが怖くて、とりあえず空欄のまま保存してしまう',
    releaseDate: '2026-09-13',
    summaryVersion: '1.3.0',
  },
  {
    id: 'kw-annotation',
    mobile: 'full',
    pluginId: 'jlhoinomneggmfbinlghbkfdpgfkdoad',
    name: '注釈アシスト for Kintone',
    formName: '注釈アシスト for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'annotation',
    multilingual: true,
    guestSpace: true,
    bornFrom: 'supporter-request',
    categories: ['情報共有', '入力チェック'],
    description:
      'ボタンの隣や画面の上部など、Kintone がラベルを置けない場所へ説明を貼れます。実際の画面でドラッグして位置を決め（グリッド線とガイド線でそろえられ、ラベルも目印にでき、隠れた項目の横にも置けます）、見せ方は常時・ホバー・クリック・見出しを出して開け閉めから選択。ステータスや見ている人などの条件で出し分け、［申請する］を押したら消える注釈や、入力に合わせて出し入れする注釈も作れます。ヘルプボタンで利用者が自分で出し入れもでき、一覧画面・グラフ画面にも置けます。色の欄はマイカラーを登録できるカラーパレット付きで、画面表示は日本語・英語・中国語（簡体字）に対応します。',
    image: '/images/annotation-banner.png',
    imageWebp: '/images/annotation-banner.webp',
    imageAlt:
      '注釈アシスト for Kintone バナー — ラベルを置けない場所に、説明を貼る。ボタンの隣・画面の上部へ自由に配置、見せ方は常時・ホバー・クリック、注釈ごとに言語を出し分け',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      'Kintone がラベルを置けない場所（標準ボタンの隣・画面上部・一覧のツールバー・グラフ画面）へ説明や注意書きを貼れます。位置は実際の画面でドラッグして決め、ステータスや見ている人などの条件で出し分けできます。長い説明は見出しだけ見せて開け閉めできます。',
    problemTitle: '操作の注意を書いておく場所が、画面に無い',
    problemDesc:
      '「この欄は空欄のまま保存しないで」「回答したらステータスを進めて」と一言書きたいのに、Kintone のラベルはフォームの中にしか置けない。ボタンの隣にも画面の上部にも置けないので、結局マニュアルに書いて、読まれないまま同じ間違いが繰り返される',
    releaseDate: '2026-09-25',
    summaryVersion: '1.9.0',
  },
  {
    id: 'kw-sheets-sync',
    pluginId: 'ohmmppnaihnpjjkkhamjgafdfdbjaeji',
    name: 'スプレッドシート連携 for Kintone',
    formName: 'スプレッドシート連携 for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'sheets-sync',
    categories: ['情報共有', '自動入力'],
    description:
      'Google スプレッドシートと Kintone を双方向に同期。社外の方がシートに入れた行はレコードに、Kintone で変えた値はシートの同じ行へ書き戻します。列ごとに入力する側を決め、両方で変わった列は競合ルールでそろえます。',
    image: '/images/sheets-sync-banner.png',
    imageWebp: '/images/sheets-sync-banner.webp',
    imageAlt:
      'スプレッドシート連携 for Kintone バナー — スプレッドシートと Kintone を、双方向に。社外の方は Google スプレッドシートで入力、入力された行を Kintone のレコードへ自動取り込み、Kintone での変更をシートへ書き戻し',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      'Google スプレッドシートと Kintone を双方向に同期。社外の方がシートに入れた行はレコードになり、Kintone で変えた値はシートの同じ行へ書き戻します。列ごとに入力する側を決め、両方で変わった列は競合ルールでそろえます。',
    problemTitle: '社外とはスプレッドシート、社内は Kintone で二重に入力している',
    problemDesc:
      '協力会社や取引先とは Google スプレッドシートで進捗を共有しているが、社内は Kintone で管理している。同じ内容を両方に打ち、どちらが新しいか分からなくなる。CSV を往復させると、相手が同時に直した値を上書きして消してしまう',
    releaseDate: '2026-09-29',
    summaryVersion: '1.1.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-quick-filter',
    pluginId: 'dfcpgpncgpboabgcbijadbmldmeoopgp',
    name: 'クイックフィルター for Kintone',
    formName: 'クイックフィルター for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'quick-filter',
    multilingual: true,
    guestSpace: true,
    categories: ['検索・閲覧', '一覧表示'],
    description:
      '一覧の上にフィールドごとの絞り込みの窓を並べ、件数つきの候補から値を選ぶだけで絞り込めます。複数の窓は同時に効き、複数行の文字列の行やキーワード入力でも絞り込め、テーブル内やルックアップ先・関連レコード先の値にも対応します。日付は期間ボタンでも絞れ、テーブル内の日付にも使えます。窓ごとに初期値を決めておけば、一覧を開いたときから絞り込んだ状態で表示できます。窓の［絞り込む］ボタンで、選んだ条件を一覧に反映できます。選択は一覧ごとに記憶されます。帯の配色のカスタムには、マイカラーが使えます。',
    image: '/images/quick-filter-banner.png',
    imageWebp: '/images/quick-filter-banner.webp',
    imageAlt:
      'クイックフィルター for Kintone バナー — 値を選ぶだけで、一覧が絞れる。フィールドごとの窓から件数つきの候補を選択、複数の窓が同時に効く、テーブル・ルックアップ先・関連レコード先の値でも絞り込み',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '一覧の上に並んだ窓から、件数つきの候補を選ぶだけで絞り込めます。複数の窓は同時に効き、長いメモ欄はキーワードでも、日付は期間ボタンでも絞れます。窓ごとの初期値で、開いたときから絞り込んだ状態にもできます。テーブル内や別アプリの値にも対応し、選択は一覧ごとに記憶。',
    problemTitle: '一覧を絞るたびに、フィールド・条件・値を選び直している',
    problemDesc:
      '担当者やステータスで絞りたいだけなのに、Kintone 標準の絞り込みでは毎回フィールドと条件と値を組み立てる。そのフィールドにどんな値があるのか分からないまま入力して、表記の違いで 0 件になることもある',
    releaseDate: '2026-10-11',
    summaryVersion: '1.5.0',
  },
  {
    id: 'kw-horizontal-sheet',
    pluginId: 'iifejidiignphlclhmjdaknfgjlmkhjf',
    name: '横並びシート for Kintone',
    formName: '横並びシート for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'horizontal-sheet',
    categories: ['一覧表示', '集計・計算', '装飾・配色'],
    description:
      'レコードを1列ずつ横に並べ、大・中・小の3段の分類見出しでまとめた表をカスタマイズビューに作ります。日付から年・月・日を切り出し、レコードの無い日は空の列に。セルはその場で編集でき、見出しの▼から見たい年度・部門の列だけに絞り込め、分類の区切り線と値ごとの色分けで見やすくできます。列の追加・並べ替え・分類ごとの集計列・条件付き書式も使えます。',
    image: '/images/horizontal-sheet-banner.png',
    imageWebp: '/images/horizontal-sheet-banner.webp',
    imageAlt:
      '横並びシート for Kintone バナー — レコードを横に並べて、比べる・入れる。1レコード＝1列で並べ、大・中・小の3段の分類見出し、分類ごとの集計列、表の上でそのまま編集',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      'レコードを1列ずつ横に並べ、店舗別・月別の数字を大・中・小の3段の分類見出しでまとめて比べられます。表の上でそのまま編集でき、▼から見たい年度・部門の列だけに絞り込め、区切り線と色分けで分類の切れ目も一目で分かります。分類ごとの集計列や条件付き書式も使えます。',
    problemTitle: '店舗別・月別の数字を横に並べて比べられず、Excel に書き出している',
    problemDesc:
      'Kintone の一覧は1レコード1行なので、店舗別・月別・業者別のレコードを横に並べて見比べられない。標準のクロス集計表は見るだけで、値の編集ができない。結局 Excel に書き出して表を作り直し、数字を直すたびに Kintone と二重に管理することになる。年度や部門が増えて表が横に長くなると、見たい列を探すだけで手間がかかる',
    releaseDate: '2026-10-16',
    summaryVersion: '1.4.0',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-free-lookup',
    mobile: 'full',
    pluginId: 'pgpecibgmogebgjfnbciihfikmiophjl',
    name: 'フリールックアップ for Kintone',
    formName: 'フリールックアップ for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'free-lookup',
    multilingual: true,
    guestSpace: true,
    bridge: 'ブリッジが他のアプリに書いたレコードでも、キーに一致する 1 件から値をコピーします。',
    bornFrom: 'supporter-request',
    categories: ['自動入力', '検索・閲覧'],
    description:
      '文字列（1行）フィールドの横に［取得］［クリア］を出し、自分のアプリを含む別アプリのレコードから値をコピーします。区分で参照先アプリを切り替えたり取得時に選んだり、すべての参照先からまとめて探したりでき、入力中にキーの下へ候補も出せます。テーブルは行ごとに取得できます。キーが重複しても候補から選べ、照合で1件に決めて取得もできます。件数の多いアプリでも、先頭の500件を表示し、入力したキーワードで全件から探せます。候補の一覧の数値や日時は、参照先アプリのフィールドの設定どおりに表示します。',
    image: '/images/free-lookup-banner.png',
    imageWebp: '/images/free-lookup-banner.webp',
    imageAlt:
      'フリールックアップ for Kintone バナー — 標準のルックアップでは届かない参照を、［取得］で。自分のアプリも参照先にでき、区分で参照先アプリを切り替え、テーブルの行ごとに取得、重複したキーも候補から選択',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '自分のアプリも参照先にできる［取得］ボタン。区分で参照先アプリを切り替え、すべての参照先からまとめて探せます。入力中の候補も出せ、テーブルの行ごとに取得でき、重複のあるキーは候補から選ぶか、照合で1件に決められます。数値や日時は参照先の設定どおりに表示します。',
    problemTitle: '標準のルックアップでは、自分のアプリや重複のあるキーを参照できない',
    problemDesc:
      '同じアプリの別レコードを参照したい、キーに重複があって取得できない、区分によって参照先のアプリを変えたい。標準のルックアップではどれもできない。CSV で読み込むと参照エラーになり、テーブルの行ごとに別のアプリから取ることも難しい',
    releaseDate: '2026-10-21',
    summaryVersion: '1.4.0',
  },
  {
    id: 'kw-box-connect',
    pluginId: 'kjgflindgcfcddnjlnaifecpaaedjhkn',
    name: 'Box連携 for Kintone',
    formName: 'Box連携 for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'box-connect',
    categories: ['一括処理', '自動入力', '情報共有'],
    description:
      'レコードの添付ファイルを Box へ転送し、Kintone にはリンクだけを残します。レコード単位のフォルダを命名ルールごと自動生成し、差分検知で二重転送を防止。転送後に Kintone 側を削除して容量を節約でき、共有リンクの作成や一覧からの一括転送にも対応。添付ファイルが無いレコードでも、フォルダだけ先に作れ、添付ファイルのフィールドが無いアプリでもレコードごとのフォルダを作れます。1 つのルールで複数の添付ファイルフィールドをまとめて転送することもできます。フォルダ名に使う値が変わったときは、フォルダ名を合わせることもできます。詳細画面のボタンで、Box にあると確かめた添付だけをレコードごとに確認して削除できます。フォルダの中身の表示から、Box へ直接ファイルを追加することもできます。',
    image: '/images/box-connect-banner.png',
    imageWebp: '/images/box-connect-banner.webp',
    imageAlt:
      'Box連携 for Kintone バナー — 添付は、Box へ。Kintone にはリンクだけ。レコードごとのフォルダを自動作成・差分検知で二重転送なし・転送後の削除で容量を節約',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '添付ファイルを Box へ転送し、Kintone にはリンクだけを残します。フォルダの自動生成と差分検知つきで、共有リンクの作成や詳細画面でのフォルダの中身の表示にも対応。添付ファイルのフィールドが無いアプリでもレコードごとのフォルダを作れ、Box にあると確かめた添付だけを詳細画面から削除することもできます。フォルダの中身の表示から Box へ直接ファイルを追加することもできます。複数の添付ファイルフィールドも 1 つのルールでまとめて転送できます。',
    problemTitle: '添付ファイルが Box にも Kintone にもあって、容量が足りない',
    problemDesc:
      '容量を買い増すか、古いレコードから手で消すかの二択。Box へ手で上げて共有URLを貼る運用も、件数が増えるとフォルダの命名がばらついて追えなくなる',
    releaseDate: '2026-10-23',
    summaryVersion: '1.6.0',
    multilingual: true,
    guestSpace: true,
    bridge: 'ブリッジのルールから、レコードの添付ファイルを Box へ転送できます。',
    bornFrom: 'supporter-request',
  },
  {
    id: 'kw-record-acl-assist',
    mobile: 'full',
    pluginId: 'jadehbhgagbpfhkffajflenobnnkcpla',
    name: 'レコード権限アシスト for Kintone',
    formName: 'レコード権限アシスト for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'record-acl-assist',
    bornFrom: 'supporter-request',
    categories: ['表示・編集制御', '自動入力', '一括処理'],
    description:
      'レコードの値から見せる相手を決め、アクセス権のルールが使うフィールドへ保存のたびに自動で入れます。組織・グループ・ユーザーのフィールドへ種類ごとに入れ、上の組織や値ごとの対応表にも対応。関わる組織が複数でもルール1本で全員が見られます。今あるレコードへは下見つきで一括反映。',
    image: '/images/record-acl-assist-banner.png',
    imageWebp: '/images/record-acl-assist-banner.webp',
    imageAlt:
      'レコード権限アシスト for Kintone バナー — レコードの内容に合わせて、見られる組織・人を自動で設定。関わる組織が複数でも全員が見られる・上の組織にも自動で見せる・内容が変われば見られる人も自動で変わる',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '組織・ユーザー・グループ選択や選択肢の値から、見せる相手を自動で入れます。組織・グループ・ユーザーの入れ先を1つの設定で使え、関わる組織が複数あっても、アクセス権のルール1本で全員が見られます。',
    problemTitle: '複数の組織が関わるレコードで、アクセス権のルールが最初の1本しか使われず、片方の組織しか見られない',
    problemDesc:
      'Kintone のレコードのアクセス権は、上から順に最初に当たったルールだけを使う。組織ごとにルールを並べると、複数の組織が関わるレコードでは片方の組織しか見られない。ルールを増やして調整しても、組織やレコードが増えるたびに見直しが要る',
    releaseDate: '2026-10-24',
    summaryVersion: '1.3.1',
    multilingual: true,
    guestSpace: true,
  },
  {
    id: 'kw-due-alert',
    mobile: 'full',
    pluginId: 'oclhhilfiddladmcnalbndboohlfnkkb',
    name: '期限アラート for Kintone',
    formName: '期限アラート for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'due-alert',
    multilingual: true,
    guestSpace: true,
    categories: ['一覧表示', '通知・メール', '画面レイアウト'],
    description:
      '期限が近いレコード・過ぎたレコードを、一覧の色と目印（「あと2日」「2日超過」）、件数の帯、詳細画面のお知らせ、右サイドバーの「期限」タブで知らせるプラグインです。通知を増やさず、開いた画面で気づけます。帯の件数を押すと、その段階のレコードだけの一覧になります。期限の欄がないアプリでも、「受付日＋7日」「承認待ちになってから＋8時間」のように期限を算出でき、日付の月の末日を期限にすることもできます。テーブルの行ごとに期限を判定し、同じ行の担当者に知らせることもできます。自分の担当のレコードだけを対象にすることや、見せる相手の指定もできます（プレミアム）。無料でも、期限のルール1つで色・目印・件数の帯を使えます。サイドバー拡張・一覧スタイラー・KIZUNAブリッジ・ポータル Pro とも連携し、日本語・英語・中国語（簡体字）に対応します。',
    image: '/images/due-alert-banner.png',
    imageAlt:
      '期限アラート for Kintone バナー — 通知を増やさず、開いた画面で期限に気づける。一覧の色と目印・件数の帯・詳細画面のお知らせ。プレミアムプラグイン',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '期限が近い・過ぎたレコードを、一覧の色と目印、件数の帯、詳細画面のお知らせと期限タブで知らせます。通知は増やしません。「受付日＋7日」や月末のように期限を算出でき、テーブルの行ごとの判定や自分の担当だけの表示もできます。',
    problemTitle: '期限が近いレコードや過ぎたレコードに、開くまで気づけない',
    problemDesc:
      '案件・問い合わせ・申請の期限が、一覧では他の項目に埋もれて見えない。期限切れに気づくのは催促されてから。通知を増やすと見られなくなる。期限の欄がないアプリでは、受付日からの日数を目で数えている。テーブルの行ごとの期限や月末の期限は、行ごとの担当者に伝わりにくい',
    releaseDate: '2026-11-28',
    summaryVersion: '1.1.0',
    bridge: '期限の段階や残り日数をルールの条件・本文に使えます。帯のボタンからルールなしでチャット通知へも渡せます。',
  },
  {
    id: 'kw-acl-checker',
    pluginId: 'hnpinjdceiigpadhfplfpagcfmjjkkhg',
    name: 'アクセス権チェッカー for Kintone',
    formName: 'アクセス権チェッカー for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'acl-checker',
    bornFrom: 'supporter-request',
    multilingual: true,
    guestSpace: true,
    categories: ['表示・編集制御'],
    description:
      '指定したユーザー・組織・グループから見たレコード画面を、管理者が自分の画面のまま確認できるプラグインです。ダミーアカウントでログインし直す必要がありません。見えない理由は「アプリのアクセス権 2 行目」のように設定の行まで表示し、一度も効かない行や並び順の誤りを自動で見つけて直し方を案内します。組織・グループのメンバーを順に確認、組織やグループを組み合わせた仮想ユーザー、全員の権限の一覧、複数人の比較、他のプラグイン・JavaScript の再現はプレミアム年間サポーターで使えます。確認中は保存を止めます。',
    image: '/images/acl-checker-banner.png',
    imageAlt:
      'アクセス権チェッカー for Kintone バナー — その人の画面で、アクセス権を確かめる。ダミーアカウント不要で見え方を再現・効いた設定を行番号まで表示・並び順のミスを自動で検出',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '指定した人から見たレコード画面を、ログインし直さずに管理者の画面のまま確認します。見えない理由を設定の行まで表示し、効かない設定行や並び順の誤りも見つけます。',
    problemTitle: '権限を変えたあと、その人に本当に見えるのか確かめられない',
    problemDesc:
      'アクセス権を設定しても、特定の人にだけ見えない・見えすぎるときに、どの設定が効いているのか分からない。確認のためにダミーアカウントでログインし直している。並べ替えたら効かなくなった行がないか、一覧で確かめる方法がない',
    releaseDate: '2026-12-03',
    summaryVersion: '1.0.0',
  },
  {
    id: 'kw-admin-assist',
    pluginId: 'kgehcpeimmghnpnagemcpnfcccdcapmj',
    name: '管理者アシスト for Kintone',
    formName: '管理者アシスト for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'admin-assist',
    multilingual: true,
    categories: ['履歴・復元', '検索・閲覧', '出力・帳票'],
    description:
      '組織変更や異動のあと、各アプリのプロセス管理で作業者が外れていないか、いない人が残っていないかを、記録した過去と今を比べて見つける管理者向けのプラグインです。Kintone は組織の削除やユーザーの停止で、プロセス管理の作業者から黙って外します。組織図（向き・拡大縮小・ミニマップで見渡せ、配下を含めた人数も分かる）、プロセスのフロー図（矢印・向き・手動配置・ステータスを避ける線）、アプリ一覧（列ごとに絞り込める）、アプリどうしのつながり図（アイコン・スペースの色・矢印・重ならない配置・ノードの移動・スペースごとの表示切り替え）を1つの画面で見られ、画面を開くと組織とプロセス管理、各アプリのプラグインとカスタマイズの状態を1日1回まで自動で記録します。ユーザーや組織を選んで、作業者に設定されているアプリを探すこともできます。記録する人は、ユーザーのほか組織・グループでも指定できます。アプリに入れたプラグインと JavaScript・CSS のカスタマイズを一覧にし、未使用・無効のまま・更新ありなど見直しが必要なものを見つけて、Excel・CSV・HTML などで書き出す機能と、1つのアプリの設定書を書き出す機能も付いています。記録日の比較、作業者の設定チェックの一覧と CSV 出力、アプリ点検（長期間更新されていない・レコードが 0 件のまま・アプリ名に指定の文字列が残っているアプリなど）はプレミアムです。無料でも、組織図・プロセスのフロー図（5アプリまで）・自動記録・アプリ一覧・プラグインの見直しと書き出し・設定書の書き出しを使えます。名前は見る人の言語で表示し、選択欄はクリックで全候補が開いて入力で絞り込めます。選んだフィールドを、ほかのアプリ（複数可）へまとめて追加することもできます（同じフィールドコードは上書きしません。内容の確認は無料、コピーの実行はプレミアム）。日本語・英語・中国語（簡体字）に対応します。',
    image: '/images/admin-assist-banner.png',
    imageAlt:
      '管理者アシスト for Kintone バナー — 組織変更のあとの、作業者の外れを見つける。組織図とプロセスのフロー図を1画面で、作業者の設定チェックで外れを洗い出し、記録した過去と今を比べる。プレミアムプラグイン',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '組織変更や異動のあと、プロセス管理の作業者が外れていないかを、記録した過去と今を比べて見つけます。組織図・プロセスのフロー図・アプリ一覧を1画面で見られ、状態は自動で記録します。入れたプラグインの見直し、アプリの設定書の書き出し、ほかのアプリへのフィールドのコピーもできます。',
    problemTitle: '組織変更や異動のあと、どのアプリのプロセス管理で作業者が外れたのか分からない',
    problemDesc:
      'Kintone は、組織を削除したりユーザーを停止したりすると、プロセス管理の作業者から黙って外す。承認が止まってから気づき、数百のアプリの設定を1つずつ開いて確かめることになる。組織図は共通管理でしか見られず、変更前の姿も残っていない。どのアプリにどのプラグインやカスタマイズが入っているかも、アプリを1つずつ開かないと分からない。複数のアプリに同じフィールドを足すときは、1つずつ同じ設定を作り直すことになる',
    releaseDate: '2026-12-07',
    summaryVersion: '1.3.0',
  },
  {
    id: 'kw-ai-card-assist',
    mobile: 'full',
    pluginId: 'hiiinpibpphmknokjpnajfmhbjgmpjaf',
    name: 'AI名刺アシスト for Kintone',
    formName: 'AI名刺アシスト for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'ai-card-assist',
    multilingual: true,
    guestSpace: true,
    categories: ['自動入力', '情報共有', '出力・帳票'],
    description:
      '名刺を撮影またはファイルで選ぶと、お客様が契約している生成 AI（Gemini・OpenAI・Claude・Azure OpenAI）が読み取り、確認画面で直してから、名刺アプリに登録するプラグインです。スマホのカメラからその場で登録でき、取引先マスタへの紐づけ（登録のあとからでも可能）、同じ人が登録済みのときのお知らせ（一致した理由つき）、ふりがなと英字氏名の補完、vCard の書き出し（スマホの連絡先へ）も使えます。名刺アプリと取引先マスタは、プラグインから自動で作れます。読み取りと登録は枚数に制限がなく、AI の利用料はお客様が AI 事業者へ直接支払います（1 枚あたりのおおよその目安は製品ページに掲載）。表と裏の両面の読み取り、最大 50 枚のまとめて読み取り（表示項目の選択・登録前の形式の確認・取引先の新規登録）、同じ人の異動履歴、社内の知り合いの表示と人脈マップ、CSV・vCard の取り込みと書き出し、住所の整形、読み取り項目の追加、部署・役職の分類はプレミアムです。日本語・英語・中国語（簡体字）に対応します。',
    image: '/images/ai-card-assist-banner.png',
    imageAlt:
      'AI名刺アシスト for Kintone バナー — 名刺を撮るだけで、AIが読み取って顧客台帳に。4社のAIから選んで読み取り・取引先ごとに自動で整理・異動履歴・人脈マップ',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '名刺を撮影すると、お客様が契約している生成 AI が読み取り、確認してから名刺アプリに登録します。スマホからその場で登録でき、取引先への紐づけ（あとからでも可能）や、理由つきの同じ人のお知らせ付き。ふりがなと英字氏名も補います。表裏の両面、まとめて読み取り（取引先の新規登録も一緒に）、異動履歴、社内の知り合いの表示にも対応します。',
    problemTitle: '名刺の手入力が面倒で登録が滞り、社内で誰がどの会社と名刺交換したのか分からない',
    problemDesc:
      '展示会や商談でもらった名刺を、あとからまとめて手入力している。登録が後回しになり、名刺が個人の机に眠る。同じ会社に別々の担当者が営業してしまう。相手が異動・昇進しても追えず、同じ人のレコードが増える。名刺管理サービスと Kintone の連携は費用がかさむ',
    bornFrom: 'supporter-request',
    releaseDate: '2026-12-19',
    summaryVersion: '1.2.0',
  },
  {
    id: 'kw-ai-ocr-assist',
    mobile: 'full',
    pluginId: 'knpcecbhdemegkdmahhjpomjgncaejlo',
    name: 'AI-OCR アシスト for Kintone',
    formName: 'AI-OCR アシスト for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'ai-ocr-assist',
    multilingual: true,
    guestSpace: true,
    categories: ['自動入力', '一括処理', '入力チェック'],
    description:
      '請求書・注文書・納品書・申込書などの書類（画像・PDF）を、お客様が契約している生成 AI（Gemini・OpenAI・Claude・Azure OpenAI）が読み取り、確認画面で直してから Kintone のレコードに取り込むプラグインです。見本の書類に「読み取る箇所」と「入れるフィールド」を割り当てておくだけで、同じ種類の書類を何枚でも同じ形で取り込めます。割り当ては［AI で下書きを作る］で作れ、枠は移動や大きさの変更で直せます。表の明細はサブテーブルの行へ展開し、小計・消費税・合計の検算、複数ページの PDF、和暦と英語の日付に対応します。取引先などのルックアップは、読み取った名前で参照先を探して入れ、見つからない・複数あるときは「読み取りの注意」から選んで直せます。詳細画面での読み取りと確認は、書類の枚数に制限がありません。AI の利用料はお客様が AI 事業者へ直接支払います（1 ページあたりのおおよその目安は製品ページに掲載）。有効なテンプレートを 6 つ以上使う、一覧からのまとめて読み取り、Box・Google ドライブのフォルダからの取り込み、直した内容から指示文の改善案を作る機能はプレミアムです。日本語・英語・中国語（簡体字）に対応します。',
    image: '/images/ai-ocr-assist-banner.png',
    imageAlt:
      'AI-OCR アシスト for Kintone バナー — 書類を置くだけで、Kintone に入る。見本の書類に読み取る箇所とフィールドを割り当て、AI が読み取り、確認してからレコードに取り込む',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '見本の書類に読み取る箇所とフィールドを割り当てておくと、請求書などの書類を AI が読み取り、確認してからレコードに取り込みます。割り当ては AI の下書きで作れ、明細の表・金額の検算・複数ページの PDF に対応。Box・Google ドライブの書類のまとめての取り込みもできます。',
    problemTitle: '請求書や注文書を見ながら Kintone に手で打ち込んでいて、時間がかかり打ち間違いも出る',
    problemDesc:
      '届いた請求書・注文書・納品書を見ながら、取引先・日付・金額・明細を 1 件ずつ入力している。書類ごとに打ち込む場所が違い、明細が長いと時間がかかる。Box や Google ドライブに溜まった書類を、1 つずつ開いて添付し直している。AI-OCR のサービスは、月額費用がかさみ、Kintone との連携にも別の設定が要る',
    releaseDate: '2026-12-26',
    summaryVersion: '1.0.0',
  },
  {
    id: 'kw-zoom-connect',
    mobile: 'full',
    pluginId: 'jaiioanallgbbiipcfbfkbnccgjaamhn',
    name: 'Zoom連携 for Kintone',
    formName: 'Zoom連携 for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'zoom-connect',
    multilingual: true,
    guestSpace: true,
    categories: ['自動入力', '情報共有'],
    description:
      '予定のレコードの詳細画面で［Zoom 会議を作成］を押すと、お客様の Zoom アカウントに会議を作り、参加 URL・ミーティング ID・パスコードをレコードに書き込むプラグインです。日時を変えたときは［作り直す］、不要になったときは［会議を削除］で、Zoom 側の会議もそろえられます。レコードの日時と Zoom 会議の日時がずれていると、詳細画面で知らせます。Zoom の管理者が作った Server-to-Server OAuth アプリの情報を設定するだけで、中継サーバーや Make などの連携サービスは要りません。プレミアムでは、一覧の［Zoom から取り込む］で、Zoom の管理画面で直接登録した会議も含む今後の会議をまとめてレコードにできます（定期的な会議は 1 回ごとに 1 件・削除された会議は「削除済み」）。取り込みは、一覧を開いたときに自動で行うこともでき（一覧を開くたび〜1日1回）、定期的なミーティングかどうかをフィールドに書き込めます。複数の利用者から空いている人を自動で選び（一覧の順・使用回数が少ない順・前後の余白・同時に開ける会議の数）、招待文のコピー、会議の設定の初期値、会議のあとの記録（実際の開始・終了・参加人数）、ボタンの表示条件、KIZUNA ブリッジ連携が使えます。日本語・英語・中国語（簡体字）に対応しています。',
    image: '/images/zoom-connect-banner.png',
    imageAlt:
      'Zoom連携 for Kintone バナー — 予定のレコードから、Zoom 会議をボタン 1 つで。空いている利用者を自動で選んで会議を作り、参加 URL をレコードに書き込む',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription:
      '予定のレコードのボタン 1 つで Zoom 会議を作り、参加 URL・ミーティング ID・パスコードを書き込みます。削除・作り直し・日時のずれの知らせ付き。Zoom に登録されている今後の会議の取り込み（一覧を開いたとき自動も可・定期か単発かも書き込める）、空いている利用者の自動選択、招待文のコピー、会議のあとの記録の取り込みも使えます。',
    problemTitle: '予定ごとに Zoom で会議を作って、URL をレコードに貼り直している',
    problemDesc:
      '商談や面談の予定を Kintone に入れたあと、Zoom を開いて会議を作り、参加 URL を予定に貼っている。複数の人が Zoom アカウントを使い回していて、空いているアカウントを探すのに手間がかかる。日時を変えると、Zoom の会議が古いまま残る。Zoom の管理画面で直接登録した会議が Kintone に無く、アカウントの空き状況がつかめない。ボタンを押し忘れると予定が最新にならない。一覧でどれが定期的なミーティングか分からない。Make などの連携サービスや中継サーバーを用意するのは大げさ',
    bornFrom: 'supporter-request',
    bridge: 'ブリッジのルールから、Zoom 会議の作成・削除・作り直し、会議のあとの記録の取り込みを実行できます。',
    releaseDate: '2026-12-24',
    summaryVersion: '1.2.0',
  },
  {
    id: 'kw-team-schedule',
    mobile: 'partial',
    pluginId: 'blljogkgmbilmaekeiniopikjgmpnafp',
    name: 'チームスケジュール for Kintone',
    formName: 'チームスケジュール for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'team-schedule',
    multilingual: true,
    bornFrom: 'supporter-request',
    bridge: '予定表で予定を追加・変更したあとに、ブリッジのルールを動かせます。',
    categories: ['情報共有', '一覧表示', '入力チェック'],
    description:
      '社員・部署・会議室の予定を、1枚の予定表に並べて共有するプラグインです。グループ週表示・日表示・個人の月表示があり、PC では名前を押すとその人の週の予定も開けます。設備だけの表示にも切り替えられます。空いた場所を押して登録し、ドラッグで時間を変えられます。同じ人・同じ設備の重なりを知らせ、件名とメモを参加者と作成者だけに見せる非公開の予定にも対応します。繰り返し予定、部署の予定、全員の予定、日本の祝日と会社休日、予定の内容を引き継いだ日報などの記録、スマートフォンの表示が使えます。ポータル Pro と組み合わせると、ポータルにも予定表を置けます。プレミアムでは6人以上の表示、設備の追加、重複の禁止、仮予定、空き時間を見ながらの登録、未記録の印、デザインの追加が使えます。日本語・英語・中国語（簡体字）に対応しています。',
    image: '/images/team-schedule-banner.png',
    imageAlt: 'チームスケジュール for Kintone バナー — みんなの1週間が、ひと目でわかる。社員の予定も会議室も1枚の予定表で',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription: '社員と会議室の予定を1枚の予定表で共有。登録・ドラッグでの変更、重なりの確認、非公開の予定、予定から日報を書く機能も。ポータル Pro でポータルにも置けます。',
    problemTitle: 'みんなの予定と会議室の空きが、ひと目で分からない',
    problemDesc: '予定を各自の手帳や表計算ファイルで管理していて、誰がいつ空いているか分からない。会議室や社用車の二重予約が起きる。予定を別の場所で管理していて、日報を書くときに件名や時間を打ち直している。',
    releaseDate: '2027-01-01',
    summaryVersion: '1.1.1',
  },
  {
    id: 'kw-map-view',
    pluginId: 'nedpdbecagiknodfhjclombbpcgcbdpi',
    name: 'マップビュー for kintone',
    formName: 'マップビュー for kintone',
    subtitle: 'プレミアムプラグイン',
    slug: 'map-view',
    mobile: 'full',
    multilingual: true,
    bornFrom: 'supporter-request',
    bridge: '地図でピンの位置を直したあとに、ブリッジのルールを動かせます。',
    categories: ['一覧表示', '検索・閲覧'],
    description:
      'アプリのレコードの住所を1枚の地図にピンで表示。ピンからレコードや経路を開けます。緯度・経度の手修正、一覧の上の地図、詳細画面の地図に対応し、標準の地図は API キーの設定なしで使えます。プレミアムは1件の複数の住所・テーブルの行の表示、値での色分け、複数アプリの重ね合わせ、周辺の表示、出発地を選ぶ経路、2点間の距離、Google マップ表示。',
    image: '/images/map-view-banner.png',
    imageAlt: 'マップビュー for Kintone バナー — 複数アプリの住所を、1枚の地図に',
    imageWidth: 1200,
    imageHeight: 630,
    status: 'available',
    tier: 'premium',
    cardDescription: 'アプリの住所を1枚の地図にピンで表示。ピンからレコードや経路を開け、位置の手直しもできます。',
    problemTitle: '住所の一覧を見ても、どこに何があるか分からない',
    problemDesc: '訪問先や現場の住所がアプリにあっても、場所の位置関係は一覧では分かりません。地図で近くの訪問先を確かめたい、経路を調べたい、という場面があります。',
    releaseDate: '2027-01-01',
    summaryVersion: '1.0.0',
  },
];

/**
 * 全プラグイン（ちょこっと＋プレミアム）。トップページのショーケース・件数、
 * ランキングのアイコン/説明の引き当てなど「全部まとめて」扱う箇所で使う。
 * 個別販売の選択肢（サポーター個別プラン）など、ちょこっと限定の箇所は `plugins` を使う。
 */
export const allPlugins: Plugin[] = [...plugins, ...premiumPlugins];

/**
 * KIZUNA Pro プラグイン（tier 'pro'）。premiumPlugins の中にあるが、販売の単位が違う
 * （プレミアム年間サポーター＋KIZUNA Pro 拡張パック）ので、ページでは別の枠に出す。
 */
export const proPlugins: Plugin[] = premiumPlugins.filter((p) => p.tier === 'pro');
/** プレミアム年間サポーターに含まれるプレミアムプラグインだけ（KIZUNA Pro を除く）。 */
export const premiumOnlyPlugins: Plugin[] = premiumPlugins.filter((p) => p.tier !== 'pro');
/** KIZUNAブリッジと連携する製品（公開版が連携に答えるもの）。 */
export const bridgePartnerPlugins: Plugin[] = allPlugins.filter((p) => !!p.bridge);

/**
 * The KIZUNA Pro product that bundles the given standalone plugin (via `bundles`), or
 * undefined. Drives the 「KIZUNA Pro 版あり」 badge so it can never disagree with the
 * 収録 list on the Pro page.
 */
export function proEditionOf(pluginId: string): Plugin | undefined {
  return proPlugins.find((pro) => pro.bundles?.some((b) => b.id === pluginId));
}

/** Tooltip for the 「KIZUNA Pro 版あり」 badge, e.g. 「デザイン Pro for Kintone にこの機能が入っています（ほかの5つの機能とあわせて1本で使えます）」. */
export function proEditionTitle(pro: Plugin): string {
  const others = (pro.bundles?.length ?? 1) - 1;
  const tail = others > 0 ? `（ほかの${others}つの機能とあわせて1本で使えます）` : '';
  return `${pro.name} にこの機能が入っています${tail}`;
}

// Fail the build when a Pro bundles an unknown id or two Pros claim the same plugin:
// either would make the badge point at the wrong page without anyone noticing.
{
  const seen = new Map<string, string>();
  for (const pro of proPlugins) {
    for (const b of pro.bundles ?? []) {
      if (!allPlugins.some((p) => p.id === b.id)) {
        throw new Error(`[plugins.ts] ${pro.id} の bundles にある「${b.id}」は plugins.ts にありません`);
      }
      const prev = seen.get(b.id);
      if (prev) throw new Error(`[plugins.ts] 「${b.id}」が ${prev} と ${pro.id} の両方の bundles にあります`);
      seen.set(b.id, pro.id);
    }
  }
}

export const pluginsItemListJsonLd = [...plugins, ...premiumPlugins].map((p, i) => ({
  '@type': 'ListItem',
  position: i + 1,
  item: {
    '@type': 'SoftwareApplication',
    name: p.name,
    url: `https://kizuna-works.jp/plugins/${p.slug}/`,
    description: p.description,
  },
}));
