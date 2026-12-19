import type { BookDetailState } from "../hooks/useBookDetail";

interface BookDetailProps {
    detail: BookDetailState;
    onClose: () => void;
    onStartEdit: () => void;
    onTitleChange: (title: string) => void;
    onCancelEdit: () => void;
    onSaveEdit: () => void;
}

export function BookDetail({
    detail, onClose, onStartEdit, onTitleChange, onCancelEdit, onSaveEdit,
}: BookDetailProps) {
    if (detail.status === "closed") return null;
    const saving = detail.status === "editing" && detail.saving;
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
                <button type="button" onClick={onClose} disabled={saving}>閉じる</button>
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
        </section>
    );
}
