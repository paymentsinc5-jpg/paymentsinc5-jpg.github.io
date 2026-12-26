import type { ReactNode, SVGProps } from 'react';

export type IconName =
  | 'chevron-right'
  | 'chevron-left'
  | 'search'
  | 'envelope'
  | 'home'
  | 'accounts'
  | 'rewards'
  | 'more'
  | 'move-money'
  | 'send'
  | 'transfer'
  | 'bill'
  | 'bring'
  | 'camera'
  | 'request'
  | 'globe'
  | 'currency'
  | 'statement'
  | 'calendar'
  | 'eye'
  | 'eye-off'
  | 'close'
  | 'check'
  | 'spark'
  | 'plus'
  | 'shield';

type IconProps = Omit<SVGProps<SVGSVGElement>, 'name'> & {
  name: IconName;
  size?: number;
};

export function Icon({ name, size = 24, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}

const paths: Record<IconName, ReactNode> = {
  'chevron-right': <path d="m9 5 7 7-7 7" />,
  'chevron-left': <path d="m15 5-7 7 7 7" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  envelope: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="3" />
      <path d="m4 8 8 5.5L20 8" />
    </>
  ),
  home: (
    <>
      <path d="M4 10.5 12 4l8 6.5" />
      <path d="M6 9.5V20h12V9.5" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  accounts: (
    <>
      <rect x="3.5" y="6" width="17" height="13" rx="3" />
      <path d="M3.5 10h17" />
      <path d="M7 3.5h10" />
    </>
  ),
  rewards: (
    <>
      <rect x="4" y="9" width="16" height="11" rx="2" />
      <path d="M12 9v11M4 13h16" />
      <path d="M12 9c-1.7 0-4.5-.7-4.5-2.6C7.5 5 9.5 4 12 9Zm0 0c1.7 0 4.5-.7 4.5-2.6C16.5 5 14.5 4 12 9Z" />
    </>
  ),
  more: <path d="M4 7h16M4 12h16M4 17h16" />,
  'move-money': (
    <>
      <path d="M2.5 9h5.5M2.5 12h4M2.5 15h5.5" />
      <circle cx="15.5" cy="12" r="6" />
      <path d="M15.5 8.8v6.4M17.4 10.2c-.5-.6-1.2-.9-2-.9-1.2 0-2 .7-2 1.6 0 2 4 1 4 2.9 0 .9-.8 1.6-2 1.6-.9 0-1.7-.3-2.2-.9" />
    </>
  ),
  send: (
    <>
      <path d="M20.5 3.5 3.5 10l6.5 3 3 6.5 7.5-16Z" />
      <path d="m10 13 4-4" />
    </>
  ),
  transfer: (
    <>
      <path d="M4 8h15M15 4l4 4-4 4" />
      <path d="M20 16H5M9 12l-4 4 4 4" />
    </>
  ),
  bill: (
    <>
      <path d="M6 3.5h8l4 4V20.5H6z" />
      <path d="M14 3.5v4h4M9 12h6M9 15.5h6" />
    </>
  ),
  bring: (
    <>
      <path d="M5 19 19 5M11 5h8v8" />
    </>
  ),
  camera: (
    <>
      <path d="M4 7.5h3l1.5-2h7l1.5 2h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5Z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  request: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7v10M14.7 9c-.6-.8-1.5-1.1-2.7-1.1-1.4 0-2.5.8-2.5 1.9 0 2.4 5 1.2 5 3.5 0 1.1-1.1 1.9-2.6 1.9-1.1 0-2.1-.4-2.7-1.1" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5S9.6 5.8 12 3.5Z" />
    </>
  ),
  currency: (
    <>
      <path d="M20 8.5A8.5 8.5 0 0 0 5.3 6M4 4v3.5h3.5M4 15.5A8.5 8.5 0 0 0 18.7 18M20 20v-3.5h-3.5" />
      <path d="M12 7.5v9M14.6 9.3c-.5-.7-1.4-1.1-2.6-1.1-1.4 0-2.5.8-2.5 1.8 0 2.4 5 1.2 5 3.5 0 1.1-1.1 1.9-2.6 1.9-1.1 0-2.1-.4-2.7-1.2" />
    </>
  ),
  statement: (
    <>
      <path d="M6.5 3.5h8l3.5 3.5v13.5h-11.5z" />
      <path d="M14.5 3.5V7H18M9.5 11.5h6M9.5 15h6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="2.7" />
    </>
  ),
  'eye-off': (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 6.2c.5-.1.9-.2 1.4-.2 6 0 9.5 6 9.5 6a17 17 0 0 1-2.9 3.6M6.3 7.6A16 16 0 0 0 2.5 12S6 18 12 18c1.4 0 2.7-.3 3.9-.8" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12.5 4.5 4.5L19 6.5" />,
  spark: (
    <>
      <path d="M4 16c2.5 0 3-5 5.5-5S12 18 15 18s2.5-5 5-5" />
      <path d="M4 9c2.5 0 3-3 5.5-3S12 10 15 10s2.5-3 5-3" opacity=".55" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  shield: (
    <>
      <path d="M12 3.5 19 6v5.5c0 4.3-2.8 7.4-7 9-4.2-1.6-7-4.7-7-9V6z" />
      <path d="m9 12 2.2 2.2L15.3 10" />
    </>
  ),
};
