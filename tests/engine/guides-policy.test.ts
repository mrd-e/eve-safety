import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const GUIDES_ROOT = path.resolve(__dirname, "../../content/guides");
const SECTIONS = ["ganking", "scamming", "espionage"] as const;

interface ParsedGuide {
  relPath: string;
  section: string;
  lang: string;
  slug: string;
  order: number;
  title: string;
  summary: string;
  headings: string[];
}

function parseGuideFile(fullPath: string): ParsedGuide {
  const raw = fs.readFileSync(fullPath, "utf-8");
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!fmMatch) {
    throw new Error(`Missing YAML frontmatter in ${fullPath}`);
  }
  const [, header, body] = fmMatch;

  const getField = (key: string): string => {
    const m = header.match(new RegExp(`^${key}:\\s*(.+)$`, "m"));
    return m ? m[1].trim().replace(/^["']|["']$/g, "") : "";
  };

  const headings = body
    .split(/\r?\n/)
    .filter((line) => /^#{2,3}\s+/.test(line))
    .map((line) => line.replace(/^#{2,3}\s+/, "").trim());

  return {
    relPath: path.relative(GUIDES_ROOT, fullPath).replace(/\\/g, "/"),
    section: getField("section"),
    lang: getField("lang"),
    slug: getField("slug"),
    order: Number(getField("order")),
    title: getField("title"),
    summary: getField("summary"),
    headings,
  };
}

function loadAllGuides(): ParsedGuide[] {
  const results: ParsedGuide[] = [];
  for (const section of SECTIONS) {
    const dir = path.join(GUIDES_ROOT, section);
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir)) {
      if (!entry.endsWith(".md")) continue;
      results.push(parseGuideFile(path.join(dir, entry)));
    }
  }
  return results;
}

const FORBIDDEN_FILENAME_PATTERNS: RegExp[] = [
  /defense/i,
  /counterplay/i,
  /anti-gank/i,
  /anti-scam/i,
  /anti-heist/i,
  /hauler-survival/i,
  /defensive-checklist/i,
];

const FORBIDDEN_EDITORIAL_PATTERNS: RegExp[] = [
  // Chinese anti-gank / anti-scam / anti-heist / victim-defense patterns
  /防骗/,
  /防坑/,
  /防身/,
  /防强暴/,
  /反强暴.*(?:指南|对策|实战)/,
  /防洗机库/,
  /防内鬼/,
  /防政变/,
  /防渗透/,
  /防话术/,
  /防翻车/,
  /防瘫痪/,
  /防\s*Safari/i,
  /反榨干/,
  /核对清单/,
  /自查清单/,
  /自检表/,
  /自检清单/,
  /防御架构/,
  /防御模板/,
  /防御心法/,
  /免疫.*铁律/,
  /彻底免疫/,
  /给.*(?:CEO|管理|反间谍官).*(?:防|忠告|保命|自查|红旗)/i,
  /给.*(?:运输|求职|矿工|普通玩家|市场玩家).*(?:防|铁律|清单|备忘)/,
  /一秒识破/,
  /秒拆穿/,
  /市场深度验真/,
  /如果被骗了.*申诉/,

  // English anti-gank / anti-scam / anti-heist / victim-defense patterns
  /Anti-Gank(?:ing)?\s+(?:Guide|Counterplay|Defense)/i,
  /Hauler\s+(?:Defense|Survival)/i,
  /Defensive\s+(?:Checklist|Summary|Takeaways)/i,
  /Defense\s+Template/i,
  /Countermeasures\s+for\s+(?:Targets|Capsuleers|Applicants|Haulers|CEOs|Leadership)/i,
  /Survival\s+Rules\s+for/i,
  /Quick\s+Defenses\s+for/i,
  /Verification\s+Checklist/i,
  /Making\s+Yourself\s+Immune/i,
  /Ironclad\s+Rules\s+for\s+(?:Every\s+CEO|Pilots|Haulers|Capsuleers)/i,
  /Structure-Audit\s+Rules\s+for/i,
  /Counter-Intelligence\s+(?:Takeaways|Red-Flag)/i,
  /Anti-Safari\s+Audit/i,
  /Anti-Hijacking\s+Red\s+Flags/i,
  /Governance\s+Laws\s+Against/i,
  /After\s+a\s+Loss.*GM\s+Ticket/i,
  /Break\s+Any\s+Fire\s+Sale/i,
  /Market-Depth\s+Audit/i,
  /Defeat\s+Lookalike\s+Snipers/i,
  /Rules\s+from\s+Haulers\s+Channel/i,
  /Trust\s+Audits/i,
  /Security\s+Audits/i,
];

describe("Guide Editorial Policy & Taxonomy Guard (AGENTS.md Rule 6)", () => {
  const guides = loadAllGuides();

  it("contains zero standalone anti-gank / anti-scam / anti-heist guide files", () => {
    const violations: string[] = [];
    for (const g of guides) {
      for (const pat of FORBIDDEN_FILENAME_PATTERNS) {
        if (pat.test(g.relPath) || pat.test(g.slug)) {
          violations.push(`${g.relPath} (matched ${pat})`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it("contains zero anti-gank / anti-scam / anti-heist titles, summaries, or section headings", () => {
    const violations: string[] = [];
    for (const g of guides) {
      const fields: Array<[string, string]> = [
        ["title", g.title],
        ["summary", g.summary],
        ...g.headings.map((h): [string, string] => ["heading", h]),
      ];
      for (const [kind, text] of fields) {
        for (const pat of FORBIDDEN_EDITORIAL_PATTERNS) {
          if (pat.test(text)) {
            violations.push(`${g.relPath} [${kind}]: "${text}" (matched ${pat})`);
          }
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it("maintains unique (section, lang, order) and (section, lang, slug) with EN/ZH parity", () => {
    const seenOrders = new Set<string>();
    const seenSlugs = new Set<string>();
    const langPairs = new Map<string, Set<string>>();

    for (const g of guides) {
      const orderKey = `${g.section}/${g.lang}/order:${g.order}`;
      expect(seenOrders.has(orderKey), `Duplicate order: ${orderKey} (${g.relPath})`).toBe(false);
      seenOrders.add(orderKey);

      const slugKey = `${g.section}/${g.lang}/slug:${g.slug}`;
      expect(seenSlugs.has(slugKey), `Duplicate slug: ${slugKey} (${g.relPath})`).toBe(false);
      seenSlugs.add(slugKey);

      const pairKey = `${g.section}/${g.slug}`;
      const langs = langPairs.get(pairKey) ?? new Set<string>();
      langs.add(g.lang);
      langPairs.set(pairKey, langs);
    }

    for (const [pairKey, langs] of langPairs.entries()) {
      expect(
        langs.has("en") && langs.has("zh"),
        `Missing bilingual pair for ${pairKey} (found: ${[...langs].join(", ")})`,
      ).toBe(true);
    }
  });
});
