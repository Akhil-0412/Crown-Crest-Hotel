import { useId } from "react";

/** The crowned, interlaced "CC" as line art: no background, sharp at any size. The Cs weave: right one over at the top, left one over at the bottom. */
export default function CrestMark({ className }: { className?: string }) {
  const id = useId();
  const c = (x: number) =>
    `M${x + 13.4} 31.5A17 17 0 1 0 ${x + 13.4} 52.5L${x + 12.2} 51.2A14.9 14.9 0 1 1 ${x + 12.2} 32.8Z`;
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={`${id}g`} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f1d9a0" />
          <stop offset=".5" stopColor="#d3ac5a" />
          <stop offset="1" stopColor="#b98f3e" />
        </linearGradient>
        <mask id={`${id}l`} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
          <path fill="#fff" d="M0 0h64v64H0z" />
          <path d={c(40.6)} fill="#000" stroke="#000" strokeWidth="2.4" clipPath={`url(#${id}t)`} />
        </mask>
        <mask id={`${id}r`} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
          <path fill="#fff" d="M0 0h64v64H0z" />
          <path d={c(26.2)} fill="#000" stroke="#000" strokeWidth="2.4" clipPath={`url(#${id}b)`} />
        </mask>
        <clipPath id={`${id}t`}><path d="M0 0h64v42H0z" /></clipPath>
        <clipPath id={`${id}b`}><path d="M0 42h64v22H0z" /></clipPath>
      </defs>
      <g fill={`url(#${id}g)`}>
        <path d={c(26.2)} mask={`url(#${id}l)`} />
        <path d={c(40.6)} mask={`url(#${id}r)`} />
        <circle cx="19.5" cy="6.4" r="1.7" />
        <circle cx="32" cy="3.4" r="1.7" />
        <circle cx="44.5" cy="6.4" r="1.7" />
      </g>
      <g stroke={`url(#${id}g)`} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M22.4 17 19.6 7.4 27.2 12.8 32 4.8l4.8 8 7.6-5.4L41.6 17Z" />
        <path d="M22.6 20.6h18.8" />
      </g>
    </svg>
  );
}
