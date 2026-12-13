export default function ForsaLogo({
  size = 32,
  showWordmark = true,
}: {
  size?: number;
  showWordmark?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_0_10px_rgba(229,29,59,0.45)]"
      >
        {/* Dynamic slanted crimson F monogram matching reference */}
        <path
          d="M11.8 6.5C12.4 5.2 13.7 4.5 15.1 4.5H31.5C32.2 4.5 32.6 5.2 32.2 5.8L29.7 9.9C29.3 10.6 28.6 11 27.8 11H16.2C15.1 11 14.1 11.7 13.7 12.7L7.9 28.8C7.6 29.6 6.8 30.2 5.9 30.2H2.9C2.1 30.2 1.6 29.4 1.9 28.6L9.4 9.7C9.9 8.5 10.8 7.5 11.8 6.5Z"
          fill="#E51D3B"
        />
        <path
          d="M14.2 16.5H26.4C27.1 16.5 27.5 17.2 27.1 17.8L24.8 21.3C24.4 21.9 23.7 22.3 23 22.3H12.1L14.2 16.5Z"
          fill="#FF2D4A"
        />
      </svg>
      {showWordmark && (
        <span className="font-extrabold text-white text-[17px] tracking-[0.14em]">FORSA</span>
      )}
    </span>
  );
}
