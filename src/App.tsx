import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AphorismGate } from "./components/AphorismGate";
import { AscensionStory } from "./components/AscensionStory";
import { GuideGate } from "./components/GuideGate";
import { Layout } from "./components/Layout";
import { Paywall } from "./components/Paywall";
import { PinGate } from "./components/PinGate";
import { RebirthStory } from "./components/RebirthStory";
import { shouldShowPaywall } from "./lib/entitlements";
import { hunterRank } from "./lib/game";
import { CrmPage } from "./pages/CrmPage";
import { DrillPage } from "./pages/DrillPage";
import { BodyPage } from "./pages/BodyPage";
import { BoardPage } from "./pages/BoardPage";
import { FinancePage } from "./pages/FinancePage";
import { InventoryPage } from "./pages/InventoryPage";
import { PathPage } from "./pages/PathPage";
import { BattlePage } from "./pages/BattlePage";
import { DemonPage } from "./pages/DemonPage";
import { StoryPage } from "./pages/StoryPage";
import { StoryReadPage } from "./pages/StoryReadPage";
import { RaidPage } from "./pages/RaidPage";
import { TalkPage } from "./pages/TalkPage";
import { GraphPage } from "./pages/GraphPage";
import { GuidePage } from "./pages/GuidePage";
import { HomePage } from "./pages/HomePage";
import { JournalPage } from "./pages/JournalPage";
import { JournalReadPage } from "./pages/JournalReadPage";
import { ModelsPage } from "./pages/ModelsPage";
import { NotesPage } from "./pages/NotesPage";
import { QuestsPage } from "./pages/QuestsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { useStore } from "./store/Store";

export default function App() {
  const { state, unlocked } = useStore();
  const [entered, setEntered] = useState(false);

  const ahaMoment =
    state.notes.length > 1 ||
    state.contacts.length > 0 ||
    state.finance.ledger.length > 0 ||
    state.player.drills.length > 0;
  const paywallVisible = entered && unlocked && shouldShowPaywall(state) && ahaMoment;

  if (!entered) {
    return <AphorismGate onEnter={() => setEntered(true)} />;
  }

  if (!unlocked) {
    return <PinGate />;
  }

  if (!state.player.storySeen) {
    return <RebirthStory />;
  }

  if (!state.player.guideSeen) {
    return <GuideGate />;
  }

  const rank = hunterRank(state);
  if (rank !== "E" && state.player.ascensionRank !== rank) {
    return <AscensionStory rank={rank} />;
  }

  if (paywallVisible) {
    return <Paywall onClose={() => undefined} />;
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/models" element={<ModelsPage />} />
        <Route path="/drill" element={<DrillPage />} />
        <Route path="/notes" element={<NotesPage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/journal/:entryId" element={<JournalReadPage />} />
        <Route path="/crm" element={<CrmPage />} />
        <Route path="/finance" element={<FinancePage />} />
        <Route path="/body" element={<BodyPage />} />
        <Route path="/quests" element={<QuestsPage />} />
        <Route path="/raid" element={<RaidPage />} />
        <Route path="/battle/:bossId" element={<BattlePage />} />
        <Route path="/demon/:demonId" element={<DemonPage />} />
        <Route path="/story" element={<StoryPage />} />
        <Route path="/story/:pageId" element={<StoryReadPage />} />
        <Route path="/talk" element={<TalkPage />} />
        <Route path="/path" element={<PathPage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/board" element={<BoardPage />} />
        <Route path="/graph" element={<GraphPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/guide" element={<GuidePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
