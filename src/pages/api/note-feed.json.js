// note の RSS をビルド時に直接読み、/blog/ の「note 記事」が使う JSON にする（外部の変換サービスもキーも使わない）
const RSS_URL = "https://note.com/kizuna_works/rss";
const MAX_ITEMS = 12;

const decodeXml = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function tag(xml, name) {
  const m = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  if (!m) return "";
  const cdata = m[1].match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  return cdata ? cdata[1] : decodeXml(m[1].trim());
}

// "Wed, 30 Dec 2026 12:13:52 +0900" -> "2026-12-30 12:13:52"（日本時間）
function toJst(rfc822) {
  const t = Date.parse(rfc822);
  if (Number.isNaN(t)) return "";
  return new Date(t + 9 * 60 * 60 * 1000).toISOString().slice(0, 19).replace("T", " ");
}

const json = (body) =>
  new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });

export async function GET() {
  try {
    const response = await fetch(RSS_URL, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const xml = await response.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
      .slice(0, MAX_ITEMS)
      .map(([, item]) => ({
        // 表示側が HTML として差し込むので、題名はここでエスケープしておく
        title: escapeHtml(tag(item, "title")),
        pubDate: toJst(tag(item, "pubDate")),
        link: tag(item, "link"),
        description: tag(item, "description"),
      }))
      .filter((item) => item.title && item.link.startsWith("https://note.com/"));
    if (items.length === 0) throw new Error("記事が 1 件も読み取れません");
    return json({ status: "ok", items });
  } catch (error) {
    console.warn(`[note-feed] note の RSS を取得できませんでした（一覧は空になります）: ${error.message}`);
    return json({ status: "error", items: [] });
  }
}
