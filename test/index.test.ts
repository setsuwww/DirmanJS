import { describe, expect, it } from "vitest";
import {
  calc,
  format,
  formatMoney,
  percentage,
} from "../src";

describe("format", () => {
  it("formats Indonesian currency prefixes", () => {
    expect(format("Rp", 150000)).toBe("Rp150.000");
  });

  it("supports custom decimal places", () => {
    expect(
      format("$", 1500.5, {
        locale: "en-US",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    ).toBe("$1,500.50");
  });

  it("supports disabled grouping", () => {
    expect(format("", 150000, { useGrouping: false })).toBe("150000");
  });

  it("rejects non-finite numbers", () => {
    expect(() => format("Rp", Infinity)).toThrow(TypeError);
  });
});

describe("percentage", () => {
  it("rounds to zero decimal places", () => {
    expect(percentage("0", 0.2712)).toBe("27%");
  });

  it("supports one decimal place", () => {
    expect(percentage("0.0", 0.2712)).toBe("27,1%");
  });

  it("supports two decimal places", () => {
    expect(percentage("0.00", 0.2712)).toBe("27,12%");
  });

  it("supports custom locale", () => {
    expect(percentage("0.00", 0.2712, { locale: "en-US" })).toBe("27.12%");
  });

  it("rejects invalid patterns", () => {
    expect(() => percentage("0.000x", 0.5)).toThrow(TypeError);
  });
});

describe("formatMoney", () => {
  it("supports currency aliases", () => {
    expect(formatMoney("rp", 150000)).toContain("150.000");
  });

  it("supports ISO currency codes", () => {
    expect(formatMoney("USD", 100)).toContain("100.00");
  });

  it("rejects unknown currencies", () => {
    expect(() => formatMoney("UNKNOWN", 100)).toThrow(RangeError);
  });
});

describe("arithmetic", () => {
  it("adds values", () => {
    expect(calc(100).add(20).value()).toBe(120);
  });

  it("subtracts values", () => {
    expect(calc(100).subtract(20).value()).toBe(80);
  });

  it("multiplies values", () => {
    expect(calc(100).multiply(2).value()).toBe(200);
  });

  it("divides values", () => {
    expect(calc(100).divide(2).value()).toBe(50);
  });

  it("supports chained operations", () => {
    const result = calc(100)
      .add(20)
      .subtract(10)
      .multiply(2)
      .divide(2)
      .value();

    expect(result).toBe(110);
  });

  it("supports long calculation chains", () => {
    const result = calc(1000)
      .subtract(100)
      .multiply(3)
      .add(200)
      .divide(2)
      .value();

    expect(result).toBe(1450);
  });

  it("does not mutate previous calculations", () => {
    const original = calc(100);
    const updated = original.add(50);

    expect(original.value()).toBe(100);
    expect(updated.value()).toBe(150);
  });

  it("rejects division by zero", () => {
    expect(() => calc(100).divide(0)).toThrow(RangeError);
  });

  it("rejects non-finite initial values", () => {
    expect(() => calc(Infinity)).toThrow(TypeError);
  });

  it("rejects non-finite operation values", () => {
    expect(() => calc(100).add(NaN)).toThrow(TypeError);
  });

  it("rejects overflow results", () => {
    expect(() => calc(Number.MAX_VALUE).multiply(2)).toThrow(TypeError);
  });
});
