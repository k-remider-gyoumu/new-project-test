import { works } from "./works.js";
import { filterWorks, listTags, tagFromSearch } from "./filter.js";
import { startCurtain } from "./curtain.js";
import { startScreens } from "./screen.js";

const filters = document.querySelector("#filters");
const count = document.querySelector("#count");
const list = document.querySelector("#work-list");

const tags = listTags(works);

function element(name, className, text) {
  const node = document.createElement(name);
  node.className = className;
  node.textContent = text;
  return node;
}

function createWork(work) {
  const item = element("li", "work", "");
  const title = element("h3", "work-title", work.url ? "" : work.title);
  if (work.url) {
    const link = element("a", "", work.title);
    link.href = work.url;
    title.append(link);
  }
  item.append(
    element("span", "work-year", work.year),
    title,
    element("p", "work-description", work.description),
    element("p", "work-tags", work.tags.join("、")),
  );
  return item;
}

function render(selected) {
  const visible = filterWorks(works, selected);
  list.replaceChildren(...visible.map(createWork));
  count.textContent = `${visible.length} 件`;
  for (const button of filters.children) {
    button.setAttribute("aria-pressed", String(button.value === (selected ?? "")));
  }
}

function select(tag) {
  const url = new URL(location.href);
  if (tag === null) url.searchParams.delete("tag");
  else url.searchParams.set("tag", tag);
  history.replaceState(null, "", url);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (document.startViewTransition && !still) document.startViewTransition(() => render(tag));
  else render(tag);
}

function createFilter(label, tag) {
  const button = element("button", "filter", label);
  button.type = "button";
  button.value = tag ?? "";
  button.addEventListener("click", () => select(tag));
  return button;
}

filters.append(
  createFilter("すべて", null),
  ...tags.map((tag) => createFilter(tag, tag)),
);
render(tagFromSearch(location.search, tags));
startScreens(document.querySelectorAll(".screen"));
startCurtain(document.querySelector("#hero"));
