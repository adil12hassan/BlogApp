import "lenis/dist/lenis.css";
import { Toaster } from "react-hot-toast";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./styles/globals.css";
import "./styles/v2.css";
import "./styles/midnight.css";
import App from "./App";
import ReactDOM from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { LazyMotion, domAnimation } from "motion/react";

// React 19 hoists new metadata but does not reconcile the static HTML tags.
// Preserve those for non-JavaScript crawlers, then transfer ownership to React.
document.head
  .querySelectorAll('[data-rh="true"]')
  .forEach((node) => node.remove());

try {
  localStorage.removeItem("cwh_token");
  localStorage.removeItem("cwh_user_token");
} catch {
  // Authentication does not depend on browser storage.
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <HelmetProvider>
    <LazyMotion features={domAnimation} strict>
      <App />
    </LazyMotion>
    <Toaster position="bottom-right" />
  </HelmetProvider>,
);
