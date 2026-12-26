import { Icon } from '../icons';
import { SecretBalance } from '../components/SecretBalance';
import type { WalletState } from '../wallet';
import type { InfoContent } from '../types';

type AccountsScreenProps = {
  wallet: WalletState;
  onOpenAccount: () => void;
  onSecretOpen: () => void;
  onShowInfo: (info: InfoContent) => void;
};

function CdicMark() {
  return (
    <svg className="cdic-mark" width="72" height="38" viewBox="0 0 72 38" fill="none" aria-hidden="true">
      <rect x="0.8" y="0.8" width="70.4" height="36.4" rx="18.2" fill="#5b2b8c" stroke="#f4f0fa" strokeWidth="1.4" />
      <circle cx="17" cy="19" r="10" fill="#f4f0fa" />
      <path
        d="M17 10.4c-3 2.4-4.5 5.3-4.5 8.6s1.5 6.2 4.5 8.6c3-2.4 4.5-5.3 4.5-8.6s-1.5-6.2-4.5-8.6Z"
        fill="#5b2b8c"
      />
      <path d="M7.4 19h19.2M8.8 14.2h16.4M8.8 23.8h16.4" stroke="#f4f0fa" strokeWidth="1.1" />
      <text x="31" y="13.5" fill="#fff" fontSize="5.4" fontWeight="700" letterSpacing="0.15" fontFamily="Arial, sans-serif">
        DEPOSIT
      </text>
      <text x="31" y="20.4" fill="#fff" fontSize="5.4" fontWeight="700" letterSpacing="0.1" fontFamily="Arial, sans-serif">
        PROTECTION
      </text>
      <text x="31" y="27.4" fill="#fff" fontSize="5.2" fontWeight="700" letterSpacing="0.05" fontFamily="Arial, sans-serif">
        DES DÉPÔTS
      </text>
    </svg>
  );
}

export function AccountsScreen({ wallet, onOpenAccount, onSecretOpen, onShowInfo }: AccountsScreenProps) {
  return (
    <div className="screen screen--with-nav">
      <div className="screen-scroll accounts-scroll">
        <h1 className="page-heading">My Accounts</h1>

        <h2 className="section-heading">Banking</h2>
        <section className="accounts-card">
          <button type="button" className="accounts-account-row" onClick={onOpenAccount}>
            <span className="accounts-account-copy">
              <span className="account-card-name">{wallet.profile.accountName}</span>
              <span className="account-card-number">{wallet.profile.accountNumber}</span>
            </span>
            <SecretBalance
              cents={wallet.balanceCents}
              onSecretOpen={onSecretOpen}
              onSingleTap={onOpenAccount}
              className="accounts-account-balance"
              label="Chequing balance"
            />
          </button>
          <button
            type="button"
            className="accounts-link-row"
            onClick={() =>
              onShowInfo({
                title: 'Get a new account',
                body: 'New chequing and savings accounts can be opened in the TD app. Your current account stays as customized.',
              })
            }
          >
            <span className="plus-circle">
              <Icon name="plus" size={18} />
            </span>
            <span>Get a new account</span>
            <Icon name="chevron-right" size={20} className="account-chevron accounts-link-chevron" />
          </button>
        </section>

        <h2 className="section-heading services-heading">Services</h2>
        <button
          type="button"
          className="accounts-service-row"
          onClick={() =>
            onShowInfo({
              title: 'Add Accounts & Services',
              body: 'Add accounts, cards and services in the TD app. Your current account stays exactly as customized.',
            })
          }
        >
          <span className="plus-circle">
            <Icon name="plus" size={18} />
          </span>
          <span>Add Accounts &amp; Services</span>
          <Icon name="chevron-right" size={20} className="account-chevron accounts-link-chevron" />
        </button>

        <button
          type="button"
          className="cdic-note"
          onClick={() =>
            onShowInfo({
              title: 'CDIC',
              body: 'Your deposits may be insurable by the Canada Deposit Insurance Corporation up to $100,000 per depositor, per insured bank, for each account category.',
            })
          }
        >
          <CdicMark />
          <span className="cdic-copy">Your deposits may be insurable by the Canada Deposit Insurance Corporation.</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </button>
      </div>
    </div>
  );
}
