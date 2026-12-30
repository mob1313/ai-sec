import { lazy, Suspense } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })))
const CurriculumPage = lazy(() => import('./pages/CurriculumPage').then((m) => ({ default: m.CurriculumPage })))
const LevelPage = lazy(() => import('./pages/CurriculumPage').then((m) => ({ default: m.LevelPage })))
const LessonPage = lazy(() => import('./pages/LessonPage').then((m) => ({ default: m.LessonPage })))
const LabsPage = lazy(() => import('./pages/LabsPage').then((m) => ({ default: m.LabsPage })))
const LabPage = lazy(() => import('./pages/LabsPage').then((m) => ({ default: m.LabPage })))
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const GlossaryPage = lazy(() => import('./pages/GlossaryPage').then((m) => ({ default: m.GlossaryPage })))
const CheatSheetsPage = lazy(() => import('./pages/CheatSheetsPage').then((m) => ({ default: m.CheatSheetsPage })))
const CheatSheetPage = lazy(() => import('./pages/CheatSheetsPage').then((m) => ({ default: m.CheatSheetPage })))
const ResourcesPage = lazy(() => import('./pages/ResourcesPage').then((m) => ({ default: m.ResourcesPage })))
const SearchPage = lazy(() => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })))
const CertificatePage = lazy(() => import('./pages/CertificatePage').then((m) => ({ default: m.CertificatePage })))
const ChallengesPage = lazy(() => import('./pages/ChallengesPage').then((m) => ({ default: m.ChallengesPage })))
const ChallengePage = lazy(() => import('./pages/ChallengesPage').then((m) => ({ default: m.ChallengePage })))
const ScoreboardPage = lazy(() => import('./pages/ChallengesPage').then((m) => ({ default: m.ScoreboardPage })))
const RoadmapPage = lazy(() => import('./pages/LearnPages').then((m) => ({ default: m.RoadmapPage })))
const PlacementPage = lazy(() => import('./pages/LearnPages').then((m) => ({ default: m.PlacementPage })))
const ExamPage = lazy(() => import('./pages/LearnPages').then((m) => ({ default: m.ExamPage })))
const FlashcardsPage = lazy(() => import('./pages/LearnPages').then((m) => ({ default: m.FlashcardsPage })))

export default function App() {
  return (
    <Suspense
      fallback={
        <div className="page">
          <p className="muted">Loading…</p>
        </div>
      }
    >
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
    </Suspense>
  )
}
