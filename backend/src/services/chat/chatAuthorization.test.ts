import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canAccessStaffChat } from "./chatAuthorization";

describe("canAccessStaffChat", () => {
  it("allows ADMIN on web and mobile", () => {
    assert.equal(canAccessStaffChat("ADMIN", "WEB"), true);
    assert.equal(canAccessStaffChat("ADMIN", "MOBILE"), true);
  });

  it("allows STAFF only on mobile", () => {
    assert.equal(canAccessStaffChat("STAFF", "MOBILE"), true);
    assert.equal(canAccessStaffChat("STAFF", "WEB"), false);
  });
});
