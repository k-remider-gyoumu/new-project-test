import assert from "node:assert/strict";
import { test } from "node:test";
import { openAmount } from "../js/curtain.js";

test("スクロールに応じて幕が 0 から 1 まで開く", () => {
  assert.equal(openAmount(-50, 1000), 0);
  assert.equal(openAmount(500, 1000), 0.5);
  assert.equal(openAmount(5000, 1000), 1);
  assert.equal(openAmount(10, 0), 0);
});
