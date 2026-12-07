import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import LoadingSkeleton from "./components/ui/LoadingSkeleton";
import SmoothScrollProvider from "./app/providers/SmoothScrollProvider";
import PageTransition from "./components/animations/PageTransition";
import ErrorBoundary from "./components/feedback/ErrorBoundary";
import { publicPageLoaders } from "./lib/pageLoaders";
import { ThemeProvider } from "./app/providers/ThemeProvider";
const HomePage = lazy(publicPageLoaders.HomePage);
const AdminLogin = lazy(() => import("./features/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./features/admin/AdminDashboard"));
const AdminBlogManager = lazy(
  () => import("./features/admin/AdminBlogManager"),
);
const AdminBlogEditor = lazy(() => import("./features/admin/AdminBlogEditor"));
import ProtectedRoute from "./features/admin/ProtectedRoute";
const BlogDetail = lazy(publicPageLoaders.BlogDetail);
const BlogList = lazy(publicPageLoaders.BlogList);
const ServicesPage = lazy(publicPageLoaders.ServicesPage);
const UserLogin = lazy(() => import("./features/user/UserLogin"));
const UserSignup = lazy(() => import("./features/user/UserSignup"));
import { UserAuthProvider } from "./features/user/UserAuthContext";
import ProtectedUserRoute from "./features/user/ProtectedUserRoute";
const UserLayout = lazy(() => import("./features/user/UserLayout"));
const UserDashboard = lazy(() => import("./features/user/UserDashboard"));
const UserBookmarks = lazy(() => import("./features/user/UserBookmarks"));
const UserLikes = lazy(() => import("./features/user/UserLikes"));
const UserHistory = lazy(() => import("./features/user/UserHistory"));
const UserComments = lazy(() => import("./features/user/UserComments"));
const UserProfile = lazy(() => import("./features/user/UserProfile"));
const UserSettings = lazy(() => import("./features/user/UserSettings"));
import NotFound from "./components/layout/NotFound";
const LegalPage = lazy(publicPageLoaders.LegalPage);
const CatalogPage = lazy(publicPageLoaders.CatalogPage);
const CatalogDetailPage = lazy(publicPageLoaders.CatalogDetailPage);
const PublicationsPage = lazy(publicPageLoaders.PublicationsPage);
const AdminCatalogManager = lazy(
  () => import("./features/admin/AdminCatalogManager"),
);
const AdminCatalogEditor = lazy(
  () => import("./features/admin/AdminCatalogEditor"),
);
const AboutPage = lazy(publicPageLoaders.AboutPage);
const ProjectsPage = lazy(publicPageLoaders.ProjectsPage);
const ProfilesPage = lazy(publicPageLoaders.ProfilesPage);
const AdminPortfolioManager = lazy(
  () => import("./features/admin/AdminPortfolioManager"),
);
const AdminPortfolioEditor = lazy(
  () => import("./features/admin/AdminPortfolioEditor"),
);

function AppRoutes() {
  const navigate = useNavigate();

  return (
    <Routes>
      <Route path="/privacy" element={<LegalPage type="privacy" />} />
      <Route path="/terms" element={<LegalPage type="terms" />} />
      <Route path="/cookies" element={<LegalPage type="cookies" />} />
      <Route path="/" element={<HomePage />} />
      <Route path="/blogs" element={<BlogList />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/profiles" element={<ProfilesPage />} />
      <Route path="/publications" element={<PublicationsPage />} />
      <Route path="/courses" element={<CatalogPage type="courses" />} />
      <Route
        path="/courses/:slug"
        element={<CatalogDetailPage type="courses" />}
      />
      <Route path="/books" element={<CatalogPage type="books" />} />
      <Route path="/books/:slug" element={<CatalogDetailPage type="books" />} />
      <Route path="/blog/:slug" element={<BlogDetail />} />
      <Route path="/login" element={<UserLogin />} />
      <Route path="/signup" element={<UserSignup />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedUserRoute>
            <UserLayout />
          </ProtectedUserRoute>
        }
      >
        <Route index element={<UserDashboard />} />
        <Route path="saved" element={<UserBookmarks />} />
        <Route path="reactions" element={<UserLikes />} />
        <Route path="history" element={<UserHistory />} />
        <Route path="comments" element={<UserComments />} />
        <Route path="profile" element={<UserProfile />} />
        <Route path="settings" element={<UserSettings />} />
      </Route>
      <Route
        path="/admin"
        element={
          <AdminLogin onLoginSuccess={() => navigate("/admin/dashboard")} />
        }
      />

      {/* Protected Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute>
            <AdminDashboard
              navigateToEditor={() => navigate("/admin/blog/new")}
            />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/blog/new"
        element={
          <ProtectedRoute>
            <AdminBlogEditor onCancel={() => navigate("/admin/dashboard")} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/blog/edit/:id"
        element={
          <ProtectedRoute>
            <AdminBlogEditor onCancel={() => navigate("/admin/dashboard")} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/blogs"
        element={
          <ProtectedRoute>
            <AdminBlogManager />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/courses"
        element={
          <ProtectedRoute>
            <AdminCatalogManager type="courses" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/courses/new"
        element={
          <ProtectedRoute>
            <AdminCatalogEditor type="courses" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/courses/:id/edit"
        element={
          <ProtectedRoute>
            <AdminCatalogEditor type="courses" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/books"
        element={
          <ProtectedRoute>
            <AdminCatalogManager type="books" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/books/new"
        element={
          <ProtectedRoute>
            <AdminCatalogEditor type="books" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/books/:id/edit"
        element={
          <ProtectedRoute>
            <AdminCatalogEditor type="books" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/projects"
        element={
          <ProtectedRoute>
            <AdminPortfolioManager type="projects" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/projects/new"
        element={
          <ProtectedRoute>
            <AdminPortfolioEditor type="projects" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/projects/:id/edit"
        element={
          <ProtectedRoute>
            <AdminPortfolioEditor type="projects" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/profiles"
        element={
          <ProtectedRoute>
            <AdminPortfolioManager type="profiles" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/profiles/new"
        element={
          <ProtectedRoute>
            <AdminPortfolioEditor type="profiles" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/profiles/:id/edit"
        element={
          <ProtectedRoute>
            <AdminPortfolioEditor type="profiles" />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <UserAuthProvider>
          <Suspense fallback={<LoadingSkeleton />}>
            <ErrorBoundary>
              <PageTransition>
                <AppRoutes />
              </PageTransition>
            </ErrorBoundary>
            <SmoothScrollProvider />
          </Suspense>
        </UserAuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
