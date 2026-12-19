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
        removeBook,
    } = useBooks();
    const {
        detail, showBook, closeBook, startEdit, changeTitle, cancelEdit, saveEdit,
        startDelete, cancelDelete, confirmDelete,
    } = useBookDetail(replaceBook, removeBook);
    const mutationPending = (detail.status === "editing" && detail.saving) ||
        (detail.status === "confirmingDeletion" && detail.deleting);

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
                selectionDisabled={mutationPending}
            />
            <BookDetail
                detail={detail}
                onClose={closeBook}
                onStartEdit={startEdit}
                onTitleChange={changeTitle}
                onCancelEdit={cancelEdit}
                onSaveEdit={saveEdit}
                onStartDelete={startDelete}
                onCancelDelete={cancelDelete}
                onConfirmDelete={confirmDelete}
            />
            </div>
        </>
    );
}
