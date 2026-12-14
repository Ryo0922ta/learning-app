import { describe, expect, test } from "vitest";
import { createBookSchema } from "../../src/schemas/requests/createBooks.schema.ts";

describe("本の登録入力", () => {
    describe("正常系", () => {
        test("有効なタイトルは前後の空白を残す", () => {
            const input = { title: " 読書ノート　" };

            expect(createBookSchema.parse(input)).toEqual(input);
        });
    });

    describe("異常系", () => {
        test.each([
            { label: "省略", input: {} },
            { label: "数値", input: { title: 123 } },
            { label: "空文字", input: { title: "" } },
            { label: "半角スペース", input: { title: " " } },
            { label: "全角スペース", input: { title: "　" } },
        ])("タイトルが「$label」の場合は検証に失敗する", ({ input }) => {
            expect(createBookSchema.safeParse(input).success).toBe(false);
        });
    });
});
