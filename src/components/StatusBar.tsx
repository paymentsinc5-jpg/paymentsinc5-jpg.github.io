import { useEffect, useState } from 'react';

function clockLabel(date: Date): string {
  const hours = date.getHours() % 12 || 12;
  return `${hours}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function StatusBar({ dark = false }: { dark?: boolean }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className={`status-bar${dark ? ' status-bar--dark' : ''}`} aria-hidden="true">
      <span className="status-time">{clockLabel(now)}</span>
      <div className="status-icons">
        <svg width="19" height="14" viewBox="0 0 19 14" fill="currentColor">
          <rect x="0" y="9" width="3" height="5" rx="1" />
          <rect x="5" y="6.5" width="3" height="7.5" rx="1" />
          <rect x="10" y="4" width="3" height="10" rx="1" />
          <rect x="15" y="1.5" width="3" height="12.5" rx="1" opacity=".35" />
        </svg>
        <svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
          <path d="M1.5 5.2a11 11 0 0 1 15 0" />
          <path d="M4.4 8.2a6.7 6.7 0 0 1 9.2 0" />
          <circle cx="9" cy="11.6" r="1.2" fill="currentColor" stroke="none" />
        </svg>
        <svg width="27" height="14" viewBox="0 0 27 14" fill="none">
          <rect x="0.7" y="1" width="22" height="12" rx="3.5" stroke="currentColor" strokeWidth="1.2" opacity=".65" />
          <rect x="2.3" y="2.6" width="4.5" height="8.8" rx="1.8" fill="#ff453a" />
          <path d="M24.2 5v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity=".55" />
        </svg>
      </div>
    </div>
  );
}
