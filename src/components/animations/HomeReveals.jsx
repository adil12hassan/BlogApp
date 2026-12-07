import { useEffect } from "react";
export default function HomeReveals() {
  useEffect(() => {
    let disposed = false,
      media;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.utils
            .toArray(".section-heading h2, .about-copy h2")
            .forEach((element) => {
              gsap.from(element, {
                clipPath: "inset(0 100% 0 0)",
                duration: 1,
                ease: "power3.inOut",
                scrollTrigger: {
                  trigger: element,
                  start: "top 95%",
                  once: true,
                },
                clearProps: "clipPath",
              });
            });
          gsap.utils
            .toArray(".service-grid, .skill-grid")
            .forEach((element) => {
              gsap.from(element.children, {
                y: 32,
                rotation: 1.5,
                stagger: 0.12,
                duration: 0.8,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: element,
                  start: "top 92%",
                  once: true,
                },
                clearProps: "transform",
              });
            });
          gsap.utils.toArray(".about-photo").forEach((element) => {
            gsap.from(element, {
              scale: 0.94,
              rotation: -2,
              duration: 1.1,
              ease: "power3.out",
              scrollTrigger: { trigger: element, start: "top 90%", once: true },
              clearProps: "transform",
            });
          });
        });
      },
    );
    return () => {
      disposed = true;
      media?.revert();
    };
  }, []);
  return null;
}
