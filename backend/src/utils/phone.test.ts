import assert from "node:assert/strict";
import test from "node:test";
import { normalizeBrazilianPhone } from "./phone";

test("normalizeBrazilianPhone", async (t) => {
  await t.test("adds Brazil's country code to local numbers", () => {
    assert.equal(normalizeBrazilianPhone("(11) 98765-4321"), "5511987654321");
  });

  await t.test("removes formatting from numbers with the country code", () => {
    assert.equal(normalizeBrazilianPhone("+55 11 98765-4321"), "5511987654321");
    assert.equal(normalizeBrazilianPhone("0055 11 98765-4321"), "5511987654321");
  });

  await t.test("rejects numbers without a valid Brazilian length", () => {
    assert.equal(normalizeBrazilianPhone("12345"), null);
    assert.equal(normalizeBrazilianPhone("+1 212 555 0100"), null);
  });
});
