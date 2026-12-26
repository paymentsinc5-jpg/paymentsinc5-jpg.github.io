import { useMemo, useState } from 'react';
import { Icon, type IconName } from '../icons';
import { SecretBalance } from '../components/SecretBalance';
import { formatCents, formatSpendCents, type WalletState } from '../wallet';
import type { InfoContent } from '../types';

type HomeScreenProps = {
  wallet: WalletState;
  onOpenAccount: () => void;
  onOpenAccounts: () => void;
  onOpenMove: () => void;
  onOpenMore: () => void;
  onSecretOpen: () => void;
  onShowInfo: (info: InfoContent) => void;
};

const SHORTCUTS: { label: string; icon: IconName; action: 'transfer' | 'bills' | 'deposit' | 'more' }[] = [
  { label: 'Transfer', icon: 'transfer', action: 'transfer' },
  { label: 'Pay bills', icon: 'bill', action: 'bills' },
  { label: 'Deposit', icon: 'bring', action: 'deposit' },
  { label: 'More', icon: 'more', action: 'more' },
];

export function HomeScreen({
  wallet,
  onOpenAccount,
  onOpenAccounts,
  onOpenMove,
  onOpenMore,
  onSecretOpen,
  onShowInfo,
}: HomeScreenProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return wallet.transactions.slice(0, 5);
    return wallet.transactions.filter(
      (tx) => tx.title.toLowerCase().includes(needle) || tx.subtitle.toLowerCase().includes(needle),
    );
  }, [query, wallet.transactions]);

  const handleShortcut = (action: (typeof SHORTCUTS)[number]['action']) => {
    if (action === 'transfer' || action === 'bills') {
      onOpenMove();
      return;
    }
    if (action === 'more') {
      onOpenMore();
      return;
    }
    onShowInfo({
      title: 'Deposit',
      body: 'Mobile cheque deposits are unavailable right now. Open Move Money → Deposit Cheque for details.',
    });
  };

  const greeting = wallet.profile.firstName.trim().toUpperCase();

  return (
    <div className="screen home-screen">
      <div className="home-scroll">
        <section className="home-hero">
          <div className="hero-tools">
            <button
              type="button"
              className="hero-round-button"
              aria-label="Messages"
              onClick={() => onShowInfo({ title: 'Messages', body: 'You have no new messages.' })}
            >
              <Icon name="envelope" size={20} />
            </button>
          </div>
          <h1 className="hero-greeting">
            Good evening,
            <br />
            {greeting || 'THERE'}
          </h1>
          <button type="button" className="hero-search" onClick={() => setSearchOpen(true)}>
            <Icon name="search" size={19} />
            <span>Search</span>
          </button>
          <div className="hero-shortcuts" aria-label="Shortcuts">
            {SHORTCUTS.map((shortcut) => (
              <button
                key={shortcut.label}
                type="button"
                className="hero-shortcut"
                onClick={() => handleShortcut(shortcut.action)}
              >
                <Icon name={shortcut.icon} size={17} />
                <span>{shortcut.label}</span>
              </button>
            ))}
          </div>
        </section>

        <div className="home-content">
          <section className="home-accounts">
            <div className="home-accounts-head">
              <button type="button" className="home-heading-link" onClick={onOpenAccounts}>
                <h2>My Accounts</h2>
                <Icon name="chevron-right" size={24} />
              </button>
              <button
                type="button"
                className="home-more-button"
                aria-label="Account options"
                onClick={() =>
                  onShowInfo({
                    title: 'Account options',
                    body: 'Open My Accounts to see your chequing account, services and CDIC information. Triple-tap any balance to open secret mode.',
                  })
                }
              >
                <span aria-hidden="true">•••</span>
              </button>
            </div>

            <div className="home-accounts-card">
              <div className="banking-header">Banking</div>
              <button type="button" className="account-card account-card--home" onClick={onOpenAccount}>
                <span className="account-card-main">
                  <span className="account-card-name">{wallet.profile.accountName}</span>
                  <span className="account-card-number">{wallet.profile.accountNumber}</span>
                </span>
                <SecretBalance
                  cents={wallet.balanceCents}
                  onSecretOpen={onSecretOpen}
                  onSingleTap={onOpenAccount}
                  className="account-card-balance"
                  label="Chequing balance"
                />
              </button>
            </div>
          </section>

          <button
            type="button"
            className="panel-link-row home-add-row"
            onClick={() =>
              onShowInfo({
                title: 'Add Accounts and Services',
                body: 'New chequing, savings and credit accounts are unavailable right now. Your current account stays exactly as customized.',
              })
            }
          >
            <span className="plus-circle">
              <Icon name="plus" size={18} />
            </span>
            <span>Add Accounts and Services</span>
          </button>

          <section className="spend-section">
            <button
              type="button"
              className="spend-section-head"
              onClick={() =>
                onShowInfo({
                  title: 'TD MySpend',
                  body: `${formatCents(wallet.spending.totalCents)} spent this month, ${formatCents(wallet.spending.otherCents)} in other spending and ${formatCents(wallet.spending.retailCents)} in retail purchases.${wallet.spending.note ? ` ${wallet.spending.note}` : ''}`,
                })
              }
            >
              <span>TD MySpend</span>
              <Icon name="chevron-right" size={24} />
            </button>
            <div className="panel spend-panel">
              <p className="spend-intro">This month, you've spent</p>
              <div className="spend-highlight">
                <div>
                  <div className="spend-total">{formatSpendCents(wallet.spending.totalCents)}</div>
                  {wallet.spending.note ? <p className="spend-sub">{wallet.spending.note}</p> : null}
                </div>
                <svg className="spend-gauge" width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
                  <circle cx="17" cy="17" r="14.5" stroke="#ff6b61" strokeWidth="2.4" />
                  <path d="M8.5 18.5a8.8 8.8 0 0 1 17 0" stroke="#ff6b61" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 3.4" />
                  <path d="m17 21 6.2-8.2" stroke="#ff6b61" strokeWidth="2.3" strokeLinecap="round" />
                  <circle cx="17" cy="21" r="2" fill="#ff6b61" />
                </svg>
              </div>
              <div className="spend-tiles">
                <div className="spend-tile">
                  <span>{formatSpendCents(wallet.spending.otherCents)}</span>
                  <small>Other spending</small>
                </div>
                <div className="spend-tile">
                  <span>{formatSpendCents(wallet.spending.retailCents)}</span>
                  <small>Retail purchases</small>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {searchOpen ? (
        <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search">
          <div className="search-overlay-top">
            <div className="search-field">
              <Icon name="search" size={19} />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search transactions"
                aria-label="Search transactions"
              />
            </div>
            <button type="button" className="text-link search-cancel" onClick={() => setSearchOpen(false)}>
              Cancel
            </button>
          </div>
          <p className="search-caption">{query.trim() ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Recent activity'}</p>
          <div className="search-results">
            {results.length === 0 ? <p className="empty-copy">No transactions match “{query.trim()}”.</p> : null}
            {results.map((tx) => (
              <button
                key={tx.id}
                type="button"
                className="tx-row tx-row--button"
                onClick={() => {
                  setSearchOpen(false);
                  onOpenAccount();
                }}
              >
                <span className="tx-main">
                  <span className="tx-title">{tx.title}</span>
                  <span className="tx-subtitle">{tx.subtitle}</span>
                </span>
                <span className="tx-side">
                  <span className={`tx-amount${tx.amountCents > 0 ? ' tx-amount--positive' : ''}`}>
                    {formatCents(tx.amountCents)}
                  </span>
                  <span className="tx-balance">Balance: {formatCents(tx.balanceCents)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
