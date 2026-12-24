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

interface Rational {
  numerator: bigint;
  denominator: bigint;
}

function assertFinite(value: number, name: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number.`);
  }
}

function assertSafeIntegerInput(value: number, name: string): void {
  if (Number.isInteger(value) && !Number.isSafeInteger(value)) {
    throw new RangeError(`${name} exceeds the safe integer range.`);
  }
}

function assertString(value: string, name: string): void {
  if (typeof value !== "string") {
    throw new TypeError(`${name} must be a string.`);
  }
}

function assertOptions<T extends object>(options: T, name: string): void {
  if (
    typeof options !== "object" ||
    options === null ||
    Array.isArray(options)
  ) {
    throw new TypeError(`${name} must be an object.`);
  }
}

function assertLocale(locale: unknown): void {
  if (locale !== undefined && typeof locale !== "string") {
    throw new TypeError("locale must be a string.");
  }
}

function assertFractionDigits(
  value: unknown,
  name: string,
): asserts value is number | undefined {
  if (value === undefined) {
    return;
  }

  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 0 ||
    value > 100
  ) {
    throw new RangeError(`${name} must be an integer between 0 and 100.`);
  }
}

function createNumberFormatter(
  locale: string | undefined,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  return new Intl.NumberFormat(locale ?? "id-ID", options);
}

function greatestCommonDivisor(a: bigint, b: bigint): bigint {
  let left = a < 0n ? -a : a;
  let right = b < 0n ? -b : b;

  while (right !== 0n) {
    const remainder = left % right;
    left = right;
    right = remainder;
  }

  return left;
}

function normalizeRational(
  numerator: bigint,
  denominator: bigint,
): Rational {
  if (denominator === 0n) {
    throw new RangeError("Cannot divide by zero.");
  }

  if (numerator === 0n) {
    return { numerator: 0n, denominator: 1n };
  }

  const sign = denominator < 0n ? -1n : 1n;
  const divisor = greatestCommonDivisor(numerator, denominator);

  return {
    numerator: (numerator / divisor) * sign,
    denominator: (denominator / divisor) * sign,
  };
}

function rationalFromNumber(value: number): Rational {
  assertFinite(value, "value");
  assertSafeIntegerInput(value, "value");

  if (value === 0) {
    return { numerator: 0n, denominator: 1n };
  }

  const source = value.toString();
  const negative = source.startsWith("-");
  const unsigned = negative ? source.slice(1) : source;
  const [coefficient, exponentSource] = unsigned.split("e");
  const exponent = exponentSource === undefined
    ? 0
    : Number(exponentSource);

  const decimalIndex = coefficient.indexOf(".");
  const decimalPlaces = decimalIndex === -1
    ? 0
    : coefficient.length - decimalIndex - 1;

  const digits = coefficient.replace(".", "");
  let numerator = BigInt(digits);
  let denominator = 10n ** BigInt(decimalPlaces);

  if (exponent > 0) {
    numerator *= 10n ** BigInt(exponent);
  } else if (exponent < 0) {
    denominator *= 10n ** BigInt(-exponent);
  }

  if (negative) {
    numerator = -numerator;
  }

  return normalizeRational(numerator, denominator);
}

function rationalToNumber(value: Rational): number {
  if (value.numerator === 0n) {
    return 0;
  }

  const negative = value.numerator < 0n;
  const numerator = negative
    ? -value.numerator
    : value.numerator;
  const denominator = value.denominator;

  const numeratorDigits = numerator.toString().length;
  const denominatorDigits = denominator.toString().length;

  let exponent = numeratorDigits - denominatorDigits;

  if (exponent >= 0) {
    if (numerator < denominator * 10n ** BigInt(exponent)) {
      exponent -= 1;
    }
  } else if (
    numerator * 10n ** BigInt(-exponent) < denominator
  ) {
    exponent -= 1;
  }

  const precision = 17;
  const shift = precision - 1 - exponent;

  const scaledNumerator = shift >= 0
    ? numerator * 10n ** BigInt(shift)
    : numerator;

  const scaledDenominator = shift >= 0
    ? denominator
    : denominator * 10n ** BigInt(-shift);

  let rounded = scaledNumerator / scaledDenominator;
  const remainder = scaledNumerator % scaledDenominator;

  if (remainder * 2n >= scaledDenominator) {
    rounded += 1n;
  }

  const sign = negative ? "-" : "";
  const result = Number(`${sign}${rounded}e${exponent - precision + 1}`);

  if (!Number.isFinite(result)) {
    throw new RangeError("Calculation result exceeds the number range.");
  }

  if (result === 0) {
    throw new RangeError("Calculation result is below the number range.");
  }

  if (Number.isInteger(result) && !Number.isSafeInteger(result)) {
    throw new RangeError("Calculation result exceeds the safe integer range.");
  }

  return result;
}

export function format(
  prefix: string,
  amount: number,
  options: FormatOptions = {},
): string {
  assertString(prefix, "prefix");
  assertFinite(amount, "amount");
  assertOptions(options, "options");

  const {
    locale,
    minimumFractionDigits,
    maximumFractionDigits,
    useGrouping,
  } = options;

  assertLocale(locale);
  assertFractionDigits(minimumFractionDigits, "minimumFractionDigits");
  assertFractionDigits(maximumFractionDigits, "maximumFractionDigits");

  if (useGrouping !== undefined && typeof useGrouping !== "boolean") {
    throw new TypeError("useGrouping must be a boolean.");
  }

  const minimum = minimumFractionDigits ?? 0;
  const maximum = maximumFractionDigits ?? Math.max(3, minimum);

  if (minimum > maximum) {
    throw new RangeError(
      "minimumFractionDigits cannot exceed maximumFractionDigits.",
    );
  }

  const formatted = createNumberFormatter(locale, {
    minimumFractionDigits: minimum,
    maximumFractionDigits: maximum,
    useGrouping: useGrouping ?? true,
  }).format(amount);

  return `${prefix}${formatted}`;
}

export function percentage(
  pattern: string,
  value: number,
  options: PercentageOptions = {},
): string {
  assertString(pattern, "pattern");
  assertFinite(value, "value");
  assertOptions(options, "options");
  assertLocale(options.locale);

  if (!/^0(?:\.0+)?$/.test(pattern)) {
    throw new TypeError(
      'Invalid percentage pattern. Use "0", "0.0", "0.00", etc.',
    );
  }

  const decimalPlaces = pattern.includes(".")
    ? pattern.length - pattern.indexOf(".") - 1
    : 0;

  assertFractionDigits(decimalPlaces, "percentage decimal places");

  const percentageValue = value * 100;
  assertFinite(percentageValue, "percentage result");

  const formatted = createNumberFormatter(options.locale, {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(percentageValue);

  return `${formatted}%`;
}

export function formatMoney(currency: string, amount: number): string {
  assertString(currency, "currency");
  assertFinite(amount, "amount");

  const definition = resolveCurrency(currency);

  if (!definition) {
    throw new RangeError(`Unsupported currency: ${currency}`);
  }

  return createNumberFormatter(definition.locale, {
    style: "currency",
    currency: definition.code,
  }).format(amount);
}

class Calculation {
  readonly #numerator: bigint;
  readonly #denominator: bigint;

  private constructor(numerator: bigint, denominator: bigint) {
    const rational = normalizeRational(numerator, denominator);

    this.#numerator = rational.numerator;
    this.#denominator = rational.denominator;

    Object.freeze(this);
  }

  static fromNumber(value: number): Calculation {
    const rational = rationalFromNumber(value);
    return new Calculation(rational.numerator, rational.denominator);
  }

  add(value: number): Calculation {
    const operand = rationalFromNumber(value);

    return new Calculation(
      this.#numerator * operand.denominator +
        operand.numerator * this.#denominator,
      this.#denominator * operand.denominator,
    );
  }

  subtract(value: number): Calculation {
    const operand = rationalFromNumber(value);

    return new Calculation(
      this.#numerator * operand.denominator -
        operand.numerator * this.#denominator,
      this.#denominator * operand.denominator,
    );
  }

  multiply(value: number): Calculation {
    const operand = rationalFromNumber(value);

    return new Calculation(
      this.#numerator * operand.numerator,
      this.#denominator * operand.denominator,
    );
  }

  divide(value: number): Calculation {
    const operand = rationalFromNumber(value);

    if (operand.numerator === 0n) {
      throw new RangeError("Cannot divide by zero.");
    }

    return new Calculation(
      this.#numerator * operand.denominator,
      this.#denominator * operand.numerator,
    );
  }

  value(): number {
    return rationalToNumber({
      numerator: this.#numerator,
      denominator: this.#denominator,
    });
  }
}

export function calc(initial: number): Calculation {
  return Calculation.fromNumber(initial);
}

export { currencies } from "./currencies";
export type { CurrencyDefinition } from "./currencies";
