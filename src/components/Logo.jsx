// Leaf-footprint logo, redrawn as SVG inspired by the uploaded
// "Step On It" reference: a footprint silhouette built from leaf shapes
// with visible vein lines.

export default function Logo({ size = 40, withWordmark = true, light = false }) {
  const fg = light ? '#F7F5EE' : 'var(--forest)';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Toes */}
        <ellipse cx="32" cy="14" rx="5" ry="7" fill={fg} />
        <ellipse cx="44" cy="10" rx="5.5" ry="8" fill={fg} />
        <ellipse cx="57" cy="9" rx="6" ry="9" fill={fg} />
        <ellipse cx="70" cy="12" rx="7" ry="10" fill={fg} />
        <ellipse cx="82" cy="20" rx="8.5" ry="12" fill={fg} />

        {/* Main heel/leaf body */}
        <path
          d="M30 20
             C 10 28, 4 55, 14 75
             C 22 92, 45 96, 58 86
             C 70 76, 72 58, 60 46
             C 50 36, 56 26, 70 22
             C 60 14, 42 14, 30 20 Z"
          fill={fg}
        />

        {/* Leaf veins (cut-outs in yellow/paper) */}
        <path
          d="M44 28 C 40 45, 38 65, 42 84"
          stroke={light ? 'var(--forest)' : 'var(--leaf-yellow)'}
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M44 40 C 36 44, 28 50, 22 58"
          stroke={light ? 'var(--forest)' : 'var(--leaf-yellow)'}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M44 52 C 36 56, 30 62, 26 70"
          stroke={light ? 'var(--forest)' : 'var(--leaf-yellow)'}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M46 38 C 54 42, 60 48, 62 56"
          stroke={light ? 'var(--forest)' : 'var(--leaf-yellow)'}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Drop / second leaf at base, echoing the reference image */}
        <path
          d="M48 70
             C 52 78, 60 84, 60 94
             C 60 102, 50 106, 44 100
             C 38 94, 40 80, 48 70 Z"
          fill={light ? 'var(--leaf-yellow)' : 'var(--sage)'}
          opacity="0.9"
        />
      </svg>
      {withWordmark && (
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '1.35rem',
            color: light ? '#F7F5EE' : 'var(--forest)',
            letterSpacing: '-0.02em',
          }}
        >
          EcoSole
        </span>
      )}
    </div>
  );
}
