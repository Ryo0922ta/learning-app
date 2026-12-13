import type { DatabaseSync } from "node:sqlite";

export function initializeBooksSchema(db: DatabaseSync): void {
    db.exec(`
        CREATE TABLE IF NOT EXISTS books (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL CHECK (length(trim(title, ' ' || char(12288))) > 0)
        ) STRICT
    `);
}
