// Which blog post introduces which product, worked out from the posts at build time.
//
// Used by:
//   - PluginArticles.astro  (product page: 「使い方の記事」)
//   - ArticlePlugins.astro  (blog post: 「この記事で紹介したプラグイン」)
//   - /plugins/problems/    (one 「使い方の記事」 link per row)
//
// Nothing to maintain by hand: links to /plugins/<slug>/ are read from the Markdown body
// only (sidebar, banners, header and footer are not part of it).
//
// Rules, per post:
//   - ROUNDUP_MIN or more products linked -> roundup: every product is "related".
//   - otherwise "main" = products linked MAIN_MIN_LINKS times or more, top MAIN_MAX by
//     link count (ties: order in `relatedPlugins`, then first appearance). A product that
//     is linked only once is a passing mention, so it is "related".
//   - frontmatter `mainPlugins` replaces the automatic main list ([] = no main product);
//     `excludePlugins` drops products from the post altogether.
import fs from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import { allPlugins, type Plugin } from './plugins';

export const ROUNDUP_MIN = 8;
export const MAIN_MIN_LINKS = 2;
export const MAIN_MAX = 3;

type Post = CollectionEntry<'blog'>;

interface ArticleLinks {
  /** Products the post is mainly about, most linked first. */
  main: Plugin[];
}

export interface PluginArticleLinks {
  /** Posts where the product is a main one, newest first. */
  main: Post[];
  /** Posts that only mention the product, newest first. */
  related: Post[];
  /** The single best post to send a reader to (most focused on the product, then newest). */
  guide?: Post;
}

interface LinkIndex {
  byPost: Map<string, ArticleLinks>;
  byPlugin: Map<string, PluginArticleLinks>;
}

const bySlug = new Map(allPlugins.map((p) => [p.slug, p]));

/** /plugins/<slug>/ pages that are not products (ranking, problems, ...) are valid links too. */
const pageExists = (slug: string) =>
  fs.existsSync(path.join(process.cwd(), 'src/pages/plugins', slug));

/** Link targets in the body: Markdown links and raw HTML href. Code and comments are skipped. */
function linkTargets(body: string): string[] {
  const text = body
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^(```|~~~)[\s\S]*?^\1/gm, '')
    .replace(/`[^`\n]*`/g, '');
  return [...text.matchAll(/\]\(\s*<?([^\s)>]+)|\bhref\s*=\s*["']([^"']+)["']|^\s*\[[^\]]+\]:\s*(\S+)/gm)]
    .map((m) => m[1] ?? m[2] ?? m[3]);
}

const PLUGIN_URL = /^(?:https?:\/\/(?:www\.)?kizuna-works\.jp)?\/plugins\/([A-Za-z0-9_-]+)(\/[^?#]*)?(?:[?#].*)?$/;

async function build(): Promise<LinkIndex> {
  const posts = (await getCollection('blog')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf() || a.id.localeCompare(b.id)
  );
  const byPost: LinkIndex['byPost'] = new Map();
  const byPlugin: LinkIndex['byPlugin'] = new Map(
    allPlugins.map((p) => [p.slug, { main: [], related: [] }])
  );
  const guideRank = new Map<string, number>();
  const unknown: string[] = [];

  for (const post of posts) {
    const { mainPlugins, excludePlugins = [], relatedPlugins = [] } = post.data;

    // slug -> link count, in order of first appearance.
    const counts = new Map<string, number>();
    for (const target of linkTargets(post.body ?? '')) {
      const m = PLUGIN_URL.exec(target);
      if (!m) continue;
      const slug = m[1];
      if (!bySlug.has(slug)) {
        if (!pageExists(slug)) unknown.push(`${post.id}: ${target}`);
        continue;
      }
      // Sub-pages (/plugins/bridge/recipes/...) are not links to the product page itself.
      if (m[2] && m[2] !== '/') continue;
      counts.set(slug, (counts.get(slug) ?? 0) + 1);
    }
    for (const slug of [...(mainPlugins ?? []), ...excludePlugins]) {
      if (!bySlug.has(slug)) unknown.push(`${post.id}: frontmatter "${slug}"`);
    }

    const linkedCount = counts.size;
    for (const slug of excludePlugins) counts.delete(slug);

    let main: string[];
    if (mainPlugins) {
      main = [...new Set(mainPlugins)].filter((s) => bySlug.has(s) && !excludePlugins.includes(s));
    } else if (linkedCount >= ROUNDUP_MIN) {
      main = [];
    } else {
      const order = (s: string) => {
        const i = relatedPlugins.indexOf(s);
        return i === -1 ? relatedPlugins.length : i;
      };
      main = [...counts]
        .filter(([, n]) => n >= MAIN_MIN_LINKS)
        .sort((a, b) => b[1] - a[1] || order(a[0]) - order(b[0]))
        .slice(0, MAIN_MAX)
        .map(([slug]) => slug);
    }

    byPost.set(post.id, { main: main.map((s) => bySlug.get(s)!) });
    main.forEach((slug, rank) => {
      const entry = byPlugin.get(slug)!;
      entry.main.push(post);
      // Posts come newest first, so a tie keeps the newer one.
      if (rank < (guideRank.get(slug) ?? Infinity)) {
        guideRank.set(slug, rank);
        entry.guide = post;
      }
    });
    for (const slug of counts.keys()) {
      if (!main.includes(slug)) byPlugin.get(slug)!.related.push(post);
    }
  }

  if (unknown.length > 0) {
    console.warn(
      `[article-links] 存在しないプラグインのページを指している記事があります（${unknown.length}件・ビルドは続行）\n` +
        unknown.map((u) => `  - ${u}`).join('\n')
    );
  }
  return { byPost, byPlugin };
}

let cache: Promise<LinkIndex> | undefined;
// Computed once per build. The dev server recomputes, so edits to a post show up at once.
const getIndex = () => (import.meta.env.PROD ? (cache ??= build()) : build());

/** Products the post is mainly about ([] for roundups). */
export async function mainPluginsOf(postId: string): Promise<Plugin[]> {
  return (await getIndex()).byPost.get(postId)?.main ?? [];
}

/** Posts about the product, split into main / related. */
export async function articlesOf(pluginSlug: string): Promise<PluginArticleLinks> {
  return (await getIndex()).byPlugin.get(pluginSlug) ?? { main: [], related: [] };
}
