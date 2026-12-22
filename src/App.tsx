import { Link, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { CurriculumPage, LevelPage } from './pages/CurriculumPage'
import { LessonPage } from './pages/LessonPage'
import { LabsPage, LabPage } from './pages/LabsPage'
import { DashboardPage } from './pages/DashboardPage'
import { GlossaryPage } from './pages/GlossaryPage'
import { CheatSheetsPage, CheatSheetPage } from './pages/CheatSheetsPage'
import { ResourcesPage } from './pages/ResourcesPage'
import { SearchPage } from './pages/SearchPage'
import { CertificatePage } from './pages/CertificatePage'
import { ChallengePage, ChallengesPage, ScoreboardPage } from './pages/ChallengesPage'
import { ExamPage, FlashcardsPage, PlacementPage, RoadmapPage } from './pages/LearnPages'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/curriculum" element={<CurriculumPage />} />
        <Route path="/level/:slug" element={<LevelPage />} />
        <Route path="/lesson/:slug" element={<LessonPage />} />
        <Route path="/labs" element={<LabsPage />} />
        <Route path="/labs/:labId" element={<LabPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/glossary" element={<GlossaryPage />} />
        <Route path="/cheatsheets" element={<CheatSheetsPage />} />
        <Route path="/cheatsheets/:id" element={<CheatSheetPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/certificate" element={<CertificatePage />} />
        <Route path="/roadmap" element={<RoadmapPage />} />
        <Route path="/placement" element={<PlacementPage />} />
        <Route path="/exam/:levelId" element={<ExamPage />} />
        <Route path="/flashcards" element={<FlashcardsPage />} />
        <Route path="/challenges" element={<ChallengesPage />} />
        <Route path="/challenges/:challengeId" element={<ChallengePage />} />
        <Route path="/scoreboard" element={<ScoreboardPage />} />
        <Route
          path="*"
          element={
            <div className="page">
              <h1>Page not found</h1>
              <p>
                <Link to="/">Return home</Link>
              </p>
            </div>
          }
        />
      </Route>
    </Routes>
  )
}
