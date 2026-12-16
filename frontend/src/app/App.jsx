import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation, useMatch } from "react-router-dom";
import { useAuth } from "../context/authValue";
import LandingPage, { SupportPage } from "../features/homepage/LandingPage";
import ResourcesPage from "../features/resources/pages/ResourcesPage";
import HomePage from "../features/homepage/HomePage";
import OnboardingModal from "../features/onboarding/OnboardingModal";

const Navbar = lazy(() => import("../components/layout/Navbar"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const AuthCallback = lazy(() => import("../pages/AuthCallback"));
const SGPAPage = lazy(() => import("../features/sgpa/pages/SGPAPage"));
const InternalMarksPage = lazy(() => import("../features/internalMarks/InternalMarksPage"));
const AdminUpload = lazy(() => import("../pages/AdminUpload"));
const AdminRoute = lazy(() => import("../components/layout/AdminRoute"));

// Phase 3: Resources pages
const YearPage = lazy(() => import("../features/resources/pages/YearPage"));
const SubjectPage = lazy(() => import("../features/resources/pages/SubjectPage"));
const ResourcesLayout = lazy(() => import("../features/resources/ResourcesLayout"));

const TopicsPage = lazy(() => import("../features/quiz/pages/TopicsPage"));
const QuizPage = lazy(() => import("../features/quiz/pages/QuizPage"));
const ResultsPage = lazy(() => import("../features/quiz/pages/ResultsPage"));
const LeaderboardPage = lazy(() => import("../features/quiz/pages/LeaderboardPage"));
const HistoryPage = lazy(() => import("../features/quiz/pages/HistoryPage"));

const TeamPage = lazy(() => import("../features/about/TeamPage"));
const AboutPage = lazy(() => import("../features/about/AboutPage"));

function AppInner() {
  const { user, authReady, showOnboarding, setShowOnboarding } = useAuth();
  const location  = useLocation();
  const isHome    = location.pathname === "/";

  const isSupport = useMatch("/support");
  if (isSupport) return <SupportPage />;

  if (!authReady) return <div className="route-loader" role="status" aria-label="Loading session" />;

  if (user) {
    return (
      <div>
        <Suspense fallback={<div className="navbar-placeholder" />}>
          <Navbar />
        </Suspense>
          <div className={`app-content ${isHome ? "" : "page"}`}>
          <Suspense fallback={<div className="route-loader" role="status" aria-label="Loading page" />}>
            <Routes>
              <Route path="/"         element={<HomePage />} />
              <Route path="/sgpa"     element={<SGPAPage />} />
              <Route path="/internal" element={<InternalMarksPage />} />
              <Route path="/pyqs" element={<Navigate to="/resources" replace />} />

              {/* Phase 3: Resources */}
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/resources" element={<ResourcesLayout />}>
                <Route path=":year" element={<YearPage />} />
                <Route path=":year/:subject" element={<SubjectPage />} />
              </Route>

              <Route path="/admin-upload" element={<Navigate to="/admin" replace />} />
              <Route path="/admin" element={<AdminRoute><AdminUpload /></AdminRoute>} />

            

              <Route path="/quizzes" element={<TopicsPage />} />
              <Route path="/quizzes/:topicId" element={<QuizPage />} />
              <Route path="/quizzes/results" element={<ResultsPage />} />
              <Route path="/quizzes/leaderboard" element={<LeaderboardPage />} />
              <Route path="/quizzes/history" element={<HistoryPage />} />

              <Route path="/about" element={<AboutPage />} />
              <Route path="/team" element={<TeamPage />} />

              <Route path="/auth/callback" element={<AuthCallback />} />
              <Route path="/login"    element={<Navigate to="/" />} />
              <Route path="/register" element={<Navigate to="/" />} />
              <Route path="*"         element={<Navigate to="/" />} />
            </Routes>
          </Suspense>
        </div>
        {showOnboarding && <OnboardingModal isOpen={showOnboarding} onClose={setShowOnboarding} />}
      </div>
    );
  }
  
  return (
    <Suspense fallback={<div className="route-loader" role="status" aria-label="Loading page" />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="*" element={<Navigate to="/login" replace state={{ from: location.pathname }} />} />
      </Routes>
    </Suspense>
  );
}

export default AppInner;
