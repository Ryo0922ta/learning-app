import { useBooks } from "../hooks/useBooks";
import { BookForm } from "./BookForm";
import { BookList } from "./BookList";
import "./Books.css";

export function Books() {
    const {
        books,
        loading,
        error,
        title,
        setTitle,
        saving,
        saveError,
        handleSubmit,
    } = useBooks();

    return (
        <>
            <BookForm
                title={title}
                onTitleChange={setTitle}
                onSubmit={handleSubmit}
                saving={saving}
                submitDisabled={loading || saving}
                error={saveError}
            />
            <BookList books={books} loading={loading} error={error} />
        </>
    );
}
