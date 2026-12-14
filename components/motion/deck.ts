// Anchors and spacers stay in document flow. The sticky panels never need
// pinning or their own scroll containers, even when a project list grows.
function readCard(panel: HTMLElement) {
  const content = panel.querySelector<HTMLElement>(".card-content");
  const anchor = panel.previousElementSibling;
  const spacer = panel.nextElementSibling;
  if (
    !content ||
    !(anchor instanceof HTMLElement) ||
    !(spacer instanceof HTMLElement)
  ) {
    throw new Error("Missing card content, anchor or spacer.");
  }
  return {
    panel,
    content,
    anchor,
    spacer,
    start: 0,
    travel: 0,
    offset: -1,
    depth: -1,
    covered: -1,
  };
}

function clamp(value: number, max = 1) {
  return Math.max(0, Math.min(max, value));
}

export function mountDeck() {
  const root = document.documentElement;
  const cards = Array.from(
    document.querySelectorAll<HTMLElement>("main > section"),
    readCard,
  );
  let animate = false;
  let width = window.innerWidth;
  let height = window.innerHeight;
  let lastY = window.scrollY;
  const touch = window.matchMedia("(pointer: coarse)");
  const nativeScroll =
    touch.matches &&
    CSS.supports("animation-timeline: scroll(root block)") &&
    CSS.supports("animation-range: 0px 1px");

  // Desktop window resizing should preserve the reader's place. On touch
  // screens a collapsing browser toolbar must not interrupt a swipe.
  function viewportChanged() {
    return (
      width !== window.innerWidth ||
      (!touch.matches && height !== window.innerHeight)
    );
  }

  function render() {
    const y = window.scrollY;
    if (!viewportChanged()) lastY = y;
    let depth = 0;
    for (let i = cards.length - 1; i >= 0; i--) {
      const card = cards[i];
      const offset = clamp(y - card.start, card.travel);
      if (!nativeScroll && offset !== card.offset) {
        card.content.style.transform = offset
          ? `translate3d(0,${-offset}px,0)`
          : "";
        card.offset = offset;
      }

      // Reading the entire card takes precedence over the transition.
      const next = cards[i + 1];
      const end = card.start + card.travel;
      const progress = next
        ? clamp((y - end) / Math.max(1, next.start - end))
        : 0;
      if (animate) depth += progress * progress * (3 - 2 * progress);
      if (depth !== card.depth) {
        const scale = 1 - depth * 0.038;
        if (i === 0) {
          // Only the green backing recedes. The hero type stays still.
          card.panel.style.setProperty("--backing-scale", String(scale));
        } else {
          card.panel.style.transform = depth ? `scale(${scale})` : "";
        }
        card.depth = depth;
      }
      if (i === 0) continue;
      const covered = animate
        ? clamp((progress - 0.78) / 0.18)
        : Number(progress >= 0.96);
      if (covered !== card.covered) {
        card.content.style.opacity = String(1 - covered);
        card.covered = covered;
      }
    }
  }

  // Preserve progress within the content or the transition to the next card.
  function rememberPosition() {
    const i = cards.findLastIndex(({ start }) => start <= lastY + 1);
    const card = cards[i];
    if (!card) return;
    const next = cards[i + 1];
    const within = lastY - card.start;
    if (within <= card.travel || !next) {
      const progress = clamp(within / Math.max(1, card.travel));
      return () => card.start + progress * card.travel;
    }
    const progress = clamp(
      (within - card.travel) /
        Math.max(1, next.start - card.start - card.travel),
    );
    return () =>
      card.start +
      card.travel +
      progress * (next.start - card.start - card.travel);
  }

  function measure() {
    const restore = viewportChanged() ? rememberPosition() : undefined;
    width = window.innerWidth;
    height = window.innerHeight;
    const travel = cards.map(({ content, panel }) =>
      Math.max(0, content.offsetHeight - panel.clientHeight),
    );
    cards.forEach((card, i) => {
      if (card.travel === travel[i]) return;
      card.travel = travel[i];
      card.spacer.style.height = card.travel + "px";
    });
    for (const card of cards) card.start = card.anchor.offsetTop;
    // Let touch scrolling move the artwork on the browser's scroll timeline.
    // Only the range changes on layout, so a busy main thread can't stall it.
    if (nativeScroll) {
      for (const { content, start, travel } of cards) {
        content.classList.toggle("scroll-linked", travel > 0);
        content.style.setProperty("--travel", travel + "px");
        content.style.setProperty(
          "animation-range",
          `${start}px ${start + travel}px`,
        );
      }
    }
    if (restore) window.scrollTo({ top: restore(), behavior: "instant" });
    render();
  }

  // Native fragment navigation can happen before hydration, when every
  // section is still in normal flow. Re-align fresh visits to the new slots.
  const [navigation] = performance.getEntriesByType(
    "navigation",
  ) as PerformanceNavigationTiming[];
  const entry = cards.find(({ anchor }) => "#" + anchor.id === location.hash);
  root.dataset.stack = "active";
  measure();
  if (entry && navigation?.type === "navigate") {
    window.scrollTo({ top: entry.start, behavior: "instant" });
    render();
  }

  const observer = new ResizeObserver(measure);
  for (const { panel, content } of cards) {
    observer.observe(panel);
    observer.observe(content);
  }
  window.addEventListener("scroll", render, { passive: true });

  // Return the document position that exposes a focused control in full.
  function focusPosition(el: HTMLElement) {
    const card = cards.find((c) => c.content.contains(el));
    if (!card) return;
    let top = 0;
    let node: HTMLElement | null = el;
    while (node && node !== card.content) {
      top += node.offsetTop;
      node = node.offsetParent as HTMLElement | null;
    }
    const height = card.panel.clientHeight;
    const y = window.scrollY - card.start;
    if (
      y >= 0 &&
      y <= card.travel &&
      top >= y + 6 &&
      top + el.offsetHeight <= y + height - 6
    )
      return;
    return (
      card.start + clamp(top - (height - el.offsetHeight) / 2, card.travel)
    );
  }

  function setMotion(enabled: boolean) {
    animate = enabled;
    render();
  }

  function destroy() {
    observer.disconnect();
    window.removeEventListener("scroll", render);
    delete root.dataset.stack;
    for (const { spacer, panel, content } of cards) {
      spacer.style.removeProperty("height");
      panel.style.removeProperty("transform");
      panel.style.removeProperty("--backing-scale");
      content.style.removeProperty("transform");
      content.style.removeProperty("opacity");
      content.classList.remove("scroll-linked");
      content.style.removeProperty("--travel");
      content.style.removeProperty("animation-range");
    }
  }

  return { cards, setMotion, focusPosition, destroy };
}
