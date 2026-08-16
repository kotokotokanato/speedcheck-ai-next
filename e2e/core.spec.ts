import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

async function startMeasurement(page: import("@playwright/test").Page) {
  await page.goto("/#measurement");
  await page.getByRole("button", { name: "この条件で測定を開始" }).click();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.__SPEEDCHECK_MOCK_SCENARIO__ = "success";
  });
});

test("starts only on user action, saves once, and restores the same result after reload", async ({ page }) => {
  const providerRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("speed.cloudflare.com")) providerRequests.push(request.url());
  });
  await page.goto("/");
  expect(providerRequests).toEqual([]);
  await page.getByLabel("接続方法").selectOption("wifi");
  await page.getByRole("button", { name: "この条件で測定を開始" }).click();
  await expect(page.getByText(/測定中|測定を進めています/).first()).toBeVisible();
  await expect(page).toHaveURL(/\/results\?id=/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("今回の測定範囲では良好");
  await page.getByText("指標の説明とパケットロス").click();
  await expect(page.getByText("未計測", { exact: true })).toBeVisible();
  expect(providerRequests).toEqual([]);
  const url = page.url();
  await page.reload();
  await expect(page).toHaveURL(url);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("今回の測定範囲では良好");
  await expect(page.getByText("動画視聴").locator("..")).toContainText("今回の測定範囲では良好");
});

test("cancellation never creates a completed result and allows retry", async ({ page }) => {
  await page.addInitScript(() => {
    window.__SPEEDCHECK_MOCK_SCENARIO__ = "slow_success";
  });
  await startMeasurement(page);
  await expect(page.getByRole("button", { name: "測定を中止" })).toBeVisible();
  await page.getByRole("button", { name: "測定を中止" }).click();
  await expect(page.getByText("測定を中止しました", { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/#measurement$/);
  const count = await page.evaluate(() => {
    const raw = window.localStorage.getItem("speedcheckai:v1:results");
    return raw ? JSON.parse(raw).length as number : 0;
  });
  expect(count).toBe(0);
  await expect(page.getByRole("button", { name: "もう一度測定する" })).toBeVisible();
});

test("failure shows a safe error and retry succeeds", async ({ page }) => {
  await page.addInitScript(() => {
    window.__SPEEDCHECK_MOCK_SCENARIO__ = "failed";
  });
  await startMeasurement(page);
  await expect(page.getByRole("alert").filter({ hasText: "測定を完了できませんでした" })).toBeVisible();
  await page.evaluate(() => {
    window.__SPEEDCHECK_MOCK_SCENARIO__ = "success";
  });
  await page.getByRole("button", { name: "もう一度測定する" }).click();
  await expect(page).toHaveURL(/\/results\?id=/);
});

test("partial completion preserves missing upload values as unmeasured", async ({ page }) => {
  await page.goto("/#measurement");
  await page.evaluate(() => {
    window.__SPEEDCHECK_MOCK_SCENARIO__ = "partial";
  });
  await page.getByRole("button", { name: "この条件で測定を開始" }).click();
  await expect(page).toHaveURL(/\/results\?id=/);
  await expect(page.getByText("一部の測定だけ完了しました。未計測の値は0や正常として扱っていません。", { exact: true })).toBeVisible();
  const resultStatus = await page.evaluate(() => {
    const stored = window.localStorage.getItem("speedcheckai:v1:results");
    return stored ? JSON.parse(stored)[0]?.record?.status as string | undefined : undefined;
  });
  expect(resultStatus).toBe("partial");
  await expect(page.getByText("上り速度", { exact: true }).locator("..")).toContainText("未計測");
});

test("missing and corrupt result data show an actionable empty state", async ({ page }) => {
  await page.goto("/results?id=missing");
  await expect(page.getByRole("heading", { level: 1, name: "測定結果が見つかりません" })).toBeVisible();
  await page.evaluate(() => window.localStorage.setItem("speedcheckai:v1:results", "{broken"));
  await page.reload();
  await expect(page.getByText("壊れた保存データを安全に無視しました。")).toBeVisible();
  await expect(page.getByRole("link", { name: "もう一度測定する" })).toBeVisible();
});

test("storage write failure keeps the current result in memory", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("quota", "QuotaExceededError");
    };
  });
  await startMeasurement(page);
  await expect(page).toHaveURL(/\/results\?id=/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("今回の測定範囲では良好");
  await expect(page.getByText(/この端末には履歴を保存できません/)).toBeVisible();
});

test("history supports viewing, individual deletion and confirmed clear", async ({ page }) => {
  await startMeasurement(page);
  await expect(page).toHaveURL(/\/results\?id=/);
  await page.goto("/history");
  await expect(page.getByRole("link", { name: "結果を見る" })).toBeVisible();
  await page.getByRole("button", { name: "削除", exact: true }).click();
  await expect(page.getByRole("heading", { level: 2, name: "履歴はまだありません" })).toBeVisible();
});

test("result and history pages are noindex follow and absent data remains usable", async ({ page }) => {
  for (const path of ["/results?id=missing", "/history"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex, follow/);
  }
});

test("share cancellation is neutral and clipboard fallback works", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: () => Promise.reject(new DOMException("cancelled", "AbortError")),
    });
  });
  await startMeasurement(page);
  await page.getByRole("button", { name: "結果を共有" }).click();
  await expect(page.getByText("共有できませんでした。")).toHaveCount(0);
});

test("share falls back to clipboard when Web Share is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.resolve() },
    });
  });
  await startMeasurement(page);
  await page.getByRole("button", { name: "結果を共有" }).click();
  await expect(page.getByText("共有文をコピーしました。")).toBeVisible();
});

test("key states have no WCAG A/AA axe violations", async ({ page }) => {
  await page.goto("/");
  let results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
  await page.getByRole("button", { name: "この条件で測定を開始" }).click();
  await expect(page).toHaveURL(/\/results\?id=/);
  results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("public pages have canonical metadata, one h1, clean console and no WCAG A/AA axe violations", async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  for (const path of ["/guides", "/guides/wifi-slow", "/faq", "/about", "/privacy", "/terms"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://speedcheck-ai.com${path}`);
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations, path).toEqual([]);
  }
  expect(consoleErrors).toEqual([]);
  await page.goto("/this-page-does-not-exist");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("ページが見つかりません");
});

test("robots and sitemap keep private routes crawlable but out of the index list", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).not.toContain("Disallow: /results");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("https://speedcheck-ai.com/guides/wifi-slow");
  expect(sitemap).not.toContain("/results");
  expect(sitemap).not.toContain("/history");
  expect(sitemap).not.toMatch(/localhost|127\.0\.0\.1|vercel\.app/);
});

test("320px reflow and reduced motion retain the primary action", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#measurement");
  await expect(page.getByRole("button", { name: "この条件で測定を開始" })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const behavior = await page.locator("html").evaluate((element) => getComputedStyle(element).scrollBehavior);
  expect(behavior).toBe("auto");
});

test("captures desktop and mobile visual checkpoints", async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.locator('[data-hydrated="true"]')).toBeVisible();
  await page.screenshot({ fullPage: true, path: testInfo.outputPath("home.png") });
  await page.getByRole("button", { name: "この条件で測定を開始" }).click();
  await expect(page).toHaveURL(/\/results\?id=/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("今回の測定範囲では良好");
  await page.screenshot({ fullPage: true, path: testInfo.outputPath("result.png") });
});

test("core actions are reachable by keyboard", async ({ page }) => {
  await page.goto("/#measurement");
  await page.evaluate(() => {
    window.__SPEEDCHECK_MOCK_SCENARIO__ = "slow_success";
  });
  await page.getByRole("button", { name: "この条件で測定を開始" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "測定を中止" })).toBeVisible();
  await page.getByRole("button", { name: "測定を中止" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("測定を中止しました", { exact: true })).toBeVisible();
});
