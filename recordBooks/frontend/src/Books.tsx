import { useEffect, useState } from "react";

type Book = {
    id: number;
    title: string;
};

export function Books() {
    const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadBooks() {
            try {
                const response = await fetch("/books", { signal: controller.signal });
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                const records: Book[] = await response.json();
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

    return (
        <section aria-label="本の一覧">
            {error && <p role="alert">{error}</p>}
            {loading && <p role="status">読み込み中…</p>}
            {!loading && books.length === 0 && !error && <p>本はまだ登録されていません。</p>}
            {books.length > 0 && (
                <ul className="book-list">
                    {books.map((book) => <li key={book.id}>{book.title}</li>)}
                </ul>
            )}
        </section>
    );
}
