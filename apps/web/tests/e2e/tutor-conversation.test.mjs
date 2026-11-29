import assert from "node:assert/strict";
import { test, expectVisible, storyUrl, withBrowser } from "./helpers.mjs";

test("tutor automatically resumes messages and drafts without save or research controls", async (t) => {
  await withBrowser(t, async ({ page }) => {
    await page.goto(storyUrl("knowledge-tutor-conversation--default"));
    const input = page.getByRole("textbox", { name: "Tutor message", exact: true });
    await expectVisible(input);
    assert.equal(
      await page.getByText("Keep this conversation on this device", { exact: true }).count(),
      0,
    );
    assert.equal(
      await page.getByRole("button", { name: "Research tools", exact: true }).count(),
      0,
    );
    await input.fill("Explain mitochondria");
    await input.press("Enter");
    await expectVisible(
      page.getByText("Mitochondria generate ATP through cellular respiration.", { exact: true }),
    );
    await input.fill("What happens next?");
    await page.waitForFunction(() =>
      Object.keys(localStorage).some(
        (key) =>
          key.startsWith("recall-tutor-conversation:") &&
          localStorage.getItem(key)?.includes("What happens next?"),
      ),
    );
    await page.reload();
    await expectVisible(
      page.getByText("Mitochondria generate ATP through cellular respiration.", { exact: true }),
    );
    assert.equal(await input.inputValue(), "What happens next?");
    await page.getByRole("button", { name: "Switch account and provider", exact: true }).click();
    await expectVisible(
      page.getByRole("heading", { name: "What would you like to understand?", exact: true }),
    );
    assert.equal(await input.inputValue(), "");
    assert.equal(await page.getByText("Explain mitochondria", { exact: true }).count(), 0);
  });
});

test("a failed tutor turn retries its original message without losing a new draft", async (t) => {
  await withBrowser(t, async ({ page }) => {
    await page.goto(storyUrl("knowledge-tutor-conversation--retry-reply"));
    const input = page.getByRole("textbox", { name: "Tutor message" });
    await page.getByRole("button", { name: "Explain a card" }).click();
    assert.match(await input.inputValue(), /Help me understand this card/);
    await input.fill("Explain mitochondria");
    await input.press("Enter");
    await expectVisible(page.getByText("Waiting for a reply…", { exact: true }));
    const retry = page.getByRole("button", { name: "Retry message" });
    await expectVisible(retry);
    assert.equal(await input.inputValue(), "Explain mitochondria");
    await input.fill("A separate draft");
    await retry.click();
    await expectVisible(
      page.getByText("Mitochondria generate ATP through cellular respiration.", { exact: true }),
    );
    assert.equal(await input.inputValue(), "A separate draft");
    assert.equal(
      await page
        .getByRole("log")
        .getByText(/Explain mitochondria$/)
        .count(),
      1,
    );
    assert.equal(await retry.count(), 0);
  });
});

test("unavailable Tutor opens AI settings from the composer", async (t) => {
  await withBrowser(t, async ({ page }) => {
    await page.goto(storyUrl("screens-recall-dashboard--tutor-conversation"));
    const settings = page.getByRole("button", { name: "AI settings", exact: true });
    await expectVisible(settings);
    await settings.click();
    await expectVisible(page.getByRole("dialog", { name: "Account settings" }));
    await page.keyboard.press("Escape");
    assert.equal(await settings.evaluate((button) => button === document.activeElement), true);
  });
});
