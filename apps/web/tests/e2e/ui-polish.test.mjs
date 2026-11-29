import assert from "node:assert/strict";
import { expectVisible, storyUrl, test, withBrowser } from "./helpers.mjs";

for (const story of ["very-long-answer", "native"]) {
  test(`ratings stay reachable while reading a long answer in ${story}`, async (t) => {
    await withBrowser(
      t,
      async ({ page }) => {
        await page.goto(storyUrl(`review-study-layout--${story}`));
        await page.addStyleTag({ content: "html { font-size: 125% }" });
        const rating = page.getByRole("button", { name: /^Good/ });
        await expectVisible(rating);
        const start = await rating.boundingBox();
        assert.ok(start && start.y >= 0 && start.y + start.height <= 844);

        const finalLine = await page
          .getByText("Finally, verify that walking the list visits each node exactly once.", {
            exact: false,
          })
          .last()
          .evaluate((element) => {
            const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
              const offset = node.textContent.indexOf("Finally, verify");
              if (offset < 0) continue;
              const range = document.createRange();
              range.setStart(node, offset);
              range.setEnd(node, node.length);
              const end = range.getBoundingClientRect().bottom;
              let scroller = element.parentElement;
              while (scroller && !["auto", "scroll"].includes(getComputedStyle(scroller).overflowY))
                scroller = scroller.parentElement;
              if (scroller) {
                const before = scroller.scrollTop;
                scroller.scrollTop = scroller.scrollHeight;
                return end - (scroller.scrollTop - before);
              }
              window.scrollTo(0, document.documentElement.scrollHeight);
              return range.getBoundingClientRect().bottom;
            }
            return Infinity;
          });
        const end = await rating.boundingBox();
        assert.ok(end && finalLine > 0 && finalLine <= end.y);
        await rating.click();
        await expectVisible(page.getByText("Selected rating: good"));
      },
      { viewport: { width: 390, height: 844 } },
    );
  });
}

test("search filter accepts keyboard input without opening a result", async (t) => {
  await withBrowser(t, async ({ page }) => {
    await page.goto(storyUrl("workspace-search--across-everything"));
    const filter = page.getByRole("combobox", { name: "Filter results" });
    await expectVisible(filter);
    await filter.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("option", { name: "Card", exact: true }).click();
    assert.equal(await page.getByText(/^Opened /).count(), 0);
    assert.equal(await filter.innerText(), "Card");
    const help = page.getByRole("button", { name: "Search help" });
    assert.equal(await help.getAttribute("aria-expanded"), "false");
    await help.click();
    await expectVisible(page.getByText(/Examples: tag:biology/));
  });
});
