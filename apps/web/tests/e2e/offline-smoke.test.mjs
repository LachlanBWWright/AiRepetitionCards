import assert from "node:assert/strict";
import { appUrl, expectVisible, test, withBrowser } from "./helpers.mjs";

const heading = "Sign in to access your cards";

test("production web shell loads without credentials and survives an offline reload", async (t) => {
  await withBrowser(t, async ({ page, context }) => {
    await page.goto(appUrl);
    await expectVisible(page.getByRole("heading", { name: heading, exact: true }));
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), undefined, {
      timeout: 60_000,
    });
    await context.setOffline(true);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expectVisible(page.getByRole("heading", { name: heading, exact: true }));
    assert.equal(await page.getByRole("button", { name: "New subject", exact: true }).count(), 0);
    assert.equal(await page.getByRole("button", { name: "Add card", exact: true }).count(), 0);
  });
});

test("signed-out web leaves a legacy workspace database untouched", async (t) => {
  await withBrowser(t, async ({ page }) => {
    await page.goto(appUrl);
    await expectVisible(page.getByRole("heading", { name: heading, exact: true }));
    await page.evaluate(async () => {
      await new Promise((resolve, reject) => {
        const request = indexedDB.open("recall-workspace", 1);
        request.onupgradeneeded = () => request.result.createObjectStore("snapshots");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const database = request.result;
          const transaction = database.transaction("snapshots", "readwrite");
          transaction.objectStore("snapshots").put("legacy private bytes", "current");
          transaction.oncomplete = () => {
            database.close();
            resolve();
          };
          transaction.onerror = () => reject(transaction.error);
        };
      });
    });
    await page.reload();
    await expectVisible(page.getByRole("heading", { name: heading, exact: true }));
    const value = await page.evaluate(
      () =>
        new Promise((resolve, reject) => {
          const request = indexedDB.open("recall-workspace", 1);
          request.onerror = () => reject(request.error);
          request.onsuccess = () => {
            const database = request.result;
            const read = database.transaction("snapshots").objectStore("snapshots").get("current");
            read.onsuccess = () => {
              database.close();
              resolve(read.result);
            };
            read.onerror = () => reject(read.error);
          };
        }),
    );
    assert.equal(value, "legacy private bytes");
  });
});
