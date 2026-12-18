"use client";

import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { mountDeck } from "./deck";

export default function Motion() {
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const deck = mountDeck();
    const media = gsap.matchMedia();
    const preview =
      new URLSearchParams(location.search).get("preview") === "stack";
    let lenis: Lenis | undefined;

    media.add(
      preview ? "all" : "(prefers-reduced-motion: no-preference)",
      () => {
        deck.setMotion(true);
        const smooth = new Lenis({ lerp: 0.1 });
        lenis = smooth;
        const tick = (seconds: number) => smooth.raf(seconds * 1000);
        // Lenis writes the new scroll position during the animation frame.
        // Update the card edges before paint instead of waiting for scroll.
        smooth.on("scroll", () => {
          if (smooth.isScrolling === "smooth") deck.render();
          ScrollTrigger.update();
        });
        gsap.ticker.add(tick);

        // A native fragment jump and an animated scroll must not run together.
        // Leave modified clicks, other links and reduced motion to the browser.
        function navigate(event: MouseEvent) {
          if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            !(event.target instanceof Element)
          )
            return;
          const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
          if (!link || link.target || link.hasAttribute("download")) return;
          const card = deck.cards.find(
            ({ anchor }) => "#" + anchor.id === link.hash,
          );
          if (!card) return;
          event.preventDefault();
          if (location.hash !== link.hash)
            history.pushState(null, "", link.hash);
          // Move the tab order immediately, even if the scroll is interrupted.
          card.panel.focus({ preventScroll: true });
          smooth.scrollTo(card.start, { duration: 0.85 });
        }
        // The browser restores scroll after popstate. Match keyboard focus to
        // that position, which may differ from the last link in the URL.
        let focusFrame = 0;
        function restoreHistory() {
          smooth.reset();
          cancelAnimationFrame(focusFrame);
          focusFrame = requestAnimationFrame(() => {
            const middle = window.scrollY + window.innerHeight / 2;
            const card = deck.cards.findLast(({ start }) => start <= middle);
            card?.panel.focus({ preventScroll: true });
          });
        }
        window.addEventListener("popstate", restoreHistory);
        document.addEventListener("click", navigate);

        for (const { anchor, content } of deck.cards.slice(1)) {
          gsap.from(content.querySelectorAll(".mask-line span"), {
            yPercent: 100,
            duration: 0.82,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: anchor, start: "top 85%", once: true },
          });
        }
        return () => {
          cancelAnimationFrame(focusFrame);
          window.removeEventListener("popstate", restoreHistory);
          document.removeEventListener("click", navigate);
          gsap.ticker.remove(tick);
          smooth.destroy();
          lenis = undefined;
          deck.setMotion(false);
        };
      },
    );

    function revealFocus(event: FocusEvent) {
      const el = event.target;
      if (!(el instanceof HTMLElement) || !el.matches(":focus-visible")) return;
      const target = deck.focusPosition(el);
      if (target === undefined) return;
      if (lenis) lenis.scrollTo(target, { immediate: true });
      else window.scrollTo(0, target);
    }
    document.addEventListener("focusin", revealFocus);

    return () => {
      document.removeEventListener("focusin", revealFocus);
      media.revert();
      deck.destroy();
    };
  }, []);

  return null;
}
