import type { Book } from "../types/books.type";

type CreateBookResult = { book: Book } | { message: string };

export async function fetchBooks(signal: AbortSignal): Promise<Book[]> {
    const response = await fetch("/books", { signal });
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
}

export async function createBook(title: string): Promise<CreateBookResult> {
    const response = await fetch("/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
    });

    if (response.status === 400) {
        const body: unknown = await response.json().catch(() => null);
        if (typeof body === "object" && body !== null &&
            "message" in body && typeof body.message === "string") {
            return { message: body.message };
        }
        return { message: "タイトルの入力内容を確認してください。" };
    }

    if (response.status !== 201) {
        throw new Error(`HTTP ${response.status}`);
    }

    const book: Book = await response.json();
    return { book };
}
