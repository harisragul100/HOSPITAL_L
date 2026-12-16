import { describe, it, expect } from "vitest";
import { isEmail, isPhone, minLength, required } from "../validators";

describe("validators", () => {
  it("isEmail accepts valid and rejects invalid addresses", () => {
    expect(isEmail("a@b.com")).toBe(true);
    expect(isEmail("a@b")).toBe(false);
    expect(isEmail("a b@c.com")).toBe(false);
    expect(isEmail("")).toBe(false);
  });

  it("isPhone needs exactly 10 digits", () => {
    expect(isPhone("9876543210")).toBe(true);
    expect(isPhone("98765")).toBe(false);
    expect(isPhone("98765abcde")).toBe(false);
  });

  it("minLength defaults to 8 characters", () => {
    expect(minLength("12345678")).toBe(true);
    expect(minLength("1234567")).toBe(false);
    expect(minLength("abc", 3)).toBe(true);
  });

  it("required rejects empty, blank and missing values", () => {
    expect(required("x")).toBe(true);
    expect(required("   ")).toBe(false);
    expect(required(undefined)).toBe(false);
    expect(required(null)).toBe(false);
  });
});
