import { Icon } from '../icons';
import {
  formatCents,
  formatDateConfirmation,
  parseAmountCents,
  type TransferDraft,
  type WalletState,
} from '../wallet';

type VerifyScreenProps = {
  wallet: WalletState;
  draft: TransferDraft;
  error: string;
  onBack: () => void;
  onCancel: () => void;
  onSend: () => void;
};

export function VerifyScreen({ wallet, draft, error, onBack, onCancel, onSend }: VerifyScreenProps) {
  const amountCents = parseAmountCents(draft.amountInput) ?? 0;
  const senderName = `${wallet.profile.firstName} ${wallet.profile.lastName}`.trim();
  const maskedAnswer = '*'.repeat(draft.securityAnswer.length);

  return (
    <div className="screen flow-screen">
      <header className="topbar">
        <button type="button" className="back-button" onClick={onBack} aria-label="Back">
          <Icon name="chevron-left" size={24} />
        </button>
        <span className="topbar-title">Verify</span>
        <span className="topbar-spacer" aria-hidden="true" />
      </header>

      <div className="flow-scroll verify-scroll">
        <section className="verify-card">
          <div className="verify-section verify-section--first">
            <span className="verify-label">Sender</span>
            <strong>{senderName}</strong>
            <span className="verify-muted">{wallet.profile.email}</span>
          </div>
          <div className="verify-section verify-section--compact">
            <span className="verify-label">Amount</span>
            <strong>{formatCents(amountCents)}</strong>
          </div>
          <div className="verify-section">
            <span className="verify-label">Recipient</span>
            <strong>{draft.recipientName}</strong>
            <span className="verify-muted">{draft.recipientContact}</span>
          </div>
          <div className="verify-section">
            <span className="verify-label">Security question and answer</span>
            <strong>{draft.securityQuestion}</strong>
            <span className="verify-muted verify-answer">{maskedAnswer || '—'}</span>
          </div>
          <div className="verify-section">
            <span className="verify-label">From account</span>
            <strong>{wallet.profile.accountName}</strong>
            <span className="verify-muted">{wallet.profile.accountNumber}</span>
          </div>
          <div className="verify-fee">
            <span className="verify-fee-label">
              <em>Interac e-Transfer</em>® fee
            </span>
            <strong>$0.00</strong>
            <span className="verify-muted">Regular account transaction fees may also apply.</span>
          </div>
        </section>

        <h2 className="schedule-heading">
          Interac <em>e-Transfer</em>® schedule
        </h2>
        <section className="schedule-card">
          <div className="schedule-row">
            <span className="schedule-label">How often</span>
            <strong>{draft.frequency}</strong>
          </div>
          <div className="schedule-divider" />
          <div className="schedule-row">
            <span className="schedule-label">Date</span>
            <strong>{formatDateConfirmation(draft.date)}</strong>
          </div>
        </section>

        <p className="verify-agreement">
          By selecting Send Money, you agree that you have reviewed and confirmed the information provided.
        </p>
      </div>

      <footer className="flow-footer verify-footer">
        {error ? (
          <p className="flow-error" role="alert">
            {error}
          </p>
        ) : null}
        <button type="button" className="btn-flow" onClick={onSend}>
          Send Money
        </button>
        <button type="button" className="btn-cancel" onClick={onCancel}>
          Cancel
        </button>
      </footer>
    </div>
  );
}
