import React, { useRef } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Calculator,
  Crosshair,
  Crown,
  Download,
  Globe,
  RotateCcw,
  ShieldAlert,
  Upload,
  UserCheck,
} from "lucide-react";
import { useAppState } from "../i18n/context";
import { exportClientStateJson, importClientStateJson } from "../storage/store";

export function Layout() {
  const { state, locale, t, setLocale, setShowDualNames, updateState, resetState } = useAppState();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const navItems = [
    { to: "/calculator", label: t.nav.calculator, icon: Calculator },
    { to: "/guides/ganking", label: t.nav.ganking, icon: Crosshair },
    { to: "/guides/scamming", label: t.nav.scamming, icon: ShieldAlert },
    { to: "/guides/espionage", label: t.nav.espionage, icon: UserCheck },
    { to: "/aiko", label: t.nav.aiko, icon: Crown },
  ];

  const logoSrc = `${import.meta.env.BASE_URL}safety-logo.png`;

  const handleExport = () => {
    const blob = new Blob([exportClientStateJson(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "eve-safety-config.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const migrated = importClientStateJson(text);
      updateState(() => migrated);
    } catch {
      window.alert(locale === "zh" ? "配置文件 JSON 格式无效。" : "Invalid configuration JSON file.");
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#090d14] text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0c121d]/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={logoSrc}
                alt="Safety. Alliance"
                className="h-9 w-9 shrink-0 rounded-lg border border-cyan-500/40 bg-slate-950 object-cover shadow-sm"
              />
              <div className="min-w-0">
                <div className="font-semibold tracking-tight text-slate-100 text-sm sm:text-base truncate">
                  EVE Safety
                </div>
                <div className="text-[11px] text-slate-400 hidden sm:block truncate">
                  {t.brandSub}
                </div>
              </div>
            </div>

            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                        : "text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent"
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowDualNames(!state.showDualNames)}
                className={`hidden sm:inline-flex items-center rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  state.showDualNames
                    ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-200"
                    : "border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200"
                }`}
                title="Toggle dual EN / ZH SDE entity names"
              >
                {t.dualNamesToggle}
              </button>

              <div className="inline-flex items-center rounded-md border border-slate-700 bg-slate-900 p-0.5 text-xs">
                <Globe className="mx-1.5 h-3.5 w-3.5 text-slate-400" />
                <button
                  type="button"
                  onClick={() => setLocale("en")}
                  className={`rounded px-2 py-1 font-medium transition-colors ${
                    locale === "en"
                      ? "bg-cyan-500/25 text-cyan-200"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLocale("zh")}
                  className={`rounded px-2 py-1 font-medium transition-colors ${
                    locale === "zh"
                      ? "bg-cyan-500/25 text-cyan-200"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  中文
                </button>
              </div>
            </div>
          </div>

          {/* Mobile / tablet navigation strip */}
          <nav className="flex lg:hidden items-center gap-1 overflow-x-auto pb-2.5 -mx-1 px-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                      : "text-slate-300 bg-slate-900/60 border border-slate-800"
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-800/80 bg-[#0c121d]/80">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <div>{t.storageNotice}</div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 hover:border-slate-500 hover:text-slate-200"
            >
              <Download className="h-3.5 w-3.5" />
              {t.exportConfig}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 hover:border-slate-500 hover:text-slate-200"
            >
              <Upload className="h-3.5 w-3.5" />
              {t.importConfig}
            </button>
            <button
              type="button"
              onClick={resetState}
              className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 hover:border-rose-500/50 hover:text-rose-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.resetConfig}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>
        </div>
      </footer>
    </div>
  );
}
