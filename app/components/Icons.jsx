const props = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function Svg({ children, className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

export const Icon = {
  shield: (cls) => (
    <Svg className={cls}>
      <path d="M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z" />
      <path d="M9 12l2 2 4-4" />
    </Svg>
  ),
  lock: (cls) => (
    <Svg className={cls}>
      <rect x="4" y="10" width="16" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 018 0v3" />
    </Svg>
  ),
  unlock: (cls) => (
    <Svg className={cls}>
      <rect x="4" y="10" width="16" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 017-2.8" />
    </Svg>
  ),
  compress: (cls) => (
    <Svg className={cls}>
      <path d="M4 9V5h4" />
      <path d="M20 9V5h-4" />
      <path d="M4 15v4h4" />
      <path d="M20 15v4h-4" />
      <path d="M8 12h8" />
    </Svg>
  ),
  merge: (cls) => (
    <Svg className={cls}>
      <path d="M7 4v5a4 4 0 004 4h2a4 4 0 014 4v3" />
      <path d="M17 4v5a4 4 0 01-4 4h-2" />
    </Svg>
  ),
  split: (cls) => (
    <Svg className={cls}>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M10 12h4" />
      <path d="M12 10v4" />
    </Svg>
  ),
  rotate: (cls) => (
    <Svg className={cls}>
      <path d="M21 12a9 9 0 10-3.5 7.1" />
      <path d="M21 21v-5h-5" />
    </Svg>
  ),
  image: (cls) => (
    <Svg className={cls}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="M21 17l-5-5-7 7" />
    </Svg>
  ),
  imageOut: (cls) => (
    <Svg className={cls}>
      <rect x="3" y="3" width="12" height="16" rx="2" />
      <path d="M15 9h6M18 6l3 3-3 3" />
    </Svg>
  ),
  stamp: (cls) => (
    <Svg className={cls}>
      <path d="M7 14l5-9 5 9" />
      <path d="M4 18h16" />
      <path d="M4 21h16" />
    </Svg>
  ),
  check: (cls) => (
    <Svg className={cls}>
      <path d="M5 12l5 5L20 7" />
    </Svg>
  ),
  cross: (cls) => (
    <Svg className={cls}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  ),
  arrow: (cls) => (
    <Svg className={cls}>
      <path d="M5 12h14" />
      <path d="M13 5l7 7-7 7" />
    </Svg>
  ),
  file: (cls) => (
    <Svg className={cls}>
      <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z" />
      <path d="M14 3v5h5" />
    </Svg>
  ),
  briefcase: (cls) => (
    <Svg className={cls}>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2" />
    </Svg>
  ),
  gavel: (cls) => (
    <Svg className={cls}>
      <path d="M14 3l7 7-3 3-7-7 3-3z" />
      <path d="M10 7l7 7" />
      <path d="M3 21h14" />
      <path d="M5 17l4-4" />
    </Svg>
  ),
  heart: (cls) => (
    <Svg className={cls}>
      <path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0112 6a5.5 5.5 0 019.5 6c-2.5 4.5-9.5 9-9.5 9z" />
    </Svg>
  ),
  id: (cls) => (
    <Svg className={cls}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="12" r="2.2" />
      <path d="M14 10h4M14 14h4M5 17c1-2 3-2.5 4-2.5S12 15 13 17" />
    </Svg>
  ),
  drop: (cls) => (
    <Svg className={cls}>
      <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
      <path d="M12 15V3" />
      <path d="M7 8l5-5 5 5" />
    </Svg>
  ),
  spark: (cls) => (
    <Svg className={cls}>
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.5 5.5l2 2M16.5 16.5l2 2M5.5 18.5l2-2M16.5 7.5l2-2" />
    </Svg>
  ),
  sparkles: (cls) => (
    <Svg className={cls}>
      <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z" />
      <path d="M18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14z" />
    </Svg>
  ),
  loader: (cls) => (
    <Svg className={cls}>
      <path d="M12 3a9 9 0 019 9" />
    </Svg>
  ),
};
