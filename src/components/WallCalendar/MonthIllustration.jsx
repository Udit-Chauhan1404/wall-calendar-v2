const r = (deg) => (deg * Math.PI) / 180;

const snowflake = (cx, cy, len, opacity) => (
  <>
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <g key={a}>
        <line x1={cx} y1={cy} x2={cx + len * Math.cos(r(a))} y2={cy + len * Math.sin(r(a))} stroke="white" strokeWidth="1.5" strokeOpacity={opacity} />
        <line
          x1={cx + len * 0.45 * Math.cos(r(a)) - 10 * Math.cos(r(a + 90))}
          y1={cy + len * 0.45 * Math.sin(r(a)) - 10 * Math.sin(r(a + 90))}
          x2={cx + len * 0.45 * Math.cos(r(a)) + 10 * Math.cos(r(a + 90))}
          y2={cy + len * 0.45 * Math.sin(r(a)) + 10 * Math.sin(r(a + 90))}
          stroke="white" strokeWidth="1" strokeOpacity={opacity * 0.7}
        />
      </g>
    ))}
    <circle cx={cx} cy={cy} r="5" fill="white" fillOpacity={opacity + 0.2} />
  </>
);

export default function MonthIllustration({ month }) {
  const illustrations = {
    0: ( // January – snowstorm
      <>
        <circle cx="120" cy="110" r="96" fill="white" fillOpacity="0.03" />
        {snowflake(120, 110, 80, 0.42)}
        {snowflake(62, 52, 30, 0.32)}
        {snowflake(190, 175, 22, 0.28)}
        {snowflake(48, 175, 18, 0.22)}
        {snowflake(200, 48, 16, 0.25)}
        {[...Array(18)].map((_, i) => (
          <circle key={i} cx={20 + (i * 127) % 220} cy={18 + (i * 91) % 196} r={1 + (i % 3) * 0.7} fill="white" fillOpacity={0.3 + (i % 4) * 0.12} />
        ))}
      </>
    ),
    1: ( // February – heart bouquet
      <>
        {[[102, 112, 64], [178, 68, 44], [46, 182, 34], [210, 168, 26], [150, 185, 20]].map(([cx, cy, s], i) => (
          <path key={i} d={`M${cx} ${cy + s * 0.3}C${cx} ${cy - s * 0.12},${cx - s * 0.6} ${cy - s * 0.52},${cx - s * 0.6} ${cy}C${cx - s * 0.6} ${cy + s * 0.42},${cx} ${cy + s * 0.82},${cx} ${cy + s * 0.82}C${cx} ${cy + s * 0.82},${cx + s * 0.6} ${cy + s * 0.42},${cx + s * 0.6} ${cy}C${cx + s * 0.6} ${cy - s * 0.52},${cx} ${cy - s * 0.12},${cx} ${cy + s * 0.3}Z`} fill="white" fillOpacity={0.14 + i * 0.04} />
        ))}
        {[[102,176],[178,132],[46,216]].map(([cx,cy],i)=><line key={i} x1={cx} y1={cy-8} x2={cx} y2={cy+52} stroke="white" strokeWidth="1.5" strokeOpacity="0.22"/>)}
      </>
    ),
    2: ( // March – sprouting
      <>
        <line x1="120" y1="220" x2="120" y2="32" stroke="white" strokeWidth="2" strokeOpacity="0.44" />
        <path d="M120 116C74 94 40 60 60 38C80 16 120 54 120 82" fill="white" fillOpacity="0.22" />
        <path d="M120 90C166 68 200 34 180 12C160-10 120 28 120 58" fill="white" fillOpacity="0.18" />
        <path d="M120 142C88 130 70 108 76 92" fill="none" stroke="white" strokeWidth="1.2" strokeOpacity="0.2" />
        <ellipse cx="120" cy="220" rx="14" ry="7" fill="white" fillOpacity="0.24" />
        {[...Array(8)].map((_, i) => <circle key={i} cx={30 + i * 26} cy={200 + (i % 3) * 8} r="1.5" fill="white" fillOpacity="0.25" />)}
      </>
    ),
    3: ( // April – rain shower
      <>
        {Array.from({ length: 6 }, (_, r) =>
          Array.from({ length: 5 }, (_, c) => (
            <line key={`${r}${c}`} x1={24 + c * 48 + r * 5} y1={12 + r * 34} x2={18 + c * 48 + r * 5} y2={26 + r * 34} stroke="white" strokeWidth="1.4" strokeOpacity={0.5 - r * 0.06} />
          ))
        )}
        <path d="M120 172C52 172 16 138 16 110C16 82 120 50 120 50C120 50 224 82 224 110C224 138 188 172 120 172Z" fill="white" fillOpacity="0.13" stroke="white" strokeWidth="1.5" strokeOpacity="0.35" />
        <line x1="120" y1="172" x2="120" y2="214" stroke="white" strokeWidth="2.5" strokeOpacity="0.35" />
        <path d="M120 214Q136 225 145 214" fill="none" stroke="white" strokeWidth="2" strokeOpacity="0.35" />
      </>
    ),
    4: ( // May – wildflowers
      <>
        {[[100, 114], [178, 70], [52, 182], [210, 140], [145, 190]].map(([cx, cy], fi) => (
          <g key={fi}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx={cx + 31 * Math.cos(r(a))} cy={cy + 31 * Math.sin(r(a))} rx="18" ry="9" fill="white" fillOpacity="0.2" transform={`rotate(${a} ${cx + 31 * Math.cos(r(a))} ${cy + 31 * Math.sin(r(a))})`} />
            ))}
            <circle cx={cx} cy={cy} r="12" fill="white" fillOpacity="0.42" />
            <line x1={cx} y1={cy + 12} x2={cx} y2={cy + 56} stroke="white" strokeWidth="1.5" strokeOpacity="0.28" />
          </g>
        ))}
      </>
    ),
    5: ( // June – radiant sun
      <>
        <circle cx="120" cy="100" r="82" fill="white" fillOpacity="0.04" />
        <circle cx="120" cy="100" r="56" fill="white" fillOpacity="0.07" />
        <circle cx="120" cy="100" r="36" fill="white" fillOpacity="0.16" />
        <circle cx="120" cy="100" r="22" fill="white" fillOpacity="0.3" />
        {Array.from({ length: 16 }, (_, i) => (
          <line key={i} x1={120 + 60 * Math.cos(r(i * 22.5))} y1={100 + 60 * Math.sin(r(i * 22.5))} x2={120 + 82 * Math.cos(r(i * 22.5))} y2={100 + 82 * Math.sin(r(i * 22.5))} stroke="white" strokeWidth={i % 4 === 0 ? 2.8 : 1.5} strokeOpacity="0.52" />
        ))}
      </>
    ),
    6: ( // July – ocean waves + sun
      <>
        {[20, 50, 80, 110, 140, 170, 200].map((y, i) => (
          <path key={y} d={`M-10 ${y}Q35 ${y - (i % 2 ? 18 : -18)} 80 ${y}Q125 ${y + (i % 2 ? 18 : -18)} 170 ${y}Q215 ${y - (i % 2 ? 18 : -18)} 260 ${y}`} fill="none" stroke="white" strokeWidth="2" strokeOpacity={(0.58 - i * 0.06).toFixed(2)} />
        ))}
        <circle cx="192" cy="32" r="28" fill="white" fillOpacity="0.18" />
        <circle cx="192" cy="32" r="18" fill="white" fillOpacity="0.12" />
      </>
    ),
    7: ( // August – sunflower
      <>
        {Array.from({ length: 18 }, (_, i) => (
          <ellipse key={i} cx={120 + 65 * Math.cos(r(i * 20))} cy={104 + 65 * Math.sin(r(i * 20))} rx="22" ry="10" fill="white" fillOpacity="0.16" transform={`rotate(${i * 20} ${120 + 65 * Math.cos(r(i * 20))} ${104 + 65 * Math.sin(r(i * 20))})`} />
        ))}
        <circle cx="120" cy="104" r="38" fill="white" fillOpacity="0.1" />
        <circle cx="120" cy="104" r="24" fill="white" fillOpacity="0.26" />
        <circle cx="120" cy="104" r="12" fill="white" fillOpacity="0.18" />
        <line x1="120" y1="142" x2="120" y2="215" stroke="white" strokeWidth="2" strokeOpacity="0.22" />
      </>
    ),
    8: ( // September – maple leaf
      <>
        <path d="M120 22L141 74L186 58L162 97L212 105L172 131L183 180L120 154L57 180L68 131L28 105L78 97L54 58L99 74Z" fill="white" fillOpacity="0.2" stroke="white" strokeWidth="1" strokeOpacity="0.3" />
        <line x1="120" y1="154" x2="120" y2="218" stroke="white" strokeWidth="2.5" strokeOpacity="0.3" />
        <line x1="120" y1="154" x2="82" y2="116" stroke="white" strokeWidth="1" strokeOpacity="0.2" />
        <line x1="120" y1="154" x2="158" y2="114" stroke="white" strokeWidth="1" strokeOpacity="0.2" />
        {[...Array(6)].map((_, i) => <circle key={i} cx={50 + i * 28} cy={210} r="2" fill="white" fillOpacity={0.2 + i * 0.05} />)}
      </>
    ),
    9: ( // October – crescent + stars
      <>
        <path d="M154 32C104 32 64 68 64 114C64 160 104 192 154 192C122 170 100 144 100 114C100 84 122 56 154 32Z" fill="white" fillOpacity="0.26" />
        {[[56, 42, 3.8], [198, 36, 4.2], [222, 142, 2.9], [42, 162, 2.4], [184, 178, 3.4], [238, 86, 2.1], [26, 100, 2.7], [166, 46, 2.1], [218, 178, 2], [80, 28, 1.8]].map(([cx, cy, rad], i) => (
          <circle key={i} cx={cx} cy={cy} r={rad} fill="white" fillOpacity={0.5 + (i % 3) * 0.15} />
        ))}
        <circle cx="56" cy="42" r="6" fill="none" stroke="white" strokeWidth="1" strokeOpacity="0.3" />
        <circle cx="198" cy="36" r="7" fill="none" stroke="white" strokeWidth="1" strokeOpacity="0.25" />
      </>
    ),
    10: ( // November – pine + snow
      <>
        <polygon points="120,14 184,152 56,152" fill="white" fillOpacity="0.15" stroke="white" strokeWidth="1" strokeOpacity="0.28" />
        <polygon points="120,52 178,162 62,162" fill="white" fillOpacity="0.1" />
        <polygon points="120,88 172,172 68,172" fill="white" fillOpacity="0.07" />
        <rect x="108" y="152" width="24" height="48" rx="3" fill="white" fillOpacity="0.24" />
        {[[58, 94], [184, 78], [44, 144], [200, 148], [90, 54], [154, 50], [112, 138], [134, 122]].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="2" fill="white" fillOpacity={0.4 + (i % 3) * 0.15} />
        ))}
        {[...Array(14)].map((_, i) => <circle key={i} cx={12 + i * 17} cy={195 + (i % 4) * 6} r="1.2" fill="white" fillOpacity="0.3" />)}
      </>
    ),
    11: ( // December – star burst
      <>
        <circle cx="120" cy="100" r="92" fill="white" fillOpacity="0.04" />
        <circle cx="120" cy="100" r="62" fill="white" fillOpacity="0.03" />
        <polygon points="120,22 134,68 182,68 146,92 160,136 120,110 80,136 94,92 58,68 106,68" fill="white" fillOpacity="0.28" stroke="white" strokeWidth="1" strokeOpacity="0.38" />
        {[[46, 32], [198, 46], [216, 162], [34, 168], [182, 194], [232, 102], [20, 106], [164, 22], [96, 192], [222, 150], [36, 56]].map(([cx, cy], i) => (
          <g key={i}>
            {[0, 45, 90, 135].map((a) => (
              <line key={a} x1={cx + (i % 2 ? 8 : 10) * Math.cos(r(a))} y1={cy + (i % 2 ? 8 : 10) * Math.sin(r(a))} x2={cx - (i % 2 ? 8 : 10) * Math.cos(r(a))} y2={cy - (i % 2 ? 8 : 10) * Math.sin(r(a))} stroke="white" strokeWidth={i % 3 === 0 ? 1.4 : 0.9} strokeOpacity={0.4 + (i % 4) * 0.12} />
            ))}
          </g>
        ))}
      </>
    ),
  };

  return (
    <svg viewBox="0 0 240 224" xmlns="http://www.w3.org/2000/svg"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
      {illustrations[month]}
    </svg>
  );
}
