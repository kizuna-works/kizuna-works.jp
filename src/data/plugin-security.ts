// Single source of truth for per-plugin security / data-handling facts.
// Backed by the source audit recorded in
// SECRET/kintone_plugin_release/SECURITY_AUDIT.md (audited 2026-06-04).
//
// Most plugins share the same profile: the only outbound communication is the
// license check (plugin ID + domain name, relayed via kintone.proxy), no record
// data ever leaves Kintone, no runtime CDN is loaded, and settings are stored in
// Kintone's encrypted config area. Plugins that talk to an extra endpoint or
// bundle a third-party library declare it here as an override.

import { plugins, premiumPlugins } from './plugins';

/** A communication beyond the common license check. */
export interface ExtraComm {
  /** Short label, e.g. "郵便番号 → 住所変換". */
  label: string;
  /** What is sent and to where, in plain Japanese. */
  detail: string;
  /**
   * Where the request actually goes.
   *
   * 'external' — leaves the customer's Kintone domain and reaches a third-party
   *   host (zipcloud, an admin-chosen site in an iframe, a chat webhook). Only
   *   these may be listed under the "外部通信" item, and their presence rewrites
   *   the "業務データを外部に送信しません" claim, which would otherwise be false.
   * 'internal' — stays inside the customer's own Kintone domain (the Kintone
   *   REST API, cybozu.com common administration API). This is NOT external
   *   communication, so listing it under "外部通信はライセンス認証のみ" both
   *   contradicted that heading and made the plugin look worse than it is.
   *
   * Defaults to 'internal', which is the common case.
   */
  scope?: 'external' | 'internal';
}

/** A third-party library bundled inside the plugin package. */
export interface BundledLib {
  name: string;
  version: string;
  license: string;
  purpose: string;
}

/**
 * A library loaded at runtime from our own origin (kizuna-works.jp) with SRI.
 * Used by plugins (e.g. kw-file-preview) that need heavy viewers loaded only on
 * demand. This is NOT a third-party CDN dependency — it is self-hosted and
 * integrity-pinned, and no file/business data is sent when loading it.
 */
export interface RuntimeLib {
  name: string;
  version: string;
  license: string;
  purpose: string;
}

/**
 * Declared when a plugin's very purpose is to send record values to a service
 * outside Kintone (e.g. kw-chat-notify posting to Slack / Teams / Google Chat).
 *
 * For such a plugin the two shared claims — "レコード等の業務データを外部に送信
 * しません" and "外部通信はライセンス認証のみ" — are simply untrue, so the box
 * must not print them. Setting this replaces both with an honest description of
 * what leaves Kintone, where it goes, and what the user controls.
 */
export interface OutboundData {
  /** Headline shown in place of the "送信しません" claim. */
  title: string;
  /** What is sent, to where, and triggered by what. */
  detail: string;
  /** How the administrator limits or stops it. */
  control: string;
}

/**
 * Declared when a plugin reaches an external service only to PULL data into
 * Kintone (kw-form-connect reading a Google 回答スプレッドシート).
 *
 * The direction matters: no record value ever leaves Kintone, so the shared
 * "レコード等の業務データを外部に送信しません" claim stays true and must be
 * kept — printing the `extraComm` variant ("業務データを外部に送信するのは、
 * 下記の機能だけです") would understate the plugin. What is false for such a
 * plugin is only "外部通信はライセンス認証のみ", which `extraComm` already
 * rewrites. Setting this states the direction explicitly.
 */
export interface InboundData {
  /** Headline shown in place of the plain "送信しません" claim. */
  title: string;
  /** Which way the data travels, and the little that does go out. */
  detail: string;
}

export interface SecurityProfile {
  /**
   * Set only for plugins that intentionally send business data out of Kintone.
   * Replaces the default "外部に送信しません" / "外部通信はライセンス認証のみ"
   * claims, which would otherwise be false.
   */
  outbound?: OutboundData;
  /**
   * Set for plugins that talk to an external service but only to bring data in.
   * Keeps the honest "送信しません" claim and states the direction.
   */
  inbound?: InboundData;
  /** Extra outbound communications on top of the shared license check. */
  extraComm?: ExtraComm[];
  /**
   * Set when the CONFIG screen loads a script from an external origin (the
   * Google Picker / GIS scripts on apis.google.com). The record screen still
   * loads nothing, but claiming "実行時に外部ライブラリを読み込みません" without
   * qualification contradicts the Picker entry in the same box. The text given
   * here is appended to the library claim, which is narrowed to the record screen.
   */
  configScript?: string;
  /** Third-party libraries bundled in the package (none for most plugins). */
  libs?: BundledLib[];
  /**
   * Used with `libs` when the product can load an external script at run time
   * (kw-map-view with a Google key). Switches the SecurityBox heading and is
   * appended after the bundled library list.
   */
  libsNote?: string;
  /**
   * Libraries loaded at runtime from our own origin with SRI (no third-party
   * CDN). When set, the 安心ボックス shows the honest self-hosted variant
   * instead of the "実行時に外部ライブラリを読み込みません" claim.
   */
  runtimeLibs?: RuntimeLib[];
  /**
   * Optional sentence that replaces the default file-preview wording before the
   * runtimeLibs list (the default talks about PDF/Excel/Word previews).
   */
  runtimeLibsNote?: string;
}

/**
 * Per-plugin overrides keyed by plugin ID (matches `plugins.ts` `id`).
 * Plugins not listed here use the shared default profile (license check only,
 * no extra communication, no third-party libraries).
 */
export const securityProfiles: Record<string, SecurityProfile> = {
  // 唯一、業務データを意図的に社外へ出すプラグイン。共通の「外部に送信しません」
  // は成り立たないため outbound で置き換える。
  'kw-chat-notify': {
    outbound: {
      title: '設定した本文を、指定のチャットへ送信します',
      detail:
        'このプラグインは「Kintone の内容をチャットに届ける」ことが目的のため、業務データが Kintone の外に出ます。送信先は、管理者ご自身が登録した Webhook URL（Slack / Microsoft Teams / Google Chat / LINE WORKS）と、Chatwork のルーム（API トークンで投稿）だけです。送られるのは、通知ルールの本文テンプレートに書いた内容（差し込んだフィールドの値・レコードURL・操作者名など）と、その送信結果です。当社のサーバーを経由せず、Kintone から各サービスへ直接送信します（中継サーバーはありません）。テンプレートに書いていないフィールドは送信されません。',
      control:
        '何を送るかは本文テンプレートで、いつ送るかはトリガーと条件（最大5件）で管理者が決められます。ルールを無効にすれば送信は止まります。送信の成否は同じスペース内の保管アプリに記録され、失敗時は Kintone のベル通知でお知らせします。',
    },
    extraComm: [
      {
        label: 'チャットサービスへの通知送信（Slack / Microsoft Teams / Google Chat / LINE WORKS / Chatwork）',
        scope: 'external',
        detail:
          '管理者が登録した Webhook URL へ、通知本文を JSON で POST します。Chatwork へは、管理者が登録したルーム宛てに API（api.chatwork.com）で投稿し、API トークンは外部連携の設定（アプリ管理者だけが扱える領域）に保存してレコード画面からは参照できない形で使います。通信は Kintone のプロキシ（kintone.plugin.app.proxy）を経由し、当社サーバーは介在しません。送信先・送信内容・送信条件はすべて管理者の設定次第です。',
      },
      {
        label: '送信履歴の記録（自ドメイン内）',
        detail:
          '送信結果を記録するため、同じスペース内に自動生成した保管アプリへ Kintone REST API（/k/v1/record・/k/v1/records）でレコードを追加します。エラー通知のため /k/v1/app/notifications/perRecord も更新します。いずれも自ドメイン内で完結し、外部へは送信しません。記録モードを「記録しない」にすれば記録も行いません。',
      },
    ],
  },
  'kw-address-assist': {
    extraComm: [
      {
        label: '郵便番号 → 住所変換',
        scope: 'external',
        detail:
          '入力された郵便番号のみを zipcloud（zipcloud.ibsnet.co.jp）へ送信して住所を取得します。氏名・会社名などレコードの他の値は送信しません。Google マップ連携はリンク URL を組み立てるだけで、データの送信はありません。',
      },
      {
        label: '住所 → 郵便番号の逆引き用データの取得（当社サーバーからのダウンロードのみ）',
        scope: 'external',
        detail:
          '逆引きの取得ボタンを押したときだけ、日本郵便の公開データを加工した郵便番号ファイル（都道府県ごとに1ファイル・約200KB）を当社サーバー（kizuna-works.jp）から取得します。これは「ダウンロード」であり、住所や郵便番号などレコードの値を送信することは一切ありません。照合はすべてブラウザ内で行われます。取得したファイルは画面内でキャッシュし、同じ都道府県を繰り返し取得することはありません。逆引きを使わない場合、この通信は発生しません。',
      },
      {
        label: '地域の分類用の市区町村の一覧データの取得（当社サーバーからのダウンロードのみ）',
        scope: 'external',
        detail:
          '地域の分類（v1.5.0〜）の判定はブラウザ内で行い、住所は送信しません。都道府県名の無い住所を判定するとき、郡を使う表で判定するとき、設定画面で地域を選ぶときに、市区町村の名前の一覧ファイルを当社サーバー（kizuna-works.jp）から取得します。これは「ダウンロード」であり、レコードの値を送信することは一切ありません。地域の分類を設定していないアプリでは、この通信は発生しません。',
      },
    ],
  },
  'kw-csv-export': {
    libs: [
      {
        name: 'encoding-japanese',
        version: '2.2.0',
        license: 'MIT',
        purpose: 'CSV の文字コード変換（Shift-JIS など）。実行時に外部から読み込まず、パッケージに同梱しています。',
      },
    ],
  },
  'kw-file-preview': {
    runtimeLibs: [
      { name: 'PDF.js', version: '3.11.174', license: 'Apache-2.0', purpose: 'PDF の描画' },
      { name: 'ExcelJS', version: '4.4.0', license: 'MIT', purpose: 'Excel(xlsx) の読み込み・書式再現' },
      { name: 'SheetJS (xlsx)', version: '0.18.5', license: 'Apache-2.0', purpose: 'Excel の予備表示（値のみ）' },
      { name: 'JSZip', version: '3.10.1', license: 'MIT/GPLv3', purpose: 'xlsx 解析・グラフ抽出' },
      { name: 'Chart.js', version: '4.4.1', license: 'MIT', purpose: 'Excel グラフの再現描画' },
      { name: 'SSF', version: '0.11.2', license: 'Apache-2.0', purpose: 'Excel 数値書式（¥・％・日付等）の適用' },
      { name: 'docx-preview', version: '0.3.5', license: 'Apache-2.0', purpose: 'Word(docx) のページ再現表示' },
      { name: 'mammoth', version: '1.6.0', license: 'BSD-2-Clause', purpose: 'Word の予備表示' },
      { name: 'crypto-js', version: '4.2.0', license: 'MIT', purpose: 'パスワード付き Office のブラウザ内復号（鍵導出・AES）' },
      { name: 'cfb', version: '1.2.2', license: 'Apache-2.0', purpose: 'パスワード付き Office の複合ファイル解析' },
      { name: 'React / ReactDOM', version: '18.3.1', license: 'MIT', purpose: 'Excel 高精細表示の実行基盤（切替時のみ読込）' },
      { name: 'Fortune-sheet', version: '1.0.4', license: 'MIT', purpose: 'Excel 高精細表示（Excel 風グリッド描画）' },
      { name: 'LuckyExcel', version: '1.0.1', license: 'MIT', purpose: 'Excel 高精細表示用のデータ変換' },
    ],
  },
  'kw-sheet-edit': {
    libs: [
      {
        name: 'SheetJS (xlsx, mini)',
        version: '0.20.3',
        license: 'Apache-2.0',
        purpose: 'Excel(xlsx) 出力ファイルのブラウザ内生成。実行時に外部から読み込まず、パッケージに同梱しています。',
      },
    ],
  },
  'kw-calendar-view': {
    extraComm: [
      {
        label: '予定の読み書きとビューの作成',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います（表示期間のレコード取得 GET /k/v1/records/cursor、設定で選んだ項目の把握 GET /k/v1/app/form/fields、プロセス管理の有効判定 GET /k/v1/app/status、ドラッグや登録での更新 PUT/POST /k/v1/record）。カスタマイズビューの作成・削除、繰り返し用フィールドの追加、ラベルの選択肢の追加・削除は、アプリ管理者が設定画面のボタンを押したときだけ実行します（動作テスト環境の API とアプリの更新はこの経路だけで使います）。カレンダーとタイムラインの描画、空き枠の計算、重複の判定、絞り込みはすべてブラウザの中で行います。日本の祝日はプラグインに同梱しているため、外部の祝日 API を呼びません。',
      },
      {
        label: '削除の通知（設定でオンにしたときだけ・既定はオフ）',
        scope: 'external',
        detail:
          '管理者が設定画面の［削除の通知］をオンにして登録した URL（https・10 件まで）へ、カレンダー上でレコードを削除したときに、Kintone の Webhook（レコードの削除）と同じ形の JSON を POST します。送るのは、削除の通知の識別子・アプリ ID とアプリ名・削除したレコード番号・削除の日時・削除した人のログイン名と表示名だけで、レコードのフィールドの値は含みません。通信は Kintone のプロキシ（kintone.proxy）を経由し、当社サーバーは介在しません。オフのとき、この通信は発生しません。',
      },
    ],
  },
  'kw-pdf-edit': {
    runtimeLibs: [
      { name: 'PDF.js', version: '3.11.174', license: 'Apache-2.0', purpose: 'PDF の描画・ページの画像化・パスワード付き PDF のブラウザ内復号' },
      { name: 'pdf-lib', version: '1.17.1', license: 'MIT', purpose: '編集内容を書き込んだ PDF のブラウザ内生成' },
      { name: '@pdf-lib/fontkit', version: '1.1.1', license: 'MIT', purpose: '追記する文字の字形（アウトライン）取り出し。テキストツールを最初に押したときだけ読み込みます' },
      { name: 'Noto Sans JP / Noto Serif JP', version: 'SIL OFL 1.1', license: 'SIL OFL 1.1', purpose: '追記する日本語の書体。設定した書体・文字セットの1本だけを読み込みます' },
    ],
    extraComm: [
      {
        label: '添付ファイルの取得と保存',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います（添付ファイルの取得 GET /k/v1/file、編集後 PDF のアップロード POST /k/v1/file、レコードの更新 PUT /k/v1/record、対象フィールドの把握 GET /k/v1/app/form/fields、編集権限の判定 GET /k/v1/app/acl）。PDF の読み込み・編集・書き出しはすべてブラウザの中で行い、ファイルの中身を外部へ送ることはありません。変換サービスや OCR のような外部 API は使いません。パスワード付き PDF のパスワードは、どこにも保存せず編集画面を閉じた時点で破棄します。',
      },
    ],
  },
  'kw-report-designer': {
    runtimeLibs: [
      { name: 'PDF.js', version: '3.11.174', license: 'Apache-2.0', purpose: '設定画面での背景 PDF の読み込み・画像化' },
      { name: 'html2canvas', version: '1.4.1', license: 'MIT', purpose: 'PDF 自動保存時に帳票をブラウザ内で画像化' },
      { name: 'pdf-lib', version: '1.17.1', license: 'MIT', purpose: 'PDF 自動保存時に PDF ファイルをブラウザ内で生成' },
    ],
  },
  'kw-lookup-sync': {
    extraComm: [
      {
        label: '参照先レコードの同期・参照先アプリの設定',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。マスターを保存したときは、参照先アプリのレコードを検索（GET /k/v1/records）し、ルックアップのキーを入れ直して Kintone にコピーし直させます（PUT /k/v1/records）。設定画面では、参照先のスキャン（GET /k/v1/apps・/k/v1/app/form/fields）に加え、方式2と「自動更新しない項目」を使うときだけ、ボタンを押したときに参照先アプリのルックアップ設定の変更・参照先用スクリプトの登録・アプリの更新（/k/v1/preview/app/form/fields・/k/v1/preview/app/customize・/k/v1/preview/app/deploy・/k/v1/file）を行います。外部へ送ることはありません。',
      },
    ],
  },
  'kw-dashboard': {
    runtimeLibs: [
      { name: 'Chart.js', version: '4.4.1', license: 'MIT', purpose: 'グラフ（棒・折れ線・円・レーダー等）の描画。グラフを表示するときだけ読み込みます' },
    ],
  },
  'kw-barcode-assist': {
    runtimeLibs: [
      { name: 'ZXing for JS（@zxing/library）', version: '0.21.3', license: 'MIT', purpose: 'カメラ映像・撮影した画像からのバーコード・QRコードの読み取り。端末内蔵の読み取りが使える環境では読み込まないこともあります' },
      { name: 'bwip-js', version: '4.11.2', license: 'MIT', purpose: 'バーコード・QRコードの生成（詳細画面の表示・PNG保存・添付書込・ラベル印刷）' },
    ],
    extraComm: [
      {
        label: 'まとめて更新・添付書込',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います（読み取ったコードに当たるレコードの検索 GET /k/v1/records、項目の書き換え PUT /k/v1/records、ステータスを進める PUT /k/v1/records/status、生成したコード画像の添付 POST /k/v1/file）。まとめて更新は確認画面で「更新する」を押したときだけ書き換えます。カメラの映像も読み取った値もブラウザの中だけで処理し、外部へ送ることはありません。電波が途切れても読み取りを失わないよう、読み取った値を端末のブラウザに一時的に控えます（レコードの保存・まとめて更新が済むと消去し、残っていれば次に開いたときに反映するか破棄するかを確認します）。読み取り用の部品も端末に保存し、使うたびに改ざんされていないかを確かめます。',
      },
    ],
  },
  'kw-bulk-update': {
    extraComm: [
      {
        label: 'ユーザー／組織／グループ候補の取得',
        detail:
          'ユーザー選択・組織選択・グループ選択フィールドを一括更新するときや、実行権限（グループ所属）を判定するときに、ご利用中の Kintone ドメイン内の cybozu.com 共通管理API（/v1/users・/v1/organizations・/v1/groups 等）を呼び出して候補を取得します。呼び出しはすべて自ドメイン内で完結し、外部の第三者へは送信しません。レコードの取得・更新・履歴からの復元もすべて自ドメインの Kintone REST API で行い、変更前後のスナップショットは同一スペース内に自動生成する保管アプリ（Kintoneアプリ）に保存します。',
      },
    ],
  },
  'kw-excel-paste': {
    extraComm: [
      {
        label: 'ユーザー／グループ候補の取得・実行権限の判定',
        detail:
          'モードB（一覧からの一括作成）で「実行できるユーザー」を「指定ユーザー・グループ」に設定した場合に、候補の取得や所属判定のため、ご利用中の Kintone ドメイン内の cybozu.com 共通管理API（/v1/users・/v1/groups・/v1/group/users 等）を呼び出します。呼び出しはすべて自ドメイン内で完結し、外部の第三者へは送信しません。貼り付けたデータの解析はブラウザ内で行い、サブテーブルへの反映（JS API）とレコードの作成（Kintone REST API /k/v1/records）はすべて自ドメイン内で完結します。CSV読み込み機能は使用しません。',
      },
    ],
  },
  'kw-ambiguous-match': {
    extraComm: [
      {
        label: '既存レコードの照合取得（自ドメイン内）',
        detail:
          '入力中の照合のため、対象アプリの既存レコードを自ドメインの Kintone REST API（/k/v1/records、設定画面のフィールド一覧は /k/v1/app/form/fields）で取得します。取得するのは照合に使うフィールドのみ（対象フィールド・参照フィールド）で、すべて自ドメイン内で完結し、外部の第三者へは送信しません。取得した値は類似度の計算に使うだけです。Kintone の API リクエスト数を節約するため、v1.0.2 から取得した値をお使いのブラウザ（IndexedDB）に最大 12 時間控え、2 回目以降は更新された分だけを取ります。控えはログインしている人ごとで、別の人が同じブラウザでログインすると使われずに消えます（500 件以下のアプリでは控えません）。外部保存・外部送信は行いません。レコードの作成・更新・削除は一切行いません（候補の提示のみ）。表記ゆれの正規化は照合の内部比較にのみ使用し、入力値・保存値は変更しません。',
      },
    ],
  },
  'kw-related-enhancer': {
    extraComm: [
      {
        label: '関連レコードの集計取得・集計結果の書き込み（自ドメイン内）',
        detail:
          '集計のため、参照先アプリのレコードを自ドメインの Kintone REST API（カーソルAPI：/k/v1/records/cursor、フィールド一覧は /k/v1/app/form/fields）で取得します。設定画面では条件に使うステータス名を知るため参照先のプロセス管理の設定（/k/v1/app/status）を、モバイルでは同じ名前の関連レコード一覧を見分けるため自アプリのレイアウト（/k/v1/app/form/layout）を読むことがあります（いずれもレコードの値は含みません）。取得は閲覧しているユーザー自身のセッション権限で行い（APIトークンの発行・保管はありません）、すべて自ドメイン内で完結し、外部の第三者へは送信しません。取得したデータはブラウザのメモリ上で集計・表示するだけで、外部保存・外部送信は行いません。「集計結果の書き込み保存」を有効にした場合のみ、集計した数値を自アプリの数値フィールドへ /k/v1/record（PUT・自ドメイン）で書き込みます（書き込むのは集計値のみ）。v2.0.0 の「関連サブテーブル一覧」では、設定画面で参照先アプリを選ぶためにアプリの一覧（/k/v1/apps）を取得します（アプリ名・アプリIDなどで、レコードの値は含みません）。表は詳細・新規・編集・印刷の各画面に出し、別アプリのレコードを同じ方法で取得してブラウザ内で行に展開・集計します。「行のコピー」を一覧画面の一括保存で使う場合のみ、自アプリのレコードへ /k/v1/records（PUT・自ドメイン）で書き込みます。この版で外部への通信は増えていません。第三者CDN・外部サーバーは利用しません。',
      },
    ],
  },
  'kw-status-bulk-action': {
    extraComm: [
      {
        label: '実行権限の判定・次の作業者候補の取得（自ドメイン内）',
        detail:
          '実行権限（ユーザー／組織／グループ所属）の判定や、次の作業者候補（グループ・組織のメンバー）の解決のため、ご利用中の Kintone ドメイン内の cybozu.com 共通管理API（/v1/users・/v1/group/users・/v1/organization/users・/v1/user/groups・/v1/user/organizations）を呼び出します。呼び出しはすべて自ドメイン内で完結し、外部の第三者へは送信しません。プロセス管理設定の取得（/k/v1/app/status.json）、レコードの取得・ステータス変更（/k/v1/records・/k/v1/records/status.json）もすべて自ドメインの Kintone REST API で行います。滞留日数の可視化を使う場合のみ、設定画面のボタン操作で対象アプリに非表示の日時フィールドを1つ追加します（そのステータスになった時刻だけを記録・外部送信なし）。',
      },
    ],
  },

  'kw-card-board': {
    extraComm: [
      {
        label: '次の作業者候補の取得・添付サムネイルの取得（自ドメイン内）',
        detail:
          'ドラッグ&ドロップでプロセス管理ステータスを変更する際、次の作業者候補（グループ・組織のメンバー）の解決のため、ご利用中の Kintone ドメイン内の cybozu.com 共通管理API（/v1/user/groups・/v1/user/organizations・/v1/group/users・/v1/organization/users）を呼び出します。詳細カードのサムネイル表示のため、添付ファイル（/k/v1/file.json）を取得します。レコードの取得・値の変更（/k/v1/records・/k/v1/record・/k/v1/record/status）、プロセス管理設定の取得（/k/v1/app/status.json）もすべて自ドメインの Kintone REST API で行います。呼び出しはすべて自ドメイン内で完結し、外部の第三者へは送信しません。対象アプリのフォーム定義（フィールド）は変更しません。',
      },
    ],
  },
  'kw-accordion-tab': {
    extraComm: [
      {
        label: '見出しバッジ算出のためのフォーム情報取得（自ドメイン内・読み取りのみ）',
        detail:
          '見出しの「未入力の必須項目数」「入力状況」バッジを算出するために、ご利用中の Kintone ドメイン内のフォーム情報API（/k/v1/app/form/fields・/k/v1/app/form/layout）を読み取ります。呼び出しはすべて自ドメイン内で完結し、外部の第三者へは送信しません。各セクションの入力状況の判定に使うレコード値は画面上の値（kintone.app.record.get）から取得し、送信は行いません。対象アプリのフォーム定義・レコードデータを変更することはありません。',
      },
    ],
  },
  'kw-conditional-numbering': {
    extraComm: [
      {
        label: 'アプリ全体のレコードの読み取り（APIトークン・任意設定・自ドメイン内）',
        detail:
          '既定では追加の通信はありません。設定画面で「番号を決めるときに読むレコード」を「アプリのすべてのレコード（APIトークンを使う）」にしたときだけ、番号の最大値を調べるために、ご利用中の Kintone ドメイン内の REST API（/k/v1/records の GET）を、管理者が登録したレコード閲覧だけの APIトークンで呼び出します。読み込みは Kintone のサーバー経由（kintone.plugin.app.proxy）で行い、保存する人の閲覧権限を通りません。APIトークンはプラグインの秘匿領域（setProxyConfig）にだけ保存し、利用者の画面側の JavaScript、プラグインの設定、画面上には出ません。開発者ツールを使える利用者は、このトークンを通して見られないレコードを読み出せる可能性があるため、機密性の高いアプリでは影響を確かめてから使ってください。いずれもご利用中の Kintone ドメイン内で完結し、外部の第三者へは送信しません。',
      },
    ],
  },
  'kw-elapsed-assist': {
    extraComm: [
      {
        label: '一括再計算・管理用フィールドの追加（自ドメイン内）',
        detail:
          '一覧・詳細のその場再計算と保存時の書き込みは、Kintone が画面に渡すデータだけで行い、追加の通信は発生しません。「一括再計算」ボタンを押したときだけ、対象レコードの取得・書き込みを自ドメインの Kintone REST API（/k/v1/records の GET／PUT）で行います。カウント停止条件や最終更新日時を使う場合は、設定画面のボタン操作で対象アプリに非表示の日時フィールドを追加します（/k/v1/preview/app/form/fields・/k/v1/preview/app/deploy）。いずれもご利用中の Kintone ドメイン内で完結し、外部の第三者へは送信しません。第三者CDN・外部サーバーは利用しません。',
      },
    ],
  },
  // The URL-preview tab renders a site the administrator chose, so the viewer's
  // browser talks to that third party directly. That is worth stating plainly
  // even though the plugin itself sends nothing outside Kintone.
  'kw-sidebar-enhancer': {
    extraComm: [
      {
        label: '指定された URL の埋め込み表示（管理者が選んだサイトへ、閲覧者のブラウザから直接接続）',
        scope: 'external',
        detail:
          '「リンク」タブは、管理者が指定したフィールドに入っている URL を iframe で表示します。この読み込みは閲覧者のブラウザから当該サイトへ直接行われるため、そのサイトには通常のアクセスと同じ情報（IPアドレス・リファラ等）が渡ります。当社のサーバーは経由しません。Google マップの共有URLは埋め込み形式（output=embed）へURLを書き換えてから表示しますが、書き換えはブラウザ内で行い、住所などの値を当社や第三者へ送信することはありません。表示するフィールドは管理者が指定したものだけで、機能を無効にすれば読み込みは行われません。',
      },
      {
        label: 'レコード追加・チェック状態の保存・ステータス一覧の取得（自ドメイン内）',
        detail:
          '「追加」タブの追加先スキーマ取得と登録は、自ドメインの Kintone REST API（/k/v1/preview/app/form/fields・/k/v1/app/form/layout・/k/v1/record の POST・/k/v1/file の GET／POST）で行います。表示できるアプリの判定に /k/v1/apps、書き込み可否の判定に /k/v1/app/acl・/k/v1/field/acl を参照します（アプリ管理権限がない場合は取得できないため、その際は Kintone 自身の判定に委ねます）。「確認」タブのチェック状態は、同一スペース内に自動生成する「チェックリスト管理」保管アプリへ /k/v1/records の GET／POST／PUT で保存し、保管アプリの生成・不足項目の追加・アクセス権設定は preview/app 系 API で行います。「進捗」タブが使うプロセス管理のステータス一覧は kintone.app.getStatus()（レコード画面）と /k/v1/preview/app/status（設定画面）から取得し、ステータスの変更履歴はレコード内の専用フィールドに保存します（外部には出しません）。設定画面のユーザー・組織・グループ候補の取得は、ご利用中の Kintone ドメイン内の cybozu.com 共通管理API（/v1/users・/v1/organizations・/v1/groups）を呼び出します。レコード画面では、実行権限や対象ユーザーに組織・グループを指定している場合にかぎり、ログインユーザー自身の所属（/v1/user/organizations・/v1/user/groups）を確認します（ユーザー指定のみ・未指定の場合は呼び出しません）。いずれもご利用中の Kintone ドメイン内で完結し、外部の第三者へは送信しません。第三者CDN・外部サーバーは利用しません。',
      },
    ],
  },
  'kw-view-tab': {
    extraComm: [
      {
        label: '一覧の情報と件数の取得（自ドメイン内）',
        detail:
          '一覧の名前と絞り込み条件を、自ドメインの kintone REST API（/k/v1/app/views.json・設定画面では /k/v1/preview/app/views.json）から読み取ります。件数の表示をオンにしたときだけ、/k/v1/records.json で件数を取得します。まとめて数えるときは、レコード番号と絞り込みに使うフィールドの値を読み取ります。この値は保存しません。読み取りだけで、レコードやアプリの設定は書き換えません。件数と一覧の情報はお使いのブラウザの中に保存し、外部には送りません。',
      },
    ],
  },
  'kw-view-control': {
    extraComm: [
      {
        label: '所属情報・一覧定義の取得（自ドメイン内）',
        detail:
          'レコード一覧・グラフの表示制御は、ブラウザ内の判定だけで行います。ご利用中の Kintone ドメイン内の API を呼び出すのは次の場合だけです。①対象者に組織・グループを指定している場合、ログインユーザー自身の所属を確認します（cybozu.com 共通管理API の /v1/user/organizations・/v1/user/groups）。ログインしてから最初の 1 回だけで、以降はブラウザ内（sessionStorage）に保持した情報で判定します。対象者をユーザー指定だけにしている場合は呼び出しません。②「アプリ管理者は制御対象外にする」を ON にした場合のみ、管理者かどうかの判定に /k/v1/app/acl を 1 回参照します（結果もセッション内に保持します）。③設定画面で一覧・グラフの定義（/k/v1/app/views・/k/v1/app/reports）と、対象者候補のユーザー・組織・グループ（/v1/users・/v1/organizations・/v1/groups）を取得します。レコードの値は一切読み取らず、アプリのフォーム定義（フィールドの追加・変更・削除）も行いません。表示制御は Kintone 公式の JS API（showViewSelectorItems／showReportSelectorItems）で行い、一覧切替の DOM は操作しません。いずれもご利用中の Kintone ドメイン内で完結し、外部の第三者へは送信しません。第三者CDN・外部サーバーは利用しません。',
      },
    ],
  },
  'kw-date-assist': {
    extraComm: [
      {
        label: 'テーブル内の欄の特定・休日マスタの取得（自ドメイン内）',
        detail:
          '候補の計算・カレンダーの表示・略記の変換は、ブラウザ内の処理だけで行い、日付を入れるときは Kintone の画面内の仕組み（record.get / record.set）を使います。祝日のデータはプラグインに同梱しているため、取得のための通信はありません。自ドメインの Kintone REST API を使うのは次の場合だけです。①レコード画面でテーブル内の日付欄の位置を特定するとき（/k/v1/app/form/fields・/k/v1/app/form/layout の GET）。テーブル内に対象の欄を設定したときのみで、画面ごとに1回です。②設定画面の休日タブで「カレンダービューの非稼働日マスタ」を使う設定にしたとき、レコード画面を開いた最初の1回だけ、今日の前後13か月分の休日を取得します（/k/v1/records の GET・日付と「毎年」の列だけ）。③設定画面で、フィールドの一覧・並び順と、マスタアプリの日付フィールドを取得します（/k/v1/preview/app/form/fields・/k/v1/preview/app/form/layout・/k/v1/app/form/fields の GET）。いずれもご利用中の Kintone ドメイン内で完結し、外部の第三者へは送信しません。アプリのフォーム定義（フィールドの追加・変更・削除）は一切行いません。第三者CDN・外部サーバーは利用しません。',
      },
    ],
  },
  'kw-my-shortcut': {
    extraComm: [
      {
        label: '登録の保存と読み込み・保管アプリの作成（自ドメイン内）',
        detail:
          '登録したキーと値は、外部のサーバーには送りません。利用者の Kintone の中にある「保管アプリ」に保存し、読み込みもそこから行います。自ドメインの Kintone REST API を使うのは次の場合だけです。①レコード画面を開いたとき、保管アプリの登録を読み込む（/k/v1/records の GET。画面ごとに1回）。②登録・編集・削除の操作をしたとき、保管アプリのレコードを保存する（/k/v1/record の POST・PUT、/k/v1/records の DELETE）。③テーブル内のフィールドを扱うとき、フィールドの位置を特定する（/k/v1/app/form/fields・/k/v1/app/form/layout の GET）。④設定画面で、保管アプリの検出とフィールドの一覧を取得する。⑤設定画面で管理者が［保管アプリを作成］を押したときだけ、保管アプリを作る（/k/v1/preview/app 系）。個人の登録はレコードのアクセス権で本人だけが見られ、共通の登録は設定で指定した管理者が作ったものだけを有効にします。いずれもゲストスペースに対応しています。',
      },
    ],
  },
  'kw-option-search': {
    extraComm: [
      {
        label: 'フィールド情報の取得（自ドメイン内）',
        detail:
          '設定画面では対象にできるフィールドの一覧を、レコード画面では選択肢の並びと必須かどうかを、自ドメインの Kintone REST API（/k/v1/app/form/fields・/k/v1/app/form/layout）から読み取ります。読み取りだけで、レコードの値は書き込みません。絞り込みの検索はブラウザ内で行い、選んだ値は Kintone の画面内の仕組み（record.get / record.set）で入れます。最近使った選択肢は、お使いのブラウザの中だけに保存し、外部には送りません。',
      },
    ],
  },
  'kw-text-join': {
    extraComm: [
      {
        label: '重複チェックの照会・一括反映（自ドメイン内）',
        detail:
          'レコード画面の表示中と入力中は通信しません。結合に必要なフィールド情報（数値の単位・選択肢の並び順・テーブル内の項目の種類）は設定を保存したときに取り込んでおくため、レコードを開くたびに問い合わせる必要がないからです。自ドメインの Kintone REST API を使うのは次の場合だけです。①「結合結果の重複チェック」を有効にしたルールで保存したとき、同じ値のレコードがあるかを照会します（/k/v1/records の GET・取得するのはレコードIDのみ・最大5件）。②設定画面でフィールド一覧を取得するとき（/k/v1/preview/app/form/fields）と、ライブプレビューを「実データ」にしたとき最新レコードを1件取得するとき（/k/v1/records の GET）。③設定画面で「一括反映」を実行したとき、対象レコードの取得と書き込みを行います（/k/v1/records/cursor・/k/v1/records の PUT）。いずれもご利用中の Kintone ドメイン内で完結し、外部の第三者へは送信しません。アプリのフォーム定義（フィールドの追加・変更・削除）は一切行いません。第三者CDN・外部サーバーは利用しません。',
      },
    ],
  },
  'kw-table-assist': {
    extraComm: [
      {
        label: '設定画面のフィールド取得・一括反映・出力先の編集権限の確認（自ドメイン内）',
        detail:
          '行の並べ替え・複製・一括操作・集計は Kintone の画面内の仕組み（record.get / record.set）だけで行い、入力中や行の操作中は通信しません。テーブルの列構成や書き込み先の桁数・単位などの情報は、設定を保存したときに取り込んでおくためです。自ドメインの Kintone REST API を使うのは次の場合だけです。⓪レコードの作成・編集画面を開いたとき、集計値の書き込み先を利用者が編集できるかを確かめる（/k/v1/records/acl/evaluate の GET。作成画面では判定に使う既存レコードの ID を1件だけ取得する /k/v1/records の GET）。読むのは権限の判定結果とレコード ID だけで、編集できない場合に「集計値は保存されません」と案内するためです（v1.2.0〜）。①設定画面でテーブル・フィールドの一覧と並び順を取得するとき（/k/v1/preview/app/form/fields・/preview/app/form/layout）。②設定画面で「一括反映」を実行したとき、対象レコードの取得と集計値の書き込みを行うとき（/k/v1/records/cursor・/k/v1/records の PUT）。③一括反映の実行権限を判定するときと、実行できるユーザーを指定するときに、ご利用中の Kintone ドメイン内の共通管理API（/v1/users・/v1/organizations・/v1/groups・/v1/group/users・/v1/organization/users）。いずれもご利用中の Kintone ドメイン内で完結し、外部の第三者へは送信しません。アプリのフォーム定義（フィールドの追加・変更・削除）は一切行わず、チェック用の列を自動生成することもしません。レコードに書き込むのは、利用者の操作による「テーブルの行の並び順・行の追加（複製）・行の削除」と、設定で指定した数値フィールドへの集計値だけです。第三者CDN・外部サーバーは利用しません。',
      },
    ],
  },
  'kw-file-export': {
    runtimeLibs: [
      { name: 'JSZip', version: '3.10.1', license: 'MIT/GPLv3', purpose: 'ZIP のブラウザ内生成（「出力を開始」を押したときだけ読み込みます）' },
    ],
    libs: [
      {
        name: 'encoding-japanese',
        version: '2.2.0',
        license: 'MIT',
        purpose: 'ZIP 内のファイル名を Shift-JIS にする場合の文字コード変換。実行時に外部から読み込まず、パッケージに同梱しています。',
      },
    ],
    extraComm: [
      {
        label: '添付ファイルの取得と出力（自ドメイン内）',
        detail:
          '添付ファイルの取得も ZIP の生成も、すべてご利用者のブラウザの中で行います。ファイルが Kintone の外へ出ることはありません。自ドメインの Kintone REST API を使うのは次の場合だけです。①出力を実行したとき、対象レコードの取得（/k/v1/records の GET）・添付ファイル本体の取得（/k/v1/file の GET・1ファイル1リクエスト・同時5本まで）・ZIP のファイル名に使うアプリ名の取得（/k/v1/app）。②実行権限を判定するときの kintone.user.getOrganizations() / getGroups()（設定が実際に使う種別だけを呼び、ユーザー指定のみなら 0 本）。③設定画面でフィールドと一覧を取得するとき（/k/v1/preview/app/form/fields・/preview/app/views）と、実行できる相手を指定するための一覧取得（/v1/users・/v1/organizations・/v1/groups）、プレビューを「実データ」にしたときの先頭3件の取得（/k/v1/records の GET）。いずれもご利用中の Kintone ドメイン内で完結し、外部の第三者へは送信しません。レコードの作成・更新・削除も、アプリのフォーム定義の変更も一切行いません（ソース中の書き込み系リクエストは1か所だけで、それも X-HTTP-Method-Override: GET を付けた読み取りです）。レコード一覧を開いただけではフィールド定義 API も呼びません。',
      },
    ],
  },
  'kw-read-check': {
    extraComm: [
      {
        label: '既読／編集ログの記録・管理者候補の取得（自ドメイン内）',
        detail:
          '既読・編集の記録と一覧表示は、同一スペース内に自動生成する「既読チェック管理」保管アプリ（Kintoneアプリ）に対する自ドメインの Kintone REST API（/k/v1/records の GET／POST／PUT）で行います。保管アプリの自動生成・不足項目の追加・アクセス権設定は preview/app 系 API（/k/v1/preview/app・/preview/app/form/fields・/preview/app/settings・/preview/app/acl・/preview/record/acl・/preview/app/deploy）で行います。設定画面の「既読ログ管理者」候補の取得のみ、ご利用中の Kintone ドメイン内の cybozu.com 共通管理API（/v1/users・/v1/organizations・/v1/groups）を呼び出します。ログインユーザーの取得は kintone.getLoginUser()（通信なし）です。いずれもご利用中の Kintone ドメイン内で完結し、外部の第三者へは送信しません。記録するのは「誰が・いつ・何回、閲覧／編集したか」のみで、レコードの入力値は保存しません。第三者CDN・外部サーバーは利用しません。',
      },
    ],
  },
  'kw-footprint': {
    extraComm: [
      {
        label: '足あとの記録と表示（自ドメイン内）',
        detail:
          '足あとは、同じスペースに作る「足あと管理」足あと管理アプリ（Kintone アプリ）に記録します。一覧・詳細画面を開いたときにその足あと管理アプリから足あとを取得し（/k/v1/records）、詳細画面を開いたときと値を変えて保存したときに、ご自身の足あとの行を作成・更新します（/k/v1/record の POST／PUT）。記録するのは「誰が・いつ・どのフィールドを」見た／直したかと回数、アプリ名（v1.2.0）だけで、値の中身（何から何へ変えたか）は記録しません（レコードのタイトルだけは、設定でオンにしたときに残せます）。プラグインを入れたアプリのレコードやフォームは書き換えず、変えたフィールドの判定も Kintone が画面に渡すデータの比較で行います。既読チェック for Kintone の保管アプリがあれば、それを共用します。',
      },
      {
        label: '足あと管理アプリの作成と足あとの整理（自ドメイン内）',
        detail:
          '設定画面で［足あと管理アプリを作成する］を押したときだけ、足あと管理アプリを作成します（/k/v1/preview/app・/preview/app/form/fields・/preview/app/settings・/preview/app/acl・/preview/record/acl・/preview/app/deploy・アイコンの /k/v1/file）。［足あとの整理］を実行したときだけ、このアプリの足あとの行を足あと管理アプリから削除します（/k/v1/records/cursor・/k/v1/records の GET／DELETE・削除権限の確認に /k/v1/records/acl/evaluate）。削除したレコードの確認で対象アプリから読むのはレコード番号だけです。自動で削除することはありません。',
      },
      {
        label: 'フィールドと所属の読み取り（自ドメイン内）',
        detail:
          '設定画面で、フィールド名・テーブルの列・一覧の定義（/k/v1/preview/app/form/fields・form/layout・views）を読み取ります。「足あとを見られる人」「記録しない人」を選ぶとき、および組織・グループのメンバーを展開して保存するときに、ご利用中の Kintone ドメイン内の cybozu.com 共通管理API（/v1/users・/v1/organizations・/v1/groups・/v1/organization/users・/v1/group/users）を呼び出します。レコード画面での所属の判定は Kintone の JS API（通信先はご利用中の Kintone）で、組織・グループを指定したときだけ行います。いずれもご利用中の Kintone ドメイン内で完結し、外部の第三者へは送信しません。',
      },
      {
        label: '足あとを読める人の制限と、作成者での判定（v1.2.1・自ドメイン内）',
        detail:
          '「足あとを見られる人」を指定したアプリでは、設定を保存したときに、足あと管理アプリのレコードのアクセス権（/k/v1/preview/record/acl の GET・PUT と反映）へ、そのアプリの分だけ条件（対象アプリID）つきの行を足し、そのアプリの足あとを読めるのを、指定した人・足あと管理者・本人（自分の足あとだけ）に絞ります。書き換えるのは、読める人か足あと管理者が変わるときだけで、今の設定を読んでから作り直し、ほかのアプリの行やお客様が作った行には触れません（読めないときは書き換えません）。また、足あと管理アプリの「作成者」のフィールドコードを /k/v1/app/form/fields で調べ、作成者と記録された人が一致する行だけを足あとに数えます（作成者はアプリの管理権限が無いと指定できないため、利用者がほかの人の名前で足した行を数えません）。',
      },
      {
        label: 'アプリ名・レコードのタイトルと絞り込み（v1.2.0・自ドメイン内）',
        detail:
          'レコード画面で、このアプリの一般設定（/k/v1/app/settings：アプリ名と、レコードのタイトルに使うフィールド）を読み、足あと管理アプリの足あとにアプリ名を書き添えます。レコードのタイトルの値は、設定の「足あと管理アプリに残す情報」でオンにしたときだけ書き添えます（初期設定はオフ）。「足あとを見られる人」が全員のアプリの足あとは、足あと管理アプリを開けば利用者全員が読めるため、タイトルを残すと、レコードのアクセス権で閲覧を制限したレコードのタイトルも見えるようになります（設定画面に警告を出します。見られる人を指定したアプリは、v1.2.1 から指定した人・足あと管理者・本人だけが読めます）。これまでの足あとに入れるときは、管理者が件数を確認してから、このアプリの足あとだけに入れます（対象アプリから読むのはレコード番号とタイトルのフィールドだけ）。ユーザーの足あとの絞り込みでは、一覧の条件に当てはまるレコードのレコード番号・記録する人のフィールド・タイトルのフィールドを読み、当てはまるレコードの一覧を開き直します（読んだ値は画面の表示にだけ使い、保存しません）。いずれも対象アプリのレコードは書き換えません。',
      },
      {
        label: '記録する人・閲覧状況・ユーザーの足あと（v1.1.0・自ドメイン内）',
        detail:
          '「記録する人」を指定したときは、レコード画面で指定した組織・グループのメンバーと子組織を共通管理API（/v1/organizations・/v1/organization/users・/v1/group/users）で読み取り、詳細画面の「閲覧状況」（見た人・まだ見ていない人）を作ります。一覧の「ユーザーの足あと」（初期設定はオフ）を使うときは、候補の利用者（/v1/users）と、選んだ人の足あと（足あと管理アプリの /k/v1/records）を読み取ります。［条件に当てはまる全件で数える］を押したときだけ、このアプリから、一覧の条件に当てはまるレコードのレコード番号と「記録する人」に指定したユーザー・組織・グループ選択フィールドの値を読み取ります（先頭 2,000 件まで・ほかのフィールドは読みません）。読み取った内容は画面の表示にだけ使い、保存・送信しません。いずれも一般の利用者の権限で呼べる読み取りだけで、書き込みはしません。',
      },
    ],
    libs: [
      {
        name: 'Lucide（アイコン 6 種）',
        version: 'lucide-static 1.48.0',
        license: 'ISC',
        purpose: '足あとマークの形（足あと・肉球・目・えんぴつ・スタンプ・ドット）を SVG として同梱',
      },
    ],
  },
  'kw-lottery-roulette': {
    extraComm: [
      {
        label: '件数の集計・候補メンバーの取得（自ドメイン内）',
        detail:
          '抽選そのものはブラウザーの中で完結します。配分方式が「完全ランダム」「重み付きランダム」のときは、候補が設定に保存済みのためレコード画面から通信は発生しません。ご利用中の Kintone ドメイン内で通信するのは次の場合だけです。①配分方式が「順番」「件数平準化」のとき、いま誰が何件抱えているかを数えるため、対象フィールドと日時フィールドだけを指定してレコードを取得します（/k/v1/records。取得する項目を絞っているので通信量は抑えられます）。②抽選結果を書き込むとき（詳細画面は /k/v1/record、一覧からの一括配布は /k/v1/records を100件ずつ）。③「当選者に通知する」を有効にしたとき、レコードのコメントを投稿します（/k/v1/record/comment。宛先に当選者を指定するため、Kintone の通知が本人に届きます）。④設定画面で、対象に選べるフィールドやスペース要素の一覧を取得するとき（/k/v1/app/form/fields・/k/v1/app/form/layout）。⑤設定画面で候補メンバーを選ぶとき、および「実行時に最新メンバーを取得する」を有効にしたとき、ユーザー・組織・グループの情報を取得します（/v1/users・/v1/organizations・/v1/groups・/v1/organization/users・/v1/group/users）。⑥「実行できるユーザー」を制限したとき、ログインしている方の所属またはアプリ管理権限を確認します（/v1/user/organizations・/v1/user/groups・/k/v1/app/acl）。いずれもご利用中の Kintone ドメイン内で完結し、外部の第三者へは送信しません。抽選の履歴を外部に保管することはなく、「次は誰の番か」もどこにも保存せず、実行のたびにアプリのレコードから数え直します。アプリのフォーム定義（フィールドの追加・変更・削除）は行いません。第三者CDN・外部サーバーは利用しません。',
      },
    ],
  },
  'kw-after-save': {
    extraComm: [
      {
        label: '所属の確認・設定画面の情報取得（自ドメイン内）',
        detail:
          'レコードを保存した瞬間には通信しません。遷移先の URL は、いま開いている画面の URL から組み立てるだけだからです。条件の判定に必要なフィールドの種類や、遷移先の一覧名・アプリ名も、設定を保存したときに取り込んでおきます。ご利用中の Kintone ドメイン内で通信するのは次の場合だけです。①組織やグループを条件に使う設定のとき、レコードの追加・編集画面を開いたタイミングで、ログインしている方の所属を確認します（Kintone の JavaScript API。同じタブの中では一度だけ）。②遷移先を「別アプリのレコード追加画面」にしたとき、その画面の URL を組み立てます（Kintone の JavaScript API）。③設定画面で、条件に使えるフィールドの一覧・遷移先に指定できる一覧とアプリの一覧を取得するとき（/k/v1/app/form/fields・/k/v1/app/views・/k/v1/apps）。④設定画面で対象のユーザー・組織・グループを選ぶときと、組織の親子関係を調べるとき（/v1/users・/v1/organizations・/v1/groups）。⑤設定を保存するとき、「レコードを保存できるのに閲覧権限が無い対象」がいないかを確認するため、アプリのアクセス権を取得します（/k/v1/app/acl。アプリ管理者しか開けない設定画面でのみ実行し、レコード画面では取得しません）。いずれもご利用中の Kintone ドメイン内で完結し、外部の第三者へは送信しません。アプリのフォーム定義（フィールドの追加・変更・削除）も、レコードの値の書き換えも一切行いません。第三者CDN・外部サーバーは利用しません。',
      },
    ],
  },
  'kw-autosave-assist': {
    extraComm: [
      {
        label: '自動保存の実行・管理用フィールドの追加（自ドメイン内）',
        detail:
          '自動保存は、レコード画面の「保存」ボタンを実行することで行います。裏側で独自にデータを書き込むのではないため、必須チェック・重複禁止・アクセス権・アプリに入れている他のカスタマイズの保存時処理は、通常の保存とまったく同じように働きます。利用者の権限を越えて保存することはありません。放置の検知は画面の操作（マウス移動・キー入力・スクロールなど）が途切れた時間だけを見ており、入力された文字そのものを記録・送信することはありません。入力内容をブラウザーに溜め込む設計でもありません（下書きを localStorage 等に保持せず、Kintone のレコードとして保存します。sessionStorage に一時的に置くのは「自動保存しました」という通知文と、編集画面へ戻すための対象レコード番号だけで、いずれも数十秒で失効します）。ご利用中の Kintone ドメイン内で通信するのは次の場合だけです。①レコード画面を開いたとき、フィールドの種類・表示名と、ルックアップのコピー先を把握するため（/k/v1/app/form/fields。1画面につき1回で、以降はキャッシュを使います）。②レコード一覧で、色を付ける対象の列を知るため（Kintone の JavaScript API。レコードの一括取得は行わず、Kintone が渡してくる一覧のデータだけで判定します）。③保存ボタンが見つからない環境でのみ、保険としてレコードを保存するため（/k/v1/record。画面を開いてから変わったフィールドだけを送ります）。④設定画面で「管理用フィールドを追加」を押したとき、専用フィールド2つの追加とアプリの反映を行うため（/k/v1/preview/app/form/fields・/k/v1/preview/app/deploy）。⑤設定画面で、管理用フィールドが追加済みかを確認するため（/k/v1/preview/app/form/fields・/k/v1/app/form/fields）。いずれもご利用中の Kintone ドメイン内で完結し、外部の第三者へは送信しません。フォーム定義を変更するのは④の管理者操作のときだけで、既存フィールドの変更・削除は行いません。レコードの削除も一切行いません。第三者CDN・外部サーバーは利用しません。',
      },
    ],
  },
  'kw-link-assist': {
    extraComm: [
      {
        label: 'URLの整形と表示のリンク化（すべてブラウザー内で完結）',
        detail:
          'このプラグインが行うのは「保存される値を整えること」と「表示をリンクに変えること」の2つだけです。レコードの追加・更新・削除を独自に実行することはなく、アプリのフォーム定義（フィールドの追加・変更・削除）も一切行いません。管理用のフィールドを作ることもありません。保存はあなたが押した保存にそのまま乗るため、必須項目のチェック・重複禁止・アクセス権・アプリに入れている他のカスタマイズの保存時処理は、通常の保存とまったく同じように働きます。URLの整形（追跡パラメータの除去・表記ゆれの統一・日本語のエンコード）と、メールアドレス・電話番号・長いURLのリンク化は、すべてご利用のブラウザーの中だけで処理します。扱ったURLやメールアドレスを外部へ送る経路はなく、到達確認や名前解決のためにURLへアクセスすることもしません（文字列として処理するだけです）。ご利用中の Kintone ドメイン内で通信するのは、設定画面を開いたときに対象に選べるフィールドの一覧を取得するとき（/k/v1/app/form/fields）と、v1.3.0 で追加した設定画面でのリンク先アプリの検索（アプリの一覧の読み取り・/k/v1/apps）と、v1.2.0 で追加した「レコードのリンクをコピー」「アプリコードの候補入力」を使うときの読み取りだけです（アプリの名前・アプリコード・レコードの番号とタイトルを取得します）。URLの整形とリンク化では、レコードの読み書きに Kintone の REST API を使うことはありません。表示のリンク化で作るリンクは、http:// もしくは https:// で始まるURL・メールアドレスの書式・数字だけの電話番号からしか作らないため、フィールドに何を書かれても javascript: のような実行を伴うリンクが生成されることはありません。画面に出す文字はすべてテキストとして描画し、HTML として解釈させません（リッチエディターを扱う際も、既存のタグ・装飾・リンクには触れずに文字の部分だけを差し替えます）。ブラウザーに一時的に置くのは「何を何件整えたか」という通知文だけで、30秒で失効します（URLやメールアドレスそのものは含みません）。第三者CDN・外部サーバーは利用しません。',
      },
    ],
  },
  'kw-clip-assist': {
    extraComm: [
      {
        label: 'クリップボードへの書き出し（すべてブラウザー内で完結）',
        detail:
          'このプラグインが行うのは「レコードの値を読んで、利用者のクリップボードへ置くこと」だけです。レコードの追加・更新・削除は一切行わず、アプリのフォーム定義（フィールドの追加・変更・削除）にも触れません。管理用フィールドや保管アプリを作ることもありません。値の整形（数値の桁区切りを外す・日付をそのままの形にする・選択肢を定義順で並べる・リッチエディターのタグを落とす）と、Excel／Word 向けの表組み HTML とタブ区切りテキストの組み立ては、すべてご利用のブラウザーの中だけで処理します。コピーした内容を外部へ送る経路はありません（クリップボードへ置いたあと、その内容がどこへ行くかは利用者が貼り付けた先だけで決まります）。ご利用中の Kintone ドメイン内で通信するのは次の場合だけです。①一覧で「絞り込み結果の全件」を選んだときに、件数の確認と取得を行うため（/k/v1/records。500件ずつの $id ページングで、カーソルAPIの同時実行枠を他プラグインと奪い合いません）。②「実行できる人」を組織・グループで指定したときに、ログインユーザーの所属を調べるため（Kintone の JavaScript API。ユーザー指定だけの設定なら、レコード画面での問い合わせは0本です）。③設定画面を開いたときに、フィールドの表示名・種類・レイアウト順を取得するため（/k/v1/preview/app/form/fields・/layout）。④設定画面で「実行できる人」の候補を出すため（/v1/users・/v1/organizations・/v1/groups）。一覧の選択行・表示中のコピーと、詳細画面のすべての操作では、Kintone の REST API を1本も呼びません（Kintone が画面に渡しているデータと、設定に保存済みのフィールド情報だけで完結します）。レコードのアクセス権は Kintone の REST がそのまま効くため、見えないレコードは取得されません。アクセス権で見えないフィールドは列ごとコピーの対象から外し、その理由を画面に表示します。トースト・モーダルに出す文字はすべてテキストとして描画し、HTML として解釈させません。クリップボードへ出す HTML は table と br だけを組み立て、値は &・<・>・" をエスケープします（外部CSS・style・スクリプトは含めません）。所属情報の一時キャッシュ（sessionStorage）のキーにはログインユーザーコードを含めており、共用端末で別アカウントに切り替えても前の利用者の権限で判定されることはありません。第三者CDN・外部サーバー・同梱ライブラリはいずれも利用しません。なお、コピーは Kintone 標準の「ファイル書き出し」権限では制限できない持ち出し経路です。抑止したい場合は設定の「実行できる人」をご指定ください（未設定のときは設定画面に常時その注意書きを表示します）。',
      },
    ],
  },
  // ファイルの実体が Kintone の外（Google ドライブ）へ出るため、共通の
  // 「業務データを外部に送信しません」は成り立たない。outbound で置き換える。
  'kw-drive-connect': {
    configScript:
      '設定画面で Google に接続し、保存先フォルダを選ぶときだけ、Google 公式のスクリプト（apis.google.com）を読み込みます。レコード画面では読み込みません。',
    outbound: {
      title: '添付ファイルを、指定した Google ドライブのフォルダへ送信します',
      detail:
        'このプラグインは「Kintone の添付ファイルをドライブへ移す」ことが目的のため、ファイルの実体が Kintone の外に出ます。送信先は、アプリ管理者ご自身が Google の選択画面で選んだフォルダだけです。送られるのは、転送ルールで指定した添付フィールドのファイルと、レコード単位のフォルダ名に使うフィールドの値（フォルダ名として）だけで、レコードの他の値は送信しません。ファイルは利用者のブラウザから Google へ直接アップロードされ、当社のサーバーは経路に入りません（中継サーバーはありません）。',
      control:
        '何を送るかは転送ルールの対象フィールドで、いつ送るかは実行モード（手動／自動／自動＋条件 最大5件）で管理者が決められます。ルールを無効にすれば転送は止まります。設定画面の「接続を解除」で、保管している接続情報を削除できます。',
    },
    extraComm: [
      {
        label: 'Google ドライブへのアップロードとフォルダ操作',
        scope: 'external',
        detail:
          'Google Drive API（www.googleapis.com）へ、対象ファイルのアップロード、保存先フォルダの一覧取得、レコード単位フォルダの作成を行います。要求するアクセス権は drive.file スコープのみで、これは「このプラグインが作成したファイル」と「利用者が選択したフォルダ」に限定されます。ドライブ内のその他のファイルは参照できません。',
      },
      {
        label: 'Google の認可（OAuth 2.0）',
        scope: 'external',
        detail:
          'アプリ管理者が接続するときだけ、Google の認可画面（accounts.google.com）と当社の静的な受け取りページ（kizuna-works.jp/drive-connect/callback.html）を使います。受け取りページは認可コードをブラウザ内で受け渡すだけで、ファイルや認可情報がサーバーに保存されることはありません。取得したトークンの更新は Kintone のプロキシ（kintone.plugin.app.proxy）経由で行い、接続情報はプラグイン内に保管されてレコード画面の JavaScript からは読み出せません。',
      },
      {
        label: '添付ファイルの取得とリンクの書き戻し（自ドメイン内）',
        detail:
          '転送するファイルの実体を取得するため Kintone REST API（/k/v1/file.json）を、リンクの書き戻しと添付の削除のため /k/v1/record.json を呼びます。いずれも自ドメイン内で完結し、外部へは送信しません。',
      },
    ],
  },

  // ファイルの実体が Kintone の外（Box）へ出るため、共通の
  // 「業務データを外部に送信しません」は成り立たない。outbound で置き換える。
  // 設定画面・レコード画面とも外部スクリプトは読み込まない（configScript なし）。
  'kw-box-connect': {
    outbound: {
      title: '添付ファイルを、指定した Box のフォルダへ送信します',
      detail:
        'このプラグインは「Kintone の添付ファイルを Box へ移す」ことが目的のため、ファイルの実体が Kintone の外に出ます。送信先は、アプリ管理者ご自身が選んだ（または指定した）Box のフォルダとその下だけです。送られるのは、転送ルールで指定した添付フィールドのファイル（中身・ファイル名・サイズ）と、レコード単位のフォルダ名に使うフィールドの値（フォルダ名として）だけで、レコードの他の値は送信しません。ファイルは利用者のブラウザから Box へ直接アップロードされ、当社のサーバーは経路に入りません（中継サーバーはありません）。',
      control:
        '何を送るかは転送ルールの対象フィールドで、いつ送るかは実行モード（手動／自動／自動＋条件 最大5件）で管理者が決められます。ルールを無効にすれば転送は止まります。設定画面の［接続情報を削除］で、保管している接続情報を削除できます。転送に成功したファイルを Kintone から削除する設定は既定でオフで、オンにするときは確認画面で「理解しました」のチェックが必要です。',
    },
    extraComm: [
      {
        label: 'Box へのアップロードとフォルダ操作',
        scope: 'external',
        detail:
          'Box API（api.box.com・upload.box.com）へ、対象ファイルのアップロード（50MB 以上は分割）、保存先フォルダの一覧取得・存在確認、レコード単位フォルダの作成・フォルダ名の変更、共有リンクの作成を行います。表示欄からのファイル追加を管理者がオンにした場合は、利用者が選んだファイルを表示中のフォルダへアップロードします（既定はオフ）。Box 側の権限は、お客様の Box に作成した連携用アプリ（サービスアカウント）に紐づき、「編集者」として招待されたフォルダだけに触れます。招待されていないフォルダは参照できません。共有リンクは、転送ルールで「作らない」以外を選んだときだけ作成します。',
      },
      {
        label: 'Box の認証（クライアント資格情報）',
        scope: 'external',
        detail:
          'アクセストークンの取得のため、Box（api.box.com/oauth2/token）へクライアントID・クライアントシークレット・企業ID を送ります（業務データは含みません）。設定画面とレコード画面のどちらも Kintone のプロキシ経由で、クライアントシークレットはプラグイン内に保管され、レコード画面の JavaScript からは読み出せません。取得したアクセストークンは、ブラウザの sessionStorage に保存します（タブを閉じると消えます。localStorage には保存しません）。当社が受け取るためのページはありません。',
      },
      {
        label: '添付ファイルの取得とリンクの書き戻し（自ドメイン内）',
        detail:
          '転送するファイルの実体を取得するため Kintone REST API（/k/v1/file.json）を、リンクの書き戻しと添付の削除のため /k/v1/record.json を呼びます。設定画面ではフィールド・スペース・ステータスの一覧も取得します。いずれも自ドメイン内で完結し、外部へは送信しません。',
      },
    ],
  },

  // 外部への送信先は増えない。自ドメインの Kintone REST API（組織の一覧・ルール表アプリ・
  // 記録用アプリ・レコードの更新）だけを使う。レコードの値は外へ出ない。
  // KIZUNA Pro. Cross-app reads/writes stay inside the customer's Kintone domain and run
  // with the permissions of the person who triggered the rule. The only outside fetches
  // are downloads from our own site (update tab); nothing is sent.
  'kw-bridge': {
    extraComm: [
      {
        label: '他のアプリのレコードの読み書き（自ドメイン内）',
        scope: 'internal',
        detail:
          'ルールで決めた他のアプリのレコードの取得・作成・更新・ステータスの変更、不在カレンダーと記録用アプリの読み書き、設定画面でのアプリ・フィールドの情報の取得に、ご利用中の Kintone ドメイン内の API（/k/v1/...）だけを使います。いずれもルールを動かした人の権限で行い、閲覧・編集できないレコードには書き込みません。条件の判定のため、ユーザー・組織・グループの一覧（/v1/users.json・/v1/organizations.json・/v1/groups.json）も取得します。書き込み先のアプリに入っている当社のプラグインへの処理の依頼も、同じ Kintone の中で完結します。外部へは送信しません。',
      },
      {
        label: 'プラグインの更新（当社サイトからの取得のみ）',
        scope: 'external',
        detail:
          '［プラグインの更新］タブを開いたときに、当社サイト（kizuna-works.jp）の versions.json から当社プラグインの最新版を調べます。［更新］を押したときだけ、当社サイトの配布 zip を取得して、Kintone にアップロードします（Kintone システム管理者のみ）。どちらも「ダウンロード」で、レコードの値や設定を送信することはありません。',
      },
    ],
  },

  'kw-lookup-pro': {
    extraComm: [
      {
        label: '参照先のレコードの読み取り・マスターへの登録（自ドメイン内）',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。入力中の候補・［取得］の一覧・フリールックアップの取得では、参照先のアプリのレコードを利用者本人の権限で読み取ります（GET /k/v1/records）。テーブルのコピーでは、取得元のレコードを 1 件読み取り（GET /k/v1/record）、画面のテーブルへ書き込みます（保存はふつうの［保存］で行います）。KIZUNAブリッジから呼ばれたときだけは、保存済みのレコードについて、キーに一致する取得元のレコードを読み取り（GET /k/v1/records）、テーブルが変わっていればこのアプリのレコードを更新します（PUT /k/v1/record・revision 付き）。［＋新規登録］の［登録］を押したときだけマスターへレコードを 1 件追加し（POST /k/v1/record・添付を選んだときは /k/v1/file）、登録の直後に直したときはそのレコードだけを更新します。詳細画面で［最新の値にする］を押したときは、取得元の値を確かめてこのレコードを更新します（PUT /k/v1/record・revision 付き）。外部へは送信しません。',
      },
      {
        label: 'ルックアップを持つアプリのレコードの自動反映・そのアプリの設定（自ドメイン内）',
        scope: 'internal',
        detail:
          'マスターを保存したときは、ルックアップを持つアプリのレコードを検索（GET /k/v1/records）し、ルックアップのキーを入れ直して Kintone にコピーし直させます（PUT /k/v1/records）。設定画面では、アプリ・フィールド・設定済みのプラグインの読み取りに加え、自動反映の設定でボタンを押したときだけ、ルックアップを持つアプリのルックアップ設定の変更・そのアプリ用スクリプトの登録・アプリの更新（/k/v1/preview/app/form/fields・/k/v1/preview/app/customize・/k/v1/preview/app/deploy・/k/v1/file）を行います。アプリ管理権限が必要です。外部へは送信しません。',
      },
    ],
  },

  'kw-file-pro': {
    libs: [
      {
        name: 'encoding-japanese',
        version: '2.2.0',
        license: 'MIT',
        purpose: 'ZIP 内のファイル名を Shift-JIS にする場合の文字コード変換。実行時に外部から読み込まず、パッケージに同梱しています。',
      },
    ],
    runtimeLibs: [
      { name: 'PDF.js', version: '3.11.174', license: 'Apache-2.0', purpose: 'PDF の描画・ページの画像化・パスワード付き PDF のブラウザ内復号' },
      { name: 'pdf-lib', version: '1.17.1', license: 'MIT', purpose: '書き込んだ PDF・「PDFにまとめる」で組み立てる PDF のブラウザ内生成（当社サイト kizuna-works.jp/libs から読み込み）' },
      { name: '@pdf-lib/fontkit', version: '1.1.1', license: 'MIT', purpose: '追記する文字の字形の取り出し。テキストツールを最初に押したときだけ読み込みます' },
      { name: 'Noto Sans JP / Noto Serif JP', version: 'SIL OFL 1.1', license: 'SIL OFL 1.1', purpose: '追記する日本語の書体。設定した書体の1本だけを読み込みます' },
      { name: 'ExcelJS', version: '4.4.0', license: 'MIT', purpose: 'Excel(xlsx) の読み込み・書式再現' },
      { name: 'SheetJS (xlsx)', version: '0.18.5', license: 'Apache-2.0', purpose: 'Excel の予備表示（値のみ）' },
      { name: 'JSZip', version: '3.10.1', license: 'MIT/GPLv3', purpose: 'ZIP のブラウザ内生成・xlsx の解析' },
      { name: 'Chart.js', version: '4.4.1', license: 'MIT', purpose: 'Excel グラフの再現描画' },
      { name: 'docx-preview', version: '0.3.5', license: 'Apache-2.0', purpose: 'Word(docx) のページ再現表示' },
      { name: 'mammoth', version: '1.6.0', license: 'BSD-2-Clause', purpose: 'Word の予備表示' },
      { name: '@silurus/ooxml', version: '0.72.2', license: 'MIT', purpose: 'Word(docx) の高精細なページ表示' },
      { name: '@aiden0z/pptx-renderer', version: '1.2.4', license: 'Apache-2.0', purpose: 'PowerPoint(pptx) のスライド表示' },
      { name: 'SSF', version: '0.11.2', license: 'Apache-2.0', purpose: 'Excel 数値書式（¥・％・日付等）の適用' },
      { name: 'crypto-js', version: '4.2.0', license: 'MIT', purpose: 'パスワード付き Office のブラウザ内復号（鍵導出・AES）' },
      { name: 'cfb', version: '1.2.2', license: 'Apache-2.0', purpose: 'パスワード付き Office の複合ファイル解析' },
      { name: 'React / ReactDOM', version: '18.3.1', license: 'MIT', purpose: 'Excel 高精細表示の実行基盤（切替時のみ読込）' },
      { name: 'Fortune-sheet', version: '1.0.4', license: 'MIT', purpose: 'Excel 高精細表示（Excel 風グリッド描画）' },
      { name: 'LuckyExcel', version: '1.0.1', license: 'MIT', purpose: 'Excel 高精細表示用のデータ変換' },
    ],
    extraComm: [
      {
        label: '添付ファイルの取得・圧縮・PDF の保存（自ドメイン内）',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。添付ファイルの取得（GET /k/v1/file）、フィールド・レイアウトの把握、一覧の ZIP 出力と［添付の容量］でのレコードの読み取り（GET /k/v1/records・カーソル）、編集できるかの判定（GET /k/v1/records/acl/evaluate）は、利用者本人の権限で読み取るだけです。書き込むのは、画像の圧縮（POST /k/v1/file・PUT /k/v1/record）と、PDF の書き込みの保存（POST /k/v1/file・PUT /k/v1/record・revision 付き）だけで、レコードを編集できる方の操作に限ります。画像の一括圧縮は、設定でオンにしたときだけ実行できます。ファイルの内容は、ブラウザの中で処理し、外部へは送信しません。',
      },
    ],
  },

  'kw-design-pro': {
    runtimeLibs: [
      { name: 'pdf-lib', version: '1.17.1', license: 'MIT', purpose: 'PDF をブラウザ内で作る' },
      { name: 'html2canvas', version: '1.4.1', license: 'MIT', purpose: '印刷する内容をブラウザ内で画像にする' },
      { name: 'PDF.js', version: '3.11.174', license: 'Apache-2.0', purpose: '帳票テンプレートの設定画面で、背景の PDF を読み込んで画像にする' },
    ],
    runtimeLibsNote: 'PDF を作って添付ファイルに保存するときと、帳票テンプレートの背景に PDF を読み込むときだけ、使うライブラリを当社サーバー（kizuna-works.jp）から SRI（改ざん検知ハッシュ）付きで読み込みます。改ざんリスクのある第三者 CDN は利用せず、レコードの値や PDF は外部に送信しません。それ以外の機能はライブラリを読み込まずに動きます。',
    extraComm: [
      {
        label: '印刷レイアウトの保管・PDF の添付保存・保管アプリの作成（自ドメイン内）',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。フォームの並びと項目の型の把握、まとめ印刷でのレコードの読み取り、印刷レイアウトの保管アプリの読み書き、PDF の添付保存（POST /k/v1/file・PUT /k/v1/record）を行います。設定画面の［保管アプリを新しく作る］を押したときだけ、このアプリと同じスペースに保管アプリを作成します（アプリ管理権限が必要です）。印刷の内容や PDF は外部へ送信しません。',
      },
    ],
  },

  'kw-portal-pro': {
    libs: [
      { name: 'DOMPurify', version: '3.1.6', license: 'Apache-2.0 / MPL-2.0', purpose: 'お知らせ・リッチテキスト・SVG 画像の HTML を無害化してから表示する' },
      { name: 'GridStack', version: '10.3.1', license: 'MIT', purpose: 'エディタでウィジェットをドラッグして並べる（設定アプリの画面だけで動きます）' },
      { name: 'Lucide（アイコンの図形のみ）', version: '-', license: 'ISC', purpose: 'ウィジェットやアプリ一覧のアイコン' },
    ],
    extraComm: [
      {
        label: '画面の設定・利用ログ・レコードの読み書き（自ドメイン内）',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。ポータルの画面は設定アプリのレコードとして保管し、利用者の権限でアプリ一覧（/k/v1/apps.json）とデータ系ウィジェットのレコードを読み取ります（API トークンは使いません）。ポータルを開いた人ごとの利用回数・ピン留め・お知らせの確認は「ポータル利用ログ」アプリに、その人自身が書き込みます。クイック入力を押したときだけ、設定したアプリへレコードを 1 件登録します（POST /k/v1/record）。設定アプリとポータル利用ログアプリの作成は、Kintone システム管理者が［設定アプリを準備する］などを押したときだけ行います。外部へは送信しません。',
      },
      {
        label: '埋め込み・URL 指定の画像（管理者が許可したサイトへの接続）',
        scope: 'external',
        detail:
          '「埋め込み」ウィジェットと、URL を指定した画像は、管理者が許可したドメイン（https のみ）のページや画像を、閲覧者のブラウザが読み込みます。接続先はその管理者が設定したサイトで、レコードの値や設定を送ることはありません（相手のサイトには閲覧者のアクセスの記録が残ります）。使わなければ、この通信は起きません。',
      },
      {
        label: '地図のウィジェット（マップビューの地図を置いたときだけ）',
        scope: 'external',
        detail:
          '地図のウィジェットは、マップビュー for Kintone の地図の一覧を枠の中に表示します。地図と位置データの取得、Google との通信は、マップビュー側の設定と同じように起きます。住所や緯度・経度を Google へ送る設定は、マップビュー側でオンにしたときだけ働きます。ウィジェットを置かなければ、この通信は起きません。',
      },
    ],
  },

  'kw-sheet-pro': {
    runtimeLibs: [
      {
        name: 'SheetJS (xlsx, mini)',
        version: '0.20.3',
        license: 'Apache-2.0',
        purpose: 'Excel(xlsx) ファイルの読み込み・書き出し（取り込み・書き出し・集計表の書き出しを使うときだけ、当社サイトから読み込みます。ファイルはブラウザの中だけで読み、どこにも送りません）',
      },
    ],
    extraComm: [
      {
        label: 'レコードの読み書き・取り込み先と履歴のアプリ・ユーザーの照合（自ドメイン内）',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。シートの保存・置換・行の追加と削除・Excel の取り込み（100 件ずつ）で、レコードの取得・追加・更新・削除を行います。取り込み先や履歴を残すアプリにほかのアプリを選んだときは、そのアプリにも書き込みます。ユーザー・組織・グループの照合や削除権限の判定にも、自ドメインの API を使います（ゲストスペースにも対応）。',
      },
    ],
  },
  'kw-input-guide-pro': {
    extraComm: [
      {
        label: 'レコードの読み取り（自ドメイン内）',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。入力サジェストの候補、重複チェック、あいまい照合、よく使う選択肢の使用回数のために、対象のフィールドだけを読み取ります（GET /k/v1/records・カーソル）。レコードの値を書き換える処理はありません。数えた結果は、お使いのブラウザの中（sessionStorage）に、設定した時間だけ保存します。',
      },
      {
        label: 'フォームの定義と参照先アプリの読み取り（自ドメイン内）',
        scope: 'internal',
        detail:
          '設定画面で、フィールドの一覧と位置を知るために、アプリのフォームの定義（/k/v1/app/form/fields・/k/v1/app/form/layout）と、参照先アプリの一覧（/k/v1/apps）を読み取ります。アプリのフォームは変更しません。',
      },
      {
        label: '注釈に貼った画像の保管（自ドメイン内）',
        scope: 'internal',
        detail:
          '注釈に画像を貼ると、その画像を保管するためのアプリ（「注釈アシスト管理」）をご利用中の Kintone ドメイン内に作成し、そこへ添付します（/k/v1/file.json・/k/v1/record.json・/k/v1/preview/app ほか）。作成は画像を初めて使うときだけで、画像を使わなければ作成しません。保管アプリはお客様のものなので、中身の確認も削除もお客様の操作で行えます。いずれも自ドメイン内で完結し、外部へは送信しません。',
      },
      {
        label: 'ユーザー・組織・グループの確認（自ドメイン内）',
        scope: 'internal',
        detail:
          '注釈の「見せる相手」の判定と、保管アプリのアクセス権の設定のために、閲覧している方の所属組織・グループと、組織・グループの一覧を確認します（/v1/organizations.json・/v1/groups.json ほか）。返ってくるのは名前と親子関係だけで、レコードの値は含みません。',
      },
      {
        label: 'ブラウザ内への保存（お使いのブラウザ内）',
        scope: 'internal',
        detail:
          '最近使った選択肢とヘルプボタンのオン・オフを、お使いのブラウザの保存領域（localStorage）に記憶します。レコードの値は保存せず、サーバーへは送りません。',
      },
    ],
  },

  'kw-record-acl-assist': {
    extraComm: [
      {
        label: '組織の一覧・ルール表アプリ・記録用アプリ・レコードの更新（自ドメイン内）',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の API だけを使います。見せる相手の計算のため、組織の一覧と親子関係（/v1/organizations.json）、ルール表アプリの対応表（GET /k/v1/records）を取得します。今あるレコードへの反映では、レコードを検索（GET /k/v1/records・カーソル）し、見せる相手のフィールドだけを更新（PUT /k/v1/records）します。設定画面では、ルール表アプリと変更の記録用アプリの作成（POST /k/v1/preview/app・アイコンの設定を含む）、フィールドの一覧、ユーザー・グループの一覧（/v1/users.json・/v1/groups.json）、アクセス権のルールの読み取り（GET /k/v1/preview/record/acl）も行います。いずれも外部へは送信しません。',
      },
    ],
  },

  // Google と通信するが、向きは「外 → Kintone」の一方向。レコードの値は一切
  // 出て行かないので outbound ではなく inbound で宣言する。
  'kw-form-connect': {
    configScript:
      '設定画面で Google に接続し、回答シートを選ぶときだけ、Google 公式のスクリプト（apis.google.com）を読み込みます。レコード画面では読み込みません。',
    inbound: {
      title: 'Google から取り込むだけで、Kintone の値を Google へ送りません',
      detail:
        'このプラグインは「Google フォームの回答スプレッドシートを読んで Kintone のレコードにする」ことが目的です。データの向きは外 → Kintone の一方向で、レコードやフィールドの値が Google や当社へ送られることはありません。Google へ出るのは、アプリ管理者ご自身が選んだ回答シートの ID と読み取り範囲（例：フォームの回答 1!A1:Z1000）だけです。回答シートへの書き込みも行いません。',
    },
    extraComm: [
      {
        label: '回答スプレッドシートの読み取り',
        scope: 'external',
        detail:
          'Google Sheets API（sheets.googleapis.com）へ、選んだ回答シートの指定範囲を読み取る要求を送ります。要求するアクセス権は drive.file スコープのみで、これは「利用者が選択したファイル」に限られます。ドライブ内のその他のファイルは参照できず、本プラグインは読み取りしか行いません（すべてのスプレッドシートを読める spreadsheets.readonly は使用していません）。',
      },
      {
        label: 'シートを選ぶ画面（Google Picker）',
        scope: 'external',
        detail:
          'アプリ管理者が回答シートを選ぶときだけ、設定画面に Google のファイル選択画面（Google Picker）を表示します。このとき Google のスクリプト（apis.google.com/js/api.js）を設定画面に読み込みます。レコード画面では読み込みません。選択の結果としてプラグインが受け取るのは、選んだファイルの ID と名前だけです。',
      },
      {
        label: 'Google の認可（OAuth 2.0）',
        scope: 'external',
        detail:
          'アプリ管理者が接続するときだけ、Google の認可画面（accounts.google.com）と当社の静的な受け取りページ（kizuna-works.jp/form-connect/callback.html）を使います。受け取りページは認可コードをブラウザ内で受け渡すだけで、認可情報がサーバーに保存されることはありません。取り込みのたびに使う更新用トークン（リフレッシュトークン）は Kintone のプロキシ設定（setProxyConfig）に保管され、レコード画面の JavaScript からは読み出せません。取り込みに使うアクセストークンは設定画面のセッション（sessionStorage）にだけ置き、閉じると消えます。',
      },
      {
        label: 'レコードの作成と必要なフィールドの用意（自ドメイン内）',
        detail:
          '取り込んだ回答をレコードにするため Kintone REST API（/k/v1/records.json）を、二重登録を防ぐフィールド（回答ID など）の作成・確認のため /k/v1/preview/app/form/fields.json・/k/v1/preview/app/deploy.json などを呼びます。いずれも自ドメイン内で完結し、外部へは送信しません。',
      },
      {
        label: '取り込みログの記録と失敗時の通知（自ドメイン内）',
        detail:
          '取り込みの結果を保管アプリへ記録し、失敗したときは指定のユーザーへ Kintone の通知を出します（/k/v1/record.json ほか）。いずれもご利用中の Kintone ドメイン内で完結します。',
      },
    ],
  },

  // 双方向の同期なので、レコードの値が Google へ出て行く。outbound で宣言する。
  'kw-sheets-sync': {
    configScript:
      '設定画面で Google に接続し、スプレッドシートを選ぶときだけ、Google 公式のスクリプト（apis.google.com）を読み込みます。レコード画面では読み込みません。',
    outbound: {
      title: '対応づけた列の値を、選んだ Google スプレッドシートへ書き込みます',
      detail:
        'このプラグインは「Google スプレッドシートと Kintone アプリを双方向に同期する」ことが目的のため、Kintone の値がシートへ出ます。送信先は、アプリ管理者ご自身が Google の選択画面で選んだスプレッドシートだけです。送られるのは、設定画面で列と対応づけたフィールドの値と、行とレコードを結ぶレコード番号・同期状態だけで、対応づけていないフィールドの値は送信しません。通信は利用者のブラウザから Google へ直接行い、当社のサーバーは経路に入りません（中継サーバーはありません）。',
      control:
        '何を送るかは列の対応づけで、どの列を Kintone から書き出すかは列ごとの持ち主で管理者が決められます。「（同期しない）」にした列は読み書きしません。Kintone で作ったレコードをシートへ追加するかどうかも設定で切り替えられます。設定画面の「接続を解除」で、保管している接続情報を削除できます。',
    },
    extraComm: [
      {
        label: 'スプレッドシートの読み書き',
        scope: 'external',
        detail:
          'Google Sheets API（sheets.googleapis.com）へ、選んだスプレッドシートの読み取り・書き込み・保護範囲の設定を行います。ファイルがゴミ箱に入っていないかの確認に Google Drive API（www.googleapis.com）を使います。要求するアクセス権は drive.file スコープのみで、これは「利用者が選択したファイル」に限られます。ドライブ内のその他のファイルは参照できません（すべてのスプレッドシートを読み書きできる spreadsheets スコープは使用していません）。',
      },
      {
        label: 'シートを選ぶ画面（Google Picker）',
        scope: 'external',
        detail:
          'アプリ管理者がスプレッドシートを選ぶときだけ、設定画面に Google のファイル選択画面（Google Picker）を表示します。このとき Google のスクリプト（apis.google.com/js/api.js）を設定画面に読み込みます。レコード画面では読み込みません。選択の結果としてプラグインが受け取るのは、選んだファイルの ID と名前だけです。',
      },
      {
        label: 'Google の認可（OAuth 2.0）',
        scope: 'external',
        detail:
          'アプリ管理者が接続するときだけ、Google の認可画面（accounts.google.com）と当社の静的な受け取りページ（kizuna-works.jp/sheets-sync/callback.html）を使います。受け取りページは認可コードをブラウザ内で受け渡すだけで、認可情報がサーバーに保存されることはありません。更新用トークン（リフレッシュトークン）は Kintone のプロキシ設定（setProxyConfig）に保管され、レコード画面の JavaScript からは読み出せません。同期に使うアクセストークンはブラウザのセッション（sessionStorage）にだけ置き、タブを閉じると消えます。',
      },
      {
        label: 'レコードの作成・更新と専用フィールドの用意（自ドメイン内）',
        detail:
          'シートの行をレコードにし、シートで変わった値を反映するため Kintone REST API（/k/v1/records.json・/k/v1/record.json）を、同期に使う専用フィールドと一覧の作成のため /k/v1/preview/app/form/fields.json・/k/v1/preview/app/views.json・/k/v1/preview/app/deploy.json などを呼びます。いずれも自ドメイン内で完結します。',
      },
      {
        label: '同期ログの記録と失敗時の通知（自ドメイン内）',
        detail:
          '同期ログを有効にしたときだけ、結果を保管アプリ「スプレッドシート連携ログ」へ記録し、失敗したときは指定のユーザーへ Kintone の通知を出します（/k/v1/record.json ほか）。いずれもご利用中の Kintone ドメイン内で完結します。',
      },
    ],
  },

  // 注釈に画像を貼ったときだけ、同じ Kintone ドメイン内の保管アプリへ置く。
  // 外部通信ではないので scope は internal（既定）。
  'kw-annotation': {
    extraComm: [
      {
        label: '注釈に貼った画像の保管（自ドメイン内）',
        detail:
          '注釈に画像を貼ると、その画像を保管するためのアプリ（「注釈アシスト管理」）をご利用中の Kintone ドメイン内に作成し、そこへ添付します（/k/v1/file.json・/k/v1/record.json・/k/v1/preview/app ほか）。作成は設定画面で画像を初めてアップロードしたときだけで、画像を使わなければ作成しません。保管アプリはお客様のものなので、中身の確認も削除もお客様の操作で行えます。いずれも自ドメイン内で完結し、外部へは送信しません。',
      },
      {
        label: '閲覧者の所属組織の確認（自ドメイン内）',
        detail:
          '「見せる相手」または「表示する条件」に組織・グループを使った注釈がある画面では、閲覧している方の所属組織とその上位組織・所属グループを確認します（/v1/organizations.json ほか）。「営業部」への指定を、その下の「営業一課」の方にも効かせるためです。返ってくるのは組織・グループの名前と親子関係だけで、レコードの値は含みません。ユーザーだけを指定した注釈では、この確認は行いません。',
      },
      {
        label: '表示する条件の判定（自ドメイン内）',
        detail:
          '「表示する条件」でレコードの値を使う注釈は、開いている画面のレコードの値を、Kintone が画面の表示のために読み込んだデータから参照して判定します。そのための API 呼び出しはなく、値をどこかへ送ることもありません。「見ている人がアプリ管理者」「このレコードを編集できる」の条件を使う注釈がある画面でだけ、閲覧している方の権限を確認します（/k/v1/app/acl.json・/k/v1/records/acl/evaluate.json）。返ってくるのは権限の有無だけです。条件を使わない注釈しか無い画面では、これらの確認は行いません。',
      },
      {
        label: 'ヘルプボタンの状態の記憶（お使いのブラウザ内）',
        detail:
          'ヘルプボタンのオン・オフは、利用者ごとにお使いのブラウザの保存領域（localStorage）へ記憶します。記憶するのはアプリの番号・ログイン名・オンかオフかだけで、サーバーへは送りません。',
      },
      {
        label: '注釈を貼る対象の読み取り（自ドメイン内）',
        detail:
          '設定画面で対象を選ぶために、アプリのフォームと一覧の定義（/k/v1/app/form/fields.json・/k/v1/app/views.json）と、プロセス管理・カテゴリーを使っているか（/k/v1/preview/app/status.json・/k/v1/preview/app/categories.json）を読み取ります。また、配置モードで実際の画面を開くために、先頭レコードの番号だけを 1 件取得します（/k/v1/records.json・取得する項目は $id のみ）。設定画面ではレコードの値は読み取りません。',
      },
    ],
  },

  'kw-quick-filter': {
    extraComm: [
      {
        label: '候補の取得とブラウザ内への保存（自ドメイン内）',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。窓の候補を作るため、一覧のアプリ（ルックアップ先・関連レコード先の窓を設定した場合はその別アプリ）のレコードを、窓に使うフィールドだけに限って、利用者の権限の範囲で読み取ります（GET /k/v1/records）。［＋ 絞り込みを追加］を押したときだけ、フィールド情報（GET /k/v1/app/form/fields・/k/v1/app/status）を読み取ります。レコードの書き込みやアプリの設定変更は行わず、変えるのは一覧の表示条件だけです。集めた候補はお使いのブラウザの中（IndexedDB・ログインユーザーごと・30 日間）にだけ保存し、外部へは送信しません。候補の集計と絞り込み条件の組み立てはすべてブラウザの中で行います。',
      },
    ],
  },

  'kw-free-lookup': {
    extraComm: [
      {
        label: '参照先のレコードの読み取り（自ドメイン内）',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。［取得］を押したときに、設定した参照先のアプリ（このアプリ自身も可）のレコードを、探すフィールドとルックアップの選択時に表示するフィールドに限って読み取ります（/k/v1/records.json）。読み取りは利用者本人の権限の範囲で、閲覧できないレコードは候補に出ません。読んだ候補はブラウザのメモリの中だけで扱い、ブラウザの保存領域には残しません。レコードの内容を外部のサービスへ送ることはありません。',
      },
      {
        label: 'フォーム定義と設定画面の読み取り（自ドメイン内）',
        scope: 'internal',
        detail:
          '画面を開いたときに、コピー先の型を確かめるためにこのアプリのフォーム定義（/k/v1/app/form/fields.json）を読みます。設定画面では、フィールドとアプリの一覧（/k/v1/app/form/fields.json・/k/v1/apps.json）と、プレビューと絞り込みの試し読み用の直近のレコードを読みます。',
      },
      {
        label: '今のルックアップからの乗り換え時の値の書き込み（自ドメイン内）',
        scope: 'internal',
        detail:
          '設定画面で管理者が［「○○」の値を「△△」へ写す］を押し、確認で OK したときだけ、このアプリのレコードを読み（/k/v1/records.json）、今のルックアップの値を新しいキーのフィールドへ書き込みます（/k/v1/record.json・revision 付き）。書き込むのはこのアプリだけで、ほかのアプリには書きません。レコード画面の通常の操作では書き込み系の API を呼びません。',
      },
    ],
  },

  // KIZUNA Pro. Search / filter / summary / CSV on the record list. Only the customer's own
  // Kintone REST API is used (reads). The one write is the CSV attachment that KIZUNA Bridge
  // asks for. Nothing leaves the domain except the license check and versions.json.
  'kw-search-pro': {
    libs: [
      {
        name: 'encoding-japanese',
        version: '2.2.0',
        license: 'MIT',
        purpose: 'CSV の文字コード変換（Shift-JIS など）。実行時に外部から読み込まず、パッケージに同梱しています。',
      },
    ],
    extraComm: [
      {
        label: '一覧・フォーム定義の読み取り（自ドメイン内）',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。検索の確認・絞り込みの窓の候補と件数・集計・CSV の元データ・条件の帯の件数のためにレコードを読み取り（/k/v1/records.json）、フィールド・レイアウト・ステータス・一覧の定義を読み取ります。レコードは、その利用者がもともと閲覧できる範囲だけです。一覧の検索・絞り込み・カード・CSV出力の操作では、レコードを書き換えません。',
      },
      {
        label: 'CSV の添付（KIZUNAブリッジから頼まれたときだけ・自ドメイン内）',
        scope: 'internal',
        detail:
          'KIZUNAブリッジ for Kintone のルールから頼まれたときだけ、作った CSV をファイルとして Kintone に預け（/k/v1/file.json）、指定されたレコードの添付ファイル欄に入れます（/k/v1/record.json）。操作した利用者の権限で行い、権限が足りないときは Kintone 本体が拒否します。',
      },
    ],
  },
  'kw-due-alert': {
    extraComm: [
      {
        label: 'レコードの件数・一覧の取得（自ドメイン内）',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。一覧を開いたときの段階ごとの件数と、期限タブの「自分の期限アラート」で、期限・担当・条件の判定に使うフィールドだけを取得します（ゲストスペースにも対応）。レコードの書き換えはしません。',
      },
      {
        label: 'パソコンの時計のずれの補正（同じ画面の URL）',
        scope: 'internal',
        detail:
          '一覧を開いたとき1回、同じ Kintone の URL へ HEAD を送り、応答の日時だけを読みます。レコードや本文は扱いません。',
      },
      {
        label: 'ステータスの変更日時の記録先フィールドの作成（設定画面）',
        scope: 'internal',
        detail:
          '設定画面で［フィールドを追加］を押したときだけ、自ドメインの API でフィールドを1つ作ります。',
      },
    ],
  },
  'kw-acl-checker': {
    extraComm: [
      {
        label: 'アクセス権・ユーザー・組織・グループ・アプリの設定・レコードの取得（自ドメイン内）',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。確認する人の見え方を計算するため、アプリ・レコード・フィールドのアクセス権、ユーザー・組織・グループとその所属、スペースのメンバー、プロセス管理の設定、アプリのフォーム・一覧の設定とレコードを取得します。他のプラグインや JavaScript があるときに注意を出すため、アプリに入っているプラグインとカスタマイズの一覧も読み取ります（いずれも読み取りのみ・ゲストスペースにも対応）。確認中は、保存・削除・アクションの実行などの書き込みを止めます。',
      },
      {
        label: '表示言語の切り替え（任意・自ドメイン内）',
        scope: 'internal',
        detail:
          '確認ダイアログの［表示言語］を押したときだけ、操作している管理者本人の表示言語を、自ドメインの API で書き換えます。［元の言語に戻す］［確認を終了］で元へ戻します。',
      },
    ],
  },
  'kw-admin-assist': {
    extraComm: [
      {
        label: '組織・ユーザー・グループ・アプリ・プロセス管理の設定の取得（自ドメイン内）',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。組織図、作業者の設定チェック、アプリ一覧、つながり図のために、組織・所属ユーザー・グループ・アプリの一覧、各アプリのプロセス管理とフィールドの設定を読み取ります。組織・ユーザー・プロセス管理の設定は書き換えません。',
      },
      {
        label: 'フィールドのコピー（自ドメイン内のアプリの設定）',
        scope: 'internal',
        detail:
          'コピー元のフィールドとフォームの並びを読み取り、［コピーする］を押したときだけ、選んだコピー先のアプリの設定にフィールドを追加します（自ドメインの API）。既存のフィールドは上書きせず、「アプリを更新」は実行しません。レコードのデータは読み書きしません。',
      },
      {
        label: '記録の保存・読み込み（自ドメイン内の記録アプリ）',
        scope: 'internal',
        detail:
          '画面を開いたときに、組織とプロセス管理の状態を、このプラグインを入れた記録アプリのレコードと添付ファイルとして保存し、あとで読み込みます。保存先はご利用中の Kintone だけで、外部には送りません。',
      },
      {
        label: '記録アプリの準備（設定画面）',
        scope: 'internal',
        detail:
          '設定画面で［このアプリを準備する］を押したときだけ、自ドメインの API で、記録用のフィールド・一覧・アクセス権・アプリのアイコンを設定します。',
      },
      {
        label: 'プラグインとカスタマイズの読み取り・設定書の書き出し（自ドメイン内）',
        scope: 'internal',
        detail:
          'アプリのタブの「プラグイン」と［設定書を書き出す］のために、各アプリに入れたプラグイン、JavaScript・CSS のカスタマイズ、アプリの設定を、自ドメインの API で読み取ります。読み取るだけで、書き換えません。書き出したファイルは、お使いのパソコンに保存されるだけで、外部へは送りません。',
      },
      {
        label: '当社プラグインの最新版の確認（当社サイトからの取得のみ）',
        scope: 'external',
        detail:
          '「プラグイン」のタブを開いたときに、当社サイト（kizuna-works.jp）の versions.json から当社プラグインの最新版を調べます（Kintone のプロキシ経由・6 時間に 1 回まで）。取得するだけで、レコードの値や設定を送信することはありません。',
      },
    ],
  },
  'kw-ai-card-assist': {
    outbound: {
      title: '名刺の画像を、お客様が選んだ AI 事業者へ送信します',
      detail:
        'このプラグインは「名刺の画像を AI で読み取る」ことが目的のため、名刺の画像が Kintone の外に出ます。送信先は、管理者ご自身が設定画面で選んだ AI 事業者（Google Gemini・OpenAI・Anthropic Claude・Microsoft Azure OpenAI のいずれか）だけです。画像は Kintone のサーバー（プラグインのプロキシ）を経由して送られ、KIZUNA Works のサーバーは通りません。弊社は画像も読み取り結果も受け取りません。読み取った結果は、お客様の Kintone に保存されるだけです。API キーはプラグインのプロキシ設定に保存し、利用者の画面からは読めません（設定画面を開ける管理者は参照でき、画面には末尾 4 桁だけを表示します）。AI 事業者での入力の扱い（学習への利用・保存）は、各社の規約に従います。Gemini の無料枠は入力が Google の製品の改善に使われるため、このプラグインでは使えません（設定画面で有料枠の確認が必要です）。',
      control:
        '読み取りは、利用者が［名刺を読み取る］［まとめて読み取る］を押したときだけ行います。AI 事業者は管理者が選び、API キーを消せば送信は止まります。社内の規定で外部の AI を使えない場合は、Azure OpenAI（自社の Azure の契約内）を選べます。',
    },
    extraComm: [
      {
        label: '名刺の画像の AI 読み取り（Gemini・OpenAI・Claude・Azure OpenAI のうち管理者が選んだ 1 社）',
        scope: 'external',
        detail:
          '名刺の画像（長辺 1600px に縮小した JPEG）と読み取りの指示文を、管理者が選んだ AI 事業者の API（generativelanguage.googleapis.com・api.openai.com・api.anthropic.com・管理者が指定した Azure OpenAI のエンドポイント）へ送ります。通信は Kintone のプロキシ（kintone.plugin.app.proxy）を経由し、KIZUNA Works のサーバーは介在しません。送るのは名刺の画像と指示文だけで、Kintone のほかのレコードの値は送りません。',
      },
      {
        label: '郵便番号データの取得（住所の整形・当社サーバーからのダウンロードのみ）',
        scope: 'external',
        detail:
          '住所の整形（プレミアム）を使うときだけ、日本郵便の公開データを加工した郵便番号ファイルを当社サーバー（kizuna-works.jp）から取得します。これは「ダウンロード」であり、名刺の住所などレコードの値を送信することはありません。住所の整形を使わない場合、この通信は発生しません。',
      },
      {
        label: '名刺アプリ・取引先マスタ・レコードの読み書き（自ドメイン内）',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。名刺の登録・更新、取引先マスタの照合、同じ人の検索、アプリの自動作成（アプリ作成権限が必要）を行います。外部へは送信しません。ゲストスペースにも対応します。',
      },
    ],
    libs: [
      {
        name: 'encoding-japanese',
        version: '2.2.0',
        license: 'MIT',
        purpose: 'CSV の書き出しで Shift-JIS に変換するため（一括エクスポート）',
      },
    ],
  },
  'kw-ai-ocr-assist': {
    runtimeLibs: [
      { name: 'PDF.js', version: '3.11.174', license: 'Apache-2.0', purpose: 'PDF のページを画像にする（書類が PDF のときだけ読み込み）' },
    ],
    runtimeLibsNote:
      '書類が PDF のときだけ、PDF を画像にするライブラリを当社サーバー（kizuna-works.jp）から SRI（改ざん検知ハッシュ）付きで読み込みます。改ざんリスクのある第三者 CDN は利用しません。なお、Google ドライブから取り込むとき（一覧の［Google ドライブから取り込む］）と、設定画面で取り込みフォルダを選ぶときだけは、Google 公式のファイル選択画面のスクリプト（apis.google.com）を Google から読み込みます。使わなければ読み込みません。',
    outbound: {
      title: '読み取る書類の画像を、お客様が選んだ AI 事業者へ送信します',
      detail:
        'このプラグインは「書類の画像を AI で読み取る」ことが目的のため、書類の画像が Kintone の外に出ます。送信先は、管理者ご自身が設定画面で選んだ AI 事業者（Google Gemini・OpenAI・Anthropic Claude・Microsoft Azure OpenAI のいずれか）だけです。画像は Kintone のサーバー（プラグインのプロキシ）を経由して送られ、KIZUNA Works のサーバーは通りません。弊社は書類も読み取り結果も受け取りません。読み取った結果は、お客様の Kintone に保存されるだけです。API キーはプラグインのプロキシ設定に保存し、利用者の画面からは読めません（設定画面を開ける管理者は参照でき、画面には末尾 4 桁だけを表示します）。AI 事業者での入力の扱い（学習への利用・保存）は、各社の規約に従います。Gemini の無料枠は入力が Google の製品の改善に使われるため、このプラグインでは使えません（設定画面で有料枠の確認が必要です）。',
      control:
        '読み取りは、利用者が［AI で読み取る］［まとめて AI で読み取る］を押したときと、管理者が設定した取り込み（一覧の［Box から取り込む］［Google ドライブから取り込む］、Box の「一覧を開いたときに裏で取り込む」）が動いたときだけ行います。AI 事業者は管理者が選び、API キーを消せば送信は止まります。社内の規定で外部の AI を使えない場合は、Azure OpenAI（自社の Azure の契約内）を選べます。',
    },
    extraComm: [
      {
        label: '書類の画像の AI 読み取り（Gemini・OpenAI・Claude・Azure OpenAI のうち管理者が選んだ 1 社）',
        scope: 'external',
        detail:
          '書類の画像（長辺 1,600px に縮小した JPEG）と読み取りの指示文を、管理者が選んだ AI 事業者の API（generativelanguage.googleapis.com・api.openai.com・api.anthropic.com・管理者が指定した Azure OpenAI のエンドポイント）へ送ります。指示文には、テンプレートの項目名・説明・選択肢が入ります。通信は Kintone のプロキシ（kintone.plugin.app.proxy）を経由し、KIZUNA Works のサーバーは介在しません。送るのは書類の画像と指示文だけで、Kintone のほかのレコードの値は送りません。設定画面の［AI で下書きを作る］では、見本の書類の画像と、アプリのフィールドの一覧（コード・名前・型）を送ります。',
      },
      {
        label: '指示文の改善案の作成（AI 事業者へ・書類の画像は送らない）',
        scope: 'external',
        detail:
          'プレミアムの「学習」を使うときだけ、確認画面で直した項目の「AI が読んだ値」と「確認した値」の文字列を、管理者が選んだ AI 事業者へ送り、指示文の改善案を作ります。書類の画像は送りません。「学習を実行する人」として指定された人が画面を開いたときに、テンプレートごとに 1 日 1 回まで動きます。',
      },
      {
        label: 'Box からのファイルの取得・移動（プレミアム・Box のフォルダ取り込み）',
        scope: 'external',
        detail:
          'Box API（api.box.com）から、管理者が指定したフォルダの一覧とファイルの中身を取得し、取り込みのあとの扱いを「取り込み済みへ移動」にしたときは、同じフォルダの下の「取り込み済み」フォルダへファイルを移します。ファイルは利用者のブラウザから Box へ直接アクセスし、当社のサーバーは経路に入りません。Box 側の権限は、お客様の Box に作成した連携用アプリ（サービスアカウント）に紐づき、招待されたフォルダにだけ触れます。接続のためのクライアントID・クライアントシークレット・企業ID は、Kintone のプロキシ経由で Box の認証サーバー（api.box.com/oauth2/token）へ送られます（業務データは含みません）。クライアントシークレットはプラグイン内に保管され、レコード画面の JavaScript からは読み出せません。アクセストークンはブラウザの sessionStorage に保存します（タブを閉じると消えます）。',
      },
      {
        label: 'Google ドライブからのファイルの取得・移動と認可（プレミアム・ドライブの取り込み）',
        scope: 'external',
        detail:
          'Google Drive API（www.googleapis.com）から、管理者が指定した 1 つのフォルダの直下にあるファイルのうち、利用者が選択画面で選んだものの中身を取得し、取り込み後の扱いを「取り込み済みへ移動」にしたときは、そのフォルダの中の「取り込み済み」フォルダへ移します。要求するアクセス権は drive.file スコープのみで、「このプラグインが作成したファイル」と「利用者が選択したファイル・フォルダ」に限定されます。ドライブ内のその他のファイルは参照できません。ファイルは利用者のブラウザから Google へ直接アクセスし、当社のサーバーは経路に入りません。管理者が接続するときだけ、Google の認可画面（accounts.google.com）と当社の静的な受け取りページ（kizuna-works.jp/drive-connect/callback.html）を使います。受け取りページは認可コードをブラウザ内で受け渡すだけで、ファイルや認可情報がサーバーに保存されることはありません。更新用トークンは Kintone のプロキシ設定に保管され、レコード画面の JavaScript からは読み出せません。',
      },
      {
        label: '保管アプリ・取り込み先アプリ・レコードの読み書き（自ドメイン内）',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使います。書類の添付ファイルの取得、読み取り結果とテンプレート（保管アプリ）の読み書き、取り込んだファイルのアップロード、ルックアップの参照先アプリの検索、アプリ・フィールドの自動作成（アプリ作成権限が必要）を行います。外部へは送信しません。ゲストスペースにも対応します。',
      },
    ],
  },
  'kw-zoom-connect': {
    outbound: {
      title: '会議の名前と日時を、お客様の Zoom アカウントへ送信します',
      detail:
        'このプラグインは「Zoom 会議を作る」ことが目的のため、会議の名前（議題の欄の値）・開始日時・長さ・タイムゾーンと、設定した会議の初期値（待機室など）が Kintone の外に出ます。送信先は、管理者ご自身が設定画面に入力した Zoom アカウント（zoom.us・api.zoom.us）だけです。通信は Kintone のサーバー（プラグインのプロキシ）を経由し、KIZUNA Works のサーバーは通りません。弊社は会議の情報も Zoom の認証情報も受け取りません。Client secret はプラグインのプロキシ設定に保存し、レコード画面の JavaScript には渡りません。一方、Zoom が発行するアクセストークン（約 1 時間有効）は、会議の作成や取り込みのためにレコード画面のブラウザのメモリに渡ります（保存はしません）。このトークンは、Zoom のアプリに付けた scope の範囲で操作できるため、このアプリを開ける人はブラウザの開発者ツールで取り出せます。scope は必要なものだけを付け、アプリを開ける人の範囲を確かめてからお使いください。',
      control:
        '通信は、利用者が［Zoom 会議を作成］［会議を削除］［作り直す］［Zoom から取り込む］などのボタンを押したときと、詳細画面を開いて会議の日時のずれを確かめるとき、自動の取り込みを設定したアプリの一覧を開いたとき（設定した間隔ごと）、管理者が設定画面で［接続テスト］を押したときだけです。Zoom の管理者がアプリを無効にするか、Client secret を再発行すれば、送信は止まります。',
    },
    extraComm: [
      {
        label: 'Zoom 会議の作成・削除・一覧の取得（お客様の Zoom アカウント・zoom.us／api.zoom.us）',
        scope: 'external',
        detail:
          'Zoom の API へ、アクセストークンの取得、利用者の一覧、予約済みの会議の一覧、会議の情報、会議の作成・削除、招待文と会議のあとの記録（実際の開始・終了・参加人数）の取得を行います。送るのは会議の名前・日時・長さ・設定の初期値と、利用者・会議の ID だけで、レコードのほかの値は送りません。通信は Kintone のプロキシ（kintone.plugin.app.proxy）を経由し、KIZUNA Works のサーバーは介在しません。',
      },
      {
        label: 'レコードの読み書き（自ドメイン内）',
        detail:
          'ご利用中の Kintone ドメイン内の REST API だけを使い、会議の情報（参加 URL・ミーティング ID・パスコード・利用者・内部情報・会議のあとの記録）を、設定で選んだ欄に書き込みます。取り込みでは、日時・議題・状態も書き込み、レコードを新規登録・更新します。',
      },
    ],
  },
  'kw-team-schedule': {
    extraComm: [
      {
        label: '予定の読み書きと準備',
        scope: 'internal',
        detail:
          'ご利用中の Kintone ドメイン内の REST API と User API だけを使います（予定と記録先のレコードの取得・登録・更新・削除、フィールドとアクセス権の確認、組織とユーザーの取得）。フィールド・一覧・アクセス権の追加とアプリの更新は、アプリ管理者が設定画面のボタンを押したときだけ行います。日本の祝日はプラグインに同梱しているため、外部の祝日 API を呼びません。予定の内容を外部へ送ることはありません。',
      },
    ],
  },
  'kw-map-view': {
    libs: [
      { name: 'MapLibre GL JS', version: '6.23.1', license: 'BSD-3-Clause', purpose: '地図の表示' },
      { name: 'supercluster', version: '9.1.0', license: 'ISC', purpose: 'ピンのまとめ表示' },
    ],
    libsNote:
      'API キーを設定した場合だけ、Google マップの公式のスクリプト（maps.googleapis.com）を読み込みます。',
    extraComm: [
      { label: '標準の地図の表示（OpenFreeMap）', scope: 'external', detail: 'ブラウザが tiles.openfreemap.org から地図を取得します。接続元の IP アドレスや表示している範囲が伝わります。レコードの値は送りません。' },
      { label: '番地から探す（OpenFreeMap）', scope: 'external', detail: 'ボタンを押したときだけ、周辺の地図タイルを読み込みます（約2〜8MB）。送るのはタイルの番号だけで、住所は送りません。データは OpenStreetMap（ODbL）です。' },
      { label: '位置データの取得（data.kizuna-works.jp）', scope: 'external', detail: '位置を決めるためのファイルを取得します。ファイル名には国・市区町村コード・郵便番号の先頭が含まれることがあります。住所は送りません。' },
      { label: 'Google（API キーを設定したとき・経路や Google マップを開いたとき・住所を探すとき）', scope: 'external', detail: 'API キー、表示している範囲、行き先や出発地の住所または緯度・経度（現在地を含むことがあります）を送ります。レイヤーごとに Google へのボタンを隠せます。' },
      { label: 'Google で住所を調べる（任意・初期はオフ）', scope: 'external', detail: 'オンにすると、地図を見る人のブラウザから住所（郵便番号を含む）が Google へ送られます。緯度・経度のあるレコード、おおまか表示、Google へのボタンを隠したレイヤー、非表示のレイヤーは送りません。オフなら送りません。' },
      { label: 'Google で2点間の道のりを調べる（任意・初期はオフ）', scope: 'external', detail: 'オンにすると、Google の地図で 2 点を選ぶたびに、2 点の位置か住所が Google へ送られます。オフのときと標準の地図では送りません。' },
    ],
  },
};

/**
 * Returns the security profile for a plugin, validating the ID against the
 * canonical plugin list. Throws on an unknown ID so a typo fails the build.
 */
export function getSecurityProfile(pluginId: string): SecurityProfile {
  const known = [...plugins, ...premiumPlugins].some((p) => p.id === pluginId);
  if (!known) {
    throw new Error(`getSecurityProfile: unknown pluginId "${pluginId}"`);
  }
  return securityProfiles[pluginId] ?? {};
}
