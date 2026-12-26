import { useMemo, useState } from 'react';
import { Icon } from '../icons';
import { Sheet } from '../components/Sheet';
import { SecretBalance } from '../components/SecretBalance';
import {
  formatCents,
  formatDateLong,
  groupTransactions,
  remainingLimitCents,
  type Transaction,
  type WalletState,
} from '../wallet';
import type { InfoContent } from '../types';

type AccountDetailScreenProps = {
  wallet: WalletState;
  onBack: () => void;
  onStartSend: () => void;
  onOpenMove: () => void;
  onSecretOpen: () => void;
  onShowInfo: (info: InfoContent) => void;
};

type DetailTab = 'activity' | 'details' | 'manage';

export function AccountDetailScreen({
  wallet,
  onBack,
  onStartSend,
  onOpenMove,
  onSecretOpen,
  onShowInfo,
}: AccountDetailScreenProps) {
  const [tab, setTab] = useState<DetailTab>('activity');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = needle
      ? wallet.transactions.filter(
          (tx) => tx.title.toLowerCase().includes(needle) || tx.subtitle.toLowerCase().includes(needle),
        )
      : wallet.transactions;
    return groupTransactions(filtered);
  }, [query, wallet.transactions]);

  const owner = `${wallet.profile.firstName} ${wallet.profile.lastName}`.trim();

  return (
    <div className="screen screen--with-nav account-screen">
      <header className="topbar">
        <button type="button" className="back-button" onClick={onBack} aria-label="Back">
          <Icon name="chevron-left" size={24} />
        </button>
        <span className="topbar-title">Banking</span>
        <span className="topbar-spacer" aria-hidden="true" />
      </header>

      <div className="screen-scroll account-scroll">
        <div className="account-hero">
          <div className="account-hero-number">{wallet.profile.accountNumber}</div>
          <div className="account-hero-name">{wallet.profile.accountName}</div>
          <SecretBalance
            cents={wallet.balanceCents}
            onSecretOpen={onSecretOpen}
            className="account-hero-balance"
            label="Chequing balance"
          />
        </div>

        <div className="account-actions" aria-label="Account actions">
          <button type="button" className="action-pill" onClick={onStartSend}>
            <Icon name="send" size={20} />
            <span>Interac e-Transfer</span>
          </button>
          <button type="button" className="action-pill" onClick={onOpenMove}>
            <Icon name="transfer" size={21} />
            <span>Transfer</span>
          </button>
          <button type="button" className="action-pill" onClick={onOpenMove}>
            <Icon name="bill" size={20} />
            <span>Pay Bills</span>
          </button>
        </div>

        <div className="detail-tabs" role="tablist" aria-label="Account sections">
          {(['activity', 'details', 'manage'] as DetailTab[]).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={tab === item}
              className={`detail-tab${tab === item ? ' detail-tab--active' : ''}`}
              onClick={() => setTab(item)}
            >
              {item === 'activity' ? 'Activity' : item === 'details' ? 'Details' : 'Manage'}
            </button>
          ))}
        </div>

        {tab === 'activity' ? (
          <>
            <div className="transactions-head">
              <h2>Transactions</h2>
              <div className="transactions-tools">
                <button
                  type="button"
                  className="tool-button"
                  aria-label="Statements"
                  onClick={() =>
                    onShowInfo({
                      title: 'Statements',
                      body: 'No monthly statements are available right now. Your full transaction list is shown under Activity.',
                    })
                  }
                >
                  <Icon name="statement" size={22} />
                </button>
                <button
                  type="button"
                  className="tool-button"
                  aria-label="Search transactions"
                  aria-expanded={searchOpen}
                  onClick={() => {
                    setSearchOpen((open) => !open);
                    if (searchOpen) setQuery('');
                  }}
                >
                  <Icon name="search" size={22} />
                </button>
              </div>
            </div>

            {searchOpen ? (
              <div className="tx-search">
                <Icon name="search" size={17} />
                <input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search transactions"
                  aria-label="Search transactions"
                />
                {query ? (
                  <button type="button" className="tx-search-clear" aria-label="Clear search" onClick={() => setQuery('')}>
                    <Icon name="close" size={16} />
                  </button>
                ) : null}
              </div>
            ) : null}

            <section className="transactions-panel">
              {groups.length === 0 ? <p className="empty-copy transactions-empty">No transactions match your search.</p> : null}

              {groups.map((group, groupIndex) => (
                <div key={`${group.date}-${groupIndex}`} className="tx-group">
                  <div className="tx-date">{formatDateLong(group.date)}</div>
                  {group.items.map((tx) => (
                    <button key={tx.id} type="button" className="tx-row" onClick={() => setSelectedTx(tx)}>
                      <span className="tx-main">
                        <span className="tx-title">{tx.title}</span>
                        <span className="tx-subtitle">{tx.subtitle}</span>
                      </span>
                      <span className="tx-side">
                        <span className={`tx-amount${tx.amountCents > 0 ? ' tx-amount--positive' : ''}`}>
                          {formatCents(tx.amountCents)}
                        </span>
                        <span className="tx-balance">{formatCents(tx.balanceCents)}</span>
                      </span>
                      <Icon name="chevron-right" size={16} className="tx-chevron" />
                    </button>
                  ))}
                </div>
              ))}
            </section>
          </>
        ) : null}

        {tab === 'details' ? (
          <section className="info-panel">
            <dl className="detail-list">
              <div>
                <dt>Account</dt>
                <dd>{wallet.profile.accountName}</dd>
              </div>
              <div>
                <dt>Account number</dt>
                <dd>{wallet.profile.accountNumber}</dd>
              </div>
              <div>
                <dt>Account owner</dt>
                <dd>{owner}</dd>
              </div>
              <div>
                <dt>Account type</dt>
                <dd>Chequing</dd>
              </div>
              <div>
                <dt>Available balance</dt>
                <dd>{formatCents(wallet.balanceCents)}</dd>
              </div>
              <div>
                <dt>Interac e-Transfer limit left today</dt>
                <dd>{formatCents(remainingLimitCents(wallet))}</dd>
              </div>
            </dl>
          </section>
        ) : null}

        {tab === 'manage' ? (
          <section className="manage-panel">
            <button type="button" className="manage-row" onClick={onSecretOpen}>
              <span>
                <strong>Customize this account</strong>
                <small>Secret mode: name, number, balance and more</small>
              </span>
              <Icon name="chevron-right" size={18} />
            </button>
            <button
              type="button"
              className="manage-row"
              onClick={() =>
                onShowInfo({
                  title: 'Account alerts',
                  body: 'No account alerts are set up right now. Your balance and activity update instantly.',
                })
              }
            >
              <span>
                <strong>Account alerts</strong>
                <small>Low balance and deposit notifications</small>
              </span>
              <Icon name="chevron-right" size={18} />
            </button>
          </section>
        ) : null}
      </div>

      {selectedTx ? (
        <Sheet
          title={selectedTx.title}
          subtitle={selectedTx.subtitle}
          onClose={() => setSelectedTx(null)}
          footer={
            <button type="button" className="btn btn-primary" onClick={() => setSelectedTx(null)}>
              Close
            </button>
          }
        >
          <dl className="detail-list">
            <div>
              <dt>Date</dt>
              <dd>{formatDateLong(selectedTx.date)}</dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd className={selectedTx.amountCents > 0 ? 'positive-text' : undefined}>
                {formatCents(selectedTx.amountCents)}
              </dd>
            </div>
            <div>
              <dt>Balance after transaction</dt>
              <dd>{formatCents(selectedTx.balanceCents)}</dd>
            </div>
            <div>
              <dt>Account</dt>
              <dd>
                {wallet.profile.accountName} · {wallet.profile.accountNumber}
              </dd>
            </div>
          </dl>
        </Sheet>
      ) : null}
    </div>
  );
}
