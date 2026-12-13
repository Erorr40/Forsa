import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/ProtectedRoute";
import { LoadingState } from "./components/StateViews";
import Home from "./pages/Home";

const Explore = lazy(() => import("./pages/Explore"));
const Opportunities = lazy(() => import("./pages/Opportunities"));
const EducationGuide = lazy(() => import("./pages/EducationGuide"));
const SchoolDetails = lazy(() => import("./pages/SchoolDetails"));
const UniversityDetails = lazy(() => import("./pages/UniversityDetails"));
const Compare = lazy(() => import("./pages/Compare"));
const OpportunityDetails = lazy(() => import("./pages/OpportunityDetails"));
const Categories = lazy(() => import("./pages/Categories"));
const About = lazy(() => import("./pages/About"));
const MyJourney = lazy(() => import("./pages/MyJourney"));
const SavedOpportunities = lazy(() => import("./pages/SavedOpportunities"));
const Profile = lazy(() => import("./pages/Profile"));
const BusinessModel = lazy(() => import("./pages/BusinessModel"));
const Auth = lazy(() => import("./pages/Auth"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const NotFound = lazy(() => import("./pages/NotFound"));

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<LoadingState />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route
              path="/opportunities"
              element={
                <ProtectedRoute reasonKey="protected.opportunitiesReason">
                  <Opportunities />
                </ProtectedRoute>
              }
            />
            <Route path="/education" element={<EducationGuide />} />
            <Route path="/education/school/:id" element={<SchoolDetails />} />
            <Route path="/education/university/:id" element={<UniversityDetails />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/opportunity/:id" element={<OpportunityDetails />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/about" element={<About />} />
            <Route path="/business" element={<BusinessModel />} />
            <Route path="/saved" element={<SavedOpportunities />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/login" element={<Auth initialMode="login" />} />
            <Route path="/signup" element={<Auth initialMode="signup" />} />
            <Route
              path="/journey"
              element={
                <ProtectedRoute reasonKey="protected.journeyReason">
                  <MyJourney />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute reasonKey="protected.profileReason">
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute
                  requireAdmin
                  reasonKey="protected.adminReason"
                >
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
