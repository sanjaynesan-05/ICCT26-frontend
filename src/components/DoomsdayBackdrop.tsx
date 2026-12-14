/**
 * Original cinematic backdrop for the DOOMSDAY registration countdown.
 * Hand-drawn SVG scene (gothic windows, green backlight) plus a treated
 * silhouette cutout of the supplied Virat Kohli photograph, with CSS fog
 * and slow zoom. Publish only with permission to use the photo.
 */
const DoomsdayBackdrop = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#020806]" aria-hidden="true">
    <div className="doomsday-zoom absolute inset-0 origin-center">
      <svg
        className="h-full w-full"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        role="presentation"
      >
        <defs>
          <radialGradient id="dm-sky" cx="52%" cy="38%" r="85%">
            <stop offset="0%" stopColor="#0d3320" />
            <stop offset="45%" stopColor="#061a10" />
            <stop offset="100%" stopColor="#010503" />
          </radialGradient>

          <linearGradient id="dm-glass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9fd9b3" />
            <stop offset="32%" stopColor="#3d9a5e" />
            <stop offset="72%" stopColor="#0f4a2c" />
            <stop offset="100%" stopColor="#04140c" />
          </linearGradient>

          <pattern id="dm-windows" width="200" height="900" patternUnits="userSpaceOnUse">
            <rect width="200" height="900" fill="#04100a" />
            <path d="M16 900 V168 Q100 34 184 168 V900 Z" fill="url(#dm-glass)" />
            <g fill="none" stroke="#03100a">
              <path d="M16 168 Q100 34 184 168" strokeWidth="12" />
              <path
                d="M16 260 H184 M16 372 H184 M16 500 H184 M16 640 H184 M16 790 H184"
                strokeWidth="10"
              />
              <path d="M16 168 Q100 300 184 168" strokeWidth="9" />
              <path d="M66 92 V900 M134 92 V900" strokeWidth="7" />
              <path d="M16 168 Q66 220 66 300 M184 168 Q134 220 134 300" strokeWidth="6" />
              <path
                d="M66 500 Q100 560 134 500 M66 640 Q100 700 134 640 M66 790 Q100 850 134 790"
                strokeWidth="6"
              />
              <path d="M16 430 H66 M134 430 H184 M16 700 H66 M134 700 H184" strokeWidth="6" />
            </g>
            <path d="M100 120 V900" stroke="#dfffe9" strokeOpacity="0.14" strokeWidth="2" />
            <rect x="0" y="0" width="10" height="900" fill="#020705" />
            <rect x="190" y="0" width="10" height="900" fill="#020705" />
          </pattern>

          <radialGradient id="dm-shade" cx="52%" cy="42%" r="78%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="45%" stopColor="#000000" stopOpacity="0.35" />
            <stop offset="78%" stopColor="#000000" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.97" />
          </radialGradient>

          <radialGradient id="dm-halo">
            <stop offset="0%" stopColor="#eafff2" stopOpacity="0.9" />
            <stop offset="24%" stopColor="#86f0b4" stopOpacity="0.5" />
            <stop offset="58%" stopColor="#2a8a58" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#0a2a16" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="dm-ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b9ffd8" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#b9ffd8" stopOpacity="0" />
          </linearGradient>

          <filter id="dm-blur-md" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="7" />
          </filter>

          <filter id="dm-window-soften" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>

        <rect width="1600" height="900" fill="url(#dm-sky)" />
        <rect
          width="1600"
          height="900"
          fill="url(#dm-windows)"
          opacity="0.78"
          filter="url(#dm-window-soften)"
        />

        {/* Green backlight spilling through the glass */}
        <ellipse className="doomsday-glow" cx="900" cy="330" rx="470" ry="400" fill="url(#dm-halo)" />
        <ellipse cx="660" cy="420" rx="290" ry="330" fill="url(#dm-halo)" opacity="0.45" />

        {/* Soft god rays */}
        <g filter="url(#dm-blur-md)" opacity="0.55">
          <polygon points="980,0 1120,0 780,900 620,900" fill="url(#dm-ray)" />
          <polygon points="1180,0 1250,0 1010,900 900,900" fill="url(#dm-ray)" opacity="0.6" />
        </g>

        <rect width="1600" height="900" fill="url(#dm-shade)" />

        {/* Stronger pool of light directly behind the sportsman */}
        <ellipse cx="880" cy="360" rx="330" ry="330" fill="url(#dm-halo)" opacity="0.55" />

        {/* Ground haze */}
        <ellipse cx="800" cy="900" rx="900" ry="170" fill="#0d2c19" opacity="0.35" />
      </svg>

      {/* Virat Kohli cutout, treated as a dark cinematic silhouette.
          Cutout derived from the photograph supplied by the ICCT'27 team. */}
      <img
        src="/kohli-silhouette.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute bottom-0 left-1/2 h-[62svh] w-auto max-w-none -translate-x-1/2 select-none opacity-95 sm:h-[68svh] md:h-[88svh] lg:h-[92svh]"
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, #000 78%, transparent 100%)',
          maskImage: 'linear-gradient(to bottom, #000 78%, transparent 100%)',
        }}
      />
    </div>

    {/* Deep shadow pooling around the subject */}
    <div className="absolute inset-x-0 bottom-0 h-[52%] bg-[radial-gradient(ellipse_at_50%_100%,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0.5)_45%,transparent_75%)]" />

    {/* Drifting atmospheric fog */}
    <div className="doomsday-fog doomsday-fog--a absolute -inset-x-1/4 bottom-[-10%] h-[70%]" />
    <div className="doomsday-fog doomsday-fog--b absolute -inset-x-1/4 bottom-[-15%] h-[65%]" />

    {/* Vignette & readability gradients */}
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_32%,rgba(0,0,0,0.62)_74%,rgba(0,0,0,0.94)_100%)]" />
    <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/80 via-black/30 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
  </div>
)

export default DoomsdayBackdrop
