import { useBookDetail } from "../hooks/useBookDetail";
import { useBooks } from "../hooks/useBooks";
import { BookDetail } from "./BookDetail";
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
        replaceBook,
    } = useBooks();
    const { detail, showBook, closeBook, startEdit, changeTitle, cancelEdit, saveEdit } =
        useBookDetail(replaceBook);
    const savingEdit = detail.status === "editing" && detail.saving;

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
            <div className="book-part-position">
            <BookList
                books={books}
                loading={loading}
                error={error}
                onSelectBook={showBook}
                selectionDisabled={savingEdit}
            />
            <BookDetail
                detail={detail}
                onClose={closeBook}
                onStartEdit={startEdit}
                onTitleChange={changeTitle}
                onCancelEdit={cancelEdit}
                onSaveEdit={saveEdit}
            />
            </div>
        </>
    );
}
