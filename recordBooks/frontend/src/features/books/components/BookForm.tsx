interface BookFormProps {
    title: string;
    onTitleChange: (title: string) => void;
    onSubmit: () => void;
    saving: boolean;
    submitDisabled: boolean;
    error: string;
}

export function BookForm({
    title,
    onTitleChange,
    onSubmit,
    saving,
    submitDisabled,
    error,
}: BookFormProps) {
    return (
        <form
            className="book-form"
            aria-label="本の登録"
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
            }}
        >
            <label htmlFor="book-title">タイトル</label>
            <div className="book-actions">
                <input
                    id="book-title"
                    name="title"
                    value={title}
                    onChange={(event) => onTitleChange(event.target.value)}
                    disabled={saving}
                    aria-describedby={error ? "book-save-error" : undefined}
                />
                <button type="submit" disabled={submitDisabled}>
                    {saving ? "保存中…" : "保存"}
                </button>
            </div>
            {error && <p id="book-save-error" role="alert">{error}</p>}
        </form>
    );
}
