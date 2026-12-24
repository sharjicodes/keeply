import { chromium } from "playwright";
import assert from "node:assert/strict";
let b = await chromium.launch({ channel: "chrome" });
try {
  for (let width of [1360, 375]) {
    let c = await b.newContext({
        viewport: { width, height: 930 },
        reducedMotion: width === 375 ? "reduce" : "no-preference",
      }),
      p = await c.newPage();
    p.setDefaultTimeout(8000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(process.env.TEST_SITE || "http://127.0.0.1:4173");
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.effect.getTiming().iterations === 1)
          .map((a) => a.finished),
      ),
    );
    console.log(
      width,
      await p.title(),
      await p.locator("#grid article").count(),
      await p.evaluate(() => document.documentElement.scrollWidth),
    );
    let act = (a) =>
        p
          .locator('[data-act="' + a + '"]')
          .first()
          .click(),
      field = (n, v) => p.fill('[name="' + n + '"]', v),
      save = () => p.locator("form .primary").click(),
      nav = async (n) => {
        if (width < 816) await act("menu");
        await p.locator('[data-page="' + n + '"]').click();
      };
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.equal(await p.locator("#grid article").count(), 3);
    assert(await p.locator("main").isHidden());
    await p.click("#launch");
    if (width === 1360) await p.locator(".trip").waitFor({ state: "attached" });
    await p.locator(".trip").waitFor({ state: "detached" });
    await p.waitForURL("**/#dashboard");
    assert(await p.locator("#landing").isHidden());
    await p.click("#recentLink");
    assert.equal(await p.locator(".trip").count(), 0);
    await p.waitForFunction(
      () => document.querySelectorAll("#grid article").length === 9,
    );
    await nav("Dashboard");
    await p.click("[data-stat=Notes]");
    assert.equal(await p.locator("#grid article").count(), 3);
    await nav("All saves");
    await act("theme");
    await p.waitForFunction(
      () => document.documentElement.dataset.theme === "dark",
    );
    await act("filterImages");
    await p.waitForFunction(
      () => document.querySelectorAll("#grid article").length === 3,
    );
    await act("filterAll");
    await p.selectOption(".sort select", "Oldest");
    await p.selectOption(".sort select", "Newest");
    await act("open");
    await p.keyboard.press("Escape");
    await p.locator("dialog").waitFor({ state: "hidden" });
    await act("new");
    await act("kindNotes");
    await field("title", "Test note");
    await field("body", "meeting");
    await save();
    await act("fav");
    await nav("Favorites");
    await p.getByText("Test note", { exact: true }).first().waitFor();
    await act("open");
    await act("edit");
    await field("title", "Changed");
    await save();
    await act("open");
    await act("archive");
    await nav("Archive");
    await act("open");
    await act("archive");
    await nav("All saves");
    await act("new");
    await field("url", "https://example.org");
    await save();
    await act("new");
    await act("kindImages");
    await p.setInputFiles("input[type=file]", "public/room.jpg");
    await field("title", "Picture");
    await save();
    await p.locator("dialog").waitFor({ state: "hidden" });
    await act("list");
    await act("filterLinks");
    await p.fill("#query", "example.org");
    await p.waitForFunction(
      () => document.querySelectorAll("article").length === 1,
    );
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await c.setOffline(true);
    await p.reload();
    await nav("All saves");
    assert.equal(await p.locator("#grid article").count(), 12);
    await p.locator(".avatar").click();
    await act("samples");
    assert.equal(await p.locator("#grid article").count(), 3);
    await act("open");
    await act("delete");
    await p.getByText("Undo").click();
    assert.equal(await p.locator("#grid article").count(), 3);
    if (width < 816) await act("menu");
    await act("collection");
    await field("name", "Trips");
    await save();
    await act("new");
    await field("url", "https://example.net");
    await save();
    assert.equal(await p.locator("#grid article").count(), 1);
    assert.deepEqual(errors, []);
    assert.equal(
      await p.evaluate(() => document.documentElement.dataset.theme),
      "dark",
    );
    console.log("passed");
  }
} finally {
  await b.close();
}
