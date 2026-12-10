import { DatabaseSync } from "node:sqlite";

export type Book = {
    id: number;
    title: string;
};

export class BooksRepository {
    private readonly db: DatabaseSync;

    constructor(path: string) {
        this.db = new DatabaseSync(path);
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS books (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL CHECK (length(trim(title)) > 0)
            ) STRICT
        `);
    }

    list(): Book[] {
        const rows = this.db.prepare("SELECT id, title FROM books ORDER BY id").all();
        return rows.map((row) => ({ id: Number(row.id), title: String(row.title) }));
    }
}
