import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

export default function SmoothScrollProvider() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map());
  useEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    return () => {
      history.scrollRestoration = previous;
    };
  }, []);
  useEffect(() => {
    let lenis,
      ticker,
      gsap,
      disposed = false;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const native = /^\/(admin|dashboard|blog\/|login|signup)/.test(
      location.pathname,
    );
    async function start() {
      if (media.matches || native || !matchMedia("(pointer: fine)").matches)
        return;
      const [{ default: Lenis }, gsapModule, triggerModule] = await Promise.all(
        [import("lenis"), import("gsap"), import("gsap/ScrollTrigger")],
      );
      if (disposed || media.matches) return;
      gsap = gsapModule.gsap;
      gsap.registerPlugin(triggerModule.ScrollTrigger);
      lenis = new Lenis({
        autoRaf: false,
        duration: 1.05,
        anchors: { offset: -96 },
        prevent: (node) => node.closest?.("[data-lenis-prevent]"),
      });
      lenis.on("scroll", triggerModule.ScrollTrigger.update);
      ticker = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(ticker);
    }
    const stop = () => {
      if (ticker) gsap.ticker.remove(ticker);
      lenis?.destroy();
      lenis = null;
      ticker = null;
    };
    const preference = () => {
      stop();
      if (!media.matches) start();
    };
    media.addEventListener("change", preference);
    start();
    let observer, resizeObserver, restoreTimeout;
    let restoring = true;
    const desiredPosition =
      navigationType === "POP" ? positions.current.get(location.key) || 0 : 0;
    const restore = () => {
      if (location.hash) {
        let id;
        try {
          id = decodeURIComponent(location.hash.slice(1));
        } catch {
          return true;
        }
        const target = document.getElementById(id);
        if (!target) return false;
        target.scrollIntoView({ behavior: "instant" });
        return true;
      }
      window.scrollTo({ top: desiredPosition, behavior: "instant" });
      return (
        document.documentElement.scrollHeight - innerHeight >= desiredPosition
      );
    };
    const finishRestore = () => {
      restoring = false;
      observer?.disconnect();
      resizeObserver?.disconnect();
      clearTimeout(restoreTimeout);
    };
    const attempt = () => {
      if (restore()) finishRestore();
    };
    const frame = requestAnimationFrame(() => {
      if (restore()) finishRestore();
      else {
        observer = new MutationObserver(attempt);
        observer.observe(document.getElementById("root"), {
          childList: true,
          subtree: true,
        });
        resizeObserver = new ResizeObserver(attempt);
        resizeObserver.observe(document.body);
        restoreTimeout = setTimeout(finishRestore, 3000);
      }
    });
    const savedPositions = positions.current;
    // A shorter destination can clamp scroll before the outgoing effect cleans up.
    // Only save while browser history still belongs to this route.
    const save = () => {
      if (!restoring && (history.state?.key || "default") === location.key)
        savedPositions.set(location.key, window.scrollY);
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      finishRestore();
      window.removeEventListener("scroll", save);
      media.removeEventListener("change", preference);
      stop();
    };
  }, [location.key, location.pathname, location.hash, navigationType]);
  return null;
}
