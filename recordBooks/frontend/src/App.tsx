import { Books } from "./features/books/components/Books";

export function App() {
    return (
        <main className="library">
            <h1>読書記録</h1>
            <Books />
        </main>
    );
}
