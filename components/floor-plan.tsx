/** Půdorys bytu s architektčinou skicou (akcentní barva) do úvodní stránky. */
export function FloorPlan() {
  return (
    <svg
      role="img"
      aria-label="Půdorys bytu s červeně zakreslenou skicou: příčka mezi obývákem a kuchyní pryč, pohovka posunutá k oknu"
      viewBox="-24 0 584 500"
      className="block h-auto w-full font-mono"
      fill="none"
      fontSize="15"
    >
      <rect x="40" y="30" width="480" height="400" stroke="#111312" strokeWidth="8" />
      <path d="M300 30v140M300 222v38M300 260h44M396 260h124" stroke="#111312" strokeWidth="6" />
      <path d="M120 30h130M40 150v120M400 430h80" stroke="#ffffff" strokeWidth="8" />
      <path d="M120 27h130M120 33h130M37 150v120M43 150v120M400 427h80M400 433h80" stroke="#111312" strokeWidth="1.2" />
      <path d="M90 430h56" stroke="#ffffff" strokeWidth="8" />
      <path
        d="M146 430v-56M146 374a56 56 0 0 0-56 56M300 222h-50M250 222a50 50 0 0 1 50-50M344 260v48M344 308a48 48 0 0 0 48-48"
        stroke="#111312"
        strokeWidth="1.2"
      />
      <g stroke="#111312" strokeWidth="1.4">
        <rect x="64" y="300" width="150" height="56" />
        <path d="M64 316h150" />
        <circle cx="140" cy="250" r="26" />
        <rect x="390" y="56" width="110" height="140" />
        <path d="M390 92h110" />
        <path d="M490 284v126H330v-30h130v-96z" />
        <circle cx="476" cy="350" r="9" />
        <circle cx="476" cy="318" r="9" />
      </g>
      <g fill="#454A47">
        <text x="160" y="404">obývák</text>
        <text x="316" y="62">ložnice</text>
        <text x="396" y="340">kuchyně</text>
      </g>
      <g className="stroke-accent" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M300 268v154" strokeDasharray="3 9" strokeWidth="7" />
        <path d="M286 300l28 28M314 300l-28 28M286 372l28 28M314 372l-28 28" />
        <path d="M62 132c2-28 4-52 3-70 42-3 92-2 148 0 3 20 2 44 0 70-50 3-100 3-151 0z" strokeDasharray="7 6" />
        <path d="M150 292c-8-40-12-84-10-140M128 170l12-20 14 18" />
        <path d="M236 340c20-22 86-24 108 0 14 18-10 44-54 44s-70-24-54-44z" />
      </g>
      <g className="fill-accent" fontSize="16">
        <text x="168" y="463">příčka pryč → jídelní stůl</text>
        <text x="224" y="112">pohovka</text>
        <text x="224" y="132">k oknu</text>
      </g>
      <path
        d="M40 458h112M436 458h84M40 452v12M520 452v12M14 30v170M14 262v168M8 30h12M8 430h12"
        stroke="#111312"
        strokeWidth="1"
      />
      <g fill="#111312">
        <text x="40" y="488">7 800</text>
        <text x="-22" y="236">6 400</text>
      </g>
    </svg>
  );
}
