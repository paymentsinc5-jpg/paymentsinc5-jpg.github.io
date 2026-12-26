import { Icon } from '../icons';
import { SecretBalance } from '../components/SecretBalance';
import { formatCents, type WalletState } from '../wallet';
import type { InfoContent } from '../types';

type MoreScreenProps = {
  wallet: WalletState;
  onSecretOpen: () => void;
  onShowInfo: (info: InfoContent) => void;
};

export function RewardsScreen({ onShowInfo }: { onShowInfo: (info: InfoContent) => void }) {
  return (
    <div className="screen screen--with-nav">
      <div className="screen-scroll accounts-scroll">
        <h1 className="page-heading">Rewards</h1>
        <section className="panel rewards-hero">
          <span className="eyebrow">Cash back</span>
          <strong className="rewards-amount">$0.00</strong>
          <p className="section-help">No cash back rewards yet.</p>
          <button
            type="button"
            className="btn btn-outline-green rewards-button"
            onClick={() =>
              onShowInfo({
                title: 'Rewards',
                body: 'Your chequing account doesn’t earn cash back rewards. Offers and cash back will appear here when available.',
              })
            }
          >
            How rewards work
          </button>
        </section>
        <section className="panel rewards-panel">
          <div className="spend-head">
            <h2 className="panel-title">Offers</h2>
            <span className="pill-note">Just for you</span>
          </div>
          <p className="section-help">No offers available right now.</p>
        </section>
      </div>
    </div>
  );
}

export function MoreScreen({ wallet, onSecretOpen, onShowInfo }: MoreScreenProps) {
  const initials = `${wallet.profile.firstName.charAt(0)}${wallet.profile.lastName.charAt(0)}`.toUpperCase() || 'TD';
  const fullName = `${wallet.profile.firstName} ${wallet.profile.lastName}`.trim();

  return (
    <div className="screen screen--with-nav">
      <div className="screen-scroll accounts-scroll">
        <h1 className="page-heading">More</h1>

        <section className="panel profile-panel">
          <div className="profile-avatar" aria-hidden="true">
            {initials}
          </div>
          <div className="profile-copy">
            <strong>{fullName}</strong>
            <span>{wallet.profile.email}</span>
          </div>
          <SecretBalance
            cents={wallet.balanceCents}
            onSecretOpen={onSecretOpen}
            className="profile-balance"
            label="Chequing balance"
          />
        </section>

        <section className="panel more-list">
          <button type="button" className="more-row" onClick={onSecretOpen}>
            <span className="more-row-icon">
              <Icon name="shield" size={21} />
            </span>
            <span className="more-row-copy">
              <strong>Customize Wallet</strong>
              <small>Secret mode: name, account, balance and more</small>
            </span>
            <Icon name="chevron-right" size={18} />
          </button>
          <button
            type="button"
            className="more-row"
            onClick={() =>
              onShowInfo({
                title: 'Personal details',
                body: `${fullName} · ${wallet.profile.email}\n${wallet.profile.accountName} · ${wallet.profile.accountNumber}\nBalance: ${formatCents(wallet.balanceCents)}`,
              })
            }
          >
            <span className="more-row-icon">
              <Icon name="accounts" size={21} />
            </span>
            <span className="more-row-copy">
              <strong>Personal details</strong>
              <small>Name, email and account numbers</small>
            </span>
            <Icon name="chevron-right" size={18} />
          </button>
          <button
            type="button"
            className="more-row"
            onClick={() =>
              onShowInfo({
                title: 'Security',
                body: 'Your details are stored on this device. Clear this site’s browser data to erase your wallet and activity.',
              })
            }
          >
            <span className="more-row-icon">
              <Icon name="shield" size={21} />
            </span>
            <span className="more-row-copy">
              <strong>Security</strong>
              <small>Privacy and stored data</small>
            </span>
            <Icon name="chevron-right" size={18} />
          </button>
          <button
            type="button"
            className="more-row"
            onClick={() =>
              onShowInfo({
                title: 'About this wallet',
                body: 'A customizable TD wallet for balances, activity, e-Transfers and spending insights.',
              })
            }
          >
            <span className="more-row-icon">
              <Icon name="more" size={21} />
            </span>
            <span className="more-row-copy">
              <strong>About</strong>
              <small>Version 1.0 · offline ready</small>
            </span>
            <Icon name="chevron-right" size={18} />
          </button>
        </section>
      </div>
    </div>
  );
}
