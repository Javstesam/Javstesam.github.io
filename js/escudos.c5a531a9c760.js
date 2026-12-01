/* ==========================================================================
   GENERADOR DE ESCUDOS VECTORIALES (js/escudos.c5a531a9c760.js)
   ========================================================================== */
(function (global) {
  "use strict";

  const PALETTE = [
    ["#0b3b2e", "#d4af37"],
    ["#1e3a8a", "#38bdf8"],
    ["#991b1b", "#fbbf24"],
    ["#065f46", "#a7f3d0"],
    ["#4c1d95", "#c4b5fd"],
    ["#7c2d12", "#fdba74"]
  ];

  function createCrestSVG(label, index, size) {
    const s = size || 28;
    const pair = PALETTE[(index || 0) % PALETTE.length];
    const initials = String(label || "FC")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(w => w[0] || "")
      .join("")
      .toUpperCase() || "FC";

    return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M32 4L54 12V30C54 45.5 44.6 55.8 32 60C19.4 55.8 10 45.5 10 30V12L32 4Z" fill="${pair[0]}" stroke="${pair[1]}" stroke-width="3.5"/>
      <text x="32" y="38" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="18">${initials}</text>
    </svg>`;
  }

  global.EscudosDeportivos = {
    renderBrand: function () {
      const el = document.getElementById("brandCrest");
      if (el) {
        el.innerHTML = createCrestSVG("C26", 0, 28);
      }
    },
    getTeamCrest: createCrestSVG
  };
})(window);
