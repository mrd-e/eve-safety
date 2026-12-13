import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, BookOpen, Calculator, ShieldCheck } from "lucide-react";
import { useAppState } from "../../i18n/context";
import { getGuidesForSection, type GuideSectionId } from "./guideLoader";

interface Props {
  section: GuideSectionId;
}

export function GuidesPage({ section }: Props) {
  const { locale, t } = useAppState();
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const entries = getGuidesForSection(section, locale);
  const activeEntry = entries.find((e) => e.slug === slug) ?? entries[0];

  const sectionTitle = t.nav[section];
  const sectionDesc = t.guides.sectionDesc[section];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">{sectionTitle}</h1>
        <p className="text-sm text-slate-400 mt-1">{sectionDesc}</p>
      </div>

      {/* EULA Policy Banner */}
      <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-4 flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 shrink-0 text-cyan-400 mt-0.5" />
        <div className="text-xs leading-relaxed text-slate-300">
          <div className="font-semibold text-cyan-200 mb-0.5">{t.guides.eulaBannerTitle}</div>
          <div>{t.guides.eulaBannerBody}</div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar article list */}
        <aside className="lg:col-span-4 space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1 flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            {t.guides.readingList}
          </div>

          <div className="space-y-2">
            {entries.map((entry) => {
              const isActive = activeEntry?.slug === entry.slug;
              return (
                <button
                  key={entry.slug}
                  type="button"
                  onClick={() => navigate(`/guides/${section}/${entry.slug}`)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-colors ${
                    isActive
                      ? "border-cyan-500/50 bg-cyan-500/10"
                      : "border-slate-800 bg-[#0f1623] hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-slate-100">
                      {entry.article.title}
                    </span>
                    <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {t.guides.difficulty[entry.article.difficulty]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">{entry.article.summary}</p>
                  {entry.article.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {entry.article.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-slate-700/80 bg-slate-900/80 px-1.5 py-0.5 text-[10px] text-slate-400"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active article body */}
        <article className="lg:col-span-8 rounded-xl border border-slate-800 bg-[#0f1623] p-5 sm:p-7">
          {activeEntry ? (
            <div className="space-y-5">
              {activeEntry.isFallbackLanguage && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 p-3 text-xs text-amber-200 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    {activeEntry.article.lang === "en"
                      ? t.guides.fallbackEnOnly
                      : t.guides.fallbackZhOnly}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800 text-xs text-slate-400">
                <div className="flex items-center gap-3">
                  <span>
                    {t.guides.updatedLabel}: {activeEntry.article.updatedAt}
                  </span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-300">
                    {t.guides.difficulty[activeEntry.article.difficulty]}
                  </span>
                </div>

                {activeEntry.article.calculatorPresetLink && (
                  <Link
                    to={activeEntry.article.calculatorPresetLink}
                    className="inline-flex items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25 transition-colors"
                  >
                    <Calculator className="h-3.5 w-3.5" />
                    {t.guides.openInCalculator}
                  </Link>
                )}
              </div>

              <div
                className="guide-prose"
                dangerouslySetInnerHTML={{ __html: activeEntry.article.html }}
              />
            </div>
          ) : null}
        </article>
      </div>
    </div>
  );
}
