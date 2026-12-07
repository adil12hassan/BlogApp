export const publicPageLoaders = {
  HomePage: () => import("../features/home/HomePage"),
  BlogDetail: () => import("../features/blog/BlogDetail"),
  BlogList: () => import("../features/blog/BlogList"),
  ServicesPage: () => import("../features/services/ServicesPage"),
  LegalPage: () => import("../components/layout/LegalPage"),
  CatalogPage: () => import("../features/catalog/CatalogPage"),
  CatalogDetailPage: () => import("../features/catalog/CatalogDetailPage"),
  PublicationsPage: () => import("../features/catalog/PublicationsPage"),
  AboutPage: () => import("../features/home/AboutPage"),
  ProjectsPage: () => import("../features/home/ProjectsPage"),
  ProfilesPage: () => import("../features/home/ProfilesPage"),
};
