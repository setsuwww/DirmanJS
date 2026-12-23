# Dirmanjs

[![npm version](https://shields.io)](https://npmjs.com)
[![bundle size](https://shields.io)](https://bundlephobia.com)
[![license](https://shields.io)](LICENSE)

Library JavaScript/TypeScript super ringan (*zero-dependency*) untuk memformat mata uang Asia, Eropa, dan global dengan sintaks yang singkat dan intuitif.

## Fitur Utama

- **Sintaks Simpel & Fleksibel:** Mendukung kode ISO (`IDR`, `EUR`, `JPY`) maupun alias santai (`rp`, `euro`, `yen`, `won`) secara *case-insensitive*.
- **Cakupan Asia & Eropa:** Siap pakai untuk berbagai mata uang populer di kawasan Asia dan Eropa.
- **Zero-Dependency & Super Ringan:** Dibangun di atas `Intl.NumberFormat` bawaan JavaScript tanpa membengkakkan ukuran *bundle*.
- **Mode Compact & Custom Opsi:** Mendukung format singkat (seperti `Rp 1,5 jt` atau `€1.5K`), pengaturan desimal, hingga *unformat* kembali ke angka murni.
- **TypeScript Ready:** Dilengkapi definisi tipe bawaan untuk *autocomplete* penuh di editor.

## Instalasi

```bash
# Menggunakan npm
npm install dirmanjs

# Menggunakan yarn
yarn add dirmanjs

# Menggunakan pnpm
pnpm add dirmanjs
```

## Penggunaan Dasar

```javascript
import { formatMoney } from 'dirmanjs';

// Menggunakan alias santai
formatMoney('rp', 1500000);      // "Rp 1.500.000"
formatMoney('yen', 2500);        // "¥2,500"
formatMoney('euro', 99.5);       // "€99,50"

// Menggunakan kode standar ISO 4217 (case-insensitive)
formatMoney('IDR', 75000);       // "Rp 75.000"
formatMoney('KRW', 50000);       // "₩50,000"
formatMoney('GBP', 120.75);      // "£120.75"
```

## Opsi Lanjutan (Planned / Roadmap)

```javascript
import { formatMoney, parseMoney } from 'dirmanjs';

// Format ringkas (Compact)
formatMoney('rp', 1500000, { compact: true }); // "Rp 1,5 jt"

// Menampilkan/menyembunyikan desimal
formatMoney('rp', 50000, { decimal: true });    // "Rp 50.000,00"

// Mengubah string mata uang kembali menjadi angka
parseMoney('Rp 1.500.000');                    // 1500000
```

## Daftar Mata Uang yang Didukung

| Kawasan | Mata Uang | Kode ISO | Alias Diterima | Contoh Output |
| :--- | :--- | :--- | :--- | :--- |
| **Asia** | Rupiah Indonesia | `IDR` | `rp`, `rupiah` | `Rp 10.000` |
| **Asia** | Yen Jepang | `JPY` | `yen` | `¥1,000` |
| **Asia** | Won Korea Selatan | `KRW` | `won` | `₩10,000` |
| **Asia** | Dolar Singapura | `SGD` | `sgd` | `S$100.00` |
| **Asia** | Ringgit Malaysia | `MYR` | `rm`, `ringgit` | `RM 100.00` |
| **Eropa** | Euro | `EUR` | `eur`, `euro` | `€100,00` |
| **Eropa** | Pound Sterling | `GBP` | `gbp`, `pound` | `£100.00` |
| **Eropa** | Franc Swiss | `CHF` | `chf`, `franc` | `CHF 100.00` |

*(Daftar lengkap mata uang terus diperbarui)*

## Kontribusi & Masukan

Punya saran mata uang baru atau menemukan *bug*? Silakan buka [Issues](https://github.com) atau kirim *Pull Request*. Feedback dari kalian sangat membantu pengembangan library ini!

## Lisensi

Proyek ini dirilis di bawah lisensi [MIT](LICENSE).
# DirmanJS
