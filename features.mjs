import { chromium } from "playwright";
import assert from "node:assert/strict";
import { parseLibrary, canonical } from "./library.js";
assert.equal(
  canonical("https://example.org/?utm_medium=foo"),
  "https://example.org/",
);
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    viewport: { width: 1400, height: 910 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(4500);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(process.env.TEST_SITE || "http://127.0.0.1:4173/");
  await p.click("#explore");
  await p.click('#tabs button:text-is("Images")');
  assert.equal(await p.locator("#examples img").count(), 3);
  await p.click("#startTour");
  await p.locator("article").first().dragTo(p.locator('[data-page="2"]'));
  assert.match(await p.locator("#toast").innerText(), /Moved/);
  await p.click('[data-page="2"]');
  const download = p.waitForEvent("download");
  await p.click("[data-act=share]");
  await p.click("[data-act=downloadCollection]");
  assert.match((await download).suggestedFilename(), /html$/);
  await p.click("[data-act=new]");
  await p.fill("[name=url]", "https://example.org/reading-guide");
  await p.click("summary");
  await p.fill("[name=due]", "2020-01-01");
  await p.click("form .primary");
  await p.click("[data-page=Dashboard]");
  assert.match(await p.locator("#reminders").innerText(), /Due now/);
  await p.fill("#query", "learning");
  await p.waitForFunction(() =>
    document.querySelector("#grid").innerText.includes("reading guide"),
  );
  await p.click("[data-act=new]");
  await p.fill(
    "[name=url]",
    "https://example.org/reading-guide?utm_source=feed",
  );
  await p.click("form .primary");
  assert.match(await p.locator(".error").innerText(), /already saved/);
  await p.click("[data-act=close]");
  const data = await p.evaluate(() => localStorage.getItem("keeply-v1"));
  const d = parseLibrary(data);
  d.items[0].url = "javascript:void(0)";
  assert.throws(() => parseLibrary(JSON.stringify(d)));
  assert.deepEqual(errors, []);
  console.log("Feature checks passed");
} finally {
  await b.close();
}
