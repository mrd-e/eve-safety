import { marked } from "marked";
import type { Locale } from "../../engine/types";

export type GuideSectionId = "ganking" | "scamming" | "espionage";

export interface GuideArticle {
  slug: string;
  section: GuideSectionId;
  lang: Locale;
  order: number;
  title: string;
  summary: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  tags: string[];
  updatedAt: string;
  calculatorPresetLink?: string;
  html: string;
}

const rawGuideFiles = import.meta.glob("../../../content/guides/**/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function parseFrontmatter(raw: string): { meta: Record<string, string | string[]>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };

  const [, header, body] = match;
  const meta: Record<string, string | string[]> = {};
  let currentListKey: string | null = null;

  for (const line of header.split(/\r?\n/)) {
    const listItem = line.match(/^\s*-\s+(.+)$/);
    if (listItem && currentListKey) {
      const val = listItem[1].trim().replace(/^["']|["']$/g, "");
      const arr = meta[currentListKey];
      if (Array.isArray(arr)) arr.push(val);
      continue;
    }

    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (kv) {
      const key = kv[1];
      const rawVal = kv[2].trim();
      if (!rawVal) {
        meta[key] = [];
        currentListKey = key;
      } else {
        meta[key] = rawVal.replace(/^["']|["']$/g, "");
        currentListKey = null;
      }
    }
  }

  return { meta, body };
}

function loadAllGuides(): GuideArticle[] {
  const articles: GuideArticle[] = [];

  for (const [path, raw] of Object.entries(rawGuideFiles)) {
    const { meta, body } = parseFrontmatter(raw);
    const section = meta.section as GuideSectionId;
    const lang = meta.lang as Locale;
    const slug = String(meta.slug ?? path);

    if (!section || (lang !== "en" && lang !== "zh")) continue;

    const difficultyRaw = String(meta.difficulty ?? "beginner");
    const difficulty =
      difficultyRaw === "advanced" || difficultyRaw === "intermediate"
        ? difficultyRaw
        : "beginner";

    articles.push({
      slug,
      section,
      lang,
      order: Number(meta.order ?? 99),
      title: String(meta.title ?? slug),
      summary: String(meta.summary ?? ""),
      difficulty,
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      updatedAt: String(meta.updatedAt ?? ""),
      calculatorPresetLink:
        typeof meta.calculatorPresetLink === "string" && meta.calculatorPresetLink.length > 0
          ? meta.calculatorPresetLink
          : undefined,
      html: (marked.parse(body, { async: false }) as string).replace(
        /<a href="(https?:\/\/[^"]+)"/g,
        '<a href="$1" target="_blank" rel="noopener noreferrer"',
      ),
    });
  }

  return articles.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

const ALL_GUIDES = loadAllGuides();

export interface GuideListEntry {
  slug: string;
  section: GuideSectionId;
  order: number;
  article: GuideArticle;
  isFallbackLanguage: boolean;
}

export function getGuidesForSection(section: GuideSectionId, locale: Locale): GuideListEntry[] {
  const inSection = ALL_GUIDES.filter((g) => g.section === section);
  const bySlug = new Map<string, Partial<Record<Locale, GuideArticle>>>();

  for (const g of inSection) {
    const existing = bySlug.get(g.slug) ?? {};
    existing[g.lang] = g;
    bySlug.set(g.slug, existing);
  }

  const result: GuideListEntry[] = [];
  for (const [slug, versions] of bySlug.entries()) {
    const preferred = versions[locale];
    const alternate = versions[locale === "en" ? "zh" : "en"];
    const chosen = preferred ?? alternate;
    if (!chosen) continue;

    result.push({
      slug,
      section,
      order: chosen.order,
      article: chosen,
      isFallbackLanguage: !preferred,
    });
  }

  return result.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}
