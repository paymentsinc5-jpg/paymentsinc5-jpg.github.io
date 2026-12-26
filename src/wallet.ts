export type Transaction = {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  subtitle: string;
  amountCents: number;
  balanceCents: number;
};

export type WalletProfile = {
  firstName: string;
  lastName: string;
  email: string;
  accountName: string;
  accountNumber: string;
};

export type WalletDefaults = {
  recipientName: string;
  recipientContact: string;
  securityQuestion: string;
  securityAnswer: string;
};

export type WalletSpending = {
  totalCents: number;
  otherCents: number;
  retailCents: number;
  note: string;
};

export type WalletState = {
  version: 1;
  profile: WalletProfile;
  defaults: WalletDefaults;
  spending: WalletSpending;
  balanceCents: number;
  transferredTodayCents: number;
  transferDay: string;
  transactions: Transaction[];
};

export type TransferFrequency = 'One time' | 'Weekly' | 'Every 2 weeks' | 'Monthly';

export type TransferDraft = {
  amountInput: string;
  recipientName: string;
  recipientContact: string;
  securityQuestion: string;
  securityAnswer: string;
  frequency: TransferFrequency;
  date: string; // YYYY-MM-DD
  message: string;
};

export type ConfirmedTransfer = {
  draft: TransferDraft;
  amountCents: number;
  confirmationNumber: string;
  recipientName: string;
  recipientContact: string;
  senderName: string;
  senderEmail: string;
  accountName: string;
  accountNumber: string;
};

export const STORAGE_KEY = 'td-wallet-v1';
export const DAILY_TRANSFER_LIMIT_CENTS = 300_000;
export const CONFIRMATION_NUMBER = 'CA***Y8t';

export const FREQUENCIES: TransferFrequency[] = ['One time', 'Weekly', 'Every 2 weeks', 'Monthly'];

const SEED_SPENDING: WalletSpending = {
  totalCents: 19_400,
  otherCents: 11_500,
  retailCents: 7_900,
  note: "You're spending more than usual.",
};

export const SECURITY_QUESTIONS = [
  "who commits the most robbery's",
  'What city were you born in?',
  'What is the name of your first pet?',
  "What is your mother's maiden name?",
  'What was your first car?',
];

const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: 'seed-pita',
    date: '2026-12-14',
    title: 'PITA LAND ATKIN _M',
    subtitle: 'Retail purchase',
    amountCents: -1_242,
    balanceCents: 297,
  },
  {
    id: 'seed-atkinsons',
    date: '2026-12-14',
    title: "ATKINSON'S CONV _M",
    subtitle: 'Retail purchase',
    amountCents: -1_500,
    balanceCents: 1_539,
  },
  {
    id: 'seed-vape',
    date: '2026-12-11',
    title: 'VAPE IT OFF _M',
    subtitle: 'Retail purchase',
    amountCents: -5_197,
    balanceCents: 3_039,
  },
  {
    id: 'seed-etransfer-yud',
    date: '2026-12-11',
    title: 'E-TFR ***yUd EPAY',
    subtitle: 'e-Transfer',
    amountCents: 3_500,
    balanceCents: 8_236,
  },
  {
    id: 'seed-etransfer-gq8',
    date: '2026-12-11',
    title: 'E-TFR ***GQ8 EPAY',
    subtitle: 'e-Transfer',
    amountCents: 3_000,
    balanceCents: 4_736,
  },
  {
    id: 'seed-wendys',
    date: '2026-12-11',
    title: "WENDY'S #1042 _M",
    subtitle: 'Retail purchase',
    amountCents: -1_237,
    balanceCents: 1_736,
  },
];

export function freshWallet(): WalletState {
  return {
    version: 1,
    profile: {
      firstName: 'JASON',
      lastName: 'JACURL',
      email: 'jasonjacurl298@gmail.com',
      accountName: 'TD STUDENT CHEQUING ACCOUNT',
      accountNumber: '6455995',
    },
    defaults: {
      recipientName: 'RJ',
      recipientContact: '(647) 926 - 2917',
      securityQuestion: "who commits the most robbery's",
      securityAnswer: 'robbers123',
    },
    spending: { ...SEED_SPENDING },
    balanceCents: 297,
    transferredTodayCents: 0,
    transferDay: todayISO(),
    transactions: SEED_TRANSACTIONS.map((tx) => ({ ...tx })),
  };
}

export function loadWallet(): WalletState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? takeEarlierWallet();
    if (!raw) return freshWallet();
    const parsed = JSON.parse(raw) as Partial<WalletState>;
    if (
      parsed.version !== 1 ||
      !parsed.profile ||
      !parsed.defaults ||
      typeof parsed.balanceCents !== 'number' ||
      !Array.isArray(parsed.transactions)
    ) {
      return freshWallet();
    }
    const fallback = freshWallet();
    const loaded: WalletState = {
      version: 1,
      profile: {
        firstName: stringOr(parsed.profile.firstName, fallback.profile.firstName),
        lastName: stringOr(parsed.profile.lastName, fallback.profile.lastName),
        email: stringOr(parsed.profile.email, fallback.profile.email),
        accountName: stringOr(parsed.profile.accountName, fallback.profile.accountName),
        accountNumber: stringOr(parsed.profile.accountNumber, fallback.profile.accountNumber),
      },
      defaults: {
        recipientName: stringOr(parsed.defaults.recipientName, fallback.defaults.recipientName),
        recipientContact: stringOr(parsed.defaults.recipientContact, fallback.defaults.recipientContact),
        securityQuestion: stringOr(parsed.defaults.securityQuestion, fallback.defaults.securityQuestion),
        securityAnswer: stringOr(parsed.defaults.securityAnswer, fallback.defaults.securityAnswer),
      },
      spending: {
        totalCents: centsOr(parsed.spending?.totalCents, fallback.spending.totalCents),
        otherCents: centsOr(parsed.spending?.otherCents, fallback.spending.otherCents),
        retailCents: centsOr(parsed.spending?.retailCents, fallback.spending.retailCents),
        note: typeof parsed.spending?.note === 'string' ? parsed.spending.note : fallback.spending.note,
      },
      balanceCents: parsed.balanceCents,
      transferredTodayCents:
        typeof parsed.transferredTodayCents === 'number' ? Math.max(0, parsed.transferredTodayCents) : 0,
      transferDay: stringOr(parsed.transferDay, todayISO()),
      transactions: parsed.transactions,
    };
    return migrateEarlierIdentity(loaded);
  } catch {
    return freshWallet();
  }
}

function stringOr(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function centsOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.round(value) : fallback;
}

function takeEarlierWallet(): string | null {
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key && key !== STORAGE_KEY && key.endsWith('-wallet-v1')) {
      const raw = localStorage.getItem(key);
      if (raw) {
        localStorage.removeItem(key);
        return raw;
      }
    }
  }
  return null;
}

function migrateEarlierIdentity(wallet: WalletState): WalletState {
  const usesEarlierHolder =
    wallet.profile.firstName.trim().toUpperCase() === 'RYAN' &&
    wallet.profile.lastName.trim().toUpperCase() === 'JALALI';
  const usesEarlierEmail = wallet.profile.email.trim().toLowerCase() === 'ryanjalali256@gmail.com';
  const usesEarlierRecipient = wallet.defaults.recipientName.trim().toUpperCase() === 'AJ';
  const compactContact = wallet.defaults.recipientContact.replace(/\s+/g, '');
  const migratedContact =
    compactContact === '(647)939-8080'
      ? '(647) 926 - 2917'
      : compactContact === '647-939-8080'
        ? '647-926-2917'
        : wallet.defaults.recipientContact;

  return {
    ...wallet,
    profile: {
      ...wallet.profile,
      firstName: usesEarlierHolder ? 'JASON' : wallet.profile.firstName,
      lastName: usesEarlierHolder ? 'JACURL' : wallet.profile.lastName,
      email: usesEarlierEmail ? 'jasonjacurl298@gmail.com' : wallet.profile.email,
    },
    defaults: {
      ...wallet.defaults,
      recipientName: usesEarlierRecipient ? 'RJ' : wallet.defaults.recipientName,
      recipientContact: migratedContact,
    },
    transactions: wallet.transactions.map((tx) =>
      tx.title.trim().toUpperCase() === 'E-TFR TO AJ' ? { ...tx, title: 'E-TFR TO RJ' } : tx,
    ),
  };
}

export function saveWallet(wallet: WalletState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wallet));
  } catch {
    // Private browsing or full storage: the app still works for this session.
  }
}

export function todayISO(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function sanitizeAmountInput(raw: string): string {
  let value = raw.replace(/[^\d.]/g, '');
  const firstDot = value.indexOf('.');
  if (firstDot !== -1) {
    value = value.slice(0, firstDot + 1) + value.slice(firstDot + 1).replace(/\./g, '');
    const [whole, decimals] = value.split('.');
    value = `${whole.slice(0, 7)}.${(decimals ?? '').slice(0, 2)}`;
  } else {
    value = value.slice(0, 7);
  }
  if (value.startsWith('.')) value = `0${value}`;
  return value;
}

export function parseAmountCents(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return 0;
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const [whole, decimals = ''] = trimmed.split('.');
  if (whole.length > 7) return null;
  return Number(whole) * 100 + Number(decimals.padEnd(2, '0'));
}

export function formatCents(cents: number): string {
  const abs = Math.abs(cents);
  const formatted = (abs / 100).toLocaleString('en-CA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${cents < 0 ? '-' : ''}$${formatted}`;
}

export function formatSpendCents(cents: number): string {
  const abs = Math.abs(cents) / 100;
  const hasCents = cents % 100 !== 0;
  const formatted = abs.toLocaleString('en-CA', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  });
  return `${cents < 0 ? '-' : ''}$${formatted}`;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function dateParts(iso: string): [number, number, number] {
  const [y, m, d] = iso.split('-').map(Number);
  return [y, m, d];
}

export function formatDateLong(iso: string): string {
  const [y, m, d] = dateParts(iso);
  const weekday = WEEKDAYS[new Date(y, m - 1, d).getDay()];
  return `${weekday} ${MONTHS[m - 1]} ${d}, ${y}`;
}

export function formatDateShort(iso: string): string {
  const [y, m, d] = dateParts(iso);
  return `${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}-${y}`;
}

export function formatDateConfirmation(iso: string): string {
  const [y, m, d] = dateParts(iso);
  return `${MONTHS_SHORT[m - 1]} ${d}, ${y}`;
}

export function groupTransactions(transactions: Transaction[]): { date: string; items: Transaction[] }[] {
  const groups: { date: string; items: Transaction[] }[] = [];
  for (const tx of transactions) {
    const last = groups[groups.length - 1];
    if (last && last.date === tx.date) last.items.push(tx);
    else groups.push({ date: tx.date, items: [tx] });
  }
  return groups;
}

export function normalizeDailyLimit(wallet: WalletState, today = todayISO()): WalletState {
  if (wallet.transferDay === today) return wallet;
  return { ...wallet, transferredTodayCents: 0, transferDay: today };
}

export function remainingLimitCents(wallet: WalletState, today = todayISO()): number {
  const transferred = wallet.transferDay === today ? wallet.transferredTodayCents : 0;
  return Math.max(0, DAILY_TRANSFER_LIMIT_CENTS - transferred);
}

export function createDraft(wallet: WalletState, today = todayISO()): TransferDraft {
  return {
    amountInput: '0.00',
    recipientName: wallet.defaults.recipientName,
    recipientContact: wallet.defaults.recipientContact,
    securityQuestion: wallet.defaults.securityQuestion,
    securityAnswer: wallet.defaults.securityAnswer,
    frequency: 'One time',
    date: today,
    message: '',
  };
}

export function validateDraft(
  draft: TransferDraft,
  wallet: WalletState,
  today = todayISO(),
): { ok: true; amountCents: number } | { ok: false; error: string } {
  const amountCents = parseAmountCents(draft.amountInput);
  if (amountCents === null) return { ok: false, error: 'Enter a valid amount with up to two decimals.' };
  if (amountCents <= 0) return { ok: false, error: 'Enter an amount greater than $0.00.' };
  if (amountCents > wallet.balanceCents) {
    return { ok: false, error: `Amount exceeds your balance of ${formatCents(wallet.balanceCents)}.` };
  }
  const remaining = remainingLimitCents(wallet, today);
  if (amountCents > remaining) {
    return { ok: false, error: `Amount exceeds your remaining e-Transfer limit of ${formatCents(remaining)}.` };
  }
  if (!draft.recipientName.trim()) return { ok: false, error: 'Enter a recipient name.' };
  if (!draft.recipientContact.trim()) return { ok: false, error: 'Enter the recipient email or mobile number.' };
  if (!draft.securityQuestion.trim()) return { ok: false, error: 'Add a security question.' };
  if (!draft.securityAnswer.trim()) return { ok: false, error: 'Add a security answer.' };
  if (!isValidISODate(draft.date)) return { ok: false, error: 'Choose a valid send date.' };
  return { ok: true, amountCents };
}

export function applyTransfer(
  wallet: WalletState,
  draft: TransferDraft,
  today = todayISO(),
): { wallet: WalletState; confirmation: ConfirmedTransfer } {
  const amountCents = parseAmountCents(draft.amountInput) ?? 0;
  const normalized = normalizeDailyLimit(wallet, today);
  const newBalance = normalized.balanceCents - amountCents;
  const tx: Transaction = {
    id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date: today,
    title: `E-TFR TO ${draft.recipientName.trim().toUpperCase()}`,
    subtitle: 'e-Transfer',
    amountCents: -amountCents,
    balanceCents: newBalance,
  };
  const nextWallet: WalletState = {
    ...normalized,
    balanceCents: newBalance,
    transferredTodayCents: normalized.transferredTodayCents + amountCents,
    transferDay: today,
    transactions: [tx, ...normalized.transactions],
  };
  const confirmation: ConfirmedTransfer = {
    draft: { ...draft, amountInput: (amountCents / 100).toFixed(2) },
    amountCents,
    confirmationNumber: CONFIRMATION_NUMBER,
    recipientName: draft.recipientName.trim(),
    recipientContact: draft.recipientContact.trim(),
    senderName: `${normalized.profile.firstName} ${normalized.profile.lastName}`.trim(),
    senderEmail: normalized.profile.email,
    accountName: normalized.profile.accountName,
    accountNumber: normalized.profile.accountNumber,
  };
  return { wallet: nextWallet, confirmation };
}

export function adjustBalance(
  wallet: WalletState,
  deltaCents: number,
  kind: 'add' | 'remove',
  today = todayISO(),
): { wallet: WalletState; appliedCents: number } {
  const requested = Math.abs(Math.trunc(deltaCents));
  if (requested <= 0) return { wallet, appliedCents: 0 };
  const appliedCents = kind === 'add' ? requested : Math.min(requested, wallet.balanceCents);
  if (appliedCents <= 0) return { wallet, appliedCents: 0 };
  const newBalance =
    kind === 'add' ? wallet.balanceCents + appliedCents : wallet.balanceCents - appliedCents;
  const tx: Transaction = {
    id: `adj-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date: today,
    title: kind === 'add' ? 'ADD MONEY' : 'BALANCE ADJUSTMENT',
    subtitle: kind === 'add' ? 'Deposit' : 'Withdrawal',
    amountCents: kind === 'add' ? appliedCents : -appliedCents,
    balanceCents: newBalance,
  };
  return {
    wallet: {
      ...wallet,
      balanceCents: newBalance,
      transactions: [tx, ...wallet.transactions],
    },
    appliedCents,
  };
}

export function updateCustomization(
  wallet: WalletState,
  draft: {
    firstName: string;
    lastName: string;
    email: string;
    accountName: string;
    accountNumber: string;
    recipientName: string;
    recipientContact: string;
    securityQuestion: string;
    securityAnswer: string;
  },
  spending: WalletSpending,
): WalletState {
  return {
    ...wallet,
    profile: {
      firstName: draft.firstName,
      lastName: draft.lastName,
      email: draft.email,
      accountName: draft.accountName,
      accountNumber: draft.accountNumber,
    },
    defaults: {
      recipientName: draft.recipientName,
      recipientContact: draft.recipientContact,
      securityQuestion: draft.securityQuestion,
      securityAnswer: draft.securityAnswer,
    },
    spending: { ...spending },
  };
}
