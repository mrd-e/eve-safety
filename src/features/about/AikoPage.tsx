import { BookOpen, Crown, ExternalLink, Shield } from "lucide-react";
import { useAppState } from "../../i18n/context";

export function AikoPage() {
  const { locale } = useAppState();
  const logoSrc = `${import.meta.env.BASE_URL}safety-logo.png`;
  const isZh = locale === "zh";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-[#0f172a] via-[#0f1623] to-[#111827] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <img
          src={logoSrc}
          alt="Safety. Alliance Logo"
          className="h-24 w-24 shrink-0 rounded-xl border border-cyan-400/40 bg-slate-950 shadow-lg"
        />
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
            <Crown className="h-3.5 w-3.5" />
            {isZh ? "高安新秩序与 Safety. 联盟致敬" : "High-Sec New Order & Safety. Alliance Citation"}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
            {isZh ? "Aiko Danuja 与 Safety. 联盟" : "Aiko Danuja & Safety. Alliance"}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {isZh
              ? "在 EVE Online 的高安强暴历史与沙盒文化中，Aiko Danuja（常被称为“Princess Aiko / 高安女救世主”）是 James 315 之后高安新秩序（New Order of Highsec）与 Safety. 联盟最具代表性的领袖与灵魂人物。"
              : "In EVE Online's high-security sandbox history, Aiko Danuja (“Princess Aiko”, the Saviourette of Highsec) stands as the successor to James 315 and the iconic leader of the New Order of Highsec and Safety. alliance."}
          </p>
        </div>
      </section>

      {/* Primary Citations & Links */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a
          href="https://www.james315.space/who-is-aiko/"
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-xl border border-slate-800 bg-[#0f1623] p-5 hover:border-cyan-500/50 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-cyan-300">
              <Crown className="h-5 w-5" />
              <ExternalLink className="h-4 w-4 opacity-60 group-hover:opacity-100" />
            </div>
            <h2 className="text-base font-semibold text-slate-100">
              {isZh ? "Who is Aiko?（人物志）" : "Who is Aiko?"}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              {isZh
                ? "james315.space 上的官方人物介绍，记录 Aiko Danuja 如何承接高安法典（The Code）并成为高安强暴文化的标志性人物。"
                : "The official profile on james315.space detailing Aiko Danuja's rise as the successor to James 315 and face of The Code."}
            </p>
          </div>
          <div className="text-xs font-mono text-cyan-400 truncate">
            james315.space/who-is-aiko/
          </div>
        </a>

        <a
          href="https://www.james315.space/"
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-xl border border-slate-800 bg-[#0f1623] p-5 hover:border-cyan-500/50 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-amber-300">
              <BookOpen className="h-5 w-5" />
              <ExternalLink className="h-4 w-4 opacity-60 group-hover:opacity-100" />
            </div>
            <h2 className="text-base font-semibold text-slate-100">
              {isZh ? "Aiko 博客（james315.space）" : "Aiko's Blog (james315.space)"}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              {isZh
                ? "持续更新的新伊甸高安战报、角色扮演文章、采矿许可证故事与高安生态观察档案库。"
                : "The ongoing chronicle of New Order high-sec operations, roleplay dispatches, mining permit lore, and gank reports."}
            </p>
          </div>
          <div className="text-xs font-mono text-amber-300 truncate">james315.space</div>
        </a>

        <a
          href="https://evewho.com/alliance/99010569"
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-xl border border-slate-800 bg-[#0f1623] p-5 hover:border-cyan-500/50 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-emerald-300">
              <Shield className="h-5 w-5" />
              <ExternalLink className="h-4 w-4 opacity-60 group-hover:opacity-100" />
            </div>
            <h2 className="text-base font-semibold text-slate-100">
              {isZh ? "Safety. 联盟档案（EVEWho）" : "Safety. Alliance (EVEWho)"}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              {isZh
                ? "联盟 ID 99010569。本站采用 Safety. 联盟徽标作为视觉标识，向高安强暴与沙盒玩法社区致意。"
                : "Alliance ID 99010569 on EVEWho. This site adopts the Safety. alliance emblem in tribute to high-sec ganking culture."}
            </p>
          </div>
          <div className="text-xs font-mono text-emerald-300 truncate">
            evewho.com/alliance/99010569
          </div>
        </a>
      </section>

      {/* Context & Lore Note */}
      <section className="rounded-xl border border-slate-800 bg-[#0f1623] p-5 sm:p-6 space-y-3 text-sm text-slate-300 leading-relaxed">
        <h3 className="text-base font-semibold text-slate-100">
          {isZh ? "关于“法典（The Code）”与高安沙盒生态" : "About The Code & High-Sec Sandbox Culture"}
        </h3>
        {isZh ? (
          <>
            <p>
              在 EVE Online 中，高安并不是绝对安全的“挂机避风港”。从早期的 <strong>CODE.</strong> 到如今的{" "}
              <strong>Safety.</strong>，高安强暴组织以鲜明的角色扮演风格、严密的统合部时间计算与舰队协同，持续提醒每一位飞行员：在新伊甸，出站即意味着进入 PvP 沙盒。
            </p>
            <p>
              如果你想深入了解高安强暴背后的社区文化、历史典故与每日战报，强烈推荐阅读 Aiko Danuja 的{" "}
              <a
                href="https://www.james315.space/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 underline underline-offset-4 hover:text-cyan-200"
              >
                james315.space 博客
              </a>{" "}
              及{" "}
              <a
                href="https://www.james315.space/who-is-aiko/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 underline underline-offset-4 hover:text-cyan-200"
              >
                Who is Aiko?
              </a>
              。
            </p>
          </>
        ) : (
          <>
            <p>
              High-security space in EVE Online has never been a zero-risk AFK zone. From the original{" "}
              <strong>CODE.</strong> alliance to <strong>Safety.</strong> today, organized high-sec gankers combine
              sharp CONCORD timing math, fleet discipline, and satirical roleplay to remind every capsuleer that
              undocking in New Eden always means entering a live PvP sandbox.
            </p>
            <p>
              For high-sec lore, historical dispatches, and ongoing blog entries from Princess Aiko and the New Order,
              visit{" "}
              <a
                href="https://www.james315.space/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 underline underline-offset-4 hover:text-cyan-200"
              >
                james315.space
              </a>{" "}
              and{" "}
              <a
                href="https://www.james315.space/who-is-aiko/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 underline underline-offset-4 hover:text-cyan-200"
              >
                Who is Aiko?
              </a>
              .
            </p>
          </>
        )}
      </section>
    </div>
  );
}
