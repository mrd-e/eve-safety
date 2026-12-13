import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppStateProvider } from "./i18n/context";
import { Layout } from "./components/Layout";
import { CalculatorPage } from "./features/calculator/CalculatorPage";
import { GuidesPage } from "./features/guides/GuidesPage";
import { AikoPage } from "./features/about/AikoPage";

export function App() {
  return (
    <AppStateProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/calculator" replace />} />
            <Route path="/calculator" element={<CalculatorPage />} />
            <Route path="/guides/ganking" element={<GuidesPage section="ganking" />} />
            <Route path="/guides/ganking/:slug" element={<GuidesPage section="ganking" />} />
            <Route path="/guides/scamming" element={<GuidesPage section="scamming" />} />
            <Route path="/guides/scamming/:slug" element={<GuidesPage section="scamming" />} />
            <Route path="/guides/espionage" element={<GuidesPage section="espionage" />} />
            <Route path="/guides/espionage/:slug" element={<GuidesPage section="espionage" />} />
            <Route path="/aiko" element={<AikoPage />} />
            <Route path="*" element={<Navigate to="/calculator" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </AppStateProvider>
  );
}
