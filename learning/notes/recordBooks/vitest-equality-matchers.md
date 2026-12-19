# Vitest の `toBe` と `toEqual` の使い分け

[学びの目次に戻る](../../progressIndex.md)

- `toBe` は `Object.is` で比較する。数値や文字列では値、オブジェクトでは同じ参照を確認する。
- `toEqual` はオブジェクトのプロパティや配列の要素をたどって比較する。同じ内容を持つ別々のオブジェクトでも通る。

```ts
const book = { id: 1, title: "読書ノート" };
const parsed = JSON.parse('{"id":1,"title":"読書ノート"}');

expect(book).toBe(book);
expect(parsed).not.toBe(book);
expect(parsed).toEqual(book);
```

読書記録の更新テストでは、`beforeTitleResponse.json()` が作るオブジェクトと、`repository.select(1)` が DB の行から組み立てるオブジェクトを比較する。ID とタイトルの一致を見るため、本文には `toEqual` を使う。ステータスは数値なので `toBe` で確認できる。

```ts
expect(beforeTitleResponse.status).toBe(200);
expect(await beforeTitleResponse.json()).toEqual(repository.select(1));
```

[読書記録の API 結合テスト](../../../recordBooks/backend/tests/integration/books.route.test.ts) · [Vitest 公式ドキュメント](https://vitest.dev/api/expect.html#tobe)

## 元の値が保持されたことを検証する

空白タイトルを送った更新 API の異常系では、エラー後も登録済みの本のタイトルが `test book1` のまま保持されることを確認する。

```ts
expect("").to.not.equal(repository.select(recordedId)?.title);
```

このアサーションは、空文字と保存済みのタイトルが異なれば通る。

| 保存されたタイトル | アサーションの結果 | 仕様との一致 |
| --- | --- | --- |
| `"test book1"` | 成功 | 一致 |
| `"別のタイトル"` | 成功 | 不一致 |
| `" "` | 成功 | 不一致 |
| `undefined`（本が存在しない） | 成功 | 不一致 |

初期データから期待値を決め、実測値を `expect()` に渡すことで、元の値の保持を保証できる。

```ts
expect(repository.select(recordedId)?.title).toBe("test book1");
```

本全体を検証する場合は `toEqual` も使える。

```ts
expect(repository.select(recordedId)).toEqual({
    id: 1,
    title: "test book1",
});
```

この比較により、タイトルの意図しない変更や対象の本の消失を検出できる。更新正常系においても、変更前後の値の不一致に加え、送信した新しいタイトルとの一致を確認すれば、意図した更新結果を保証できる。

[読書記録の API 結合テスト](../../../recordBooks/backend/tests/integration/books.route.test.ts)

## テスト観点とアサーションが保証する内容を一致させる

### 自分が間違えていた点・気づけていなかったこと

更新 API の正常系で、送信したタイトルが正しく保存されることを確認したかった。最初は更新前後のタイトルが異なり、API の戻り値と DB の保存値が一致すれば、送った値が正しく保存されたことまで証明できると考えていた。

```ts
expect(updated).toEqual(repository.select(recordedId));
```

この比較で保証できるのは、API が返した本と DB から取得した本の一致である。両方が誤った同じタイトルだった場合でも通ることに気づけていなかった。

| 送信したタイトル | API の結果 | DB の保存値 | API と DB の一致 | 期待する動作 |
| --- | --- | --- | --- | --- |
| `更新 books` | `更新 books` | `更新 books` | 成功 | 正しい |
| `更新 books` | `ABC` | `ABC` | 成功 | 誤り |
| `更新 books` | `更新 books` | `ABC` | 失敗 | 誤り |

指摘を受けたとき、`toEqual` の厳密性が足りないと考えて、`toBe` を選ぶべきだと解釈した。しかし toEqual は本の各プロパティの値まで比較できる。今回の問題は比較相手として選んだ値と、保証したいテスト観点が一致していなかったことだった。メンターの最初の説明でも、実際のアサーションが保証する範囲とマッチャーの使い分けが十分に区別されていなかった。

### 気づいたことと次に使う方法

テスト観点を「送信したタイトルが正しく保存されること」と決め、その期待値を送信値 `recordedTitle` から組み立てる。API の戻り値と DB の保存値をそれぞれ確認すれば、誤ったタイトルが両方に入っていても検出できる。

```ts
const expectedBook = { id: recordedId, title: recordedTitle };

expect(updated).toEqual(expectedBook);
expect(repository.select(recordedId)).toEqual(expectedBook);
```

既存の API と DB の比較を活用するなら、送信タイトルとの比較を加えても同じ観点を保証できる。

```ts
expect(updated.title).toBe(recordedTitle);
expect(updated).toEqual(repository.select(recordedId));
```

最新の演習コードでは送信タイトルとの比較を追加した。以前あった DB の保存結果との比較は置き換わっているため、次回は両方の検証を揃える。

今後はアサーションを選ぶ際に、どのような誤った結果でもテストが通り得るかを具体的な値で考える。これにより、テスト観点に対する検証の不足や重複を判断できる。

[読書記録の API 結合テスト](../../../recordBooks/backend/tests/integration/books.route.test.ts)
