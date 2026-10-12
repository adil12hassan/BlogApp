import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useLayoutEffect } from 'react';
import { ThemeProvider } from './app/providers/ThemeProvider';
import HomePage from './features/home/HomePage';
import AdminLogin from './features/admin/AdminLogin';
import AdminDashboard from './features/admin/AdminDashboard';
import AdminBlogManager from './features/admin/AdminBlogManager';
import AdminBlogEditor from './features/admin/AdminBlogEditor';
import ProtectedRoute from './features/admin/ProtectedRoute';
import BlogDetail from './features/blog/BlogDetail';
import BlogList from './features/blog/BlogList';
import ServicesPage from './features/services/ServicesPage';
import UserLogin from './features/user/UserLogin';
import UserSignup from './features/user/UserSignup';
import { UserAuthProvider } from './features/user/UserAuthContext';
import ProtectedUserRoute from './features/user/ProtectedUserRoute';
import UserLayout from './features/user/UserLayout';
import UserDashboard from './features/user/UserDashboard';
import UserBookmarks from './features/user/UserBookmarks';
import UserLikes from './features/user/UserLikes';
import UserHistory from './features/user/UserHistory';
import UserComments from './features/user/UserComments';
import UserProfile from './features/user/UserProfile';
import UserSettings from './features/user/UserSettings';
import NotFound from './components/layout/NotFound';
import LegalPage from './components/layout/LegalPage';
import CatalogPage from './features/catalog/CatalogPage';
import CatalogDetailPage from './features/catalog/CatalogDetailPage';
import AdminCatalogManager from './features/admin/AdminCatalogManager';
import AdminCatalogEditor from './features/admin/AdminCatalogEditor';
import AboutPage from './features/home/AboutPage';
import ProjectsPage from './features/home/ProjectsPage';
import ProfilesPage from './features/home/ProfilesPage';
import AdminPortfolioManager from './features/admin/AdminPortfolioManager';
import AdminPortfolioEditor from './features/admin/AdminPortfolioEditor';

function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  useLayoutEffect(() => {
    if (hash) {
      requestAnimationFrame(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView());
    } else if (key !== 'default') window.scrollTo(0, 0);
  }, [pathname, hash, key]);
  return null;
}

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
      <Route path="/courses" element={<CatalogPage type="courses" />} />
      <Route path="/courses/:slug" element={<CatalogDetailPage type="courses" />} />
      <Route path="/books" element={<CatalogPage type="books" />} />
      <Route path="/books/:slug" element={<CatalogDetailPage type="books" />} />
      <Route path="/blog/:slug" element={<BlogDetail />} />
      <Route path="/login" element={<UserLogin />} />
      <Route path="/signup" element={<UserSignup />} />
      <Route path="/dashboard" element={<ProtectedUserRoute><UserLayout /></ProtectedUserRoute>}>
        <Route index element={<UserDashboard />} />
        <Route path="saved" element={<UserBookmarks />} />
        <Route path="reactions" element={<UserLikes />} />
        <Route path="history" element={<UserHistory />} />
        <Route path="comments" element={<UserComments />} />
        <Route path="profile" element={<UserProfile />} />
        <Route path="settings" element={<UserSettings />} />
      </Route>
      <Route path="/admin" element={<AdminLogin onLoginSuccess={() => navigate('/admin/dashboard')} />} />

      {/* Protected Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute>
            <AdminDashboard navigateToEditor={() => navigate('/admin/blog/new')} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/blog/new"
        element={
          <ProtectedRoute>
            <AdminBlogEditor onCancel={() => navigate('/admin/dashboard')} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/blog/edit/:id"
        element={
          <ProtectedRoute>
            <AdminBlogEditor onCancel={() => navigate('/admin/dashboard')} />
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
      <Route path="/admin/courses" element={<ProtectedRoute><AdminCatalogManager type="courses" /></ProtectedRoute>} />
      <Route path="/admin/courses/new" element={<ProtectedRoute><AdminCatalogEditor type="courses" /></ProtectedRoute>} />
      <Route path="/admin/courses/:id/edit" element={<ProtectedRoute><AdminCatalogEditor type="courses" /></ProtectedRoute>} />
      <Route path="/admin/books" element={<ProtectedRoute><AdminCatalogManager type="books" /></ProtectedRoute>} />
      <Route path="/admin/books/new" element={<ProtectedRoute><AdminCatalogEditor type="books" /></ProtectedRoute>} />
      <Route path="/admin/books/:id/edit" element={<ProtectedRoute><AdminCatalogEditor type="books" /></ProtectedRoute>} />
      <Route path="/admin/projects" element={<ProtectedRoute><AdminPortfolioManager type="projects" /></ProtectedRoute>} />
      <Route path="/admin/projects/new" element={<ProtectedRoute><AdminPortfolioEditor type="projects" /></ProtectedRoute>} />
      <Route path="/admin/projects/:id/edit" element={<ProtectedRoute><AdminPortfolioEditor type="projects" /></ProtectedRoute>} />
      <Route path="/admin/profiles" element={<ProtectedRoute><AdminPortfolioManager type="profiles" /></ProtectedRoute>} />
      <Route path="/admin/profiles/new" element={<ProtectedRoute><AdminPortfolioEditor type="profiles" /></ProtectedRoute>} />
      <Route path="/admin/profiles/:id/edit" element={<ProtectedRoute><AdminPortfolioEditor type="profiles" /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ScrollManager />
        <UserAuthProvider>
          <AppRoutes />
        </UserAuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
