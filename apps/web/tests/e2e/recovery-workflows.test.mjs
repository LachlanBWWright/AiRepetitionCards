import assert from "node:assert/strict";
import { appUrl, expectVisible, test, withBrowser } from "./helpers.mjs";
import {
  addCard,
  createArea,
  draftCard,
  installDesktopWorkspace,
  rawDesktopWorkspace,
  readWorkspace,
} from "./workflow-fixtures.mjs";

const question = "Which keyword launches a goroutine?";
const answer = "The go keyword launches a concurrent function call.";

for (const [name, raw, notice] of [
  [
    "malformed JSON",
    "{broken persisted workspace",
    "Saved data could not be decoded and has been left untouched.",
  ],
  [
    "future schema",
    JSON.stringify({ schemaVersion: 999, privateMarker: "preserve-me" }),
    "Saved data uses a newer Recall format. It has been left untouched.",
  ],
  [
    "invalid structure",
    JSON.stringify({ schemaVersion: 1, areas: "invalid" }),
    "Saved data could not be decoded and has been left untouched.",
  ],
]) {
  test(`${name} survives desktop recovery and a reload without being replaced`, async (t) => {
    await withBrowser(t, async ({ page }) => {
      await installDesktopWorkspace(page);
      await page.goto(appUrl);
      await rawDesktopWorkspace(page, raw);
      for (let reload = 0; reload < 2; reload++) {
        await page.reload();
        await expectVisible(page.getByText(notice, { exact: true }));
        assert.equal(await rawDesktopWorkspace(page), raw);
        const create = page.getByRole("button", { name: "New subject", exact: true }).first();
        await create.click();
        const editor = page.getByRole("dialog").filter({
          has: page.getByRole("heading", { name: "New subject", exact: true }),
        });
        await editor.getByLabel("Subject name", { exact: true }).fill("Do not overwrite");
        await editor.getByRole("button", { name: "Create subject", exact: true }).click();
        await expectVisible(editor.getByRole("alert"));
        assert.equal(await rawDesktopWorkspace(page), raw);
      }
    });
  });
}

test("invalid image bytes and empty attachments retain the draft and create no card history", async (t) => {
  await withBrowser(t, async ({ page }) => {
    await createArea(page);
    const before = await readWorkspace(page);
    const dialog = await draftCard(page, question, answer);
    await dialog.getByText("Tags, objectives and media", { exact: true }).click();
    const attachment = dialog.getByLabel("Attach image or audio (20 MB max)", { exact: true });
    await attachment.setInputFiles({
      name: "fake.png",
      mimeType: "image/png",
      buffer: Buffer.from("not a PNG image"),
    });
    await page.getByRole("button", { name: "Attach original", exact: true }).click();
    await dialog.getByRole("button", { name: "Save card", exact: true }).click();
    await dialog
      .getByRole("alert")
      .filter({ hasText: "Choose a supported image or audio file. Your draft is preserved." })
      .waitFor();
    assert.deepEqual(await readWorkspace(page), before);
    await attachment.setInputFiles({
      name: "empty.wav",
      mimeType: "audio/wav",
      buffer: Buffer.alloc(0),
    });
    await page.getByRole("button", { name: "Attach original", exact: true }).click();
    await dialog.getByRole("button", { name: "Save card", exact: true }).click();
    await dialog
      .getByRole("alert")
      .filter({ hasText: "Media must be smaller than 20 MB." })
      .waitFor();
    assert.equal(await dialog.getByLabel("Question", { exact: true }).inputValue(), question);
    assert.equal(await dialog.getByLabel("Answer", { exact: true }).inputValue(), answer);
    assert.deepEqual(await readWorkspace(page), before);
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Discard draft", exact: true })
      .click();
    await dialog.waitFor({ state: "hidden" });
    await addCard(page, question, answer);
    const saved = await readWorkspace(page);
    assert.equal(saved.areas[0].cards[0].front, question);
    assert.equal(saved.areas[0].cards[0].media?.length ?? 0, 0);
  });
});
