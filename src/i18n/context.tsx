import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Locale, LocalizedText } from "../engine/types";
import {
  createDefaultState,
  loadClientState,
  saveClientState,
  type ClientStorageState,
} from "../storage/store";
import { MESSAGES, type UiMessages } from "./messages";

interface AppStateContextValue {
  state: ClientStorageState;
  locale: Locale;
  t: UiMessages;
  setLocale: (locale: Locale) => void;
  setShowDualNames: (show: boolean) => void;
  updateState: (updater: (prev: ClientStorageState) => ClientStorageState) => void;
  resetState: () => void;
  formatEntityName: (names: LocalizedText) => string;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ClientStorageState>(() => loadClientState());

  useEffect(() => {
    saveClientState(state);
    document.documentElement.lang = state.locale === "zh" ? "zh-CN" : "en";
  }, [state]);

  const value = useMemo<AppStateContextValue>(() => {
    const locale = state.locale;
    return {
      state,
      locale,
      t: MESSAGES[locale],
      setLocale: (nextLocale) => setState((prev) => ({ ...prev, locale: nextLocale })),
      setShowDualNames: (show) => setState((prev) => ({ ...prev, showDualNames: show })),
      updateState: (updater) => setState(updater),
      resetState: () => setState(createDefaultState()),
      formatEntityName: (names: LocalizedText) => {
        if (locale === "zh") {
          return state.showDualNames && names.en !== names.zh
            ? `${names.zh} (${names.en})`
            : names.zh;
        }
        return state.showDualNames && names.zh !== names.en
          ? `${names.en} (${names.zh})`
          : names.en;
      },
    };
  }, [state]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}
