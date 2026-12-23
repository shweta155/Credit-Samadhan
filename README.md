# Loan EMI Calculator

A clean, responsive **Loan EMI Calculator** built with React, Vite, and Tailwind CSS. It calculates monthly loan installments (EMI), total interest payable, and total repayment amount in real time with accessible inputs and thorough validation.

**Live Demo:** https://credit-samadhan-alpha.vercel.app/

## Features

- **Real-time EMI calculation** for Loan Amount, Annual Interest Rate, and Loan Tenure
- **Unit-preserving Years / Months toggle** (e.g., `5 years` ↔ `60 months`, `18 months` ↔ `1.5 years`)
- **Synchronized numeric inputs and range sliders** via a reusable `LoanInput` component
- **Inline input validation** for empty, non-numeric, negative, and out-of-range values
- **Indian currency formatting** (`₹5,00,000.00`) using `Intl.NumberFormat('en-IN')`
- **Accessible UI** with `useId()`, `aria-live="polite"`, `aria-pressed`, and keyboard focus states
- **Reset Calculator** button to restore default values

## Technology Stack

- React 19 + Vite
- Tailwind CSS v4
- JavaScript (ES6+)

## Installation & Running Locally

```bash
git clone https://github.com/shweta155/Credit-Samadhan.git
cd Credit-Samadhan
npm install
npm run dev
```

### Build & Lint

```bash
npm run build
npm run lint
```

## EMI Calculation Formula

The calculator uses the standard reducing-balance EMI formula:

$$EMI = \frac{P \times R \times (1 + R)^N}{(1 + R)^N - 1}$$

Where:
- **P** = Principal loan amount
- **R** = Monthly interest rate (`annualRate / 12 / 100`)
- **N** = Total loan tenure in months

For **0% interest**, EMI simplifies to `P / N` with `0` total interest. Full numerical precision is maintained during calculation and rounded only when formatted for display.

## Input Validation Rules & Assumptions

| Field | Allowed Range | Validation |
| :--- | :--- | :--- |
| **Loan Amount** | ₹1,000 – ₹1,00,00,000 | Required, valid number `> 0` |
| **Annual Interest Rate** | 0% – 50% (decimals supported) | Required, valid number `>= 0` |
| **Loan Tenure** | 1 – 360 months (up to 30 years) | Required, positive whole number of months |

*Note: These bounds are application-level assumptions for usability, not lender-specific restrictions. Displayed EMI values are estimates; actual repayments may vary depending on lender terms, fees, and charges.*
