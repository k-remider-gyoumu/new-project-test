import assert from "node:assert/strict";
import { test } from "node:test";
import { noise } from "../js/screen.js";

test("金箔の乱数は 0 以上 1 未満で、同じ位置なら同じ値になる", () => {
  for (let i = 0; i < 100; i += 1) {
    const value = noise(i, i * 3);
    assert.ok(value >= 0 && value < 1);
    assert.equal(value, noise(i, i * 3));
  }
});
