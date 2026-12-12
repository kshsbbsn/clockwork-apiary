// All art is drawn in code as inline SVG: the keeper, her bees, and the
// garden's troublemakers. No image files, nothing loaded over the network.

function bee(x, y, s, flip = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">
    <ellipse cx="-4" cy="-12" rx="11" ry="6" fill="#dff3ff" opacity="0.85" transform="rotate(-24)"/>
    <ellipse cx="10" cy="-12" rx="10" ry="5.5" fill="#dff3ff" opacity="0.7" transform="rotate(20)"/>
    <ellipse cx="0" cy="0" rx="17" ry="12" fill="#f7b733"/>
    <path d="M-6 -11 Q-3 0 -6 11 L1 11 Q4 0 1 -11 Z" fill="#3a2a18"/>
    <path d="M8 -10 Q11 0 8 10 L13 8 Q15 0 13 -8 Z" fill="#3a2a18"/>
    <circle cx="-13" cy="-2" r="2.2" fill="#241a0e"/>
    <path d="M17 0 L24 2 L17 5 Z" fill="#3a2a18"/>
  </g>`;
}

export function keeperArt() {
  return `<svg viewBox="0 0 220 240" class="creature-svg" aria-label="The keeper and her bees">
    <ellipse cx="110" cy="226" rx="72" ry="12" fill="#000" opacity="0.28"/>
    <path d="M70 226 L82 128 Q110 112 138 128 L150 226 Z" fill="#2e7d6b"/>
    <path d="M82 128 Q110 112 138 128 L142 170 Q110 156 78 170 Z" fill="#f4c95d"/>
    <path d="M78 170 Q110 156 142 170 L146 205 Q110 192 74 205 Z" fill="#e8a13a"/>
    <circle cx="110" cy="86" r="34" fill="#f2c79b"/>
    <path d="M72 82 Q74 44 110 42 Q146 44 148 82 Q110 66 72 82 Z" fill="#5b3a1e"/>
    <ellipse cx="110" cy="70" rx="58" ry="13" fill="#f7b733"/>
    <path d="M82 68 Q86 34 110 32 Q134 34 138 68 Q110 58 82 68 Z" fill="#f9cf6b"/>
    <rect x="82" y="58" width="56" height="9" rx="4" fill="#2e7d6b"/>
    <circle cx="98" cy="88" r="3.4" fill="#241a0e"/>
    <circle cx="122" cy="88" r="3.4" fill="#241a0e"/>
    <path d="M100 102 Q110 109 120 102" stroke="#8a4b2a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="86" cy="98" r="6" fill="#f0a08a" opacity="0.65"/>
    <circle cx="134" cy="98" r="6" fill="#f0a08a" opacity="0.65"/>
    <path d="M80 140 Q48 158 44 190" stroke="#2e7d6b" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M140 140 Q172 126 180 96" stroke="#2e7d6b" stroke-width="15" fill="none" stroke-linecap="round"/>
    <g transform="translate(44 196)">
      <path d="M-14 0 L14 0 L9 30 L-9 30 Z" fill="#b8c4cc"/>
      <path d="M-14 0 Q0 -12 14 0" stroke="#8fa3ad" stroke-width="5" fill="none"/>
      <path d="M-4 -16 Q2 -26 -2 -36 M7 -16 Q13 -26 9 -36" stroke="#e8f4f8" stroke-width="4" fill="none" opacity="0.75" stroke-linecap="round"/>
    </g>
    ${bee(182, 78, 1.05)}
    ${bee(34, 96, 0.8, -1)}
    ${bee(168, 150, 0.7)}
  </svg>`;
}

const BODIES = {
  hornet: (c, dark) => `
    <ellipse cx="96" cy="52" rx="34" ry="13" fill="#dff3ff" opacity="0.8" transform="rotate(-26 96 52)"/>
    <ellipse cx="126" cy="48" rx="30" ry="11" fill="#dff3ff" opacity="0.6" transform="rotate(18 126 48)"/>
    <ellipse cx="110" cy="118" rx="52" ry="44" fill="${c}"/>
    <path d="M76 84 Q90 118 76 152 L96 158 Q108 118 96 78 Z" fill="${dark}"/>
    <path d="M118 76 Q130 118 118 160 L138 154 Q148 118 138 82 Z" fill="${dark}"/>
    <circle cx="66" cy="104" r="24" fill="${c}"/>
    <circle cx="58" cy="100" r="5" fill="#1c1206"/><circle cx="76" cy="98" r="5" fill="#1c1206"/>
    <path d="M50 118 Q64 128 80 118" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M158 128 L188 140 L158 150 Z" fill="${dark}"/>
    <path d="M52 82 Q38 58 24 52 M70 80 Q64 52 50 42" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  beetle: (c, dark) => `
    <path d="M52 168 L30 196 M76 178 L62 204 M140 178 L154 204 M164 168 L186 196" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="108" cy="122" rx="66" ry="58" fill="${c}"/>
    <path d="M108 64 L108 180" stroke="${dark}" stroke-width="6"/>
    <path d="M48 104 Q108 84 168 104 M46 140 Q108 120 170 140" stroke="${dark}" stroke-width="5" fill="none" opacity="0.55"/>
    <circle cx="84" cy="96" r="9" fill="#fff" opacity="0.35"/><circle cx="136" cy="128" r="11" fill="#fff" opacity="0.28"/>
    <circle cx="108" cy="58" r="26" fill="${dark}"/>
    <circle cx="96" cy="54" r="5" fill="#fff"/><circle cx="120" cy="54" r="5" fill="#fff"/>
    <path d="M88 40 Q70 14 48 12 M128 40 Q146 14 168 12" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  moth: (c, dark) => `
    <ellipse cx="52" cy="96" rx="48" ry="30" fill="${c}" opacity="0.92" transform="rotate(-28 52 96)"/>
    <ellipse cx="164" cy="96" rx="48" ry="30" fill="${c}" opacity="0.92" transform="rotate(28 164 96)"/>
    <ellipse cx="62" cy="150" rx="38" ry="22" fill="${dark}" opacity="0.75" transform="rotate(24 62 150)"/>
    <ellipse cx="154" cy="150" rx="38" ry="22" fill="${dark}" opacity="0.75" transform="rotate(-24 154 150)"/>
    <circle cx="46" cy="88" r="10" fill="#fff" opacity="0.55"/><circle cx="170" cy="88" r="10" fill="#fff" opacity="0.55"/>
    <ellipse cx="108" cy="126" rx="24" ry="52" fill="#e9eef5"/>
    <circle cx="108" cy="70" r="22" fill="#e9eef5"/>
    <circle cx="99" cy="68" r="4.5" fill="#1c2733"/><circle cx="117" cy="68" r="4.5" fill="#1c2733"/>
    <path d="M94 52 Q76 26 56 22 M122 52 Q140 26 160 22" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M92 108 Q108 118 124 108 M92 132 Q108 142 124 132" stroke="${dark}" stroke-width="4" fill="none" opacity="0.6"/>`,
  spider: (c, dark) => `
    <path d="M70 110 L22 78 M66 132 L14 124 M70 154 L26 184 M146 110 L194 78 M150 132 L202 124 M146 154 L190 184" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="108" cy="138" r="48" fill="${c}"/>
    <circle cx="108" cy="88" r="30" fill="${dark}"/>
    <circle cx="94" cy="84" r="6" fill="#ffdf6b"/><circle cx="122" cy="84" r="6" fill="#ffdf6b"/>
    <circle cx="108" cy="72" r="4" fill="#ffdf6b"/>
    <path d="M92 102 L98 116 L104 102 M112 102 L118 116 L124 102" fill="#fff"/>
    <path d="M84 138 Q108 122 132 138 Q108 154 84 138Z" fill="#fff" opacity="0.3"/>`,
  ant: (c, dark) => `
    <path d="M84 158 L58 196 M108 164 L96 202 M132 158 L150 196" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="150" cy="122" rx="42" ry="38" fill="${c}"/>
    <ellipse cx="102" cy="126" rx="26" ry="24" fill="${dark}"/>
    <circle cx="58" cy="104" r="28" fill="${c}"/>
    <circle cx="50" cy="98" r="5" fill="#1c1206"/>
    <path d="M36 118 Q24 130 12 128 M40 128 Q30 142 18 144" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M48 78 Q36 50 18 42 M66 78 Q62 48 48 36" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M132 92 Q150 122 132 152" stroke="${dark}" stroke-width="6" fill="none" opacity="0.6"/>`,
  snail: (c, dark) => `
    <path d="M28 196 Q28 168 74 164 L168 164 Q196 164 196 182 Q196 200 168 200 L52 200 Q28 200 28 196Z" fill="#cfe3b8"/>
    <circle cx="104" cy="112" r="62" fill="${c}"/>
    <circle cx="104" cy="112" r="44" fill="${dark}" opacity="0.55"/>
    <circle cx="104" cy="112" r="27" fill="${c}"/>
    <circle cx="104" cy="112" r="13" fill="${dark}" opacity="0.7"/>
    <path d="M168 164 Q178 118 164 88 M186 164 Q200 126 192 96" stroke="#cfe3b8" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="162" cy="82" r="11" fill="#cfe3b8"/><circle cx="193" cy="90" r="11" fill="#cfe3b8"/>
    <circle cx="162" cy="82" r="4.5" fill="#22331a"/><circle cx="193" cy="90" r="4.5" fill="#22331a"/>
    <path d="M52 52 L66 30 L82 50 L98 26 L112 50 L128 30 L140 54 Q96 40 52 52Z" fill="#f4c95d"/>`,
  frog: (c, dark) => `
    <ellipse cx="108" cy="140" rx="66" ry="52" fill="${c}"/>
    <ellipse cx="108" cy="158" rx="40" ry="32" fill="#eef7d8"/>
    <circle cx="72" cy="84" r="20" fill="${c}"/><circle cx="144" cy="84" r="20" fill="${c}"/>
    <circle cx="72" cy="84" r="11" fill="#fff"/><circle cx="144" cy="84" r="11" fill="#fff"/>
    <circle cx="72" cy="86" r="5.5" fill="#16240f"/><circle cx="144" cy="86" r="5.5" fill="#16240f"/>
    <path d="M70 128 Q108 152 146 128" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="58" cy="120" r="9" fill="#f0a08a" opacity="0.7"/><circle cx="158" cy="120" r="9" fill="#f0a08a" opacity="0.7"/>
    <path d="M44 182 Q24 196 14 188 M172 182 Q192 196 202 188" stroke="${dark}" stroke-width="10" fill="none" stroke-linecap="round"/>`,
  bear: (c, dark) => `
    <circle cx="58" cy="52" r="24" fill="${dark}"/><circle cx="158" cy="52" r="24" fill="${dark}"/>
    <circle cx="58" cy="52" r="11" fill="#e8c39a"/><circle cx="158" cy="52" r="11" fill="#e8c39a"/>
    <ellipse cx="108" cy="150" rx="62" ry="56" fill="${c}"/>
    <ellipse cx="108" cy="162" rx="36" ry="38" fill="#e8c39a"/>
    <circle cx="108" cy="88" r="50" fill="${c}"/>
    <ellipse cx="108" cy="104" rx="26" ry="19" fill="#e8c39a"/>
    <ellipse cx="108" cy="96" rx="10" ry="7" fill="#3a2412"/>
    <path d="M108 103 L108 112 M108 112 Q98 120 90 114 M108 112 Q118 120 126 114" stroke="#3a2412" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="86" cy="78" r="5.5" fill="#241608"/><circle cx="130" cy="78" r="5.5" fill="#241608"/>
    <path d="M52 140 Q26 160 30 190 M164 140 Q190 160 186 190" stroke="${dark}" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M86 196 Q108 186 130 196 L126 214 Q108 206 90 214Z" fill="#f7b733"/>`,
  queen: (c, dark) => `
    <path d="M108 196 Q60 170 46 104 Q40 60 70 34 Q58 84 84 118 Q96 70 108 44 Q120 70 132 118 Q158 84 146 34 Q176 60 170 104 Q156 170 108 196Z" fill="${dark}"/>
    <path d="M70 200 L84 122 Q108 108 132 122 L146 200Z" fill="${c}"/>
    <circle cx="108" cy="88" r="32" fill="#f6d7c3"/>
    <path d="M74 44 L88 16 L104 40 L118 12 L130 40 L144 18 L146 50 Q108 34 74 44Z" fill="#f4c95d"/>
    <circle cx="96" cy="88" r="4" fill="#2a0e1a"/><circle cx="120" cy="88" r="4" fill="#2a0e1a"/>
    <path d="M98 106 Q108 100 118 106" stroke="#9c2b4e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M84 140 Q48 150 34 184 M132 140 Q168 150 182 184" stroke="${dark}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M34 184 L22 160 M34 184 L48 164 M182 184 L194 160 M182 184 L168 164" stroke="#7fae4c" stroke-width="6" stroke-linecap="round"/>
    <circle cx="108" cy="146" r="11" fill="#ff5d8f"/>
    <path d="M60 70 Q40 44 22 40 M156 70 Q176 44 194 40" stroke="#7fae4c" stroke-width="6" fill="none" stroke-linecap="round"/>`,
};

export function creatureArt(species) {
  const hue = species.hue;
  const c = `hsl(${hue} 62% 52%)`;
  const dark = `hsl(${hue} 55% 30%)`;
  const body = (BODIES[species.kind] || BODIES.hornet)(c, dark);
  return `<svg viewBox="0 0 216 216" class="creature-svg" aria-label="${species.name}">
    <ellipse cx="108" cy="204" rx="66" ry="10" fill="#000" opacity="0.28"/>${body}</svg>`;
}

const ICONS = {
  sting: '<path d="M32 6 L40 34 L32 58 L24 34Z" fill="#f7b733"/><path d="M24 34 L8 48 M40 34 L56 48" stroke="#f7b733" stroke-width="6" stroke-linecap="round"/>',
  wall: '<path d="M14 14 H50 V50 H14Z" fill="#e8a13a"/><path d="M14 26 H50 M14 38 H50 M26 14 V26 M38 26 V38 M26 38 V50" stroke="#9c6414" stroke-width="4"/>',
  flower: '<circle cx="32" cy="18" r="10" fill="#ff8fab"/><circle cx="18" cy="32" r="10" fill="#ff8fab"/><circle cx="46" cy="32" r="10" fill="#ff8fab"/><circle cx="32" cy="46" r="10" fill="#ff8fab"/><circle cx="32" cy="32" r="9" fill="#f7b733"/>',
  dart: '<path d="M10 54 L46 18" stroke="#cfe3b8" stroke-width="6" stroke-linecap="round"/><path d="M46 10 L56 10 L56 20Z" fill="#f7b733"/><path d="M10 54 L6 40 M10 54 L24 58" stroke="#7fae4c" stroke-width="6" stroke-linecap="round"/>',
  swarm: '<circle cx="22" cy="26" r="11" fill="#f7b733"/><circle cx="44" cy="20" r="9" fill="#f7b733"/><circle cx="36" cy="44" r="12" fill="#f7b733"/><path d="M18 16 V36 M32 34 V54" stroke="#3a2a18" stroke-width="5"/>',
  shield: '<path d="M32 6 L54 14 V32 Q54 50 32 60 Q10 50 10 32 V14Z" fill="#57b8a2"/><path d="M32 14 L46 19 V32 Q46 44 32 51 Q18 44 18 32 V19Z" fill="#2e7d6b"/>',
  smoke: '<path d="M18 50 Q8 38 20 30 Q12 18 26 12 Q34 2 44 10 Q58 14 50 28 Q60 40 48 50Z" fill="#b8c4cc"/>',
  drop: '<path d="M32 6 Q52 32 52 42 Q52 58 32 58 Q12 58 12 42 Q12 32 32 6Z" fill="#f7b733"/><ellipse cx="24" cy="42" rx="6" ry="9" fill="#ffe1a0"/>',
  grub: '<ellipse cx="32" cy="36" rx="22" ry="16" fill="#f2e3c9"/><path d="M22 22 Q18 36 22 50 M34 20 Q30 36 34 52" stroke="#c9a86a" stroke-width="4" fill="none"/><circle cx="48" cy="30" r="3" fill="#3a2a18"/>',
  coat: '<path d="M22 10 L10 22 L20 30 L20 56 L44 56 L44 30 L54 22 L42 10 Q32 18 22 10Z" fill="#e8a13a"/>',
  crown: '<path d="M8 46 L14 18 L28 34 L32 12 L38 34 L52 18 L56 46Z" fill="#f4c95d"/><rect x="8" y="46" width="48" height="8" rx="3" fill="#d99a26"/>',
  vial: '<path d="M26 8 H38 V22 L48 38 Q54 56 32 56 Q10 56 16 38 L26 22Z" fill="#9be15d"/><rect x="24" y="4" width="16" height="8" rx="3" fill="#8a5a2b"/>',
  jelly: '<ellipse cx="32" cy="42" rx="24" ry="13" fill="#ffb3c7"/><ellipse cx="32" cy="32" rx="17" ry="11" fill="#ffd1de"/><circle cx="32" cy="20" r="7" fill="#ff8fab"/>',
  eye: '<path d="M6 32 Q32 8 58 32 Q32 56 6 32Z" fill="#e9eef5"/><circle cx="32" cy="32" r="12" fill="#57b8a2"/><circle cx="32" cy="32" r="5" fill="#123"/>',
  thorn: '<path d="M32 58 Q28 34 38 12" stroke="#7fae4c" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M34 38 L16 30 L32 24 M36 24 L54 16 L38 10" fill="#7fae4c"/>',
  horn: '<path d="M12 26 H30 L54 12 V52 L30 38 H12Z" fill="#f4c95d"/><rect x="8" y="24" width="8" height="16" rx="3" fill="#d99a26"/>',
  meteor: '<circle cx="40" cy="40" r="17" fill="#f7b733"/><path d="M28 28 L8 10 M36 24 L22 6 M24 36 L6 28" stroke="#ff8c42" stroke-width="7" stroke-linecap="round"/>',
  amber: '<path d="M32 6 L54 24 L44 56 H20 L10 24Z" fill="#e8871e"/><ellipse cx="32" cy="34" rx="9" ry="13" fill="#7a3b06" opacity="0.65"/>',
  pouch: '<path d="M22 16 Q32 8 42 16 L50 44 Q52 58 32 58 Q12 58 14 44Z" fill="#b07d4f"/><path d="M20 20 H44" stroke="#7a4b21" stroke-width="6"/>',
  wing: '<path d="M14 50 Q10 16 50 8 Q52 40 22 52Z" fill="#dff3ff"/><path d="M18 48 Q32 30 46 14" stroke="#9fc6d8" stroke-width="4" fill="none"/>',
  sun: '<circle cx="32" cy="32" r="15" fill="#f7b733"/><path d="M32 4 V14 M32 50 V60 M4 32 H14 M50 32 H60 M12 12 L19 19 M45 45 L52 52 M52 12 L45 19 M19 45 L12 52" stroke="#f7b733" stroke-width="6" stroke-linecap="round"/>',
  key: '<circle cx="22" cy="32" r="14" fill="none" stroke="#f4c95d" stroke-width="8"/><path d="M34 32 H58 M50 32 V44 M58 32 V40" stroke="#f4c95d" stroke-width="8" stroke-linecap="round"/>',
  moon: '<path d="M44 8 Q18 18 18 34 Q18 54 44 58 Q28 46 28 32 Q28 18 44 8Z" fill="#f4e3a1"/>',
};

export function iconArt(icon) {
  return `<svg viewBox="0 0 64 64" class="icon-svg" aria-hidden="true">${ICONS[icon] || ICONS.drop}</svg>`;
}
