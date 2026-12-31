import assert from "node:assert/strict";
import { test } from "node:test";
import { filterWorks, listTags, tagFromSearch } from "../js/filter.js";

const works = [
  { title: "A", tags: ["Web サイト", "デザイン"] },
  { title: "B", tags: ["アプリ"] },
  { title: "C", tags: ["Web サイト"] },
];

test("タグを重複なしで登場順に返す", () => {
  assert.deepEqual(listTags(works), ["Web サイト", "デザイン", "アプリ"]);
});

test("タグで絞り込み、null ならすべて返す", () => {
  assert.deepEqual(filterWorks(works, "Web サイト").map((w) => w.title), ["A", "C"]);
  assert.equal(filterWorks(works, null).length, 3);
});

test("URL のタグを読み、未指定や存在しないタグは null にする", () => {
  const tags = listTags(works);
  assert.equal(tagFromSearch(`?tag=${encodeURIComponent("Web サイト")}`, tags), "Web サイト");
  assert.equal(tagFromSearch("", tags), null);
  assert.equal(tagFromSearch("?tag=unknown", tags), null);
});
