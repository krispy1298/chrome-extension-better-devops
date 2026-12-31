import { test as base, expect, chromium } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");

// Azure DevOps needs a login, so the page is served by a route handler on a
// URL the content script matches.
const mockPage = `<!doctype html><html><body>
  <div class="artifact-link"><span class="artifact-link-id">#1234</span></div>
  <div id="title">&lt;img src=x onerror=window.__xss=1&gt;</div>
</body></html>`;

const test = base.extend({
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext("", {
      channel: "chromium",
      args: [`--disable-extensions-except=${dist}`, `--load-extension=${dist}`],
    });
    await context.grantPermissions(["clipboard-read", "clipboard-write"], {
      origin: "https://dev.azure.com",
    });
    await use(context);
    await context.close();
  },
  extensionId: async ({ context }, use) => {
    const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
    await use(new URL(worker.url()).host);
  },
});

const openMockBoard = async (context) => {
  const page = await context.newPage();
  await page.route("https://dev.azure.com/**", (route) =>
    route.fulfill({ contentType: "text/html", body: mockPage }));
  await page.goto("https://dev.azure.com/org/project/_workitems");
  return page;
};

test("options page lists the built-in themes", async ({ context, extensionId }) => {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/src/options.html`);
  await expect(page.locator("#themeSelect option", { hasText: "Nord" })).toHaveCount(1);
});

test("a selected theme is applied to Azure DevOps pages", async ({ context, extensionId }) => {
  const options = await context.newPage();
  await options.goto(`chrome-extension://${extensionId}/src/options.html`);
  await options.locator("#themeSelect").selectOption({ label: "Nord" });
  await expect(options.locator("#activeTheme")).toHaveText("Active: Nord");

  const board = await openMockBoard(context);
  await expect.poll(() => board.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--bab-bg").trim()))
    .not.toBe("");
});

test("custom CSS updates an already open Azure DevOps tab without extra permissions", async ({ context, extensionId }) => {
  const board = await openMockBoard(context);
  const options = await context.newPage();
  await options.goto(`chrome-extension://${extensionId}/src/options.html`);
  await options.locator("#customCss").fill("#title { margin-left: 37px; }");
  await options.locator("#save").click();

  await expect(board.locator("#title")).toHaveCSS("margin-left", "37px");
  const manifest = await options.evaluate(() => chrome.runtime.getManifest());
  expect(manifest.permissions).toEqual(["storage"]);
  expect(manifest.host_permissions).toBeUndefined();
});

test("clicking a work item number copies it and shows the toast as plain text", async ({ context }) => {
  const board = await openMockBoard(context);
  const id = board.locator(".artifact-link-id");
  await expect(id).toHaveAttribute("bab-better-copy-to-clipboard", "true", { timeout: 10_000 });

  await id.click();
  await expect(board.locator(".toast-body")).toHaveText(/Copied 1234 to clipboard/);

  await board.evaluate(() => window.dispatchEvent(new CustomEvent("bab-toast", {
    detail: { text: "<img src=x onerror=window.__xss=1>", type: "danger" },
  })));
  await expect(board.locator(".toast-body").last()).toHaveText("<img src=x onerror=window.__xss=1>");
  expect(await board.evaluate(() => window.__xss)).toBeUndefined();
});
