import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ChatContentError,
  getChatMessageExpirationCutoff,
  normalizeChatContent,
} from "./chatUtils";

describe("getChatMessageExpirationCutoff", () => {
  it("returns the time exactly 24 hours before the supplied time", () => {
    const now = new Date("2026-12-10T12:00:00.000Z");

    assert.equal(
      getChatMessageExpirationCutoff(now).toISOString(),
      "2026-12-09T12:00:00.000Z",
    );
  });
});

describe("normalizeChatContent", () => {
  it("trims outer whitespace and preserves internal line breaks", () => {
    assert.equal(normalizeChatContent("  aviso\nimportante  "), "aviso\nimportante");
  });

  it("rejects empty and whitespace-only messages", () => {
    assert.throws(() => normalizeChatContent(" \n\t "), ChatContentError);
  });

  it("counts Unicode code points against the 500-character limit", () => {
    assert.equal(normalizeChatContent("😀".repeat(500)), "😀".repeat(500));
    assert.throws(() => normalizeChatContent("😀".repeat(501)), ChatContentError);
  });
});
