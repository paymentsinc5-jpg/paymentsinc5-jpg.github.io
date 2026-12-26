import { Icon } from '../icons';
import { formatCents, formatDateConfirmation, type ConfirmedTransfer } from '../wallet';

type ConfirmationScreenProps = {
  confirmation: ConfirmedTransfer;
  onClose: () => void;
  onSendAnother: () => void;
};

function SuccessMark() {
  return (
    <svg className="success-mark" width="72" height="63" viewBox="0 0 98 86" fill="none" aria-hidden="true">
      <rect x="30" y="3" width="7" height="7" fill="#3f8d32" transform="rotate(-18 30 3)" />
      <rect x="48" y="0" width="7" height="7" fill="#3f8d32" transform="rotate(-12 48 0)" />
      <rect x="66" y="7" width="7" height="7" fill="#3f8d32" transform="rotate(22 66 7)" />
      <rect x="19" y="17" width="6" height="6" fill="#3f8d32" transform="rotate(-28 19 17)" />
      <rect x="79" y="20" width="6" height="6" fill="#3f8d32" transform="rotate(32 79 20)" />
      <circle cx="49" cy="50" r="30" fill="#3b8f39" />
      <circle cx="49" cy="50" r="25.5" fill="#51b548" />
      <path d="m36 50 9 9 17-19" stroke="#2d6e2d" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M66 33a25 25 0 0 0-31-3" stroke="#8bd67f" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ConfirmationScreen({ confirmation, onClose, onSendAnother }: ConfirmationScreenProps) {
  const { draft } = confirmation;
  const maskedAnswer = '*'.repeat(draft.securityAnswer.length);

  return (
    <div className="screen flow-screen">
      <header className="topbar">
        <button type="button" className="back-button back-button--x" onClick={onClose} aria-label="Close confirmation">
          <Icon name="close" size={20} />
        </button>
        <span className="topbar-title">Confirmation</span>
        <span className="topbar-spacer" aria-hidden="true" />
      </header>

      <div className="flow-scroll confirmation-scroll">
        <div className="success-block">
          <SuccessMark />
          <h1>Money sent</h1>
          <p className="success-sub">The recipient will be notified.</p>
          <p className="confirmation-number">Confirmation # {confirmation.confirmationNumber}</p>
        </div>

        <section className="verify-card confirmation-card">
          <div className="verify-section verify-section--first">
            <span className="verify-label">Sender</span>
            <strong>{confirmation.senderName}</strong>
            <span className="verify-muted">{confirmation.senderEmail}</span>
          </div>
          <div className="verify-section verify-section--compact">
            <span className="verify-label">Amount</span>
            <strong>{formatCents(confirmation.amountCents)}</strong>
          </div>
          <div className="verify-section">
            <span className="verify-label">Recipient</span>
            <strong>{confirmation.recipientName}</strong>
            <span className="verify-muted">{confirmation.recipientContact}</span>
          </div>
          <div className="verify-section">
            <span className="verify-label">Security question and answer</span>
            <strong>{draft.securityQuestion}</strong>
            <span className="verify-muted verify-answer">{maskedAnswer || '—'}</span>
          </div>
          <div className="verify-section">
            <span className="verify-label">From account</span>
            <strong>{confirmation.accountName}</strong>
            <span className="verify-muted">{confirmation.accountNumber}</span>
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
      </div>

      <footer className="flow-footer">
        <button type="button" className="btn-flow" onClick={onSendAnother}>
          Send another transfer
        </button>
      </footer>
    </div>
  );
}
