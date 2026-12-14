import { z } from "zod";
import type { CheckBookId } from "../../types/books.type.ts";

export const checkBookIdSchema = z.object({
    // 登録には文字列が必要。空白だけのタイトルを弾き、入力された文字列はそのまま使う。
    id: z
        .string()
        .regex(/^[0-9]+$/) //整数のみ
        .transform(Number)
        .refine((id) => Number.isSafeInteger(id) && id > 0),
}) satisfies z.ZodType<CheckBookId>;
