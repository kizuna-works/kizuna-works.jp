/**
 * NEW / UPDATE marks for the plugin cards. Dates are never typed in by hand:
 *   NEW    = `releaseDate` in plugins.ts, within NEW_DAYS
 *   UPDATE = the latest news entry announcing a feature version (vX.Y.0), within UPDATE_DAYS
 * Both are evaluated at build time; the scheduled daily build makes them expire.
 * Versions released without a news entry, and fix-only versions (vX.Y.1 and up), get no mark.
 */
import { getCollection } from 'astro:content';
import { allPlugins, type Plugin } from './plugins';

export const NEW_DAYS = 30;
export const UPDATE_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;

const shortName = (name: string) => name.replace(/\s*for kintone\s*$/i, '').trim();
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export interface PluginMark {
  kind: 'new' | 'update';
  /** YYYY-MM-DD in JST. */
  date: string;
  version?: string;
}

const jst = (t: number) => new Date(t + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);

/** Marks keyed by plugin id. NEW wins over UPDATE, so a card never shows both. */
export async function getPluginMarks(now = Date.now()): Promise<Map<string, PluginMark>> {
  const news = await getCollection('news');
  const recent = news
    .map((n) => ({ title: n.data.title, time: n.data.pubDate.getTime() }))
    // Same-day entries count even when their pubDate time is still ahead
    .filter((n) => jst(n.time) <= jst(now) && now - n.time <= UPDATE_DAYS * DAY)
    .sort((a, b) => b.time - a.time);

  const marks = new Map<string, PluginMark>();
  allPlugins.forEach((p: Plugin) => {
    if (p.releaseDate) {
      const t = Date.parse(`${p.releaseDate}T00:00:00+09:00`);
      if (t <= now && now - t <= NEW_DAYS * DAY) {
        marks.set(p.id, { kind: 'new', date: p.releaseDate });
        return;
      }
    }
    // Titles read "「<name> for Kintone」を v1.2.0 に…" or "<name> v1.2.0／<other> v2.0.0 を…"
    const re = new RegExp(`${escapeRe(shortName(p.name))}(?:\\s*for\\s+kintone)?\\s*」?\\s*(?:を|は)?\\s*v(\\d+\\.\\d+\\.0)(?!\\d)`, 'i');
    for (const n of recent) {
      const m = n.title.match(re);
      if (m) {
        marks.set(p.id, { kind: 'update', date: jst(n.time), version: m[1] });
        return;
      }
    }
  });
  return marks;
}
