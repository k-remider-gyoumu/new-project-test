// 画面に依存しない絞り込みの処理。tests/filter.test.js でテストしています。

/** 使われているタグを、重複なしで登場順に返す。 */
export function listTags(works) {
  return [...new Set(works.flatMap((work) => work.tags))];
}

/** URL の ?tag= を読む。指定がない、または存在しないタグなら null（すべて）。 */
export function tagFromSearch(search, tags) {
  const tag = new URLSearchParams(search).get("tag");
  return tags.includes(tag) ? tag : null;
}

/** 指定したタグを持つ制作物だけを返す。null ならすべて返す。 */
export function filterWorks(works, tag) {
  return tag === null ? works : works.filter((work) => work.tags.includes(tag));
}
