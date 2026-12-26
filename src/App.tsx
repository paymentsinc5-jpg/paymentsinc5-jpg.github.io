import { useEffect, useState } from 'react';
import { StatusBar } from './components/StatusBar';
import { BottomNav, type NavTab } from './components/BottomNav';
import { Sheet } from './components/Sheet';
import { CustomizeSheet } from './components/CustomizeSheet';
import { HomeScreen } from './screens/HomeScreen';
import { AccountsScreen } from './screens/AccountsScreen';
import { AccountDetailScreen } from './screens/AccountDetailScreen';
import { MoveMoneyScreen } from './screens/MoveMoneyScreen';
import { SendMoneyScreen } from './screens/SendMoneyScreen';
import { VerifyScreen } from './screens/VerifyScreen';
import { ConfirmationScreen } from './screens/ConfirmationScreen';
import { MoreScreen, RewardsScreen } from './screens/ExtraScreens';
import {
  applyTransfer,
  createDraft,
  loadWallet,
  normalizeDailyLimit,
  saveWallet,
  todayISO,
  validateDraft,
  type ConfirmedTransfer,
  type TransferDraft,
  type WalletState,
} from './wallet';
import type { InfoContent, ScreenName } from './types';

export default function App() {
  const [wallet, setWallet] = useState<WalletState>(() => normalizeDailyLimit(loadWallet()));
  const [screen, setScreen] = useState<ScreenName>('home');
  const [draft, setDraft] = useState<TransferDraft>(() => createDraft(wallet));
  const [confirmation, setConfirmation] = useState<ConfirmedTransfer | null>(null);
  const [sendReturn, setSendReturn] = useState<'move' | 'account'>('move');
  const [verifyError, setVerifyError] = useState('');
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [info, setInfo] = useState<InfoContent | null>(null);

  useEffect(() => {
    saveWallet(wallet);
  }, [wallet]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      document
        .querySelectorAll<HTMLElement>('.screen-scroll, .flow-scroll, .home-scroll')
        .forEach((element) => {
          element.scrollTop = 0;
        });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [screen]);

  const openCustomizer = () => setCustomizerOpen(true);
  const openInfo = (content: InfoContent) => setInfo(content);

  const startSend = (returnTo: 'move' | 'account') => {
    const normalized = normalizeDailyLimit(wallet, todayISO());
    if (normalized !== wallet) setWallet(normalized);
    setDraft(createDraft(normalized, todayISO()));
    setSendReturn(returnTo);
    setVerifyError('');
    setScreen('send');
  };

  const navigate = (tab: NavTab) => {
    if (tab === 'home') {
      setScreen('home');
      return;
    }
    if (tab === 'accounts') {
      setScreen('accounts');
      return;
    }
    if (tab === 'move') {
      const normalized = normalizeDailyLimit(wallet, todayISO());
      if (normalized !== wallet) setWallet(normalized);
      setScreen('move');
      return;
    }
    setScreen(tab);
  };

  const handleSend = () => {
    const today = todayISO();
    const normalized = normalizeDailyLimit(wallet, today);
    const checked = validateDraft(draft, normalized, today);
    if (!checked.ok) {
      setWallet(normalized);
      setVerifyError(checked.error);
      return;
    }
    const result = applyTransfer(normalized, draft, today);
    setWallet(result.wallet);
    setConfirmation(result.confirmation);
    setVerifyError('');
    setScreen('confirmation');
  };

  const navActive: NavTab | null =
    screen === 'home'
      ? 'home'
      : screen === 'accounts' || screen === 'account'
        ? 'accounts'
        : screen === 'move'
          ? 'move'
          : screen === 'rewards'
            ? 'rewards'
            : screen === 'more'
              ? 'more'
              : null;

  const showNav = navActive !== null;

  return (
    <div className="viewport">
      <div className="phone">
        <StatusBar dark={screen === 'home'} />

        {screen === 'home' ? (
          <HomeScreen
            wallet={wallet}
            onOpenAccount={() => setScreen('account')}
            onOpenAccounts={() => setScreen('accounts')}
            onOpenMove={() => navigate('move')}
            onOpenMore={() => setScreen('more')}
            onSecretOpen={openCustomizer}
            onShowInfo={openInfo}
          />
        ) : null}

        {screen === 'accounts' ? (
          <AccountsScreen
            wallet={wallet}
            onOpenAccount={() => setScreen('account')}
            onSecretOpen={openCustomizer}
            onShowInfo={openInfo}
          />
        ) : null}

        {screen === 'account' ? (
          <AccountDetailScreen
            wallet={wallet}
            onBack={() => setScreen('accounts')}
            onStartSend={() => startSend('account')}
            onOpenMove={() => navigate('move')}
            onSecretOpen={openCustomizer}
            onShowInfo={openInfo}
          />
        ) : null}

        {screen === 'move' ? (
          <MoveMoneyScreen onStartSend={() => startSend('move')} onShowInfo={openInfo} />
        ) : null}

        {screen === 'send' ? (
          <SendMoneyScreen
            wallet={wallet}
            draft={draft}
            onChangeDraft={setDraft}
            onBack={() => setScreen(sendReturn === 'account' ? 'account' : 'move')}
            onNext={() => {
              setVerifyError('');
              setScreen('verify');
            }}
            onSecretOpen={openCustomizer}
            onShowInfo={openInfo}
          />
        ) : null}

        {screen === 'verify' ? (
          <VerifyScreen
            wallet={wallet}
            draft={draft}
            error={verifyError}
            onBack={() => {
              setVerifyError('');
              setScreen('send');
            }}
            onCancel={() => {
              setVerifyError('');
              setScreen('move');
            }}
            onSend={handleSend}
          />
        ) : null}

        {screen === 'confirmation' && confirmation ? (
          <ConfirmationScreen
            confirmation={confirmation}
            onClose={() => setScreen('move')}
            onSendAnother={() => startSend('move')}
          />
        ) : null}

        {screen === 'rewards' ? <RewardsScreen onShowInfo={openInfo} /> : null}

        {screen === 'more' ? (
          <MoreScreen wallet={wallet} onSecretOpen={openCustomizer} onShowInfo={openInfo} />
        ) : null}

        {showNav ? <BottomNav active={navActive} onNavigate={navigate} /> : null}

        {customizerOpen ? (
          <CustomizeSheet wallet={wallet} onChange={setWallet} onClose={() => setCustomizerOpen(false)} />
        ) : null}

        {info ? (
          <Sheet
            title={info.title}
            onClose={() => setInfo(null)}
            footer={
              <button type="button" className="btn btn-primary" onClick={() => setInfo(null)}>
                Got it
              </button>
            }
          >
            <p className="info-copy">{info.body}</p>
          </Sheet>
        ) : null}
      </div>
    </div>
  );
}
