# DirmanJS

**Lightweight JavaScript utilities for formatting and readable calculations.**

DirmanJS is a lightweight TypeScript-first utility library with zero runtime dependencies. It provides simple APIs for number formatting, currency formatting, percentages, and chainable arithmetic.

## Features

- **Number Formatting** — Format numbers with custom prefixes, locales, and decimal precision.
- **Currency Formatting** — Format popular currencies using ISO currency codes or aliases.
- **Percentage Formatting** — Convert decimal values into readable percentages.
- **Readable Calculations** — Perform arithmetic through a simple chainable API.
- **TypeScript First** — Built-in TypeScript declarations.
- **Zero Runtime Dependencies** — Powered by native JavaScript APIs.

## Installation

```bash
npm install dirmanjs
```

## Usage

### Number Formatting

```ts
import { format } from "dirmanjs";

format("Rp", 150000);
// Rp150.000

format("$", 1500.5, {
  locale: "en-US",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
// $1,500.50
```

### Currency Formatting

```ts
import { formatMoney } from "dirmanjs";

formatMoney("IDR", 150000);
// Rp150.000,00

formatMoney("USD", 100);
// $100.00

formatMoney("yen", 2500);
// ¥2,500
```

Currency codes and aliases are case-insensitive.

### Percentage Formatting

```ts
import { percentage } from "dirmanjs";

percentage("0", 0.2712);
// 27%

percentage("0.0", 0.2712);
// 27,1%

percentage("0.00", 0.2712);
// 27,12%
```

The input value is treated as a decimal ratio. For example, `0.25` represents `25%`.

Supported patterns: `"0"`, `"0.0"`, `"0.00"`, and other equivalent decimal-place patterns.

### Readable Calculations

```ts
import { calc } from "dirmanjs";

const total = calc(150000)
  .subtract(25000)
  .multiply(2)
  .divide(2)
  .value();

console.log(total);
// 125000
```

Available operations:

- `.add(value)`
- `.subtract(value)`
- `.multiply(value)`
- `.divide(value)`
- `.value()`

Each operation returns a new calculation instance without modifying the previous one.

## Supported Currencies

| Currency | ISO Code | Aliases |
|---|---|---|
| Indonesian Rupiah | IDR | `rp`, `rupiah` |
| Japanese Yen | JPY | `yen` |
| South Korean Won | KRW | `won` |
| Singapore Dollar | SGD | `sgd` |
| Malaysian Ringgit | MYR | `rm`, `ringgit` |
| Euro | EUR | `euro` |
| British Pound | GBP | `pound` |
| Swiss Franc | CHF | `franc` |
| US Dollar | USD | `dollar` |

Currency formatting uses the locale configured for each supported currency.

## Error Handling

DirmanJS validates numeric inputs and rejects non-finite values.

- Invalid numeric values throw `TypeError`.
- Unsupported currencies throw `RangeError`.
- Division by zero throws `RangeError`.
- Invalid percentage patterns throw `TypeError`.

## Requirements

- JavaScript ES2020 or later.
- No runtime dependencies.

## License

MIT © 2026 Rifqi
