export default function InstagramIcon({size = 21}: {size?: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5.3"/>
      <circle cx="12" cy="12" r="4.35"/>
      <circle cx="17.5" cy="6.5" r="1.15" fill="currentColor" stroke="none"/>
    </svg>
  );
}
