import { useId } from 'react';

export type BlobVariant = 'cover' | 'right' | 'left' | 'grid' | 'done';

/**
 * The app's only imagery: a grey fog wash, a textured black organic shape and a
 * dot grid, composed differently per step so each screen reads as its own
 * illustration while staying one system.
 */
export default function Blob({
  variant = 'right',
  className = '',
  label,
}: {
  variant?: BlobVariant;
  className?: string;
  /** Optional serif word set into the black shape, as the reference's "To Do". */
  label?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const noise = `noise-${uid}`;
  const dots = `dots-${uid}`;
  const dashes = `dashes-${uid}`;

  return (
    <svg
      viewBox="0 0 360 260"
      className={`block h-auto w-full select-none ${className}`}
      aria-hidden
      focusable="false"
    >
      <defs>
        <filter id={noise} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.06 0.09" numOctaves="3" seed="3" result="n" />
          <feColorMatrix
            in="n"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.7 0.7 0.7 0 -0.85"
            result="speckle"
          />
          <feComponentTransfer in="speckle" result="soft">
            <feFuncA type="linear" slope="0.22" />
          </feComponentTransfer>
          <feComposite in="soft" in2="SourceAlpha" operator="in" result="masked" />
          <feBlend in="masked" in2="SourceGraphic" mode="normal" />
        </filter>
        <pattern id={dots} width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="1.2" cy="1.2" r="1.1" fill="#000" />
        </pattern>
        <pattern id={dashes} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect x="0" y="5" width="6" height="1.4" fill="#000" />
        </pattern>
      </defs>

      {variant === 'cover' && (
        <>
          <path
            d="M0 90 C 60 40, 150 30, 230 70 C 310 110, 360 100, 360 160 L 360 260 L 0 260 Z"
            fill="#f1f1f1"
          />
          <rect x="34" y="30" width="190" height="190" fill={`url(#${dashes})`} opacity="0.75" />
          <g className="blob-drift">
            <path
              d="M225 70 C 290 50, 360 90, 360 160 L 360 260 L 230 260 C 180 250, 160 210, 170 160 C 178 118, 190 82, 225 70 Z"
              fill="#000"
              filter={`url(#${noise})`}
            />
          </g>
        </>
      )}

      {variant === 'right' && (
        <>
          <path
            d="M0 120 C 50 60, 140 50, 220 90 C 290 125, 340 110, 360 150 L 360 260 L 0 260 Z"
            fill="#f1f1f1"
          />
          <rect x="190" y="40" width="150" height="120" fill={`url(#${dots})`} />
          <g className="blob-drift">
            <path
              d="M140 60 C 200 40, 250 80, 250 140 C 250 200, 200 240, 140 230 C 70 220, 40 170, 60 120 C 76 85, 100 72, 140 60 Z"
              fill="#000"
              filter={`url(#${noise})`}
            />
          </g>
          {label && (
            <text x="92" y="162" fontFamily="Newsreader, Georgia, serif" fontWeight="600" fontSize="34" fill="#fff">
              {label}
            </text>
          )}
        </>
      )}

      {variant === 'left' && (
        <>
          <path
            d="M0 150 C 80 80, 200 60, 300 110 C 330 125, 350 130, 360 150 L 360 260 L 0 260 Z"
            fill="#f1f1f1"
          />
          <rect x="30" y="36" width="140" height="150" fill={`url(#${dots})`} />
          <g className="blob-drift">
            <path
              d="M210 30 C 290 20, 360 70, 360 150 L 360 240 C 320 250, 260 240, 230 200 C 190 150, 150 110, 170 70 C 180 50, 190 33, 210 30 Z"
              fill="#000"
              filter={`url(#${noise})`}
            />
          </g>
        </>
      )}

      {variant === 'grid' && (
        <>
          <rect x="28" y="24" width="304" height="212" fill={`url(#${dots})`} />
          <g className="blob-drift">
            <circle cx="60" cy="214" r="28" fill="#000" filter={`url(#${noise})`} />
          </g>
          <path d="M53 203 L 73 214 L 53 225 Z" fill="#fff" />
        </>
      )}

      {variant === 'done' && (
        <>
          <path
            d="M0 100 C 70 40, 170 50, 240 90 C 300 125, 340 110, 360 140 L 360 260 L 0 260 Z"
            fill="#f1f1f1"
          />
          <rect x="200" y="40" width="130" height="110" fill={`url(#${dots})`} />
          <g className="blob-drift">
            <path
              d="M150 50 C 215 30, 270 80, 262 140 C 254 200, 200 244, 140 232 C 70 218, 40 160, 62 112 C 80 76, 110 62, 150 50 Z"
              fill="#000"
              filter={`url(#${noise})`}
            />
          </g>
          <path d="M118 148 L 148 178 L 206 112" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="square" />
        </>
      )}
    </svg>
  );
}
