import { useState, type ReactNode } from 'react';
import { Icon, type IconName } from '../icons';
import type { InfoContent } from '../types';

type MoveMoneyScreenProps = {
  onStartSend: () => void;
  onShowInfo: (info: InfoContent) => void;
};

type MoveRow = {
  id: string;
  title: ReactNode;
  description: ReactNode;
  icon: IconName;
  action: 'send' | InfoContent;
};

const ROWS: MoveRow[] = [
  {
    id: 'etransfer',
    title: <em>Interac e-Transfer</em>,
    description: 'Send money, view your payment history and manage your contacts',
    icon: 'send',
    action: 'send',
  },
  {
    id: 'transfer',
    title: 'Transfer Between Accounts',
    description: 'Transfer between your TD accounts',
    icon: 'transfer',
    action: {
      title: 'Transfer Between Accounts',
      body: 'You have one TD account linked. Use Interac e-Transfer to send money out and deduct it from your balance.',
    },
  },
  {
    id: 'bills',
    title: 'Bill Payments',
    description: 'Pay bills and manage your scheduled payments and payees',
    icon: 'bill',
    action: {
      title: 'Bill Payments',
      body: 'No payees are set up yet. Your chequing balance only changes when you add money in secret mode or send an Interac e-Transfer.',
    },
  },
  {
    id: 'bring',
    title: 'Bring Money to TD',
    description: (
      <>
        Bring money to your TD account from your account at an external financial institution with{' '}
        <em>Interac e-Transfer</em>®.
      </>
    ),
    icon: 'bring',
    action: {
      title: 'Bring Money to TD',
      body: 'To add money, triple-tap any balance and open Customize Wallet.',
    },
  },
  {
    id: 'deposit',
    title: 'Deposit Cheque',
    description: 'Take a photo of your cheque for deposit and view mobile deposit history',
    icon: 'camera',
    action: {
      title: 'Deposit Cheque',
      body: 'Mobile cheque deposit is unavailable right now. Triple-tap any balance to add funds in secret mode.',
    },
  },
  {
    id: 'request',
    title: 'Request Money',
    description: (
      <>
        Request money from a person or business using <em>Interac e-Transfer</em>®
      </>
    ),
    icon: 'request',
    action: {
      title: 'Request Money',
      body: 'No money requests right now. You can send an Interac e-Transfer from this menu.',
    },
  },
  {
    id: 'global',
    title: 'TD Global Transfer',
    description: 'Securely send money internationally',
    icon: 'globe',
    action: {
      title: 'TD Global Transfer',
      body: 'International transfers are unavailable right now. Use Interac e-Transfer to send money.',
    },
  },
  {
    id: 'currency',
    title: 'Order Foreign Currency',
    description: 'Order foreign currency online and pick it up at your TD branch',
    icon: 'currency',
    action: {
      title: 'Order Foreign Currency',
      body: 'No foreign currency orders right now. Your balance is shown in Canadian dollars.',
    },
  },
];

export function MoveMoneyScreen({ onStartSend, onShowInfo }: MoveMoneyScreenProps) {
  const [scrolled, setScrolled] = useState(false);

  return (
    <div className="screen screen--with-nav move-screen">
      <header className={`topbar move-topbar${scrolled ? ' move-topbar--visible' : ''}`} aria-hidden={!scrolled}>
        <span className="topbar-spacer" />
        <span className="topbar-title">Move Money</span>
        <span className="topbar-spacer" />
      </header>

      <div
        className="screen-scroll move-scroll"
        onScroll={(event) => {
          const next = event.currentTarget.scrollTop > 18;
          if (next !== scrolled) setScrolled(next);
        }}
      >
        <h1 className="page-heading move-heading">Move Money</h1>

        <section className="move-card">
          {ROWS.map((row) => (
            <button
              key={row.id}
              type="button"
              className="move-row"
              onClick={() => {
                if (row.action === 'send') onStartSend();
                else onShowInfo(row.action);
              }}
            >
              <span className="move-row-icon">
                <Icon name={row.icon} size={25} />
              </span>
              <span className="move-row-copy">
                <span className="move-row-title">
                  {row.title}
                  {row.id === 'etransfer' ? '®' : null}
                </span>
                <span className="move-row-desc">{row.description}</span>
              </span>
              <Icon name="chevron-right" size={18} className="move-row-chevron" />
            </button>
          ))}
        </section>
      </div>
    </div>
  );
}
