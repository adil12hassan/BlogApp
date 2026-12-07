import { apiFetch } from "../../services/apiClient";
import LoadingSkeleton from "../../components/ui/LoadingSkeleton";
import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import API_BASE_URL from "../../lib/api";

const ProtectedRoute = ({ children }) => {
  const [state, setState] = useState("loading");
  useEffect(() => {
    const controller = new AbortController();
    const expired = (event) => {
      if (!event.detail.url.startsWith("/api/users")) setState("guest");
    };
    window.addEventListener("cwh:unauthorized", expired);
    apiFetch(`${API_BASE_URL}/auth/session`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then((res) => setState(res.ok ? "authenticated" : "guest"))
      .catch(() => {
        if (!controller.signal.aborted) setState("error");
      });
    return () => {
      controller.abort();
      window.removeEventListener("cwh:unauthorized", expired);
    };
  }, []);
  if (state === "loading") return <LoadingSkeleton />;
  if (state === "error")
    return (
      <main className="container-page section">
        <h1 className="text-3xl">Unable to verify your session.</h1>
        <p className="my-5">Check your connection and try again.</p>
        <button
          className="btn-primary"
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </main>
    );
  return state === "authenticated" ? (
    children
  ) : (
    <Navigate to="/admin" replace />
  );
};

export default ProtectedRoute;
