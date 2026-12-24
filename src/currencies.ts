export interface CurrencyDefinition {
  code: string;
  locale: string;
  aliases: readonly string[];
}

export const currencies: Record<string, CurrencyDefinition> = {
  IDR: { code: "IDR", locale: "id-ID", aliases: ["rp", "rupiah"] },
  JPY: { code: "JPY", locale: "ja-JP", aliases: ["yen"] },
  KRW: { code: "KRW", locale: "ko-KR", aliases: ["won"] },
  SGD: { code: "SGD", locale: "en-SG", aliases: ["sgd"] },
  MYR: { code: "MYR", locale: "ms-MY", aliases: ["rm", "ringgit"] },
  EUR: { code: "EUR", locale: "de-DE", aliases: ["euro"] },
  GBP: { code: "GBP", locale: "en-GB", aliases: ["pound"] },
  CHF: { code: "CHF", locale: "de-CH", aliases: ["franc"] },
  USD: { code: "USD", locale: "en-US", aliases: ["dollar"] },
};

export function resolveCurrency(input: string): CurrencyDefinition | undefined {
  const normalized = input.trim().toLowerCase();

  return Object.values(currencies).find(
    (currency) =>
      currency.code.toLowerCase() === normalized ||
      currency.aliases.includes(normalized),
  );
}
