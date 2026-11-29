import assert from "node:assert/strict";
import { test, withBrowser, storyUrl, expectVisible } from "./helpers.mjs";

test("clearing tutor history requires confirmation and reports whether it succeeded", async (t) => {
  await withBrowser(t, async ({ page }) => {
    await page.goto(storyUrl("screens-tutor-privacy--confirm-clear"));
    const dialog = page.getByRole("dialog", { name: "Clear tutor history?" });
    await expectVisible(dialog);
    await expectVisible(dialog.getByRole("button", { name: "Cancel", exact: true }));
    await expectVisible(dialog.getByRole("button", { name: "Clear tutor history", exact: true }));
    await page.goto(storyUrl("screens-tutor-privacy--clear-failed"));
    await expectVisible(
      page.getByText("We could not confirm that tutor history was cleared. Try again."),
    );
    assert.equal(
      await dialog.getByRole("button", { name: "Clear tutor history", exact: true }).isEnabled(),
      true,
    );
    await page.goto(storyUrl("screens-tutor-privacy--cleared"));
    await expectVisible(
      page.getByText("Tutor history cleared. Your cards and reviews are still saved."),
    );
  });
});
