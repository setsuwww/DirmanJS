import { describe, expect, it } from "vitest";
import {
  calc,
  currencies,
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

  it("supports minimum fraction digits above the default maximum", () => {
    expect(
      format("", 1, {
        minimumFractionDigits: 5,
      }),
    ).toBe("1,00000");
  });

  it("rejects non-finite amounts", () => {
    expect(() => format("Rp", Infinity)).toThrow(TypeError);
    expect(() => format("Rp", NaN)).toThrow(TypeError);
  });

  it("rejects invalid prefixes", () => {
    expect(() => format(123 as unknown as string, 100)).toThrow(TypeError);
  });

  it("rejects invalid options", () => {
    expect(() => format("Rp", 100, null as never)).toThrow(TypeError);
    expect(() => format("Rp", 100, [] as never)).toThrow(TypeError);
  });

  it("rejects invalid fraction digits", () => {
    expect(() =>
      format("Rp", 100, { minimumFractionDigits: -1 }),
    ).toThrow(RangeError);

    expect(() =>
      format("Rp", 100, { maximumFractionDigits: 101 }),
    ).toThrow(RangeError);

    expect(() =>
      format("Rp", 100, {
        minimumFractionDigits: 3,
        maximumFractionDigits: 2,
      }),
    ).toThrow(RangeError);
  });

  it("rejects invalid grouping options", () => {
    expect(() =>
      format("Rp", 100, { useGrouping: "yes" as never }),
    ).toThrow(TypeError);
  });

  it("rejects invalid locales", () => {
    expect(() => format("Rp", 100, { locale: "invalid_locale" })).toThrow(
      RangeError,
    );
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
    expect(() => percentage("", 0.5)).toThrow(TypeError);
  });

  it("rejects non-finite values", () => {
    expect(() => percentage("0.00", Infinity)).toThrow(TypeError);
  });

  it("rejects percentage overflow", () => {
    expect(() => percentage("0", Number.MAX_VALUE)).toThrow(TypeError);
  });

  it("rejects invalid options", () => {
    expect(() => percentage("0", 0.5, null as never)).toThrow(TypeError);
  });
});

describe("formatMoney", () => {
  it("supports currency aliases", () => {
    expect(formatMoney("rp", 150000)).toContain("150.000");
  });

  it("supports ISO currency codes", () => {
    expect(formatMoney("USD", 100)).toContain("100.00");
  });

  it("ignores surrounding whitespace", () => {
    expect(formatMoney(" USD ", 100)).toContain("100.00");
  });

  it("rejects unknown currencies", () => {
    expect(() => formatMoney("UNKNOWN", 100)).toThrow(RangeError);
    expect(() => formatMoney("", 100)).toThrow(RangeError);
  });

  it("rejects invalid currency input", () => {
    expect(() => formatMoney(123 as never, 100)).toThrow(TypeError);
  });

  it("rejects non-finite amounts", () => {
    expect(() => formatMoney("USD", NaN)).toThrow(TypeError);
  });
});

describe("currencies", () => {
  it("exposes immutable currency definitions", () => {
    expect(Object.isFrozen(currencies)).toBe(true);
    expect(Object.isFrozen(currencies.IDR)).toBe(true);
    expect(Object.isFrozen(currencies.IDR.aliases)).toBe(true);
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

  it("eliminates floating-point drift when adding decimals", () => {
    expect(calc(0.1).add(0.2).value()).toBe(0.3);
  });

  it("preserves decimal precision when subtracting", () => {
    expect(calc(0.3).subtract(0.1).value()).toBe(0.2);
  });

  it("preserves decimal precision when multiplying", () => {
    expect(calc(0.1).multiply(0.2).value()).toBe(0.02);
  });

  it("preserves precision across division and multiplication", () => {
    expect(calc(1).divide(3).multiply(3).value()).toBe(1);
    expect(calc(10).divide(3).multiply(3).value()).toBe(10);
  });

  it("preserves precision across long calculation chains", () => {
    const result = calc(0.1)
      .add(0.2)
      .multiply(10)
      .divide(3)
      .value();

    expect(result).toBe(1);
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

  it("keeps calculation instances immutable", () => {
    const calculation = calc(100);

    expect(Object.isFrozen(calculation)).toBe(true);
  });

  it("rejects division by zero", () => {
    expect(() => calc(100).divide(0)).toThrow(RangeError);
    expect(() => calc(100).divide(-0)).toThrow(RangeError);
  });

  it("rejects non-finite initial values", () => {
    expect(() => calc(Infinity)).toThrow(TypeError);
    expect(() => calc(NaN)).toThrow(TypeError);
  });

  it("rejects non-finite operation values", () => {
    expect(() => calc(100).add(NaN)).toThrow(TypeError);
    expect(() => calc(100).subtract(Infinity)).toThrow(TypeError);
  });

  it("rejects non-number runtime inputs", () => {
    expect(() => calc("100" as never)).toThrow(TypeError);
    expect(() => calc(100).add("20" as never)).toThrow(TypeError);
    expect(() => calc(null as never)).toThrow(TypeError);
    expect(() => calc(undefined as never)).toThrow(TypeError);
  });

  it("rejects unsafe integer inputs", () => {
    expect(() => calc(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError);
    expect(() => calc(1e16)).toThrow(RangeError);
  });

  it("rejects unsafe integer results", () => {
    expect(() =>
      calc(Number.MAX_SAFE_INTEGER).add(1).value(),
    ).toThrow(RangeError);
  });

  it("rejects results outside the number range", () => {
    expect(() => calc(Number.MAX_VALUE).multiply(2).value()).toThrow(
      RangeError,
    );
  });

  it("rejects results below the number range", () => {
    expect(() => calc(1e-300).divide(1e100).value()).toThrow(
      RangeError,
    );
  });

  it("supports large safe integer calculations", () => {
    expect(calc(1_000_000_000_000).add(500_000_000_000).value()).toBe(
      1_500_000_000_000,
    );
  });

  it("supports negative decimal calculations", () => {
    expect(calc(-0.1).add(-0.2).value()).toBe(-0.3);
    expect(calc(-0.3).subtract(-0.1).value()).toBe(-0.2);
  });

  it("supports zero calculations", () => {
    expect(calc(0).add(0).value()).toBe(0);
    expect(calc(0.1).subtract(0.1).value()).toBe(0);
  });
});
