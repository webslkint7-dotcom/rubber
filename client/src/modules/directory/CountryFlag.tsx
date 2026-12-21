const COUNTRY_CODES: Record<string, string> = {
  'sri lanka': 'lk', india: 'in', germany: 'de', 'united kingdom': 'gb',
  singapore: 'sg', taiwan: 'tw', netherlands: 'nl', thailand: 'th',
  belgium: 'be', malaysia: 'my', italy: 'it', 'united states': 'us',
  china: 'cn', japan: 'jp', france: 'fr', canada: 'ca', australia: 'au',
};

export function CountryFlag({ country }: { country: string }) {
  const code = COUNTRY_CODES[country.trim().toLowerCase()];
  if (!code) return <span aria-hidden="true" className="text-slate-500">◎</span>;

  const stripes: Record<string, { colors: string[]; vertical?: boolean }> = {
    de: { colors: ['#171717', '#dd0000', '#ffce00'] },
    nl: { colors: ['#ae1c28', '#fff', '#21468b'] },
    be: { colors: ['#171717', '#fdda24', '#ef3340'], vertical: true },
    it: { colors: ['#009246', '#fff', '#ce2b37'], vertical: true },
    fr: { colors: ['#0055a4', '#fff', '#ef4135'], vertical: true },
    th: { colors: ['#a51931', '#fff', '#2d2a4a', '#2d2a4a', '#fff', '#a51931'] },
  };
  const stripe = stripes[code];
  return (
    <svg aria-hidden="true" viewBox="0 0 30 20" className="h-3.5 w-5 shrink-0 overflow-hidden rounded-sm shadow-sm ring-1 ring-black/10">
      {stripe ? stripe.colors.map((color, index) => (
        <rect key={index} fill={color} x={stripe.vertical ? index * 30 / stripe.colors.length : 0} y={stripe.vertical ? 0 : index * 20 / stripe.colors.length} width={stripe.vertical ? 30 / stripe.colors.length : 30} height={stripe.vertical ? 20 : 20 / stripe.colors.length} />
      )) : code === 'in' ? <><path fill="#ff9933" d="M0 0h30v7H0z" /><path fill="#fff" d="M0 7h30v6H0z" /><path fill="#138808" d="M0 13h30v7H0z" /><circle cx="15" cy="10" r="2.2" fill="none" stroke="#000080" strokeWidth="1" /></>
      : code === 'gb' ? <><path fill="#21468b" d="M0 0h30v20H0z" /><path stroke="#fff" strokeWidth="5" d="M0 0l30 20M30 0L0 20" /><path stroke="#c8102e" strokeWidth="2" d="M0 0l30 20M30 0L0 20" /><path stroke="#fff" strokeWidth="7" d="M15 0v20M0 10h30" /><path stroke="#c8102e" strokeWidth="4" d="M15 0v20M0 10h30" /></>
      : code === 'us' || code === 'my' ? <>{Array.from({ length: 13 }, (_, i) => <rect key={i} y={i * 20 / 13} width="30" height={20 / 13} fill={i % 2 ? '#fff' : '#b22234'} />)}<path fill="#23477e" d="M0 0h13v11H0z" /><circle cx="6.5" cy="5.5" r="2" fill={code === 'my' ? '#ffcc00' : '#fff'} /></>
      : code === 'sg' ? <><path fill="#ef3340" d="M0 0h30v10H0z" /><path fill="#fff" d="M0 10h30v10H0z" /><circle cx="6" cy="5" r="3" fill="#fff" /><circle cx="7.3" cy="4.5" r="2.5" fill="#ef3340" /></>
      : code === 'lk' ? <><path fill="#ffbe29" d="M0 0h30v20H0z" /><path fill="#007a4d" d="M2 2h4v16H2z" /><path fill="#ff671f" d="M6 2h4v16H6z" /><path fill="#8d153a" d="M12 2h16v16H12z" /><path fill="#ffbe29" d="m16 12 2-5 4 1 2 4-3 2-5-1z" /></>
      : code === 'tw' ? <><path fill="#fe0000" d="M0 0h30v20H0z" /><path fill="#000095" d="M0 0h15v10H0z" /><circle cx="7.5" cy="5" r="3" fill="#fff" /></>
      : code === 'jp' ? <><path fill="#fff" d="M0 0h30v20H0z" /><circle cx="15" cy="10" r="5" fill="#bc002d" /></>
      : code === 'cn' ? <><path fill="#de2910" d="M0 0h30v20H0z" /><path fill="#ffde00" d="m6 2 1 3h3L8 7l1 3-3-2-3 2 1-3-2-2h3z" /></>
      : code === 'ca' ? <><path fill="#d80621" d="M0 0h7v20H0zm23 0h7v20h-7z" /><path fill="#fff" d="M7 0h16v20H7z" /><path fill="#d80621" d="m15 3 2 5 4-1-2 5-4 4-4-4-2-5 4 1z" /></>
      : <><path fill="#012169" d="M0 0h30v20H0z" /><path fill="#fff" d="m22 5 1 3 3 1-3 1-1 3-1-3-3-1 3-1z" /></>}
    </svg>
  );
}
