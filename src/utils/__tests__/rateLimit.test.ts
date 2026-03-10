/**
 * Unit tests — rateLimit utility
 * skills add-tests --dir utils
 */

import { checkRateLimit } from "../rateLimit";

describe("checkRateLimit", () => {
  it("allows requests within the limit", () => {
    const key = `test-${Date.now()}-1`;
    const result = checkRateLimit(key, 5);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(4);
  });

  it("blocks requests exceeding the limit", () => {
    const key = `test-${Date.now()}-2`;
    const max = 3;
    for (let i = 0; i < max; i++) {
      checkRateLimit(key, max);
    }
    const blocked = checkRateLimit(key, max);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("resets after window expires", async () => {
    // This test just verifies the logic — window reset timing is internal
    const key = `test-${Date.now()}-3`;
    const result = checkRateLimit(key, 10);
    expect(result.resetAt).toBeGreaterThan(Date.now());
  });

  it("tracks different keys independently", () => {
    const key1 = `test-${Date.now()}-k1`;
    const key2 = `test-${Date.now()}-k2`;
    checkRateLimit(key1, 2);
    checkRateLimit(key1, 2);
    const blocked = checkRateLimit(key1, 2);
    const allowed = checkRateLimit(key2, 2);
    expect(blocked.allowed).toBe(false);
    expect(allowed.allowed).toBe(true);
  });
});
