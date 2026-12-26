import { useState } from 'react';
import { Sheet } from './Sheet';
import {
  adjustBalance,
  formatCents,
  freshWallet,
  parseAmountCents,
  sanitizeAmountInput,
  updateCustomization,
  type WalletSpending,
  type WalletState,
} from '../wallet';

type CustomizationDraft = {
  firstName: string;
  lastName: string;
  email: string;
  accountName: string;
  accountNumber: string;
  recipientName: string;
  recipientContact: string;
  securityQuestion: string;
  securityAnswer: string;
  spendTotal: string;
  spendOther: string;
  spendRetail: string;
  spendNote: string;
};

function moneyDraftValue(cents: number): string {
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}

function customizationDraftFrom(wallet: WalletState): CustomizationDraft {
  return {
    firstName: wallet.profile.firstName,
    lastName: wallet.profile.lastName,
    email: wallet.profile.email,
    accountName: wallet.profile.accountName,
    accountNumber: wallet.profile.accountNumber,
    recipientName: wallet.defaults.recipientName,
    recipientContact: wallet.defaults.recipientContact,
    securityQuestion: wallet.defaults.securityQuestion,
    securityAnswer: wallet.defaults.securityAnswer,
    spendTotal: moneyDraftValue(wallet.spending.totalCents),
    spendOther: moneyDraftValue(wallet.spending.otherCents),
    spendRetail: moneyDraftValue(wallet.spending.retailCents),
    spendNote: wallet.spending.note,
  };
}

const QUICK_ADDS = [5_000, 10_000, 50_000, 100_000];

type CustomizeSheetProps = {
  wallet: WalletState;
  onClose: () => void;
  onChange: (wallet: WalletState) => void;
};

export function CustomizeSheet({ wallet, onClose, onChange }: CustomizeSheetProps) {
  const [draft, setDraft] = useState<CustomizationDraft>(() => customizationDraftFrom(wallet));
  const [amountInput, setAmountInput] = useState('');
  const [adjustMessage, setAdjustMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [formError, setFormError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const applyAdjustment = (cents: number, kind: 'add' | 'remove') => {
    if (cents <= 0) {
      setAdjustMessage({ text: 'Enter an amount greater than $0.00.', error: true });
      return;
    }
    if (kind === 'remove' && cents > wallet.balanceCents) {
      setAdjustMessage({ text: `You can remove up to ${formatCents(wallet.balanceCents)}.`, error: true });
      return;
    }
    const result = adjustBalance(wallet, cents, kind);
    onChange(result.wallet);
    setAdjustMessage({
      text: `${kind === 'add' ? 'Added' : 'Removed'} ${formatCents(result.appliedCents)}. Balance is now ${formatCents(result.wallet.balanceCents)}.`,
    });
  };

  const handleCustomAdjust = (kind: 'add' | 'remove') => {
    const cents = parseAmountCents(amountInput);
    if (cents === null) {
      setAdjustMessage({ text: 'Enter a valid dollar amount with up to two decimals.', error: true });
      return;
    }
    applyAdjustment(cents, kind);
    if (cents > 0 && (kind === 'add' || cents <= wallet.balanceCents)) setAmountInput('');
  };

  const handleSave = () => {
    const cleaned = {
      firstName: draft.firstName.trim(),
      lastName: draft.lastName.trim(),
      email: draft.email.trim(),
      accountName: draft.accountName.trim(),
      accountNumber: draft.accountNumber.trim(),
      recipientName: draft.recipientName.trim(),
      recipientContact: draft.recipientContact.trim(),
      securityQuestion: draft.securityQuestion.trim(),
      securityAnswer: draft.securityAnswer.trim(),
    };
    const emptyField = Object.entries(cleaned).find(([, value]) => !value);
    if (emptyField) {
      setFormError('Fill in every field before saving.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned.email)) {
      setFormError('Enter a valid email address.');
      return;
    }
    if (!/^\d{4,12}$/.test(cleaned.accountNumber)) {
      setFormError('Account number must be 4–12 digits.');
      return;
    }
    if (!draft.spendTotal.trim() || !draft.spendOther.trim() || !draft.spendRetail.trim()) {
      setFormError('Enter a dollar amount for total, other and retail spending.');
      return;
    }
    const totalCents = parseAmountCents(draft.spendTotal);
    const otherCents = parseAmountCents(draft.spendOther);
    const retailCents = parseAmountCents(draft.spendRetail);
    if (totalCents === null || otherCents === null || retailCents === null) {
      setFormError('Enter valid monthly spending amounts with up to two decimals.');
      return;
    }
    const spending: WalletSpending = {
      totalCents,
      otherCents,
      retailCents,
      note: draft.spendNote.trim(),
    };
    setFormError('');
    onChange(updateCustomization(wallet, cleaned, spending));
    onClose();
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    const fresh = freshWallet();
    onChange(fresh);
    setDraft(customizationDraftFrom(fresh));
    setAmountInput('');
    setAdjustMessage(null);
    setFormError('');
    setConfirmReset(false);
  };

  return (
    <Sheet
      title="Customize Wallet"
      subtitle="Secret mode · saved on this device"
      onClose={onClose}
      footer={
        <>
          {formError ? <p className="form-error">{formError}</p> : null}
          <button type="button" className="btn btn-primary" onClick={handleSave}>
            Save Changes
          </button>
        </>
      }
    >
      <section className="sheet-balance-card" aria-label="Current balance">
        <div>
          <span className="eyebrow">Current balance</span>
          <strong>{formatCents(wallet.balanceCents)}</strong>
        </div>
        <span className="secret-hint">Triple-tap any balance to reopen this menu.</span>
      </section>

      <section className="sheet-section">
        <h3>Add or remove balance</h3>
        <p className="section-help">Balance edits apply instantly and appear in account activity.</p>
        <div className="quick-chips">
          {QUICK_ADDS.map((cents) => (
            <button
              key={cents}
              type="button"
              className="quick-chip"
              onClick={() => applyAdjustment(cents, 'add')}
            >
              +${cents / 100}
            </button>
          ))}
        </div>
        <div className="adjust-row">
          <label className="money-input">
            <span>$</span>
            <input
              aria-label="Balance adjustment amount"
              inputMode="decimal"
              placeholder="0.00"
              value={amountInput}
              onChange={(event) => setAmountInput(sanitizeAmountInput(event.target.value))}
            />
          </label>
          <button type="button" className="btn btn-small btn-outline-green" onClick={() => handleCustomAdjust('add')}>
            Add
          </button>
          <button type="button" className="btn btn-small btn-outline" onClick={() => handleCustomAdjust('remove')}>
            Remove
          </button>
        </div>
        {adjustMessage ? (
          <p className={`adjust-message${adjustMessage.error ? ' adjust-message--error' : ''}`} role="status">
            {adjustMessage.text}
          </p>
        ) : null}
      </section>

      <section className="sheet-section">
        <h3>Monthly spending</h3>
        <p className="section-help">Changes the TD MySpend total, tiles and note shown on Home.</p>
        <div className="field-row field-row--three">
          <label className="field">
            <span>Total spent</span>
            <div className="money-input money-input--field">
              <span>$</span>
              <input
                name="spendTotal"
                aria-label="Monthly total spent"
                inputMode="decimal"
                value={draft.spendTotal}
                onChange={(event) => setDraft({ ...draft, spendTotal: sanitizeAmountInput(event.target.value) })}
                autoComplete="off"
              />
            </div>
          </label>
          <label className="field">
            <span>Other spending</span>
            <div className="money-input money-input--field">
              <span>$</span>
              <input
                name="spendOther"
                aria-label="Monthly other spending"
                inputMode="decimal"
                value={draft.spendOther}
                onChange={(event) => setDraft({ ...draft, spendOther: sanitizeAmountInput(event.target.value) })}
                autoComplete="off"
              />
            </div>
          </label>
          <label className="field">
            <span>Retail purchases</span>
            <div className="money-input money-input--field">
              <span>$</span>
              <input
                name="spendRetail"
                aria-label="Monthly retail purchases"
                inputMode="decimal"
                value={draft.spendRetail}
                onChange={(event) => setDraft({ ...draft, spendRetail: sanitizeAmountInput(event.target.value) })}
                autoComplete="off"
              />
            </div>
          </label>
        </div>
        <label className="field">
          <span>Spending note</span>
          <input
            name="spendNote"
            value={draft.spendNote}
            maxLength={80}
            placeholder="Optional note under the total"
            onChange={(event) => setDraft({ ...draft, spendNote: event.target.value })}
            autoComplete="off"
          />
        </label>
      </section>

      <section className="sheet-section">
        <h3>Profile</h3>
        <div className="field-row">
          <label className="field">
            <span>First name</span>
            <input
              name="firstName"
              value={draft.firstName}
              onChange={(event) => setDraft({ ...draft, firstName: event.target.value })}
              autoComplete="off"
            />
          </label>
          <label className="field">
            <span>Last name</span>
            <input
              name="lastName"
              value={draft.lastName}
              onChange={(event) => setDraft({ ...draft, lastName: event.target.value })}
              autoComplete="off"
            />
          </label>
        </div>
        <label className="field">
          <span>Email</span>
          <input
            name="email"
            type="email"
            value={draft.email}
            onChange={(event) => setDraft({ ...draft, email: event.target.value })}
            autoComplete="off"
          />
        </label>
      </section>

      <section className="sheet-section">
        <h3>Account</h3>
        <label className="field">
          <span>Account name</span>
          <input
            name="accountName"
            value={draft.accountName}
            onChange={(event) => setDraft({ ...draft, accountName: event.target.value })}
            autoComplete="off"
          />
        </label>
        <label className="field">
          <span>Account number</span>
          <input
            name="accountNumber"
            inputMode="numeric"
            value={draft.accountNumber}
            maxLength={12}
            onChange={(event) =>
              setDraft({ ...draft, accountNumber: event.target.value.replace(/\D/g, '').slice(0, 12) })
            }
            autoComplete="off"
          />
        </label>
      </section>

      <section className="sheet-section">
        <h3>Default e-Transfer recipient</h3>
        <div className="field-row">
          <label className="field">
            <span>Name</span>
            <input
              name="recipientName"
              value={draft.recipientName}
              onChange={(event) => setDraft({ ...draft, recipientName: event.target.value })}
              autoComplete="off"
            />
          </label>
          <label className="field">
            <span>Phone or email</span>
            <input
              name="recipientContact"
              value={draft.recipientContact}
              onChange={(event) => setDraft({ ...draft, recipientContact: event.target.value })}
              autoComplete="off"
            />
          </label>
        </div>
        <label className="field">
          <span>Security question</span>
          <input
            name="securityQuestion"
            value={draft.securityQuestion}
            onChange={(event) => setDraft({ ...draft, securityQuestion: event.target.value })}
            autoComplete="off"
          />
        </label>
        <label className="field">
          <span>Security answer</span>
          <input
            name="securityAnswer"
            value={draft.securityAnswer}
            onChange={(event) => setDraft({ ...draft, securityAnswer: event.target.value })}
            autoComplete="off"
          />
        </label>
      </section>

      <section className="sheet-section sheet-section--reset">
        <p className="section-help">
          {confirmReset
            ? 'This resets balance, activity, name, account, recipient and monthly spending to the defaults.'
            : 'Start over with the original name, balance, spending and activity.'}
        </p>
        <button
          type="button"
          className={`btn btn-outline${confirmReset ? ' btn-danger' : ''}`}
          onClick={handleReset}
        >
          {confirmReset ? 'Tap again to reset everything' : 'Reset to default wallet'}
        </button>
      </section>
    </Sheet>
  );
}
