/**
 * Unit tests — nanoid utility
 */

import { nanoid } from "../nanoid";

describe("nanoid", () => {
  it("returns a 16-character string", () => {
    const id = nanoid();
    expect(id).toHaveLength(16);
  });

  it("returns unique IDs", () => {
    const ids = new Set(Array.from({ length: 100 }, () => nanoid()));
    expect(ids.size).toBe(100);
  });

  it("contains only alphanumeric characters", () => {
    const id = nanoid();
    expect(id).toMatch(/^[a-f0-9]+$/);
  });
});
