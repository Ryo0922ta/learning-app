import type { DatabaseSync } from "node:sqlite";
import type { Book } from "../types/books.type.ts";
import { number } from "zod/v3";

export class BooksRepository {
    private readonly db: DatabaseSync;

    constructor(db: DatabaseSync) {
        this.db = db;
    }

    list(): Book[] {
        const rows = this.db
            .prepare("SELECT id, title FROM books ORDER BY id")
            .all();
        return rows.map((row) => ({
            id: Number(row.id),
            title: String(row.title),
        }));
    }
    // undefinedを定義しておくことでjavaのoptionalに近い実装が可能
    select(id: number): Book | undefined {
        //`${}`だと文字列をSQLに対応する文字列として認識してくれない
        // ?のプレースホルダー方式を採用
        const row = this.db
            .prepare("SELECT id, title FROM books WHERE id = ?")
            .get(id);
        // 任意の取得get(),全体はall(),登録,更新、削除は基本は run()

        //早期リターン
        if (row === undefined) {
            return undefined;
        }

        const result = {
            id: Number(row.id),
            title: String(row.title),
        };

        return result;
    }

    insert(title: string): number {
        const insert = this.db.prepare(
            "INSERT INTO books(id, title) VALUES(NULL, ?)",
        );
        const result = insert.run(title);
        //insertの結果
        return Number(result.lastInsertRowid);
    }

    update(id: number, title: string): Book | undefined {
        const update = this.db.prepare(
            "UPDATE books SET title = ?  WHERE id = ? RETURNING id,title",
        );
        const result = update.get(title, id); //RETRUNING だと get
        //早期リターン
        if (result === undefined) {
            return undefined;
        }
        return { id: Number(result.id), title: String(result.title) };
    }

    delete(id: number): number | undefined {
        const statement = this.db.prepare(
            "DELETE FROM books WHERE id = ?",
        );

        const result = statement.run(id);

        //早期リターン
        if (Number(result.changes) === 0) {
            return undefined;
        }

        return Number(result.changes);
    }
}
