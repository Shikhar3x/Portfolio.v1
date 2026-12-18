import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";

const baseURL = process.env.BASE_URL || "http://localhost:3000";
const phone = { width: 390, height: 844 };
let browser;

before(async () => {
  browser = await chromium.launch({ channel: "chrome" });
});
after(async () => browser?.close());

async function open(t, path, options = {}) {
  const page = await browser.newPage({ baseURL, viewport: phone, ...options });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  const response = await page.goto(path);
  assert.equal(response.status(), 200);
  if (options.javaScriptEnabled !== false) {
    await page.waitForSelector("html[data-stack=active]");
    await page.evaluate(() => document.fonts.ready);
  }
  return page;
}

async function atAnchor(page, id) {
  await page.waitForFunction(
    (id) => Math.abs(scrollY - document.getElementById(id).offsetTop) <= 1,
    id,
    { timeout: 4000 },
  );
}

test("HTML, profile data, sharing image and crawler routes work without JavaScript", async (t) => {
  const page = await open(t, "/?preview=stack", { javaScriptEnabled: false });
  assert.equal(await page.locator("h1").count(), 1);
  assert.equal(await page.locator("main > section").count(), 4);
  const canonical = new URL(
    await page.locator("link[rel=canonical]").getAttribute("href"),
  );
  const data = JSON.parse(
    await page.locator('script[type="application/ld+json"]').textContent(),
  );
  assert.equal(canonical.href, canonical.origin + "/");
  assert.equal(
    new URL(
      await page.locator('meta[property="og:url"]').getAttribute("content"),
    ).href,
    canonical.href,
  );
  assert.equal(
    await page.locator('meta[name="description"]').getAttribute("content"),
    data.description,
  );
  assert.equal(data.url, canonical.href);
  assert.ok((await page.title()).includes(data.mainEntity.name));
  const socials = await page
    .locator(".social-links a")
    .evaluateAll((links) =>
      links
        .map((link) => link.href)
        .filter((href) => new URL(href).pathname !== "/"),
    );
  assert.deepEqual(data.mainEntity.sameAs ?? [], socials);
  assert.equal(
    await page.locator('link[rel="preload"][href*="OnTop"]').count(),
    1,
  );
  const image = await page
    .locator('meta[property="og:image"]')
    .getAttribute("content");
  assert.equal(
    await page.locator('meta[name="twitter:image"]').getAttribute("content"),
    image,
  );
  const preview = await page.request.get(new URL(image).pathname);
  assert.equal(preview.status(), 200);
  assert.equal(preview.headers()["content-type"], "image/png");
  const png = await preview.body();
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(
    (await (await page.request.get("/robots.txt")).text()).includes(
      new URL("/sitemap.xml", canonical).href,
    ),
  );
  assert.ok(
    (await (await page.request.get("/sitemap.xml")).text()).includes(
      `<loc>${canonical.href}</loc>`,
    ),
  );
});

test("deep links reach the start of each card after hydration and resizing", async (t) => {
  for (const id of ["about", "work", "contact"]) {
    const page = await open(t, "/#" + id);
    await atAnchor(page, id);
    await page.setViewportSize({ width: 1440, height: 900 });
    await atAnchor(page, id);
    await page.setViewportSize({ width: 1440, height: 620 });
    await atAnchor(page, id);
    await page.setViewportSize({ width: 1440, height: 960 });
    await atAnchor(page, id);
    await page.setViewportSize(phone);
    await atAnchor(page, id);
  }
});

test("project rows follow each scroll frame in both directions", async (t) => {
  for (const mobile of [false, true]) {
    const page = await open(t, "/#work", {
      viewport: mobile ? phone : { width: 1440, height: 900 },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: "no-preference",
    });
    await atAnchor(page, "work");
    const drift = await page.locator("section.work").evaluate(async (card) => {
      const row = card.querySelector("article:nth-of-type(2)");
      const start = card.previousElementSibling.offsetTop;
      const travel = card.nextElementSibling.offsetHeight;
      const position = () => row.getBoundingClientRect().top + scrollY;
      const initial = position();
      let maximum = 0;
      for (const fraction of [0.05, 0.23, 0.51, 0.79, 0.98, 0.72, 0.35, 0.1]) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        scrollTo(0, start + fraction * travel);
        // A second frame would hide a one-frame lag during continuous motion.
        maximum = Math.max(maximum, Math.abs(position() - initial));
      }
      return maximum;
    });
    assert.ok(drift <= 1, `Project movement lagged by ${drift}px`);
  }
});

test("mobile browser controls do not shift a project mid-swipe", async (t) => {
  const page = await open(t, "/#work", {
    viewport: { width: 390, height: 775 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "no-preference",
  });
  const client = await page.context().newCDPSession(page);
  await atAnchor(page, "work");
  const read = () =>
    page.locator("section.work").evaluate(async (card) => {
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
      return {
        start: card.previousElementSibling.offsetTop,
        travel: card.nextElementSibling.offsetHeight,
        row: card
          .querySelector("article:nth-of-type(2)")
          .getBoundingClientRect().top,
        contact: document.getElementById("contact").offsetTop,
      };
    });
  const initial = await read();
  const distance = Math.round(initial.travel / 2);
  assert.ok(distance > 0);
  await page.evaluate((y) => scrollBy(0, y), distance);
  const middle = await read();
  assert.ok(Math.abs(initial.row - middle.row - distance) < 1);

  // Keep 100svh fixed while 100dvh grows and shrinks with the browser UI.
  for (const difference of [69, 0]) {
    await page.setViewportSize({ width: 390, height: 775 + difference });
    await client.send("Emulation.setSmallViewportHeightDifferenceOverride", {
      difference,
    });
    const current = await read();
    assert.equal(current.start, middle.start);
    assert.equal(current.travel, middle.travel);
    assert.equal(current.contact, middle.contact);
    assert.ok(Math.abs(current.row - middle.row) < 1);
  }
  await page.evaluate((y) => scrollBy(0, -y), distance);
  assert.ok(Math.abs((await read()).row - initial.row) < 1);
});

test("Back cancels a section jump that is still moving", async (t) => {
  const page = await open(t, "/", { reducedMotion: "no-preference" });
  await page.locator('nav a[href="#contact"]').click();
  await page.waitForFunction(() => scrollY > 0);
  await page.goBack();
  await atAnchor(page, "top");
  await page.waitForFunction(
    () => !document.documentElement.classList.contains("lenis-scrolling"),
  );
  await atAnchor(page, "top");
  assert.equal(new URL(page.url()).hash, "");
  await page.waitForSelector(".top:focus", { timeout: 4000 });
  await page.keyboard.press("Tab");
  assert.equal(await page.locator("nav a:focus").count(), 1);
  await atAnchor(page, "top");
});

test("Tab during a section jump reaches the destination's first control", async (t) => {
  const page = await open(t, "/", { reducedMotion: "no-preference" });
  await page.locator('nav a[href="#work"]').press("Enter");
  await page.keyboard.press("Tab");
  const control = page.locator(".work :is(a,button)").first();
  assert.ok(await control.evaluate((el) => el === document.activeElement));
  await page.waitForFunction(
    () => !document.documentElement.classList.contains("lenis-scrolling"),
  );
  assert.ok(
    await control.evaluate((el) => {
      const { top, bottom } = el.getBoundingClientRect();
      return el === document.activeElement && top > 0 && bottom < innerHeight;
    }),
  );
});

test("navigation scrolls once, moves focus and preserves browser history", async (t) => {
  const page = await open(t, "/", { reducedMotion: "no-preference" });
  await page.evaluate(() => {
    window.positions = [];
    window.addEventListener("scroll", () => window.positions.push(scrollY));
  });
  await page.locator('nav a[href="#work"]').click();
  await page.waitForSelector(".work:focus", { timeout: 4000 });
  await atAnchor(page, "work");
  const positions = await page.evaluate(() => window.positions);
  assert.ok(positions.length > 1);
  assert.ok(positions.every((y, i) => i === 0 || y >= positions[i - 1]));
  await page.goBack();
  await atAnchor(page, "top");
  await page.goForward();
  await atAnchor(page, "work");
});

test("the deck stacks in both directions and hero type stays still", async (t) => {
  const page = await open(t, "/?preview=stack");
  for (const [width, height] of [
    [360, 740],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(() => document.fonts.check("32px OnTop"));
    const errors = await page.evaluate(async () => {
      const errors = [];
      const frame = () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
      await frame();
      const sections = [...document.querySelectorAll("main > section")];
      const points = sections.flatMap((card, i) => {
        const start = card.previousElementSibling.offsetTop;
        const end = start + card.nextElementSibling.offsetHeight;
        return [
          [i, start],
          [i, (start + end) / 2],
          [i, end],
        ];
      });
      const at = (y) =>
        document.elementFromPoint(innerWidth / 2, y)?.closest("section");
      const hero = () =>
        [...document.querySelectorAll("header,h1 .mask-line,.intro")].map(
          (el) => el.getBoundingClientRect().top,
        );
      const before = hero();
      scrollTo(0, document.getElementById("about").offsetTop / 2);
      await frame();
      if (hero().some((y, i) => Math.abs(y - before[i]) > 1))
        errors.push("hero movement");
      for (const [i, y] of [...points, ...points.toReversed()]) {
        scrollTo(0, y);
        await frame();
        if (at(innerHeight / 2) !== sections[i])
          errors.push("incorrect foreground " + i);
        for (const previous of sections.slice(0, i)) {
          if (at(previous.previousElementSibling.offsetHeight + 4) !== previous)
            errors.push("missing card edge " + i);
        }
        if (document.documentElement.scrollWidth > innerWidth)
          errors.push("horizontal overflow");
      }
      return errors;
    });
    assert.deepEqual(errors, [], width + "px");
  }
});

test("About fits between the stacked edges on phones, tablets and laptops", async (t) => {
  const page = await open(t, "/#about", { reducedMotion: "reduce" });
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [390, 844],
    [568, 320],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1366, 625],
    [1536, 730],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await atAnchor(page, "about");
    const clipped = await page.locator("section.about").evaluate((card) => {
      const { top, left, right } = card.getBoundingClientRect();
      const bottom = document
        .querySelector("section.work")
        .getBoundingClientRect().top;
      return [
        ...card.querySelectorAll(
          ".folio, .mask-line, .bio p, .bio h3, .bio li",
        ),
      ]
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          if (el.matches(".mask-line")) {
            const text = document.createRange();
            text.selectNodeContents(el.firstElementChild);
            if (text.getBoundingClientRect().right > rect.right) return true;
          }
          return (
            rect.top <= top ||
            rect.bottom >= bottom ||
            rect.left < left ||
            rect.right > right ||
            !rect.height ||
            (el.matches("li") &&
              rect.height > parseFloat(getComputedStyle(el).lineHeight) + 1)
          );
        })
        .map((el) => el.textContent);
    });
    assert.deepEqual(clipped, [], `About clipped at ${width} × ${height}`);
  }
});

test("the project heading and previews stay clear of the stacked edges", async (t) => {
  const page = await open(t, "/#work", { reducedMotion: "reduce" });
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [768, 1024],
    [1366, 625],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await atAnchor(page, "work");
    const fits = await page.locator(".work").evaluate(async (card) => {
      const frame = () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
      await frame();
      const lines = [...card.querySelectorAll("h2 .mask-line")];
      if (lines.length !== 2) return false;
      const [firstLine, secondLine] = lines.map((line) =>
        line.getBoundingClientRect(),
      );
      if (
        secondLine.top < firstLine.bottom ||
        secondLine.left !== firstLine.left
      )
        return false;
      for (const line of lines) {
        const text = document.createRange();
        text.selectNodeContents(line.firstElementChild);
        if (
          text.getBoundingClientRect().right >
          line.getBoundingClientRect().right
        )
          return false;
      }
      const first = card.querySelector("article .preview");
      if (
        first &&
        first.getBoundingClientRect().bottom >
          card.getBoundingClientRect().bottom
      )
        return false;
      scrollTo(
        0,
        card.previousElementSibling.offsetTop +
          card.nextElementSibling.offsetHeight,
      );
      await frame();
      const last = card.querySelector("article:last-child");
      return (
        !last ||
        last.getBoundingClientRect().bottom <=
          document.querySelector(".contact").getBoundingClientRect().top
      );
    });
    assert.ok(fits, `Projects clipped at ${width} × ${height}`);
    await page.evaluate(async () => {
      scrollTo(0, document.getElementById("work").offsetTop);
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
  }
});

test("the entire Contact card fits at the end of a laptop scroll", async (t) => {
  const page = await open(t, "/#contact", { reducedMotion: "reduce" });
  for (const [width, height] of [
    [1280, 600],
    [1366, 625],
    [1366, 768],
    [1536, 730],
    [1920, 915],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    const fits = await page.evaluate(async () => {
      const frame = () =>
        new Promise((resolve) => requestAnimationFrame(resolve));
      await frame();
      await frame();
      scrollTo(0, document.documentElement.scrollHeight);
      await frame();
      await frame();
      const card = document.querySelector(".contact");
      const bounds = card.getBoundingClientRect();
      return [...card.querySelectorAll(".folio, .mask-line, a, footer")].every(
        (el) => {
          const rect = el.getBoundingClientRect();
          return (
            rect.height > 0 &&
            rect.top > bounds.top &&
            rect.bottom < bounds.bottom
          );
        },
      );
    });
    assert.ok(fits, `Contact clipped at ${width} × ${height}`);
  }
});

test("reduced motion, keyboard navigation, project controls and return link", async (t) => {
  const page = await open(t, "/", { reducedMotion: "reduce" });
  assert.equal(await page.locator("html.lenis").count(), 0);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await atAnchor(page, "work");
  assert.equal(
    await page
      .locator(".top")
      .evaluate((el) => getComputedStyle(el, "::before").transform),
    "matrix(1, 0, 0, 1, 0, 0)",
  );
  for (const study of await page.locator("button.preview").all()) {
    await study.focus();
    const shape = await study.innerHTML();
    await study.hover();
    assert.equal(await study.innerHTML(), shape);
    await page.keyboard.press("Enter");
    assert.notEqual(await study.innerHTML(), shape);
  }
  for (const link of await page.locator("article a, .social-links a").all()) {
    assert.match(await link.getAttribute("href"), /^https?:\/\//);
  }
  await page.locator('a[href="#top"]').focus();
  await atAnchor(page, "contact");
  await page.keyboard.press("Enter");
  await atAnchor(page, "top");
});
