export interface CurrencyDefinition {
  readonly code: string;
  readonly locale: string;
  readonly aliases: readonly string[];
}

export const currencies: Readonly<Record<string, CurrencyDefinition>> =
  Object.freeze({
    IDR: Object.freeze({
      code: "IDR",
      locale: "id-ID",
      aliases: Object.freeze(["rp", "rupiah"]),
    }),
    JPY: Object.freeze({
      code: "JPY",
      locale: "ja-JP",
      aliases: Object.freeze(["yen"]),
    }),
    KRW: Object.freeze({
      code: "KRW",
      locale: "ko-KR",
      aliases: Object.freeze(["won"]),
    }),
    SGD: Object.freeze({
      code: "SGD",
      locale: "en-SG",
      aliases: Object.freeze(["sgd"]),
    }),
    MYR: Object.freeze({
      code: "MYR",
      locale: "ms-MY",
      aliases: Object.freeze(["rm", "ringgit"]),
    }),
    EUR: Object.freeze({
      code: "EUR",
      locale: "de-DE",
      aliases: Object.freeze(["euro"]),
    }),
    GBP: Object.freeze({
      code: "GBP",
      locale: "en-GB",
      aliases: Object.freeze(["pound"]),
    }),
    CHF: Object.freeze({
      code: "CHF",
      locale: "de-CH",
      aliases: Object.freeze(["franc"]),
    }),
    USD: Object.freeze({
      code: "USD",
      locale: "en-US",
      aliases: Object.freeze(["dollar"]),
    }),
  });

export function resolveCurrency(
  input: string,
): CurrencyDefinition | undefined {
  if (typeof input !== "string") {
    return undefined;
  }

  const normalized = input.trim().toLowerCase();

  if (!normalized) {
    return undefined;
  }

  return Object.values(currencies).find(
    (currency) =>
      currency.code.toLowerCase() === normalized ||
      currency.aliases.includes(normalized),
  );
}
