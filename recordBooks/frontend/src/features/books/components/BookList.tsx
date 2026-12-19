import type { Book } from "../types/books.type";

interface BookListProps {
    books: Book[];
    loading: boolean;
    error: string;
    onSelectBook: (book: Book) => void;
    selectionDisabled: boolean;
}

export function BookList({ books, loading, error, onSelectBook, selectionDisabled }: BookListProps) {
    return (
        <section className="books-list-section" aria-label="本の一覧">
            {error && <p role="alert">{error}</p>}
            {loading && <p role="status">読み込み中…</p>}
            {!loading && books.length === 0 && !error && <p>本はまだ登録されていません。</p>}
            {books.length > 0 && (
                <ul className="book-list">
                    {books.map((book) => (
                        <li key={book.id}>
                            <button
                                className="book-title-button"
                                type="button"
                                disabled={selectionDisabled}
                                onClick={() => onSelectBook(book)}
                            >
                                {book.title}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
