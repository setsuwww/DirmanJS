import { resolveCurrency } from "./currencies";

export interface FormatOptions {
  locale?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  useGrouping?: boolean;
}

export interface PercentageOptions {
  locale?: string;
}

function assertFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number.`);
  }
}

export function format(
  prefix: string,
  amount: number,
  options: FormatOptions = {},
): string {
  assertFinite(amount, "amount");

  const formatted = new Intl.NumberFormat(options.locale ?? "id-ID", {
    minimumFractionDigits: options.minimumFractionDigits ?? 0,
    maximumFractionDigits: options.maximumFractionDigits ?? 3,
    useGrouping: options.useGrouping ?? true,
  }).format(amount);

  return `${prefix}${formatted}`;
}

export function percentage(
  pattern: string,
  value: number,
  options: PercentageOptions = {},
): string {
  assertFinite(value, "value");

  if (!/^0(?:\.0+)?$/.test(pattern)) {
    throw new TypeError(
      'Invalid percentage pattern. Use "0", "0.0", "0.00", etc.',
    );
  }

  const decimalPlaces = pattern.includes(".")
    ? pattern.length - pattern.indexOf(".") - 1
    : 0;

  const formatted = new Intl.NumberFormat(options.locale ?? "id-ID", {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(value * 100);

  return `${formatted}%`;
}

export function formatMoney(currency: string, amount: number): string {
  assertFinite(amount, "amount");

  const definition = resolveCurrency(currency);

  if (!definition) {
    throw new RangeError(`Unsupported currency: ${currency}`);
  }

  return new Intl.NumberFormat(definition.locale, {
    style: "currency",
    currency: definition.code,
  }).format(amount);
}

class Calculation {
  constructor(private readonly result: number) {
    assertFinite(result, "result");
  }

  add(value: number): Calculation {
    assertFinite(value, "value");
    return new Calculation(this.result + value);
  }

  subtract(value: number): Calculation {
    assertFinite(value, "value");
    return new Calculation(this.result - value);
  }

  multiply(value: number): Calculation {
    assertFinite(value, "value");
    return new Calculation(this.result * value);
  }

  divide(value: number): Calculation {
    assertFinite(value, "value");

    if (value === 0) {
      throw new RangeError("Cannot divide by zero.");
    }

    return new Calculation(this.result / value);
  }

  value(): number {
    return this.result;
  }
}

export function calc(initial: number): Calculation {
  return new Calculation(initial);
}

export { currencies } from "./currencies";
export type { CurrencyDefinition } from "./currencies";
