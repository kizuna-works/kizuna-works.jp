// Single source of truth for Chrome extensions.
// Add a new entry here and the extensions index grid, home page hero stats / showcase, and JSON-LD update automatically.

export type ExtensionStatus = 'available' | 'coming-soon';

export interface Extension {
  /** URL slug. Page lives at `/extensions/<slug>/`. */
  slug: string;
  /** Display name. */
  name: string;
  /** Long description for the extensions index detail card. */
  description: string;
  /** Short description for the home page mini card. */
  shortDescription: string;
  /** Banner image (absolute path under /public). 1200x675 recommended. */
  bannerImage: string;
  bannerAlt: string;
  /** Square icon image (absolute path under /public). */
  iconImage: string;
  iconAlt: string;
  /** Chrome Web Store URL. */
  chromeWebStoreUrl: string;
  /**
   * Who the extension is for, shown as a tag on the home page mini card.
   * Needed because "開発者向け" made the plugin updater — which targets the admins
   * who install our plugins — read as irrelevant to its actual audience.
   */
  audienceTag: string;
  status: ExtensionStatus;
}

export const extensions: Extension[] = [
  {
    slug: 'kw-plugin-updater-for-kintone',
    name: 'KW Plugin Updater for Kintone',
    description:
      'Kintone に導入済みの KIZUNA Works プラグインの版を照合し、更新できるものをツールバーのバッジ・通知・プラグイン管理画面の印で知らせる Chrome 拡張機能。最新版 ZIP のダウンロードまで一直線に繋がり、未導入のおすすめ・新着プラグインも確認できます。',
    shortDescription:
      '導入済みプラグインの更新をバッジと通知でお知らせ。管理画面にも印が付きます。',
    bannerImage: '/images/extensions/kw-plugin-updater-banner.png',
    bannerAlt: 'KW Plugin Updater for Kintone のバナー画像',
    iconImage: '/images/extensions/kw-plugin-updater-icon.png',
    iconAlt: 'KW Plugin Updater for Kintone アイコン',
    chromeWebStoreUrl:
      'https://chromewebstore.google.com/detail/kw-plugin-updater-for-kin/pcmjebbhcbnfkdlfoengcllinnjfcfcj',
    audienceTag: 'プラグイン利用者向け',
    status: 'available',
  },
  {
    slug: 'kw-field-viewer-for-kintone',
    name: 'KW Field Viewer for Kintone',
    description:
      'Kintone アプリのフィールドコード・フィールドタイプを画面上にオーバーレイ表示する Chrome 拡張機能。CSV / JSON / Markdown / HTML 形式でのエクスポートにも対応。',
    shortDescription:
      'フィールドコードをページ上にオーバーレイ表示。CSV/JSON/Markdown/HTML 出力対応。',
    bannerImage: '/images/extensions/kw-field-viewer-banner.png',
    bannerAlt: 'KW Field Viewer for Kintone のバナー画像',
    iconImage: '/images/extensions/kw-field-viewer-icon.png',
    iconAlt: 'KW Field Viewer for Kintone アイコン',
    chromeWebStoreUrl:
      'https://chromewebstore.google.com/detail/kw-field-viewer-for-kinto/fcnbfaedmhllphnbpmngfblfogdjcfaj',
    audienceTag: '開発者向け',
    status: 'available',
  },
  {
    slug: 'kw-app-exporter-for-kintone',
    name: 'KW App Exporter for Kintone',
    description:
      'Kintone アプリの設定情報（フィールド構成・レイアウト・一覧・権限・プロセス管理・カテゴリー・プラグイン・JavaScript/CSS）を HTML / JSON / Excel / Markdown 形式で一括エクスポートできる Chrome 拡張機能。カスタマイズファイルの中身は ZIP で同梱。',
    shortDescription:
      'アプリの設定情報・カテゴリー・プラグイン・JavaScript/CSS を HTML/JSON/Excel/Markdown 形式で一括エクスポート。',
    bannerImage: '/images/extensions/kw-app-exporter-banner.png',
    bannerAlt: 'KW App Exporter for Kintone のバナー画像',
    iconImage: '/images/extensions/kw-app-exporter-icon.png',
    iconAlt: 'KW App Exporter for Kintone アイコン',
    chromeWebStoreUrl:
      'https://chromewebstore.google.com/detail/kw-app-exporter-for-kinto/kojeebklgjlejjpfadmaaobdmbmjcfld',
    audienceTag: '開発者・管理者向け',
    status: 'available',
  },
  {
    slug: 'kw-plugin-inventory-for-kintone',
    name: 'KW Plugin Inventory for Kintone',
    description:
      'Kintone のドメイン内の全アプリに入っているプラグインと JavaScript / CSS カスタマイズを読み取り、1つのレポートにまとめる Chrome 拡張機能。未反映の変更・外部ドメインからの読み込み・使われていないカスタマイズなど、見直しが必要なものを10種類の判定で一覧にし、Excel / CSV / HTML / PDF などで出力できます。',
    shortDescription:
      '全アプリのプラグインと JavaScript / CSS を棚卸し。見直しが必要なものを自動で一覧にします。',
    bannerImage: '/images/extensions/kw-plugin-inventory-banner.png',
    bannerAlt: 'KW Plugin Inventory for Kintone のバナー画像',
    iconImage: '/images/extensions/kw-plugin-inventory-icon.png',
    iconAlt: 'KW Plugin Inventory for Kintone アイコン',
    chromeWebStoreUrl:
      'https://chromewebstore.google.com/detail/omeedaflcbnkeijjgodldpdndikibdjo',
    audienceTag: '管理者向け',
    status: 'available',
  },
  {
    slug: 'kw-plugin-settings-copier-for-kintone',
    name: 'KW Plugin Settings Copier for Kintone',
    description:
      'Kintone のプラグインの設定だけを、選んだ複数のアプリへまとめてコピーする Chrome 拡張機能（アプリの設定やレコードはコピーしません）。コピーする前にフィールドの違いや更新していない変更を確認でき、コピー後の照合とアプリの更新まで1つの画面で進められます。コピー前の設定は自動で残るので、元に戻せます。',
    shortDescription:
      'プラグインの設定を、選んだ複数のアプリへまとめてコピー。元の設定に戻せます。',
    bannerImage: '/images/extensions/kw-plugin-settings-copier-banner.png',
    bannerAlt: 'KW Plugin Settings Copier for Kintone のバナー画像',
    iconImage: '/images/extensions/kw-plugin-settings-copier-icon.png',
    iconAlt: 'KW Plugin Settings Copier for Kintone アイコン',
    chromeWebStoreUrl:
      'https://chromewebstore.google.com/detail/lcgbppdkkeiaggomidhfhfelnhffoici',
    audienceTag: '管理者向け',
    status: 'available',
  },
];
