import assert from "node:assert/strict";
import { expectVisible, storyUrl, test, withBrowser } from "./helpers.mjs";

async function selectKind(page, name) {
  await page.getByRole("combobox", { name: "Filter results", exact: true }).click();
  await page.getByRole("option", { name, exact: true }).click();
}

test("workspace search filters indexed cards and notebook content", async (t) => {
  await withBrowser(t, async ({ page }) => {
    await page.goto(storyUrl("workspace-search--across-everything"));
    const results = page.getByRole("listbox", { name: "Suggestions" });
    for (const [kind, match] of [
      ["Card", /membrane/i],
      ["Concept", /Membrane transport/],
      ["Material", /Cell membrane lecture notes/],
      ["Source passage", /Passive transport/],
      ["Tutor discussion", /Does water require ATP/],
      ["Suggestion", /Why is membrane osmosis/],
    ]) {
      await selectKind(page, kind);
      await expectVisible(results.getByRole("option", { name: match }).first());
    }
    await results.getByRole("option", { name: /Why is membrane osmosis/ }).click();
    await expectVisible(page.getByText(/Opened Cell biology · Why is membrane osmosis/));
  });
});

test("workspace search accepts whitespace and literal markup as plain queries", async (t) => {
  await withBrowser(t, async ({ page }) => {
    await page.goto(storyUrl("workspace-search--empty-query"));
    const input = page.getByRole("combobox", { name: "Search library" });
    await input.fill("   ");
    await expectVisible(page.getByText("Find anything in your workspace", { exact: true }));
    await input.fill("<script>globalThis.searchInjected = true</script>");
    await expectVisible(page.getByText("No matching results. Try a different title or topic."));
    assert.equal(await page.evaluate(() => Object.hasOwn(globalThis, "searchInjected")), false);
    await input.fill("water potential gradient");
    await selectKind(page, "Source passage");
    const result = page.getByRole("option", { name: /Passive transport/ });
    await expectVisible(result);
    await result.click();
    await expectVisible(
      page.getByText(/Opened Cell biology · Cell membrane lecture notes · Passive transport/),
    );
  });
});
