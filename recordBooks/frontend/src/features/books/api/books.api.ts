import type { Book } from "../types/books.type";

type SaveBookResult = { book: Book } | { message: string };

export async function fetchBooks(signal: AbortSignal): Promise<Book[]> {
    const response = await fetch("/books", { signal });
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
}

export async function fetchBook(id: number, signal: AbortSignal): Promise<Book | null> {
    const response = await fetch(`/books/${id}`, { signal });
    if (response.status === 404) {
        return null;
    }
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
}

export async function createBook(title: string): Promise<SaveBookResult> {
    const response = await fetch("/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
    });

    if (response.status === 400) {
        return { message: await readErrorMessage(response, "タイトルの入力内容を確認してください。") };
    }

    if (response.status !== 201) {
        throw new Error(`HTTP ${response.status}`);
    }

    const book: Book = await response.json();
    return { book };
}

export async function updateBook(id: number, title: string): Promise<SaveBookResult> {
    const response = await fetch(`/books/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
    });

    if (response.status === 400 || response.status === 404) {
        const fallback = response.status === 400
            ? "タイトルの入力内容を確認してください。"
            : "指定された本が見つかりません。";
        return { message: await readErrorMessage(response, fallback) };
    }
    if (response.status !== 200) {
        throw new Error(`HTTP ${response.status}`);
    }

    const book: Book = await response.json();
    return { book };
}

export async function deleteBook(id: number): Promise<{ deleted: true } | { message: string }> {
    const response = await fetch(`/books/${id}`, { method: "DELETE" });

    if (response.status === 400 || response.status === 404) {
        const fallback = response.status === 400
            ? "本のIDを確認してください。"
            : "指定された本が見つかりません。";
        return { message: await readErrorMessage(response, fallback) };
    }
    if (response.status !== 204) {
        throw new Error(`HTTP ${response.status}`);
    }
    return { deleted: true };
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
    const body: unknown = await response.json().catch(() => null);
    if (typeof body === "object" && body !== null &&
        "message" in body && typeof body.message === "string") {
        return body.message;
    }
    return fallback;
}
