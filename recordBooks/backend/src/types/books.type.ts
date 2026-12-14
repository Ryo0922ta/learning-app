export interface Book {
    id: number;
    title: string;
}

export interface CreateBookRequest {
    title: string;
}

export interface CheckBookId {
    id: number;
}
