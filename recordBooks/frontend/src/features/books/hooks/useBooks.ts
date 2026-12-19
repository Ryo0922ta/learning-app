import { useEffect, useState } from "react";
import { createBook, fetchBooks } from "../api/books.api";
import type { Book } from "../types/books.type";

export function useBooks() {
    const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [title, setTitle] = useState("");
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadBooks() {
            try {
                const records = await fetchBooks(controller.signal);
                if (!controller.signal.aborted) {
                    setBooks(records);
                }
            } catch {
                if (!controller.signal.aborted) {
                    setError("読書記録を読み込めませんでした。");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        void loadBooks();
        return () => controller.abort();
    }, []);

    async function handleSubmit() {
        if (loading || saving) return;

        setSaving(true);
        setSaveError("");
        try {
            const result = await createBook(title);
            if ("message" in result) {
                setSaveError(result.message);
                return;
            }

            setBooks((currentBooks) => [...currentBooks, result.book]);
            setTitle("");
        } catch {
            setSaveError("本を保存できませんでした。");
        } finally {
            setSaving(false);
        }
    }

    function replaceBook(book: Book) {
        setBooks((currentBooks) =>
            currentBooks.map((current) => current.id === book.id ? book : current),
        );
    }

    function removeBook(id: number) {
        setBooks((currentBooks) => currentBooks.filter((book) => book.id !== id));
    }

    return { books, loading, error, title, setTitle, saving, saveError, handleSubmit, replaceBook, removeBook };
}
