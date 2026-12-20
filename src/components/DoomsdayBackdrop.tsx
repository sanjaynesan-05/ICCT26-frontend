/**
 * Original cinematic backdrop for the DOOMSDAY registration countdown.
 * Hand-drawn SVG scene (gothic glass wall, emerald backlight, black
 * architectural frames) plus a treated silhouette cutout of the supplied
 * Virat Kohli photograph, with CSS fog and a slow push-in.
 *
 * Palette is locked to black / pure white / forest green / emerald green.
 * Publish only with permission to use the photo.
 */
const DoomsdayBackdrop = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#010503]" aria-hidden="true">
    <div className="doomsday-zoom absolute inset-0 origin-center">
      <svg
        className="h-full w-full"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        role="presentation"
      >
        <defs>
          {/* Deep emerald night, brightest behind the subject */}
          <radialGradient id="dm-sky" cx="50%" cy="30%" r="84%">
            <stop offset="0%" stopColor="#157042" />
            <stop offset="30%" stopColor="#0b4a2c" />
            <stop offset="66%" stopColor="#04200f" />
            <stop offset="100%" stopColor="#010503" />
          </radialGradient>

          {/* Luminous glass: bright emerald at the top falling into forest shadow */}
          <linearGradient id="dm-glass" x1="0" y1="0" x2="0.12" y2="1">
            <stop offset="0%" stopColor="#eafff3" />
            <stop offset="12%" stopColor="#b8f4ce" />
            <stop offset="34%" stopColor="#5ecb8d" />
            <stop offset="62%" stopColor="#1d7c4d" />
            <stop offset="84%" stopColor="#0a3b23" />
            <stop offset="100%" stopColor="#03130b" />
          </linearGradient>

          {/* One gothic window: bright glass, black mullions, black piers */}
          <pattern id="dm-windows" width="200" height="900" patternUnits="userSpaceOnUse">
            <rect width="200" height="900" fill="#020c07" />
            <path d="M14 900 V252 Q100 36 186 252 V900 Z" fill="url(#dm-glass)" />
            {/* Glass reads darker towards the floor */}
            <rect y="620" width="200" height="280" fill="#02110a" opacity="0.72" />

            {/* Black structural framing */}
            <g fill="none" stroke="#000000" strokeLinecap="butt">
              <path d="M14 252 Q100 36 186 252" strokeWidth="16" />
              <path d="M14 252 Q100 36 186 252" strokeWidth="16" transform="translate(0,26)" opacity="0.55" />
              <path d="M14 352 H186 M14 476 H186 M14 618 H186 M14 772 H186" strokeWidth="13" />
              <path d="M67 140 V900 M133 140 V900" strokeWidth="8" />
              <path d="M67 476 Q100 534 133 476 M67 618 Q100 676 133 618 M67 772 Q100 830 133 772" strokeWidth="6" />
              <path d="M14 414 H67 M133 414 H186 M14 700 H67 M133 700 H186" strokeWidth="6" />
            </g>

            {/* Glass highlight down the left edge of each pane */}
            <path d="M24 268 Q60 120 96 110 V900 H24 Z" fill="#ffffff" opacity="0.07" />
            <rect x="93" y="120" width="3" height="780" fill="#ffffff" opacity="0.16" />

            {/* Black piers between the windows */}
            <rect x="0" y="0" width="14" height="900" fill="#000000" />
            <rect x="186" y="0" width="14" height="900" fill="#000000" />
          </pattern>

          {/* Side-to-side falloff: the wall recedes into blackness at the edges */}
          <linearGradient id="dm-sides" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.92" />
            <stop offset="14%" stopColor="#000000" stopOpacity="0.55" />
            <stop offset="32%" stopColor="#000000" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#000000" stopOpacity="0" />
            <stop offset="68%" stopColor="#000000" stopOpacity="0.1" />
            <stop offset="86%" stopColor="#000000" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.92" />
          </linearGradient>

          {/* Cinema vignette */}
          <radialGradient id="dm-shade" cx="50%" cy="36%" r="78%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="38%" stopColor="#000000" stopOpacity="0.14" />
            <stop offset="70%" stopColor="#000000" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.97" />
          </radialGradient>

          {/* Emerald bloom behind the sportsman */}
          <radialGradient id="dm-halo">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="14%" stopColor="#d3ffe4" stopOpacity="0.7" />
            <stop offset="34%" stopColor="#54e39e" stopOpacity="0.42" />
            <stop offset="62%" stopColor="#1b8050" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#052014" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="dm-halo-wide">
            <stop offset="0%" stopColor="#6ce9a8" stopOpacity="0.42" />
            <stop offset="46%" stopColor="#1e8a55" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#04160e" stopOpacity="0" />
          </radialGradient>

          {/* Volumetric shafts of light */}
          <linearGradient id="dm-ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f2fff7" stopOpacity="0.3" />
            <stop offset="52%" stopColor="#a4f2c5" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#a4f2c5" stopOpacity="0" />
          </linearGradient>

          {/* Ground: black stone with an emerald reflection */}
          <linearGradient id="dm-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#03110a" stopOpacity="0" />
            <stop offset="55%" stopColor="#020a06" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#000000" stopOpacity="1" />
          </linearGradient>

          <filter id="dm-blur-lg" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="10" />
          </filter>

          <filter id="dm-wall-depth" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="1.4" />
          </filter>

          <filter id="dm-bloom" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>

        {/* 1. Sky */}
        <rect width="1600" height="900" fill="url(#dm-sky)" />

        {/* 2. The glass wall, softened so it sits in the distance */}
        <g filter="url(#dm-wall-depth)">
          <rect width="1600" height="900" fill="url(#dm-windows)" opacity="0.94" />
        </g>

        {/* 3. Bloom: the same glass, blurred, so the wall reads as luminous air */}
        <g filter="url(#dm-bloom)" opacity="0.5">
          <rect width="1600" height="900" fill="url(#dm-windows)" />
        </g>

        {/* 4. Edges of the hall fall away into black */}
        <rect width="1600" height="900" fill="url(#dm-sides)" />

        {/* 5. Emerald light pooling behind the subject */}
        <ellipse className="doomsday-glow" cx="810" cy="290" rx="430" ry="370" fill="url(#dm-halo)" />
        <ellipse cx="810" cy="320" rx="720" ry="540" fill="url(#dm-halo-wide)" opacity="0.75" />

        {/* 6. Light shafts falling through the glass */}
        <g filter="url(#dm-blur-lg)" opacity="0.55">
          <polygon points="900,0 1045,0 755,900 605,900" fill="url(#dm-ray)" />
          <polygon points="1150,0 1218,0 985,900 880,900" fill="url(#dm-ray)" opacity="0.6" />
          <polygon points="618,0 676,0 502,900 424,900" fill="url(#dm-ray)" opacity="0.5" />
        </g>

        {/* 7. Vignette */}
        <rect width="1600" height="900" fill="url(#dm-shade)" />

        {/* 8. Hot core right behind head and shoulders */}
        <ellipse cx="808" cy="286" rx="290" ry="290" fill="url(#dm-halo)" opacity="0.5" />

        {/* 9. Foreground architecture: black piers framing the shot */}
        <g fill="#000000">
          <rect x="0" y="0" width="56" height="900" opacity="0.94" />
          <rect x="1544" y="0" width="56" height="900" opacity="0.94" />
        </g>
        <rect x="56" y="0" width="2" height="900" fill="#34c77b" opacity="0.1" />
        <rect x="1542" y="0" width="2" height="900" fill="#34c77b" opacity="0.1" />

        {/* 10. Ground plane and haze */}
        <rect y="540" width="1600" height="360" fill="url(#dm-ground)" />
        <ellipse cx="800" cy="870" rx="760" ry="120" fill="#0d3f27" opacity="0.45" filter="url(#dm-blur-lg)" />
      </svg>

      {/* Virat Kohli cutout, treated as a dark cinematic silhouette with an
          emerald rim (drop-shadow filter in `.doomsday-silhouette`). Cutout
          derived from the photograph supplied by the ICCT'27 team; never
          stretched, only scaled by its own aspect ratio. Sized by width so the
          figure dominates the frame and is cropped by the hero's lower edge. */}
      <img
        src="/kohli-silhouette.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="doomsday-silhouette absolute left-1/2 top-0 -translate-x-1/2 select-none sm:w-[110vw] md:w-[max(80vw,84svh)] lg:w-[max(56vw,72svh)] xl:w-[52vw]"
      />
    </div>

    {/* Deep shadow pooling around the subject's feet */}
    <div className="absolute inset-x-0 bottom-0 h-[46%] bg-[radial-gradient(ellipse_at_50%_100%,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.55)_46%,transparent_78%)]" />

    {/* Drifting atmospheric fog */}
    <div className="doomsday-fog doomsday-fog--a absolute -inset-x-1/4 bottom-[-12%] h-[72%]" />
    <div className="doomsday-fog doomsday-fog--b absolute -inset-x-1/4 bottom-[-16%] h-[64%]" />

    {/* Heavy cinematic vignette */}
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_44%,transparent_24%,rgba(0,0,0,0.46)_66%,rgba(0,0,0,0.9)_100%)]" />

    {/* Seams: blend the fixed navbar into the scene, and the text into the floor */}
    <div className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-black/65 via-black/20 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/88 via-black/40 to-transparent" />

    {/* Fine film grain */}
    <svg className="doomsday-grain absolute inset-0 h-full w-full" role="presentation">
      <filter id="dm-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#dm-grain)" />
    </svg>
  </div>
)

export default DoomsdayBackdrop
