# TD Wallet

A customizable, offline TD wallet web app for balances, activity, e-Transfers and monthly spending insights. Install it to your home screen and use it full screen.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production bundle in dist/
npm run preview    # serve the production build on http://localhost:4173
```

Open `http://localhost:5173` in a browser, or open the network URL printed by Vite on your phone. On iPhone: Share → Add to Home Screen for a full-screen, app-like window. The layout is designed for a 430 × 932 phone viewport and scales to other phone sizes. On desktop it sits in a centered phone frame.

## Features

### Screens

- **Home** — greeting, search, shortcuts, My Accounts, TD MySpend, floating nav.
- **My Accounts** — chequing account card, Get a new account, Services, CDIC note.
- **Account activity** — balance, Interac e-Transfer / Transfer / Pay Bills pills, Activity / Details / Manage tabs, grouped transactions, transaction detail sheets, statement/search tools.
- **Move Money** — the full service list with the sticky header on scroll.
- **Send Money** — live amount input, editable recipient, security question picker, masked answer, frequency picker, date picker, optional message, validation.
- **Verify** — sender, amount, recipient, security Q&A, From account, fee block, schedule and agreement.
- **Confirmation** — success mark, confirmation number, full receipt card, schedule, Send another transfer.
- **Rewards / More** — supporting tabs so the nav is never dead; More also has an accessible way into customization.

### Secret mode (triple-tap any balance)

Triple-tap the balance on Home, Accounts, Account activity, Send Money, the More profile card, or anywhere a balance is rendered as a `SecretBalance`. The **Customize Wallet** sheet opens:

- **Add or remove balance** — quick chips +$50 / +$100 / +$500 / +$1,000, or any exact amount with Add / Remove. Changes apply immediately and appear in Activity as `ADD MONEY` / `BALANCE ADJUSTMENT`.
- **Monthly spending** — edits the Home TD MySpend section: Total spent, Other spending tile, Retail purchases tile and the optional Spending note under the total. Amounts can be whole dollars or cents; clearing the note hides the subtitle. Applied when you tap **Save Changes**.
- **Profile** — first name, last name, email. Updates the greeting, sender details on Verify/Confirmation and More.
- **Account** — account name and account number (4–12 digits). Updates every account surface.
- **Default e-Transfer recipient** — name, phone/email, default security question and answer for new transfers.
- **Reset to default wallet** — two-step reset of balance, activity, personalization and monthly spending.

Balance edits are instant. Personalization fields save when you tap **Save Changes**. Everything persists in `localStorage` and survives reloads.

### Interac e-Transfer

1. Open **Move Money → Interac e-Transfer®** (or the e-Transfer pill on the account screen).
2. Enter an amount. "Available to send" shows your remaining $3,000 daily e-Transfer limit.
3. Edit the recipient, security question, answer, frequency (`One time`, `Weekly`, `Every 2 weeks`, `Monthly`), date and message.
4. **Next** validates the amount against your actual balance and daily limit, then opens **Verify**.
5. **Send Money** deducts the amount from your balance, increments the daily limit used, adds a negative transaction at the top of Activity and opens **Confirmation**.
6. **Send another transfer** resets the form from your saved defaults; the updated balance and remaining limit show immediately.

## Data & layout

- All money is stored as integer cents; no floating-point balance math.
- State lives in `src/wallet.ts` (`loadWallet`, `saveWallet`, `validateDraft`, `applyTransfer`, `adjustBalance`, `updateCustomization`).
- Screens live in `src/screens/`, shared UI in `src/components/`, icons in `src/icons.tsx`, styling in `src/styles.css`.
- Storage key: `td-wallet-v1`. Clear site data (or use Reset to default wallet) to start over.
- No backend, analytics or network requests at runtime.

## Verification

Tested end-to-end in Chromium at 430 × 932 and 390 × 844: triple-tap secret mode, quick/exact balance edits, monthly spending edits (whole dollars, cents, blank note, validation, persistence, reset, storage migration), persistence across reload, validation (zero, over-balance), $1 and $25.50 transfers, recipient/question/frequency/date edits, balance deduction, daily-limit reduction, Activity entries, reset to defaults, search, tabs, sheets and navigation — with zero console/page errors.
