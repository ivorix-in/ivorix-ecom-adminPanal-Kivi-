/** E-commerce illustration for the login screen. Purely visual, hidden from screen readers. */
export function BrandPanel() {
  return (
    <div
      className="relative hidden min-h-0 flex-col overflow-hidden bg-gradient-to-br from-[#8a5cf0] via-[#6a3cf0] to-[#4a8fd8] md:flex"
      aria-hidden="true"
    >
      <div className="absolute -top-24 -left-24 size-[28rem] rounded-full bg-[#e9b6ff]/50 blur-3xl" />
      <div className="absolute -right-24 -bottom-24 size-[28rem] rounded-full bg-[#7fd3ff]/45 blur-3xl" />
      <svg
        viewBox="40 90 520 500"
        preserveAspectRatio="xMidYMid meet"
        className="relative min-h-0 flex-1 px-6 pt-8"
      >
        <defs>
          <linearGradient id="bp-bag" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e4d9ff" />
          </linearGradient>
        </defs>

        {/* soft floor shadow */}
        <ellipse cx="300" cy="560" rx="230" ry="26" fill="#2a1a78" opacity="0.28" />

        {/* parcel boxes, back to front */}
        <g>
          <rect x="95" y="440" width="170" height="120" rx="10" fill="#ffd9a0" />
          <rect x="95" y="440" width="170" height="30" rx="10" fill="#f6c27a" />
          <rect x="168" y="440" width="24" height="120" fill="#fff1d6" opacity="0.9" />
        </g>
        <g>
          <rect x="385" y="410" width="130" height="150" rx="10" fill="#9be0ff" />
          <rect x="385" y="410" width="130" height="30" rx="10" fill="#76cdf2" />
          <rect x="437" y="410" width="24" height="150" fill="#e7f8ff" opacity="0.9" />
        </g>

        {/* big shopping bag */}
        <g>
          <path
            d="M215 300 H385 L410 560 H190 Z"
            fill="url(#bp-bag)"
            stroke="#ffffff"
            strokeOpacity="0.6"
          />
          <path
            d="M255 300 V270 a45 45 0 0 1 90 0 V300"
            fill="none"
            stroke="#ffffff"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <circle cx="255" cy="300" r="8" fill="#6a3cf0" />
          <circle cx="345" cy="300" r="8" fill="#6a3cf0" />
          <path
            d="M262 420 q38 36 76 0"
            fill="none"
            stroke="#6a3cf0"
            strokeWidth="12"
            strokeLinecap="round"
          />
        </g>

        {/* floating product card */}
        <g transform="rotate(-6 150 200)">
          <rect x="60" y="120" width="190" height="150" rx="20" fill="#ffffff" fillOpacity="0.92" />
          <rect x="76" y="136" width="158" height="62" rx="12" fill="#e9defd" />
          <path d="M120 186 l24 -34 l20 24 l14 -16 l34 26 z" fill="#b59cf5" />
          <circle cx="204" cy="158" r="8" fill="#ffc53d" />
          <rect x="76" y="212" width="96" height="10" rx="5" fill="#cfc3ee" />
          <rect x="76" y="232" width="150" height="18" rx="9" fill="#6a3cf0" />
          <text
            x="151"
            y="245.5"
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill="#ffffff"
            fontFamily="Poppins, sans-serif"
          >
            ₹1,299
          </text>
        </g>

        {/* price tag */}
        <g transform="rotate(14 470 190)">
          <path
            d="M410 160 h100 l30 30 l-30 30 h-100 a14 14 0 0 1 -14 -14 v-32 a14 14 0 0 1 14 -14 Z"
            fill="#ffc53d"
          />
          <circle cx="428" cy="190" r="8" fill="#6a3cf0" />
          <text
            x="480"
            y="196"
            textAnchor="middle"
            fontSize="17"
            fontWeight="700"
            fill="#2b1f78"
            fontFamily="Poppins, sans-serif"
          >
            SALE
          </text>
        </g>

        {/* shopping cart */}
        <g
          transform="translate(420 300)"
          fill="none"
          stroke="#ffffff"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M0 0 H22 L44 66 H108 L124 24 H30" />
          <circle cx="56" cy="88" r="7" fill="#ffffff" />
          <circle cx="98" cy="88" r="7" fill="#ffffff" />
        </g>

        {/* sparkles */}
        <g fill="#ffffff" fillOpacity="0.85">
          <path d="M90 360 l6 -16 l6 16 l16 6 l-16 6 l-6 16 l-6 -16 l-16 -6 z" />
          <path d="M520 110 l4 -10 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 z" />
          <circle cx="330" cy="120" r="5" />
          <circle cx="60" cy="300" r="4" />
        </g>
      </svg>

      <div className="relative bg-gradient-to-t from-[#2a1a78]/70 to-transparent p-12 pt-10">
        <p className="max-w-sm text-3xl leading-snug font-medium text-white">
          Run your whole store from one place.
        </p>
        <p className="mt-3 max-w-sm text-base text-white/75">
          Products, stock, orders and prices, together.
        </p>
      </div>
    </div>
  );
}
