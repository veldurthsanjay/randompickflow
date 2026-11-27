import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('public', 'illustrations');

const SVGS = {
  'christmas-2026.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-xmas-hub" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#991B1B"/>
      <stop offset="50%" stop-color="#881337"/>
      <stop offset="100%" stop-color="#064E3B"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-xmas-hub)"/>
  <circle cx="280" cy="40" r="70" fill="#F59E0B" fill-opacity="0.12" filter="blur(20px)"/>
  <!-- Decorative snowflakes -->
  <g fill="#FFFFFF" fill-opacity="0.3" font-size="16" font-family="sans-serif">
    <text x="30" y="40">❄</text>
    <text x="270" y="60">❅</text>
    <text x="60" y="170">❆</text>
    <text x="260" y="160">❄</text>
  </g>
  <!-- Center gift box and tree motif -->
  <g transform="translate(110, 45)">
    <!-- Christmas Tree -->
    <polygon points="50,10 20,50 80,50" fill="#10B981"/>
    <polygon points="50,35 12,80 88,80" fill="#059669"/>
    <polygon points="50,65 5,110 95,110" fill="#047857"/>
    <rect x="42" y="110" width="16" height="15" fill="#78350F" rx="2"/>
    <polygon points="50,0 53,8 60,8 54,13 56,20 50,15 44,20 46,13 40,8 47,8" fill="#FDE047"/>
  </g>
  <!-- Gift Box in front -->
  <g transform="translate(170, 95)">
    <rect x="0" y="14" width="48" height="42" rx="4" fill="#DC2626" stroke="#FEF2F2" stroke-width="1.5"/>
    <rect x="-3" y="6" width="54" height="12" rx="3" fill="#B91C1C" stroke="#FEF2F2" stroke-width="1.5"/>
    <!-- Ribbons -->
    <rect x="21" y="6" width="6" height="50" fill="#F59E0B"/>
    <rect x="0" y="32" width="48" height="6" fill="#F59E0B"/>
    <!-- Bow -->
    <ellipse cx="18" cy="4" rx="7" ry="5" fill="#F59E0B"/>
    <ellipse cx="30" cy="4" rx="7" ry="5" fill="#F59E0B"/>
  </g>
</svg>`,

  'happy-new-year-2027.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-ny-hub" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="60%" stop-color="#1E1B4B"/>
      <stop offset="100%" stop-color="#31104B"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-ny-hub)"/>
  <!-- Fireworks bursts -->
  <g stroke="#F59E0B" stroke-width="1.5" stroke-linecap="round" opacity="0.7">
    <line x1="60" y1="50" x2="60" y2="30"/>
    <line x1="60" y1="50" x2="75" y2="40"/>
    <line x1="60" y1="50" x2="70" y2="65"/>
    <line x1="60" y1="50" x2="45" y2="60"/>
    <line x1="60" y1="50" x2="45" y2="40"/>
  </g>
  <g stroke="#38BDF8" stroke-width="1.5" stroke-linecap="round" opacity="0.7">
    <line x1="260" y1="60" x2="260" y2="40"/>
    <line x1="260" y1="60" x2="275" y2="50"/>
    <line x1="260" y1="60" x2="270" y2="75"/>
    <line x1="260" y1="60" x2="245" y2="70"/>
    <line x1="260" y1="60" x2="245" y2="50"/>
  </g>
  <!-- Central 2027 Typography & Sparkles -->
  <text x="160" y="115" text-anchor="middle" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="900" font-size="44" fill="#FDE047" letter-spacing="3">2027</text>
  <text x="160" y="142" text-anchor="middle" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="700" font-size="12" fill="#E2E8F0" letter-spacing="4">HAPPY NEW YEAR</text>
  <!-- Sparkles -->
  <circle cx="95" cy="115" r="3" fill="#F59E0B"/>
  <circle cx="225" cy="115" r="3" fill="#F59E0B"/>
  <circle cx="160" cy="65" r="2.5" fill="#38BDF8"/>
</svg>`,

  'new-year-2027.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-ny-hub-2" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="60%" stop-color="#1E1B4B"/>
      <stop offset="100%" stop-color="#31104B"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-ny-hub-2)"/>
  <!-- Fireworks bursts -->
  <g stroke="#F59E0B" stroke-width="1.5" stroke-linecap="round" opacity="0.7">
    <line x1="60" y1="50" x2="60" y2="30"/>
    <line x1="60" y1="50" x2="75" y2="40"/>
    <line x1="60" y1="50" x2="70" y2="65"/>
    <line x1="60" y1="50" x2="45" y2="60"/>
    <line x1="60" y1="50" x2="45" y2="40"/>
  </g>
  <g stroke="#38BDF8" stroke-width="1.5" stroke-linecap="round" opacity="0.7">
    <line x1="260" y1="60" x2="260" y2="40"/>
    <line x1="260" y1="60" x2="275" y2="50"/>
    <line x1="260" y1="60" x2="270" y2="75"/>
    <line x1="260" y1="60" x2="245" y2="70"/>
    <line x1="260" y1="60" x2="245" y2="50"/>
  </g>
  <!-- Central 2027 Typography & Sparkles -->
  <text x="160" y="115" text-anchor="middle" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="900" font-size="44" fill="#FDE047" letter-spacing="3">2027</text>
  <text x="160" y="142" text-anchor="middle" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="700" font-size="12" fill="#E2E8F0" letter-spacing="4">HAPPY NEW YEAR</text>
  <!-- Sparkles -->
  <circle cx="95" cy="115" r="3" fill="#F59E0B"/>
  <circle cx="225" cy="115" r="3" fill="#F59E0B"/>
  <circle cx="160" cy="65" r="2.5" fill="#38BDF8"/>
</svg>`,

  'secret-santa-generator.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-santa" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FEF2F2"/>
      <stop offset="100%" stop-color="#ECFDF5"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-santa)"/>
  <!-- Gift box with secret tag -->
  <g transform="translate(120, 48)">
    <rect x="0" y="24" width="80" height="70" rx="8" fill="#DC2626" stroke="#B91C1C" stroke-width="2"/>
    <rect x="-4" y="12" width="88" height="18" rx="4" fill="#EF4444" stroke="#B91C1C" stroke-width="2"/>
    <!-- Ribbons -->
    <rect x="34" y="12" width="12" height="82" fill="#F59E0B"/>
    <rect x="0" y="52" width="80" height="12" fill="#F59E0B"/>
    <!-- Bow -->
    <ellipse cx="30" cy="8" rx="12" ry="8" fill="#F59E0B"/>
    <ellipse cx="50" cy="8" rx="12" ry="8" fill="#F59E0B"/>
    <!-- Secret Santa Tag -->
    <rect x="48" y="44" width="36" height="24" rx="4" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
    <text x="66" y="60" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="14" fill="#DC2626">?</text>
  </g>
  <!-- Shuffle arrows -->
  <path d="M60 100 C75 80, 95 80, 105 100 M60 110 C75 130, 95 130, 105 110" stroke="#10B981" stroke-width="3" stroke-linecap="round"/>
  <path d="M260 100 C245 80, 225 80, 215 100 M260 110 C245 130, 225 130, 215 110" stroke="#10B981" stroke-width="3" stroke-linecap="round"/>
</svg>`,

  'christmas-wishes-generator.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-wishes" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFF1F2"/>
      <stop offset="100%" stop-color="#FEF3C7"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-wishes)"/>
  <!-- Message card -->
  <g transform="translate(60, 36)">
    <rect x="0" y="0" width="200" height="128" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
    <rect x="16" y="20" width="80" height="8" rx="4" fill="#DC2626"/>
    <rect x="16" y="38" width="168" height="6" rx="3" fill="#E2E8F0"/>
    <rect x="16" y="52" width="150" height="6" rx="3" fill="#E2E8F0"/>
    <rect x="16" y="66" width="120" height="6" rx="3" fill="#E2E8F0"/>
    <rect x="16" y="92" width="60" height="6" rx="3" fill="#F59E0B"/>
    <!-- Heart & Sparkle on card -->
    <path d="M165 24 C165 20, 160 16, 155 20 C150 16, 145 20, 145 24 C145 32, 155 36, 155 38 C155 36, 165 32, 165 24 Z" fill="#DC2626"/>
  </g>
  <circle cx="270" cy="50" r="14" fill="#10B981" fill-opacity="0.2"/>
  <text x="270" y="55" text-anchor="middle" font-size="14">🎄</text>
</svg>`,

  'christmas-greeting-card-maker.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-card-maker" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FEF2F2"/>
      <stop offset="100%" stop-color="#EFF6FF"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-card-maker)"/>
  <!-- Framed Greeting Card -->
  <g transform="translate(90, 24)">
    <rect x="0" y="0" width="140" height="152" rx="10" fill="#991B1B" stroke="#F59E0B" stroke-width="3"/>
    <rect x="8" y="8" width="124" height="136" rx="6" fill="#881337"/>
    <!-- Photo slot -->
    <rect x="25" y="24" width="90" height="65" rx="6" fill="#FFFFFF" fill-opacity="0.15" stroke="#F59E0B" stroke-width="1.5"/>
    <circle cx="70" cy="50" r="14" fill="#F59E0B" fill-opacity="0.4"/>
    <!-- Card Greeting Lines -->
    <rect x="30" y="100" width="80" height="6" rx="3" fill="#FDE047"/>
    <rect x="42" y="114" width="56" height="5" rx="2.5" fill="#FFFFFF" fill-opacity="0.7"/>
  </g>
  <text x="50" y="110" font-size="22">✨</text>
  <text x="250" y="110" font-size="22">🎁</text>
</svg>`,

  'christmas-countdown.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-xmas-cd" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#1E293B"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-xmas-cd)"/>
  <!-- Digital Countdown Timer Display -->
  <g transform="translate(40, 50)">
    <!-- Days block -->
    <rect x="0" y="0" width="52" height="60" rx="8" fill="#1E293B" stroke="#DC2626" stroke-width="2"/>
    <text x="26" y="38" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="900" font-size="24" fill="#FFFFFF">25</text>
    <text x="26" y="52" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700" fill="#94A3B8">DAYS</text>
    <!-- Hours block -->
    <rect x="62" y="0" width="52" height="60" rx="8" fill="#1E293B" stroke="#DC2626" stroke-width="2"/>
    <text x="88" y="38" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="900" font-size="24" fill="#FFFFFF">12</text>
    <text x="88" y="52" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700" fill="#94A3B8">HRS</text>
    <!-- Mins block -->
    <rect x="124" y="0" width="52" height="60" rx="8" fill="#1E293B" stroke="#10B981" stroke-width="2"/>
    <text x="150" y="38" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="900" font-size="24" fill="#FFFFFF">30</text>
    <text x="150" y="52" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700" fill="#94A3B8">MIN</text>
    <!-- Secs block -->
    <rect x="186" y="0" width="52" height="60" rx="8" fill="#1E293B" stroke="#F59E0B" stroke-width="2"/>
    <text x="212" y="38" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="900" font-size="24" fill="#FFFFFF">00</text>
    <text x="212" y="52" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700" fill="#94A3B8">SEC</text>
  </g>
  <text x="160" y="145" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="13" fill="#F87171" letter-spacing="2">COUNTDOWN TO DEC 25</text>
</svg>`,

  'christmas-gift-picker.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-gift-picker" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FDF2F8"/>
      <stop offset="100%" stop-color="#ECFDF5"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-gift-picker)"/>
  <!-- Mini Christmas Wheel -->
  <g transform="translate(160, 100)">
    <circle cx="0" cy="0" r="64" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="3"/>
    <path d="M0 0 L0 -64 A64 64 0 0 1 55 -32 Z" fill="#EF4444"/>
    <path d="M0 0 L55 -32 A64 64 0 0 1 55 32 Z" fill="#10B981"/>
    <path d="M0 0 L55 32 A64 64 0 0 1 0 64 Z" fill="#F59E0B"/>
    <path d="M0 0 L0 64 A64 64 0 0 1 -55 32 Z" fill="#EF4444"/>
    <path d="M0 0 L-55 32 A64 64 0 0 1 -55 -32 Z" fill="#10B981"/>
    <path d="M0 0 L-55 -32 A64 64 0 0 1 0 -64 Z" fill="#F59E0B"/>
    <circle cx="0" cy="0" r="16" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
    <polygon points="0,-16 -6,-30 6,-30" fill="#0F172A"/>
  </g>
</svg>`,

  'christmas-party-games.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-xmas-games" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#EEF2FF"/>
      <stop offset="100%" stop-color="#FEF2F2"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-xmas-games)"/>
  <!-- Gamepad & Trivia Bubble -->
  <g transform="translate(70, 48)">
    <!-- Gamepad -->
    <rect x="0" y="24" width="110" height="65" rx="20" fill="#1E293B"/>
    <!-- D-pad -->
    <rect x="18" y="46" width="22" height="7" rx="2" fill="#64748B"/>
    <rect x="25" y="39" width="7" height="22" rx="2" fill="#64748B"/>
    <!-- Buttons -->
    <circle cx="80" cy="50" r="5" fill="#EF4444"/>
    <circle cx="92" cy="57" r="5" fill="#10B981"/>
    <circle cx="68" cy="57" r="5" fill="#F59E0B"/>
    <circle cx="80" cy="65" r="5" fill="#3B82F6"/>
  </g>
  <!-- Trivia Speech Bubble -->
  <g transform="translate(160, 36)">
    <rect x="0" y="0" width="90" height="60" rx="10" fill="#DC2626"/>
    <polygon points="20,60 10,75 35,60" fill="#DC2626"/>
    <text x="45" y="38" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="900" font-size="28" fill="#FFFFFF">?</text>
  </g>
</svg>`,

  'new-year-wishes-generator.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-ny-wishes" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#312E81"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-ny-wishes)"/>
  <!-- Globe with multi-language greetings -->
  <circle cx="160" cy="100" r="56" fill="#1E1B4B" stroke="#6366F1" stroke-width="2"/>
  <ellipse cx="160" cy="100" rx="30" ry="56" fill="none" stroke="#6366F1" stroke-width="1.5" stroke-dasharray="4 4"/>
  <line x1="104" y1="100" x2="216" y2="100" stroke="#6366F1" stroke-width="1.5"/>
  <!-- Floating speech tags -->
  <rect x="35" y="45" width="60" height="26" rx="6" fill="#F59E0B"/>
  <text x="65" y="62" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="10" fill="#0F172A">Happy 2027</text>
  <rect x="220" y="45" width="65" height="26" rx="6" fill="#10B981"/>
  <text x="252" y="62" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="10" fill="#FFFFFF">शुभकामनाएं</text>
  <rect x="40" y="130" width="60" height="26" rx="6" fill="#38BDF8"/>
  <text x="70" y="147" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="10" fill="#0F172A">¡Feliz Año!</text>
  <rect x="220" y="130" width="60" height="26" rx="6" fill="#EC4899"/>
  <text x="250" y="147" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="10" fill="#FFFFFF">శుభాకాంక్షలు</text>
</svg>`,

  'new-year-wishes-with-name.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-ny-name" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#090D16"/>
      <stop offset="100%" stop-color="#1E1B4B"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-ny-name)"/>
  <!-- Elegant Gold Card with Name -->
  <g transform="translate(75, 25)">
    <rect x="0" y="0" width="170" height="150" rx="10" fill="#0B0F19" stroke="#F59E0B" stroke-width="2.5"/>
    <rect x="8" y="8" width="154" height="134" rx="6" fill="none" stroke="#FEF3C7" stroke-width="1" stroke-opacity="0.3"/>
    <text x="85" y="42" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="14" fill="#FDE047" letter-spacing="2">HAPPY 2027</text>
    <line x1="35" y1="52" x2="135" y2="52" stroke="#F59E0B" stroke-width="1"/>
    <rect x="25" y="66" width="120" height="6" rx="3" fill="#E2E8F0" fill-opacity="0.6"/>
    <rect x="35" y="78" width="100" height="6" rx="3" fill="#E2E8F0" fill-opacity="0.6"/>
    <!-- Name Badge -->
    <rect x="35" y="100" width="100" height="26" rx="6" fill="#F59E0B" fill-opacity="0.2" stroke="#F59E0B" stroke-width="1"/>
    <text x="85" y="117" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="11" fill="#FEF3C7">YOUR NAME</text>
  </g>
</svg>`,

  'new-year-photo-maker.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-ny-photo" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#1E293B"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-ny-photo)"/>
  <!-- Photo frame preview with golden border -->
  <g transform="translate(100, 20)">
    <rect x="0" y="0" width="120" height="160" rx="8" fill="#1E293B" stroke="#F59E0B" stroke-width="3"/>
    <!-- Photo area placeholder -->
    <rect x="12" y="24" width="96" height="96" rx="4" fill="#334155"/>
    <circle cx="60" cy="62" r="16" fill="#64748B"/>
    <path d="M25 110 L50 85 L70 100 L85 90 L100 110 Z" fill="#475569"/>
    <!-- 2027 Banner on frame -->
    <rect x="20" y="130" width="80" height="18" rx="4" fill="#F59E0B"/>
    <text x="60" y="143" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="10" fill="#0F172A">2027 FRAME</text>
  </g>
  <text x="50" y="105" font-size="20">✨</text>
  <text x="245" y="105" font-size="20">📸</text>
</svg>`,

  'new-year-countdown.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-ny-cd" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#020617"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-ny-cd)"/>
  <!-- Midnight Clock striking 12 -->
  <g transform="translate(160, 95)">
    <circle cx="0" cy="0" r="65" fill="#0F172A" stroke="#F59E0B" stroke-width="3"/>
    <circle cx="0" cy="0" r="58" fill="none" stroke="#F59E0B" stroke-opacity="0.3" stroke-width="1"/>
    <!-- Clock Hands at 12:00 -->
    <line x1="0" y1="0" x2="0" y2="-44" stroke="#FDE047" stroke-width="3" stroke-linecap="round"/>
    <line x1="0" y1="0" x2="0" y2="-32" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
    <circle cx="0" cy="0" r="5" fill="#F59E0B"/>
    <!-- Hour notches -->
    <circle cx="0" cy="-52" r="2" fill="#F59E0B"/>
    <circle cx="52" cy="0" r="2" fill="#F59E0B"/>
    <circle cx="0" cy="52" r="2" fill="#F59E0B"/>
    <circle cx="-52" cy="0" r="2" fill="#F59E0B"/>
  </g>
  <text x="160" y="180" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="12" fill="#38BDF8" letter-spacing="3">MIDNIGHT 2027 TIMER</text>
</svg>`,

  'new-year-resolution-wheel.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-ny-res" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFBEB"/>
      <stop offset="100%" stop-color="#F5F3FF"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-ny-res)"/>
  <!-- Goal Resolution Wheel -->
  <g transform="translate(160, 100)">
    <circle cx="0" cy="0" r="64" fill="#FFFFFF" stroke="#F59E0B" stroke-width="3"/>
    <path d="M0 0 L0 -64 A64 64 0 0 1 61 -20 Z" fill="#F59E0B"/>
    <path d="M0 0 L61 -20 A64 64 0 0 1 38 52 Z" fill="#8B5CF6"/>
    <path d="M0 0 L38 52 A64 64 0 0 1 -38 52 Z" fill="#10B981"/>
    <path d="M0 0 L-38 52 A64 64 0 0 1 -61 -20 Z" fill="#3B82F6"/>
    <path d="M0 0 L-61 -20 A64 64 0 0 1 0 -64 Z" fill="#EC4899"/>
    <circle cx="0" cy="0" r="18" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
    <text x="0" y="4" text-anchor="middle" font-size="11">🎯</text>
    <!-- Pointer -->
    <polygon points="0,-18 -6,-32 6,-32" fill="#0F172A"/>
  </g>
</svg>`,

  'new-year-party-games.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none">
  <defs>
    <linearGradient id="bg-ny-games" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#1E1B4B"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#bg-ny-games)"/>
  <!-- Party Popper and Horn -->
  <g transform="translate(90, 50)">
    <!-- Party horn -->
    <polygon points="10,80 120,30 115,50 10,85" fill="#F59E0B"/>
    <circle cx="120" cy="40" r="14" fill="#FDE047"/>
    <!-- Confetti explosion -->
    <circle cx="145" cy="25" r="4" fill="#EC4899"/>
    <rect x="155" y="40" width="6" height="6" rx="2" fill="#38BDF8"/>
    <circle cx="140" cy="55" r="3.5" fill="#10B981"/>
    <rect x="160" y="20" width="8" height="5" rx="1.5" transform="rotate(25 160 20)" fill="#F59E0B"/>
  </g>
  <text x="160" y="165" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="12" fill="#CBD5E1" letter-spacing="2">NYE PARTY ACTIVITIES</text>
</svg>`
};

for (const [filename, content] of Object.entries(SVGS)) {
  const filePath = path.join(OUT_DIR, filename);
  fs.writeFileSync(filePath, content.trim(), 'utf8');
  console.log('Created:', filename);
}
