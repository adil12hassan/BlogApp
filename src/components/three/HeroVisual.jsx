import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
} from "react";
const HeroScene = lazy(() => import("./HeroScene"));

function Fallback() {
  return (
    <div className="scene-fallback" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
      <div />
    </div>
  );
}
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Fallback /> : this.props.children;
  }
}
export default function HeroVisual() {
  const [enabled, setEnabled] = useState(false);
  const onUnavailable = useCallback(() => setEnabled(false), []);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let capable = false;
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2");
      capable = Boolean(context);
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      /* Use the static sculpture. */
    }
    const update = () =>
      setEnabled(capable && !media.matches && !navigator.connection?.saveData);
    const timer = setTimeout(update, 150);
    media.addEventListener("change", update);
    return () => {
      clearTimeout(timer);
      media.removeEventListener("change", update);
    };
  }, []);
  return (
    <div className="hero-visual">
      <div className="visual-cross cross-one">+</div>
      <div className="visual-cross cross-two">+</div>
      <div className="visual-coordinate">FIG. 001 — CONTINUOUS EXPLORATION</div>
      <SceneBoundary>
        <Suspense fallback={<Fallback />}>
          {enabled ? <HeroScene onUnavailable={onUnavailable} /> : <Fallback />}
        </Suspense>
      </SceneBoundary>
      <div className="visual-caption">
        <span className="tiny-dot" /> FORM MEETS FUNCTION <span>01 / ∞</span>
      </div>
    </div>
  );
}
