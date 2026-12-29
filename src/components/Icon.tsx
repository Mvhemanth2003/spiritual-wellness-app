const paths = {
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" /></>,
  stop: <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />,
  play: <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />,
  pause: <path d="M8 5v14M16 5v14" strokeWidth="3" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  phone: <path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z" />,
  talk: <><path d="M12 4c2.6 3 3.6 6 3.6 8.500S14 17.500 12 19c-2-1.500-3.600-4-3.600-6.500S9.400 7 12 4Z" /><path d="M8.300 10.500C6 9.800 4 10 2.500 10.700 3.500 15.500 7 19 12 19c5 0 8.500-3.500 9.500-8.300-1.500-.700-3.500-.900-5.800-.200" /></>,
  book: <path d="M12 6.500C10 5 7 4.500 3.500 4.800v13C7 17.500 10 18 12 19.500c2-1.500 5-2 8.500-1.700v-13C17 4.500 14 5 12 6.500Zm0 0v13" />,
  mala: <><circle cx="12" cy="10" r="6.800" strokeDasharray=".1 3.500" strokeWidth="3.200" /><path d="M12 18v3.500M10 21.500h4" /></>,
  settings: <><path d="M4 7h9M18 7h2M4 17h2M11 17h9" /><circle cx="15.500" cy="7" r="2.500" /><circle cx="8.500" cy="17" r="2.500" /></>,
  down: <path d="m6 9.500 6 6 6-6" />,
  send: <path d="M12 19V5M5.500 11.500 12 5l6.500 6.500" />,
  share: <path d="M12 15V3.500M8 7l4-3.500L16 7M6 11.500H5v9h14v-9h-1" />,
  open: <path d="M9 6h9v9M18 6 6 18" />,
};

export function Icon({ name, size = 24 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
