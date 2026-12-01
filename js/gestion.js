/* ==========================================================================
   SISTEMA INTEGRAL DE GESTIÓN DEPORTIVA (js/gestion.js)
   Funciona 100% offline con localStorage y respaldo JSON
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "javstesam_gestion_deportiva_data_v1";
  const THEME_KEY = "javstesam_gestion_theme_v1";

  const DEFAULT_DATA = {
    tournaments: ["Campeonato 2026", "Copa Apertura 2026"],
    categories: ["Senior Masculino", "Máster +40", "Femenino"],
    activeTournament: "Campeonato 2026",
    activeCategory: "Senior Masculino",
    teams: [
      { id: "t1", name: "Racing S.C.", group: "Grupo A", delegate: "Ing. Javier Caiza", players: ["Carlos Méndez (#10)", "Luis Paredes (#9)", "Andrés Viteri (#1)"] },
      { id: "t2", name: "Deportivo Las Palmas", group: "Grupo A", delegate: "Marco Ruiz", players: ["Diego Torres (#7)", "José Morales (#11)", "Kevin Ortiz (#4)"] },
      { id: "t3", name: "Atlético Imbabura", group: "Grupo A", delegate: "Sofía León", players: ["Mateo Gómez (#8)", "Bryan Castro (#14)", "Raúl Silva (#5)"] },
      { id: "t4", name: "Real Alpachaca", group: "Grupo A", delegate: "Pedro Vargas", players: ["Fernando López (#10)", "Cristian Díaz (#6)", "Héctor Rojas (#2)"] }
    ],
    matches: [
      { id: "m1", round: "Fecha 1", date: "2026-12-05 10:00", venue: "Estadio Las Palmas", homeId: "t1", awayId: "t2", homeGoals: 3, awayGoals: 1, status: "Jugado" },
      { id: "m2", round: "Fecha 1", date: "2026-12-05 12:00", venue: "Estadio Las Palmas", homeId: "t3", awayId: "t4", homeGoals: 2, awayGoals: 2, status: "Jugado" },
      { id: "m3", round: "Fecha 2", date: "2026-12-12 10:00", venue: "Polideportivo Alpachaca", homeId: "t1", awayId: "t3", homeGoals: null, awayGoals: null, status: "Programado" }
    ]
  };

  let state = loadState();
  let currentSection = "panel";

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return Object.assign({}, DEFAULT_DATA, JSON.parse(raw));
    } catch (_) {}
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    const sideStatus = document.getElementById("sideStatus");
    if (sideStatus) sideStatus.textContent = "Datos guardados";
  }

  function notify(msg) {
    const box = document.getElementById("toasts");
    if (!box) return;
    const item = document.createElement("div");
    item.className = "toast";
    item.textContent = msg;
    box.appendChild(item);
    setTimeout(() => item.remove(), 3200);
  }

  function getTeamName(id) {
    const t = state.teams.find(x => x.id === id);
    return t ? t.name : "Por definir";
  }

  function computeStandings() {
    const map = {};
    state.teams.forEach((t, idx) => {
      map[t.id] = { id: t.id, name: t.name, idx, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, dg: 0, pts: 0 };
    });

    state.matches.forEach(m => {
      if (m.status !== "Jugado" || m.homeGoals === null || m.awayGoals === null) return;
      const h = map[m.homeId];
      const a = map[m.awayId];
      if (!h || !a) return;
      const hg = Number(m.homeGoals);
      const ag = Number(m.awayGoals);
      h.pj++; a.pj++;
      h.gf += hg; h.gc += ag;
      a.gf += ag; a.gc += hg;
      if (hg > ag) { h.pg++; h.pts += 3; a.pp++; }
      else if (hg < ag) { a.pg++; a.pts += 3; h.pp++; }
      else { h.pe++; a.pe++; h.pts += 1; a.pts += 1; }
      h.dg = h.gf - h.gc;
      a.dg = a.gf - a.gc;
    });

    return Object.values(map).sort((x, y) => y.pts - x.pts || y.dg - x.dg || y.gf - x.gf);
  }

  const NAV_ITEMS = [
    { id: "panel", label: "📊 Panel General" },
    { id: "equipos", label: "🛡️ Equipos y Plantillas" },
    { id: "fixture", label: "📅 Fixture y Actas" },
    { id: "posiciones", label: "🏆 Tabla de Posiciones" },
    { id: "estadisticas", label: "📈 Estadísticas" },
    { id: "carnets", label: "🪪 Carnets Imprimibles" },
    { id: "ajustes", label: "⚙️ Ajustes y Datos" }
  ];

  function renderNav() {
    const nav = document.getElementById("nav");
    if (!nav) return;
    nav.innerHTML = NAV_ITEMS.map(item =>
      `<button type="button" class="${item.id === currentSection ? "active" : ""}" data-nav="${item.id}">${item.label}</button>`
    ).join("");
  }

  function renderSelectors() {
    const tSel = document.getElementById("tournamentSelect");
    const cSel = document.getElementById("categorySelect");
    if (tSel) {
      tSel.innerHTML = state.tournaments.map(t => `<option value="${t}" ${t === state.activeTournament ? "selected" : ""}>${t}</option>`).join("");
    }
    if (cSel) {
      cSel.innerHTML = state.categories.map(c => `<option value="${c}" ${c === state.activeCategory ? "selected" : ""}>${c}</option>`).join("");
    }
    const brandName = document.getElementById("brandName");
    if (brandName) brandName.textContent = state.activeTournament;
  }

  function renderView() {
    const view = document.getElementById("view");
    const pageTitle = document.getElementById("pageTitle");
    const pageKicker = document.getElementById("pageKicker");
    if (!view) return;

    const currentObj = NAV_ITEMS.find(n => n.id === currentSection) || NAV_ITEMS[0];
    if (pageTitle) pageTitle.textContent = currentObj.label.replace(/^[^\w]+\s*/, "");
    if (pageKicker) pageKicker.textContent = `${state.activeTournament} · ${state.activeCategory}`;

    const standings = computeStandings();
    const playedCount = state.matches.filter(m => m.status === "Jugado").length;
    const totalGoals = state.matches.reduce((acc, m) => acc + (m.status === "Jugado" ? (Number(m.homeGoals || 0) + Number(m.awayGoals || 0)) : 0), 0);

    if (currentSection === "panel") {
      view.innerHTML = `
        <div class="kpi-grid">
          <div class="card"><div class="kpi-label">Equipos Inscritos</div><div class="kpi-value">${state.teams.length}</div><div class="kpi-sub">Categoría ${state.activeCategory}</div></div>
          <div class="card"><div class="kpi-label">Partidos Jugados</div><div class="kpi-value">${playedCount} / ${state.matches.length}</div><div class="kpi-sub">Actas registradas</div></div>
          <div class="card"><div class="kpi-label">Goles Anotados</div><div class="kpi-value">${totalGoals}</div><div class="kpi-sub">Promedio ${playedCount ? (totalGoals / playedCount).toFixed(1) : "0.0"} por partido</div></div>
          <div class="card"><div class="kpi-label">Líder Actual</div><div class="kpi-value" style="font-size:20px">${standings[0] ? standings[0].name : "-"}</div><div class="kpi-sub">${standings[0] ? standings[0].pts + " puntos" : "Sin partidos"}</div></div>
        </div>
        <div class="grid-2">
          <div class="card">
            <div class="section-header"><h2>Tabla Rápida</h2><button class="btn" type="button" data-nav="posiciones">Ver completa</button></div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>#</th><th>Equipo</th><th>PJ</th><th>DG</th><th>PTS</th></tr></thead>
                <tbody>
                  ${standings.map((r, i) => `<tr><td><b>${i + 1}</b></td><td>${r.name}</td><td>${r.pj}</td><td>${r.dg >= 0 ? "+" + r.dg : r.dg}</td><td><b>${r.pts}</b></td></tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
          <div class="card">
            <div class="section-header"><h2>Próximos y Últimos Partidos</h2><button class="btn primary" type="button" data-action="new-match">+ Nuevo Partido</button></div>
            ${state.matches.map(m => `
              <div class="match-card">
                <div class="match-teams">
                  <span>${getTeamName(m.homeId)}</span>
                  <span class="score-pill">${m.status === "Jugado" ? `${m.homeGoals} - ${m.awayGoals}` : "VS"}</span>
                  <span>${getTeamName(m.awayId)}</span>
                </div>
                <button class="btn" type="button" data-edit-match="${m.id}">Acta</button>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    } else if (currentSection === "equipos") {
      view.innerHTML = `
        <div class="section-header">
          <h2>Clubes y Plantillas (${state.teams.length})</h2>
          <button class="btn primary" type="button" id="addTeamBtn">+ Agregar Equipo</button>
        </div>
        <div class="grid-2">
          ${state.teams.map((t, idx) => `
            <div class="card">
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
                <div>${window.EscudosDeportivos ? window.EscudosDeportivos.getTeamCrest(t.name, idx, 42) : ""}</div>
                <div style="flex:1">
                  <h3 style="margin:0;font-size:16px">${t.name}</h3>
                  <div style="font-size:12px;color:var(--muted)">${t.group} · Delegado: ${t.delegate}</div>
                </div>
                <button class="btn" type="button" data-del-team="${t.id}">Eliminar</button>
              </div>
              <div style="font-size:12.5px;color:var(--muted)"><b>Jugadores:</b> ${(t.players || []).join(", ") || "Sin jugadores"}</div>
            </div>
          `).join("")}
        </div>
      `;
    } else if (currentSection === "fixture") {
      view.innerHTML = `
        <div class="section-header">
          <h2>Calendario de Encuentros</h2>
          <button class="btn primary" type="button" data-action="new-match">+ Programar Partido</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Jornada</th><th>Fecha / Hora</th><th>Local</th><th>Marcador</th><th>Visitante</th><th>Escenario</th><th>Estado</th><th>Acción</th></tr></thead>
            <tbody>
              ${state.matches.map(m => `
                <tr>
                  <td><b>${m.round}</b></td>
                  <td>${m.date}</td>
                  <td>${getTeamName(m.homeId)}</td>
                  <td><span class="score-pill">${m.status === "Jugado" ? `${m.homeGoals} - ${m.awayGoals}` : "vs"}</span></td>
                  <td>${getTeamName(m.awayId)}</td>
                  <td>${m.venue}</td>
                  <td><span class="badge ${m.status === "Jugado" ? "ok" : "warn"}">${m.status}</span></td>
                  <td><button class="btn" type="button" data-edit-match="${m.id}">Editar Acta</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    } else if (currentSection === "posiciones") {
      view.innerHTML = `
        <div class="section-header">
          <h2>Tabla Oficial de Posiciones</h2>
          <button class="btn gold no-print" type="button" onclick="window.print()">🖨️ Imprimir Tabla</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Pos</th><th>Club</th><th>PJ</th><th>PG</th><th>PE</th><th>PP</th><th>GF</th><th>GC</th><th>DG</th><th>PTS</th></tr></thead>
            <tbody>
              ${standings.map((r, i) => `
                <tr>
                  <td><b>${i + 1}</b></td>
                  <td><b>${r.name}</b></td>
                  <td>${r.pj}</td><td>${r.pg}</td><td>${r.pe}</td><td>${r.pp}</td>
                  <td>${r.gf}</td><td>${r.gc}</td>
                  <td>${r.dg >= 0 ? "+" + r.dg : r.dg}</td>
                  <td><span class="score-pill">${r.pts}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    } else if (currentSection === "estadisticas") {
      const maxPts = Math.max(1, ...standings.map(s => s.pts));
      view.innerHTML = `
        <div class="card">
          <div class="section-header"><h2>Rendimiento por Puntos</h2></div>
          ${standings.map(s => `
            <div style="margin-bottom:14px">
              <div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:5px">
                <span>${s.name}</span><span>${s.pts} pts (${s.gf} goles)</span>
              </div>
              <div class="bar-track"><div class="bar-fill" style="width:${Math.round((s.pts / maxPts) * 100)}%"></div></div>
            </div>
          `).join("")}
        </div>
      `;
    } else if (currentSection === "carnets") {
      const cards = [];
      state.teams.forEach((t, idx) => {
        (t.players || []).forEach(p => {
          cards.push({ team: t.name, player: p, idx });
        });
      });
      view.innerHTML = `
        <div class="section-header">
          <h2>Carnets Oficiales de Jugadores</h2>
          <button class="btn gold no-print" type="button" onclick="window.print()">🖨️ Imprimir Carnets</button>
        </div>
        <div class="carnet-grid">
          ${cards.map(c => `
            <div class="carnet-card">
              <div class="carnet-top"><span>${state.activeTournament}</span><span>${state.activeCategory}</span></div>
              <div style="display:flex;align-items:center;gap:12px">
                ${window.EscudosDeportivos ? window.EscudosDeportivos.getTeamCrest(c.team, c.idx, 46) : ""}
                <div>
                  <div style="font-weight:800;font-size:15px">${c.player}</div>
                  <div style="font-size:12px;color:#334155;font-weight:700">${c.team}</div>
                  <div style="font-size:11px;color:#059669;font-weight:700;margin-top:3px">HABILITADO · 2026</div>
                </div>
              </div>
            </div>
          `).join("")}
        </div>
      `;
    } else if (currentSection === "ajustes") {
      view.innerHTML = `
        <div class="card" style="max-width:600px">
          <h2 style="margin-top:0">Respaldo y Configuración</h2>
          <p style="color:var(--muted)">Todos tus equipos, partidos y actas se guardan automáticamente en este navegador. Usa los botones superiores <b>Guardar JSON</b> y <b>Restaurar JSON</b> para mover tus datos entre computadoras.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
            <button class="btn gold" type="button" data-action="export-json">⬇ Descargar Respaldo JSON</button>
            <button class="btn primary" type="button" data-action="import-json">↥ Cargar Respaldo JSON</button>
            <button class="btn" type="button" id="resetDemoBtn">Restaurar Datos de Ejemplo</button>
          </div>
        </div>
      `;
    }
  }

  function openModal(title, sub, bodyHtml, footHtml) {
    const modal = document.getElementById("modal");
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalSub").textContent = sub || "";
    document.getElementById("modalBody").innerHTML = bodyHtml;
    document.getElementById("modalFoot").innerHTML = footHtml;
    modal.classList.add("open");
  }

  function closeModal() {
    document.getElementById("modal").classList.remove("open");
  }

  function openMatchModal(matchId) {
    const existing = state.matches.find(m => m.id === matchId);
    const teamOptions = state.teams.map(t => `<option value="${t.id}">${t.name}</option>`).join("");
    openModal(
      existing ? "Editar Acta de Partido" : "Nuevo Partido",
      state.activeTournament,
      `
        <div class="form-grid-2">
          <div class="form-row"><label>Equipo Local</label><select id="mHome">${teamOptions}</select></div>
          <div class="form-row"><label>Equipo Visitante</label><select id="mAway">${teamOptions}</select></div>
        </div>
        <div class="form-grid-2">
          <div class="form-row"><label>Goles Local (vacío si no jugado)</label><input id="mHomeG" type="number" min="0" value="${existing && existing.homeGoals !== null ? existing.homeGoals : ""}"></div>
          <div class="form-row"><label>Goles Visitante</label><input id="mAwayG" type="number" min="0" value="${existing && existing.awayGoals !== null ? existing.awayGoals : ""}"></div>
        </div>
        <div class="form-grid-2">
          <div class="form-row"><label>Jornada</label><input id="mRound" type="text" value="${existing ? existing.round : "Fecha " + (state.matches.length + 1)}"></div>
          <div class="form-row"><label>Fecha y Hora</label><input id="mDate" type="text" value="${existing ? existing.date : "2026-12-15 10:00"}"></div>
        </div>
        <div class="form-row"><label>Estadio / Cancha</label><input id="mVenue" type="text" value="${existing ? existing.venue : "Estadio Las Palmas"}"></div>
      `,
      `<button class="btn" type="button" id="cancelModalBtn">Cancelar</button><button class="btn primary" type="button" id="saveMatchBtn">Guardar Partido</button>`
    );

    if (existing) {
      document.getElementById("mHome").value = existing.homeId;
      document.getElementById("mAway").value = existing.awayId;
    } else if (state.teams.length > 1) {
      document.getElementById("mAway").value = state.teams[1].id;
    }

    document.getElementById("cancelModalBtn").onclick = closeModal;
    document.getElementById("saveMatchBtn").onclick = function () {
      const homeId = document.getElementById("mHome").value;
      const awayId = document.getElementById("mAway").value;
      if (homeId === awayId) {
        notify("El equipo local y visitante deben ser distintos.");
        return;
      }
      const hgRaw = document.getElementById("mHomeG").value;
      const agRaw = document.getElementById("mAwayG").value;
      const played = hgRaw !== "" && agRaw !== "";
      const obj = {
        id: existing ? existing.id : "m" + Date.now(),
        round: document.getElementById("mRound").value.trim() || "Fecha",
        date: document.getElementById("mDate").value.trim() || "Por definir",
        venue: document.getElementById("mVenue").value.trim() || "Cancha Principal",
        homeId,
        awayId,
        homeGoals: played ? Number(hgRaw) : null,
        awayGoals: played ? Number(agRaw) : null,
        status: played ? "Jugado" : "Programado"
      };
      if (existing) {
        Object.assign(existing, obj);
      } else {
        state.matches.push(obj);
      }
      saveState();
      closeModal();
      renderView();
      notify("Partido guardado correctamente.");
    };
  }

  function openTeamModal() {
    openModal(
      "Registrar Nuevo Equipo",
      state.activeTournament,
      `
        <div class="form-row"><label>Nombre del Club</label><input id="tName" type="text" placeholder="Ej. Racing S.C."></div>
        <div class="form-grid-2">
          <div class="form-row"><label>Grupo / Serie</label><input id="tGroup" type="text" value="Grupo A"></div>
          <div class="form-row"><label>Delegado</label><input id="tDel" type="text" placeholder="Nombre del delegado"></div>
        </div>
        <div class="form-row"><label>Jugadores (separados por coma)</label><textarea id="tPlayers" rows="3" placeholder="Juan Pérez (#10), Carlos Ruiz (#9)"></textarea></div>
      `,
      `<button class="btn" type="button" id="cancelTeamBtn">Cancelar</button><button class="btn primary" type="button" id="saveTeamBtn">Guardar Equipo</button>`
    );
    document.getElementById("cancelTeamBtn").onclick = closeModal;
    document.getElementById("saveTeamBtn").onclick = function () {
      const name = document.getElementById("tName").value.trim();
      if (!name) { notify("Ingresa el nombre del equipo."); return; }
      const players = document.getElementById("tPlayers").value.split(",").map(s => s.trim()).filter(Boolean);
      state.teams.push({
        id: "t" + Date.now(),
        name,
        group: document.getElementById("tGroup").value.trim() || "Grupo A",
        delegate: document.getElementById("tDel").value.trim() || "Sin asignar",
        players
      });
      saveState();
      closeModal();
      renderView();
      notify("Equipo registrado.");
    };
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "respaldo-torneo-2026.json";
    a.click();
    notify("Respaldo JSON descargado.");
  }

  function importJSON() {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = ".json,application/json";
    inp.onchange = function (e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const parsed = JSON.parse(reader.result);
          if (parsed && Array.isArray(parsed.teams) && Array.isArray(parsed.matches)) {
            state = Object.assign({}, DEFAULT_DATA, parsed);
            saveState();
            renderSelectors();
            renderView();
            notify("Datos restaurados desde JSON.");
          } else {
            notify("El archivo JSON no tiene el formato válido.");
          }
        } catch (_) {
          notify("Error al leer el archivo JSON.");
        }
      };
      reader.readAsText(file);
    };
    inp.click();
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || "light";
    document.documentElement.setAttribute("data-theme", saved);
    const btn = document.getElementById("themeBtn");
    if (btn) btn.textContent = saved === "dark" ? "☀️" : "🌙";
  }

  document.addEventListener("click", function (e) {
    const navBtn = e.target.closest("[data-nav]");
    if (navBtn) {
      currentSection = navBtn.getAttribute("data-nav");
      renderNav();
      renderView();
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("scrim").classList.remove("open");
      return;
    }
    const actionEl = e.target.closest("[data-action]");
    if (actionEl) {
      const act = actionEl.getAttribute("data-action");
      if (act === "new-match") openMatchModal(null);
      if (act === "export-json") exportJSON();
      if (act === "import-json") importJSON();
      return;
    }
    const editMatch = e.target.closest("[data-edit-match]");
    if (editMatch) {
      openMatchModal(editMatch.getAttribute("data-edit-match"));
      return;
    }
    const delTeam = e.target.closest("[data-del-team]");
    if (delTeam) {
      const tid = delTeam.getAttribute("data-del-team");
      state.teams = state.teams.filter(t => t.id !== tid);
      saveState();
      renderView();
      notify("Equipo eliminado.");
      return;
    }
    if (e.target.id === "addTeamBtn") {
      openTeamModal();
    } else if (e.target.id === "resetDemoBtn") {
      state = JSON.parse(JSON.stringify(DEFAULT_DATA));
      saveState();
      renderView();
      notify("Datos de ejemplo restaurados.");
    } else if (e.target.id === "themeBtn") {
      const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", cur);
      localStorage.setItem(THEME_KEY, cur);
      e.target.textContent = cur === "dark" ? "☀️" : "🌙";
    } else if (e.target.id === "modalClose" || e.target.id === "modal") {
      closeModal();
    } else if (e.target.id === "menuBtn") {
      document.getElementById("sidebar").classList.toggle("open");
      document.getElementById("scrim").classList.toggle("open");
    } else if (e.target.id === "scrim") {
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("scrim").classList.remove("open");
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    if (window.EscudosDeportivos) window.EscudosDeportivos.renderBrand();
    renderSelectors();
    renderNav();
    renderView();
    const foot = document.getElementById("foot");
    if (foot) {
      foot.innerHTML = `<span>Gestión Deportiva · Campeonato 2026</span><span>Funciona 100% offline · GitHub Pages Ready</span>`;
    }
    const tSel = document.getElementById("tournamentSelect");
    const cSel = document.getElementById("categorySelect");
    if (tSel) tSel.onchange = () => { state.activeTournament = tSel.value; saveState(); renderSelectors(); renderView(); };
    if (cSel) cSel.onchange = () => { state.activeCategory = cSel.value; saveState(); renderView(); };
  });
})();
