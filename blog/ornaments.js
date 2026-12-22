// SVG ornaments inspired by Pharaoh: A New Era and Ancient Egyptian reliefs

const WINGED_SUN_SVG = `
<svg class="winged-sun" viewBox="0 0 360 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M180 32C150 18 110 12 40 16C62 24 95 28 135 28C96 32 62 34 20 32C58 40 104 40 148 36C120 44 88 46 56 46C96 50 138 46 164 38" stroke="url(#goldGrad)" stroke-width="2" fill="url(#wingL)" fill-opacity="0.85"/>
  <path d="M180 32C210 18 250 12 320 16C298 24 265 28 225 28C264 32 298 34 340 32C302 40 256 40 212 36C240 44 272 46 304 46C264 50 222 46 196 38" stroke="url(#goldGrad)" stroke-width="2" fill="url(#wingR)" fill-opacity="0.85"/>
  <circle cx="180" cy="32" r="14" fill="url(#sunGrad)" stroke="#6e4710" stroke-width="2"/>
  <circle cx="180" cy="32" r="9" fill="#f3c75a" fill-opacity="0.6"/>
  <path d="M167 36C163 42 162 48 167 51M193 36C197 42 198 48 193 51" stroke="#b98324" stroke-width="2" stroke-linecap="round"/>
  <defs>
    <linearGradient id="sunGrad" x1="166" y1="18" x2="194" y2="46" gradientUnits="userSpaceOnUse">
      <stop stop-color="#f7d36f"/>
      <stop offset="1" stop-color="#b4751a"/>
    </linearGradient>
    <linearGradient id="goldGrad" x1="20" y1="12" x2="340" y2="50" gradientUnits="userSpaceOnUse">
      <stop stop-color="#8b5d16"/>
      <stop offset="0.5" stop-color="#f1c75b"/>
      <stop offset="1" stop-color="#8b5d16"/>
    </linearGradient>
    <linearGradient id="wingL" x1="20" y1="20" x2="164" y2="46" gradientUnits="userSpaceOnUse">
      <stop stop-color="#1d5b78"/>
      <stop offset="0.5" stop-color="#2a8675"/>
      <stop offset="1" stop-color="#d8a845"/>
    </linearGradient>
    <linearGradient id="wingR" x1="340" y1="20" x2="196" y2="46" gradientUnits="userSpaceOnUse">
      <stop stop-color="#1d5b78"/>
      <stop offset="0.5" stop-color="#2a8675"/>
      <stop offset="1" stop-color="#d8a845"/>
    </linearGradient>
  </defs>
</svg>`;

const SCARAB_SVG = `
<svg class="scarab-icon" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <ellipse cx="24" cy="26" rx="10" ry="13" fill="#237a6b" stroke="#c99a3b" stroke-width="2"/>
  <path d="M24 13V39M15 22H33" stroke="#f0c75e" stroke-width="1.5"/>
  <circle cx="24" cy="12" r="4.5" fill="#174a66" stroke="#c99a3b" stroke-width="1.8"/>
  <path d="M14 19L7 13M14 26L6 26M15 33L8 39M34 19L41 13M34 26L42 26M33 33L40 39" stroke="#8b5d16" stroke-width="2" stroke-linecap="round"/>
</svg>`;

const ANKH_DIVIDER_SVG = `
<svg class="ankh-divider" viewBox="0 0 240 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <line x1="0" y1="14" x2="98" y2="14" stroke="#b4832c" stroke-width="1.5" stroke-dasharray="4 3"/>
  <line x1="142" y1="14" x2="240" y2="14" stroke="#b4832c" stroke-width="1.5" stroke-dasharray="4 3"/>
  <circle cx="120" cy="8" r="5" stroke="#b4832c" stroke-width="2"/>
  <path d="M120 13V25M112 17H128" stroke="#b4832c" stroke-width="2" stroke-linecap="round"/>
  <polygon points="104,14 108,10 112,14 108,18" fill="#237a6b" stroke="#b4832c" stroke-width="1"/>
  <polygon points="128,14 132,10 136,14 132,18" fill="#237a6b" stroke="#b4832c" stroke-width="1"/>
</svg>`;

const LOTUS_CORNER_SVG = `
<svg class="lotus-corner" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M4 32V6C4 4.9 4.9 4 6 4H32" stroke="#b4832c" stroke-width="2"/>
  <path d="M8 24C8 15 15 8 24 8C18 12 16 17 16 24H8Z" fill="#237a6b" fill-opacity="0.28" stroke="#b4832c" stroke-width="1.2"/>
  <circle cx="10" cy="10" r="2.2" fill="#c99a3b"/>
</svg>`;

module.exports = {
  WINGED_SUN_SVG,
  SCARAB_SVG,
  ANKH_DIVIDER_SVG,
  LOTUS_CORNER_SVG
};
