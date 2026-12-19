import { useEffect, useRef, useState } from "react";
import { fetchBook, updateBook } from "../api/books.api";
import type { Book } from "../types/books.type";

const loadingDelayMs = 10_000;

export type BookDetailState =
    | { status: "closed" }
    | { status: "loading"; book: Book; showLoading: boolean }
    | { status: "loaded"; book: Book }
    | { status: "editing"; book: Book; title: string; saving: boolean; message: string }
    | { status: "error"; message: string };

export function useBookDetail(onUpdated: (book: Book) => void) {
    const [detail, setDetail] = useState<BookDetailState>({ status: "closed" });
    const activeRequest = useRef<AbortController | null>(null);
    const savingEdit = useRef(false);

    useEffect(() => () => activeRequest.current?.abort(), []);

    async function showBook(selectedBook: Book) {
        if (savingEdit.current) return;
        activeRequest.current?.abort();
        const controller = new AbortController();
        activeRequest.current = controller;
        setDetail({ status: "loading", book: selectedBook, showLoading: false });

        const loadingTimer = setTimeout(() => {
            if (!controller.signal.aborted) {
                setDetail({ status: "loading", book: selectedBook, showLoading: true });
            }
        }, loadingDelayMs);

        try {
            const book = await fetchBook(selectedBook.id, controller.signal);
            // 別の本を選んだ後や詳細を閉じた後は、以前の結果を反映しない。
            if (controller.signal.aborted) return;

            if (book === null) {
                setDetail({ status: "error", message: "指定された本が見つかりません。" });
                return;
            }
            setDetail({ status: "loaded", book });
        } catch {
            if (!controller.signal.aborted) {
                setDetail({ status: "error", message: "本の詳細を読み込めませんでした。" });
            }
        } finally {
            clearTimeout(loadingTimer);
        }
    }

    function closeBook() {
        if (savingEdit.current) return;
        activeRequest.current?.abort();
        activeRequest.current = null;
        setDetail({ status: "closed" });
    }

    function startEdit() {
        if (detail.status !== "loaded") return;
        setDetail({
            status: "editing",
            book: detail.book,
            title: detail.book.title,
            saving: false,
            message: "",
        });
    }

    function changeTitle(title: string) {
        setDetail((current) => current.status === "editing" && !current.saving
            ? { ...current, title }
            : current);
    }

    function cancelEdit() {
        if (detail.status !== "editing" || savingEdit.current) return;
        setDetail({ status: "loaded", book: detail.book });
    }

    async function saveEdit() {
        if (detail.status !== "editing" || savingEdit.current) return;

        savingEdit.current = true;
        setDetail({ ...detail, saving: true, message: "" });

        try {
            const result = await updateBook(detail.book.id, detail.title);
            if ("message" in result) {
                setDetail({ ...detail, saving: false, message: result.message });
                return;
            }

            onUpdated(result.book);
            setDetail({ status: "loaded", book: result.book });
        } catch {
            setDetail({ ...detail, saving: false, message: "本を保存できませんでした。" });
        } finally {
            savingEdit.current = false;
        }
    }

    return { detail, showBook, closeBook, startEdit, changeTitle, cancelEdit, saveEdit };
}
