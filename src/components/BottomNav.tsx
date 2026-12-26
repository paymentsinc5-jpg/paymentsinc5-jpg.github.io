import { Icon, type IconName } from '../icons';

export type NavTab = 'home' | 'accounts' | 'move' | 'rewards' | 'more';

const TABS: { id: NavTab; label: string; icon: IconName }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'accounts', label: 'Accounts', icon: 'accounts' },
  { id: 'move', label: 'Move Money', icon: 'move-money' },
  { id: 'rewards', label: 'Rewards', icon: 'rewards' },
  { id: 'more', label: 'More', icon: 'more' },
];

function MoveMoneyIcon({ active }: { active: boolean }) {
  return (
    <svg width="27" height="24" viewBox="0 0 27 24" fill="none" aria-hidden="true">
      <path d="M1.5 8h6M1.5 12h4.5M1.5 16h6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="17.2" cy="12" r="6.9" fill={active ? '#7bc86a' : 'none'} stroke="currentColor" strokeWidth="2" />
      <path
        d="M17.2 8.4v7.2M19.3 10c-.5-.7-1.3-1-2.2-1-1.3 0-2.2.8-2.2 1.8 0 2.2 4.4 1.1 4.4 3.2 0 1-.9 1.8-2.2 1.8-1 0-1.9-.4-2.5-1"
        stroke={active ? '#0c1a09' : 'currentColor'}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BottomNav({ active, onNavigate }: { active: NavTab; onNavigate: (tab: NavTab) => void }) {
  return (
    <nav className="bottom-nav" aria-label="Primary">
      {TABS.map((tab) => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            className={`nav-tab${selected ? ' nav-tab--active' : ''}`}
            onClick={() => onNavigate(tab.id)}
            aria-current={selected ? 'page' : undefined}
          >
            <span className="nav-icon">
              {tab.id === 'move' ? <MoveMoneyIcon active={selected} /> : <Icon name={tab.icon} size={24} />}
            </span>
            <span className="nav-label">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
