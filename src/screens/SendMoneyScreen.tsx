import { useState } from 'react';
import { Icon } from '../icons';
import { Sheet } from '../components/Sheet';
import { SecretBalance } from '../components/SecretBalance';
import {
  FREQUENCIES,
  SECURITY_QUESTIONS,
  formatCents,
  formatDateShort,
  remainingLimitCents,
  sanitizeAmountInput,
  validateDraft,
  type TransferDraft,
  type TransferFrequency,
  type WalletState,
} from '../wallet';
import type { InfoContent } from '../types';

type SendMoneyScreenProps = {
  wallet: WalletState;
  draft: TransferDraft;
  onChangeDraft: (draft: TransferDraft) => void;
  onBack: () => void;
  onNext: () => void;
  onSecretOpen: () => void;
  onShowInfo: (info: InfoContent) => void;
};

function formatAmountField(raw: string): string {
  const trimmed = raw.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return raw;
  const [whole, decimals = ''] = trimmed.split('.');
  return `${Number(whole)}.${decimals.padEnd(2, '0')}`;
}

export function SendMoneyScreen({
  wallet,
  draft,
  onChangeDraft,
  onBack,
  onNext,
  onSecretOpen,
  onShowInfo,
}: SendMoneyScreenProps) {
  const [error, setError] = useState('');
  const [sheet, setSheet] = useState<'recipient' | 'questions' | 'frequency' | null>(null);
  const [recipientDraft, setRecipientDraft] = useState({ name: '', contact: '' });
  const [customQuestion, setCustomQuestion] = useState('');

  const updateDraft = (patch: Partial<TransferDraft>) => {
    setError('');
    onChangeDraft({ ...draft, ...patch });
  };

  const availableCents = remainingLimitCents(wallet);

  const handleNext = () => {
    const result = validateDraft(draft, wallet);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    onNext();
  };

  const openRecipientSheet = () => {
    setRecipientDraft({ name: draft.recipientName, contact: draft.recipientContact });
    setSheet('recipient');
  };

  const openQuestionSheet = () => {
    setCustomQuestion(draft.securityQuestion);
    setSheet('questions');
  };

  const saveRecipient = () => {
    const name = recipientDraft.name.trim();
    const contact = recipientDraft.contact.trim();
    if (!name || !contact) return;
    updateDraft({ recipientName: name, recipientContact: contact });
    setSheet(null);
  };

  const useQuestion = (question: string) => {
    const cleaned = question.trim();
    if (!cleaned) return;
    updateDraft({ securityQuestion: cleaned });
    setSheet(null);
  };

  const chooseFrequency = (frequency: TransferFrequency) => {
    updateDraft({ frequency });
    setSheet(null);
  };

  return (
    <div className="screen flow-screen">
      <header className="topbar">
        <button type="button" className="back-button" onClick={onBack} aria-label="Back">
          <Icon name="chevron-left" size={24} />
        </button>
        <span className="topbar-title">Send Money</span>
        <span className="topbar-spacer" aria-hidden="true" />
      </header>

      <div className="flow-scroll send-scroll">
        <section className="amount-box">
          <label className="form-label" htmlFor="send-amount">
            Amount
          </label>
          <div className="amount-input-row">
            <span className="amount-dollar" aria-hidden="true">
              $
            </span>
            <input
              id="send-amount"
              className="amount-input"
              style={{ width: `${Math.max(4, draft.amountInput.length + 0.5)}ch` }}
              inputMode="decimal"
              autoComplete="off"
              aria-label="Amount to send"
              value={draft.amountInput}
              onChange={(event) => updateDraft({ amountInput: sanitizeAmountInput(event.target.value) })}
              onFocus={(event) => event.currentTarget.select()}
              onBlur={() => {
                const formatted = formatAmountField(draft.amountInput);
                if (formatted !== draft.amountInput) updateDraft({ amountInput: formatted });
              }}
            />
          </div>
        </section>

        <div className="available-row">
          <span className="available-icon" aria-hidden="true">
            i
          </span>
          <span>Available to send: {formatCents(availableCents)}</span>
        </div>

        <hr className="send-divider" />

        <button
          type="button"
          className="form-card form-card--filled from-account-card"
          onClick={() =>
            onShowInfo({
              title: 'From account',
              body: 'Only one TD account is in this wallet. Triple-tap the balance to change it in secret mode.',
            })
          }
        >
          <span className="form-label">From account</span>
          <span className="from-account-row">
            <span className="from-account-copy">
              <strong>{wallet.profile.accountName}</strong>
              <small>{wallet.profile.accountNumber}</small>
            </span>
            <span className="from-account-side">
              <SecretBalance
                cents={wallet.balanceCents}
                onSecretOpen={onSecretOpen}
                className="from-account-balance"
                label="Chequing balance"
              />
              <Icon name="chevron-right" size={20} className="chevron-down" />
            </span>
          </span>
        </button>

        <button type="button" className="form-card form-card--outlined recipient-card" onClick={openRecipientSheet}>
          <span className="form-label">To</span>
          <span className="recipient-name">{draft.recipientName || 'Add recipient'}</span>
          <span className="recipient-contact">{draft.recipientContact || 'Email or mobile number'}</span>
          <Icon name="chevron-right" size={22} className="card-chevron chevron-down" />
        </button>

        <p className="send-help">
          To receive the money, the recipient must correctly answer
          <br className="send-help-break" /> the security question you provide. Make sure your question is
          <br className="send-help-break" /> strong and that only you and your recipient know the answer.
        </p>

        <button type="button" className="form-card form-card--outlined question-card" onClick={openQuestionSheet}>
          <span className="form-label">Security question</span>
          <span className="question-value">{draft.securityQuestion || 'Add a security question'}</span>
        </button>

        <button
          type="button"
          className="send-link"
          onClick={() =>
            onShowInfo({
              title: 'Strong security question',
              body: 'Pick something only you and the recipient know. Avoid answers that can be found on social media, and never put the answer in the transfer message.',
            })
          }
        >
          How do I create a strong <em>Interac e-Transfer</em>® security question?
        </button>

        <label className="form-card form-card--outlined answer-card">
          <span className="form-label">Answer</span>
          <input
            className="answer-input"
            type="password"
            autoComplete="off"
            aria-label="Security answer"
            placeholder="Enter answer"
            value={draft.securityAnswer}
            onChange={(event) => updateDraft({ securityAnswer: event.target.value })}
          />
        </label>

        <button type="button" className="form-card form-card--outlined select-card" onClick={() => setSheet('frequency')}>
          <span className="form-label">How often</span>
          <span className="select-value">{draft.frequency}</span>
          <Icon name="chevron-right" size={22} className="card-chevron chevron-down" />
        </button>

        <label className="form-card form-card--outlined select-card date-card">
          <span className="form-label">Date</span>
          <span className="select-value">{draft.date ? formatDateShort(draft.date) : 'Choose date'}</span>
          <Icon name="calendar" size={24} className="date-icon" />
          <input
            type="date"
            className="date-native"
            aria-label="Send date"
            value={draft.date}
            onChange={(event) => {
              if (event.target.value) updateDraft({ date: event.target.value });
            }}
          />
        </label>

        <label className="form-card form-card--outlined message-card">
          <input
            className="message-input"
            type="text"
            autoComplete="off"
            aria-label="Message (optional)"
            placeholder="Message (optional)"
            maxLength={120}
            value={draft.message}
            onChange={(event) => updateDraft({ message: event.target.value })}
          />
        </label>
        <p className="message-help">Don't include banking information</p>

        <div className="fraud-note">
          <p>Protect yourself from fraud by keeping your security answer safe.</p>
          <button
            type="button"
            className="send-link send-link--inline"
            onClick={() =>
              onShowInfo({
                title: 'Fraud protection',
                body: 'TD will never ask you to share a password, PIN or one-time code. Interac e-Transfer recipients only need the security answer you set here.',
              })
            }
          >
            Learn More
          </button>
        </div>
      </div>

      <footer className="flow-footer">
        {error ? (
          <p className="flow-error" role="alert">
            {error}
          </p>
        ) : null}
        <button type="button" className="btn-flow" onClick={handleNext}>
          Next
        </button>
      </footer>

      {sheet === 'recipient' ? (
        <Sheet
          title="Recipient"
          subtitle="Who are you sending money to?"
          onClose={() => setSheet(null)}
          footer={
            <button
              type="button"
              className="btn btn-primary"
              disabled={!recipientDraft.name.trim() || !recipientDraft.contact.trim()}
              onClick={saveRecipient}
            >
              Save Recipient
            </button>
          }
        >
          <label className="field">
            <span>Name</span>
            <input
              autoFocus
              value={recipientDraft.name}
              onChange={(event) => setRecipientDraft({ ...recipientDraft, name: event.target.value })}
              autoComplete="off"
            />
          </label>
          <label className="field">
            <span>Email or mobile number</span>
            <input
              value={recipientDraft.contact}
              onChange={(event) => setRecipientDraft({ ...recipientDraft, contact: event.target.value })}
              autoComplete="off"
            />
          </label>
        </Sheet>
      ) : null}

      {sheet === 'questions' ? (
        <Sheet
          title="Security question"
          subtitle="Pick one or write your own"
          onClose={() => setSheet(null)}
          footer={
            <button
              type="button"
              className="btn btn-primary"
              disabled={!customQuestion.trim()}
              onClick={() => useQuestion(customQuestion)}
            >
              Use This Question
            </button>
          }
        >
          <label className="field">
            <span>Your question</span>
            <input
              value={customQuestion}
              onChange={(event) => setCustomQuestion(event.target.value)}
              autoComplete="off"
            />
          </label>
          <div className="option-list">
            {SECURITY_QUESTIONS.map((question) => (
              <button key={question} type="button" className="option-row" onClick={() => useQuestion(question)}>
                <span>{question}</span>
                {draft.securityQuestion === question ? <Icon name="check" size={18} className="green-icon" /> : null}
              </button>
            ))}
          </div>
        </Sheet>
      ) : null}

      {sheet === 'frequency' ? (
        <Sheet title="How often" subtitle="Choose the transfer schedule" onClose={() => setSheet(null)}>
          <div className="option-list">
            {FREQUENCIES.map((option) => (
              <button key={option} type="button" className="option-row" onClick={() => chooseFrequency(option)}>
                <span>{option}</span>
                {draft.frequency === option ? <Icon name="check" size={18} className="green-icon" /> : null}
              </button>
            ))}
          </div>
        </Sheet>
      ) : null}
    </div>
  );
}
