/**
 * 販売代理店マスタ。
 *
 * ここに 1 件でも登録されると、全プラグイン製品ページのプラン欄の下に
 * 「販売代理店からのご購入」カードが表示される（ResellerCard.astro）。
 * 空配列のあいだはカード自体が出力されない。
 *
 * 掲載は販売代理店契約の締結後に行うこと（契約書 第9条第4項）。
 */
export type Reseller = {
  /** 会社名（掲載表記） */
  name: string;
  /** 肩書・認定表記（先方と合意した表記のまま書く）。無ければ省く */
  title?: string;
  /** 表記を強調して出す（サイボウズの公式パートナーなど） */
  titleStrong?: boolean;
  /** 会社サイトの URL */
  siteUrl: string;
  /** 購入・導入相談の問い合わせ先。フォームの URL か mailto: */
  contactUrl: string;
  /** ロゴ画像（public 配下の絶対パス）。未設定なら会社名のみ表示 */
  logo?: string;
  logoWidth?: number;
  logoHeight?: number;
  /** 会社の紹介文（1段落）。先方が枠に分けずに文章でくれたときに使う。文言は先方のまま */
  intro?: string;
  /** 会社の YouTube チャンネル（紹介文の下にカードで出す）。icon は public 配下の正方形の画像 */
  youtube?: { name: string; handle?: string; url: string; icon: string };
  /** 会社の紹介（3つまで）。文言は先方に確認したものだけを載せる */
  points?: { title: string; text: string }[];
};

export const resellers: Reseller[] = [
  {
    name: 'ペパコミ株式会社',
    title: 'サイボウズ株式会社 公式パートナー',
    titleStrong: true,
    siteUrl: 'https://pepacomi.com/',
    contactUrl: 'https://pepacomi.com/contact/',
    logo: '/images/resellers/pepacomi.png',
    logoWidth: 720,
    logoHeight: 242,
    // Wording given by the reseller on 2026-12-22 (used as is)
    intro: 'Kintone導入・内製化支援をしている会社です。youtube「Kintone活用ちゃんねる」で活用事例を動画で公開しています。',
    youtube: {
      name: 'Kintone活用ちゃんねる',
      handle: '@Kintonech',
      url: 'https://www.youtube.com/channel/UCdwCRA5nabkUAddDCn9rADQ/videos',
      icon: '/images/resellers/pepacomi-youtube.png',
    },
  },
  {
    name: '合同会社フロー',
    title: 'Kintone認定資格保有',
    siteUrl: 'https://t-t-flow.com/',
    // The reseller may change this form later; they will let us know
    contactUrl: 'https://app.jibun-apps.jp/form/cbce3656-16be-486f-8bed-a4781234b47c/new',
    logo: '/images/resellers/flow.png',
    logoWidth: 720,
    logoHeight: 210,
    // Wording confirmed by the reseller on 2026-12-18
    points: [
      { title: '現場で育つKintoneを伴走', text: '現場の業務から一緒に組み立て、自分たちで育てられるKintoneに。' },
      { title: 'プラグインの選定から設定まで', text: '標準機能で難しいところは、最適なプラグインを選んで実装します。' },
      { title: '法人とのお取引', text: '見積書・請求書の発行やお支払条件も、ご相談いただけます。' },
    ],
  },
];
