import { DatabaseSync } from "node:sqlite";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect } from "effect";
import type { AnkiExportFailure, AnkiSqliteWriter } from "@recall/application";

export const writeAnkiTestDatabase: AnkiSqliteWriter = (statements) =>
  Effect.tryPromise({
    try: async () => {
      const directory = await mkdtemp(join(tmpdir(), "recall-anki-export-"));
      const path = join(directory, "collection.anki2");
      try {
        const database = new DatabaseSync(path);
        try {
          for (const statement of statements) {
            if (statement.parameters.length === 0) database.exec(statement.sql);
            else database.prepare(statement.sql).run(...statement.parameters);
          }
        } finally {
          database.close();
        }
        return new Uint8Array(await readFile(path));
      } finally {
        await rm(directory, { recursive: true, force: true });
      }
    },
    catch: (): AnkiExportFailure => ({ _tag: "AnkiExportFailure", reason: "database-failed" }),
  });
