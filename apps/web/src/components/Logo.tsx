interface LogoProps {
  className?: string;
  /** Font size in px for the wordmark. */
  size?: number;
}

/** Assemble wordmark: a serif masthead, no symbol. */
export default function Logo({ className = '', size = 22 }: LogoProps) {
  return (
    <span
      className={`display inline-block whitespace-nowrap ${className}`}
      style={{ fontSize: size, lineHeight: 1 }}
    >
      Assemble
    </span>
  );
}
