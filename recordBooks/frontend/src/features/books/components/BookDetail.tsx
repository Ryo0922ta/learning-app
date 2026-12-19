import type { BookDetailState } from "../hooks/useBookDetail";

interface BookDetailProps {
    detail: BookDetailState;
    onClose: () => void;
    onStartEdit: () => void;
    onTitleChange: (title: string) => void;
    onCancelEdit: () => void;
    onSaveEdit: () => void;
    onStartDelete: () => void;
    onCancelDelete: () => void;
    onConfirmDelete: () => void;
}

export function BookDetail({
    detail, onClose, onStartEdit, onTitleChange, onCancelEdit, onSaveEdit,
    onStartDelete, onCancelDelete, onConfirmDelete,
}: BookDetailProps) {
    if (detail.status === "closed") return null;
    const saving = detail.status === "editing" && detail.saving;
    const deleting = detail.status === "confirmingDeletion" && detail.deleting;
    const displayedBook = detail.status === "loaded" || detail.status === "loading"
        ? detail.book
        : undefined;

    return (
        <section className="book-detail" aria-labelledby="book-detail-heading">
            <div className="book-actions">
                <h2 id="book-detail-heading">本の詳細</h2>
                {displayedBook && (
                    <button type="button" onClick={onStartEdit} disabled={detail.status === "loading"}>編集</button>
                )}
                {displayedBook && (
                    <button type="button" onClick={onStartDelete} disabled={detail.status === "loading"}>削除</button>
                )}
                <button type="button" onClick={onClose} disabled={saving || deleting}>閉じる</button>
            </div>
            {detail.status === "loading" && detail.showLoading && <p role="status">詳細を読み込み中…</p>}
            {detail.status === "error" && <p role="alert">{detail.message}</p>}
            {displayedBook && (
                <dl>
                    <dt>タイトル</dt>
                    <dd>{displayedBook.title}</dd>
                </dl>
            )}
            {detail.status === "editing" && (
                <form
                    className="book-edit-form"
                    aria-label="本の編集"
                    onSubmit={(event) => {
                        event.preventDefault();
                        onSaveEdit();
                    }}
                >
                    <label htmlFor="book-edit-title">タイトル</label>
                    <div className="book-actions">
                        <input
                            id="book-edit-title"
                            name="title"
                            value={detail.title}
                            onChange={(event) => onTitleChange(event.target.value)}
                            disabled={saving}
                            aria-describedby={detail.message ? "book-edit-error" : undefined}
                        />
                        <button type="submit" disabled={saving}>
                            {saving ? "保存中…" : "保存"}
                        </button>
                        <button type="button" onClick={onCancelEdit} disabled={saving}>キャンセル</button>
                    </div>
                    {detail.message && <p id="book-edit-error" role="alert">{detail.message}</p>}
                </form>
            )}
            {detail.status === "confirmingDeletion" && (
                <div className="book-delete-confirm" role="group" aria-label="削除確認">
                    <p>「{detail.book.title}」を削除しますか？</p>
                    <div className="book-actions">
                        <button className="book-delete-button" type="button" onClick={onConfirmDelete} disabled={deleting}>
                            {deleting ? "削除中…" : "削除する"}
                        </button>
                        <button type="button" onClick={onCancelDelete} disabled={deleting}>キャンセル</button>
                    </div>
                    {detail.message && <p role="alert">{detail.message}</p>}
                </div>
            )}
        </section>
    );
}
