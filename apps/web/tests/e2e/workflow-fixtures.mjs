import { appUrl } from "./helpers.mjs";

const fixtureKey = "recall-e2e-desktop-snapshot";

export async function installDesktopWorkspace(
  page,
  initial = { schemaVersion: 1, reviews: 0, reviewEvents: [], areas: [] },
) {
  await page.context().addInitScript(
    ({ origin, key, initial }) => {
      if (location.origin !== origin) return;
      if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(initial));
      const success = (value) => ({ _tag: "Success", value });
      window.recallDesktop = {
        workspace: {
          checkIntegrity: async () => success(undefined),
          read: async () => success(localStorage.getItem(key)),
          write: async (value) => {
            localStorage.setItem(key, value);
            return success(undefined);
          },
          clear: async () => {
            localStorage.removeItem(key);
            return success(undefined);
          },
        },
        auth: {
          getStatus: async () => success({ ownerId: null, email: null }),
          onStateChanged: () => () => {},
        },
        api: { request: async () => success({ status: 503, body: "{}" }) },
      };
    },
    { origin: new URL(appUrl).origin, key: fixtureKey, initial },
  );
}

export async function rawDesktopWorkspace(page, replacement) {
  return page.evaluate(
    ({ key, replacement }) => {
      if (replacement !== undefined) localStorage.setItem(key, replacement);
      return localStorage.getItem(key);
    },
    { key: fixtureKey, replacement },
  );
}

export async function readWorkspace(page) {
  const serialized = await rawDesktopWorkspace(page);
  return serialized === null ? null : JSON.parse(serialized);
}

export async function openLibrary(page, title = "Go programming") {
  await page.getByRole("button", { name: "Home", exact: true }).first().click();
  await page.getByRole("link", { name: title, exact: true }).first().click();
  await page.getByRole("heading", { name: title, exact: true }).waitFor();
}

export async function createArea(page, title = "Go programming") {
  await installDesktopWorkspace(page);
  await page.goto(appUrl);
  await page
    .getByRole("main")
    .getByRole("button", { name: "New subject", exact: true })
    .last()
    .click();
  const dialog = page
    .getByRole("dialog")
    .filter({ has: page.getByRole("heading", { name: "New subject", exact: true }) });
  await dialog.getByLabel("Subject name", { exact: true }).fill(title);
  await dialog.getByRole("button", { name: "Create subject", exact: true }).click();
  await dialog.waitFor({ state: "hidden" });
  await page.getByRole("button", { name: "Finish later", exact: true }).click();
  await openLibrary(page, title);
}

export async function draftCard(page, front, back) {
  await page.getByRole("button", { name: "Add card", exact: true }).first().click();
  const dialog = page.getByRole("dialog", { name: "Add card", exact: true });
  await dialog.getByLabel("Question", { exact: true }).fill(front);
  await dialog.getByLabel("Answer", { exact: true }).fill(back);
  return dialog;
}

export async function addCard(page, front, back) {
  const dialog = await draftCard(page, front, back);
  await dialog.getByRole("button", { name: "Save card", exact: true }).click();
  await dialog.waitFor({ state: "hidden" });
}

export function cardRow(page, front) {
  return page
    .getByRole("row")
    .filter({ has: page.getByRole("button", { name: front, exact: true }) });
}
