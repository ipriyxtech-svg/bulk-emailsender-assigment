import { createRequire } from "module";

const require = createRequire(import.meta.url);

export function getDatabaseInstance(dbPath: string): any {
  try {
    const Database = require("better-sqlite3");
    return new Database(dbPath);
  } catch (e) {
    try {
      const mod = require("bun:sqlite");
      const Database = mod.Database || mod.default || mod;
      return new Database(dbPath);
    } catch (err) {
      throw new Error(`Failed to load SQLite module: ${err}`);
    }
  }
}
