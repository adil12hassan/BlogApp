import { useState } from "react";
import ThemeToggle from "../../components/ui/ThemeToggle";
import { apiFetch } from "../../services/apiClient";
import { Link, NavLink, useNavigate } from "react-router-dom";
import API_BASE_URL from "../../lib/api";

const links = [
  {
    to: "/admin/dashboard",
    label: "Overview",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-[18px] w-[18px]"
      >
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    to: "/admin/blogs",
    label: "All Blogs",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-[18px] w-[18px]"
      >
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    ),
  },
  {
    to: "/admin/courses",
    label: "Courses",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-[18px] w-[18px]"
      >
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z" />
        <path d="M4 5.5v15M8 7h8M8 11h8" />
      </svg>
    ),
  },
  {
    to: "/admin/books",
    label: "Books",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-[18px] w-[18px]"
      >
        <path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v18H7.5A2.5 2.5 0 0 0 5 22z" />
        <path d="M5 4.5v15M9 7h7M9 11h7" />
      </svg>
    ),
  },
  {
    to: "/admin/projects",
    label: "Projects",
    icon: <i className="fa-solid fa-code w-[18px] text-center" />,
  },
  {
    to: "/admin/profiles",
    label: "Profiles",
    icon: <i className="fa-solid fa-address-card w-[18px] text-center" />,
  },
];

export default function AdminSidebar({ onClose }) {
  const navigate = useNavigate();

  const [error, setError] = useState("");
  async function handleLogout() {
    try {
      const response = await apiFetch(API_BASE_URL + "/auth/logout", {
        method: "POST",
      });
      if (!response.ok)
        throw new Error("Could not sign out. Please try again.");
      navigate("/admin");
    } catch (error) {
      setError(error.message);
    }
    if (onClose) onClose();
  }

  return (
    <aside className="admin-sidebar flex flex-col h-full bg-surface-soft dark:bg-surface-dark-soft border-r border-border dark:border-border-dark p-6">
      <div className="mb-10">
        <Link to="/" className="studio-wordmark">
          <span>&lt;/&gt;</span> Hassan.
        </Link>
        <span className="text-xs text-ink-muted dark:text-ink-dark-muted">
          CONTENT STUDIO
        </span>
      </div>

      <div className="sidebar-tools">
        <Link to="/">View website ↗</Link>
        <ThemeToggle />
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
      <nav className="flex-1 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={() => onClose && onClose()}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-accent-soft dark:bg-accent-dark-soft text-accent dark:text-accent-dark"
                  : "text-ink-soft dark:text-ink-dark-soft hover:bg-surface dark:hover:bg-surface-dark"
              }`
            }
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>

      <button
        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-500/10 transition-colors mt-4"
        onClick={handleLogout}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          width="18"
          height="18"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        Logout
      </button>
    </aside>
  );
}
