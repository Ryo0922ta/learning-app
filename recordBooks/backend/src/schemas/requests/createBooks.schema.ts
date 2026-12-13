import { z } from "zod";
import type { CreateBookRequest } from "../../types/books.type.ts";

export const createBookSchema = z.object({
    // 登録には文字列が必要。空白だけのタイトルを弾き、入力された文字列はそのまま使う。
    title: z.string().refine((title) => title.trim() !== ""),
}) satisfies z.ZodType<CreateBookRequest>;
