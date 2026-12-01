(() => {
  const C = window.CONFIG;
  const DEMO = !C.API_URL;
  const LS_KEY = "elenna_reservas_demo";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let regalos = [];
  let categoria = "Todos";
  let seleccionado = null;

  // ---------- Datos del evento ----------
  $("txtFecha").textContent = C.EVENTO_TEXTO_FECHA;
  $("txtHora").textContent = C.EVENTO_HORA;
  $("txtLugar").textContent = C.EVENTO_LUGAR;
  $("lnkMapa").href = C.MAPA_URL;
  if (DEMO) $("avisoDemo").hidden = false;
  if (C.NEQUI) {
    $("secNequi").hidden = false;
    $("txtNequi").textContent = C.NEQUI + (C.NEQUI_NOMBRE ? " · " + C.NEQUI_NOMBRE : "");
    $("btnCopiar").onclick = () => navigator.clipboard?.writeText(C.NEQUI.replace(/\s/g, "")).then(() => toast("Número copiado 📋"));
  }

  // ---------- Cuenta regresiva ----------
  const objetivo = new Date(C.EVENTO_FECHA).getTime();
  function tick() {
    let d = Math.max(0, objetivo - Date.now()) / 1000;
    $("cDias").textContent = Math.floor(d / 86400);
    $("cHoras").textContent = Math.floor((d % 86400) / 3600);
    $("cMin").textContent = Math.floor((d % 3600) / 60);
    $("cSeg").textContent = Math.floor(d % 60);
  }
  tick(); setInterval(tick, 1000);

  // ---------- Pétalos ----------
  const cont = document.querySelector(".petalos");
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("span");
    p.className = "petalo";
    p.style.left = Math.random() * 100 + "vw";
    p.style.animationDuration = 9 + Math.random() * 10 + "s";
    p.style.animationDelay = -Math.random() * 15 + "s";
    cont.appendChild(p);
  }

  // ---------- Destellos ----------
  const dz = document.querySelector(".destellos");
  for (let i = 0; i < 22; i++) {
    const s = document.createElement("span");
    s.className = "destello";
    const t = 4 + Math.random() * 14;
    s.style.width = s.style.height = t + "px";
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 85 + "%";
    s.style.animationDuration = 2.5 + Math.random() * 3 + "s";
    s.style.animationDelay = -Math.random() * 5 + "s";
    dz.appendChild(s);
  }

  // ---------- API ----------
  function leerDemo() { try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch { return {}; } }

  async function cargar() {
    try {
      if (DEMO) {
        const res = leerDemo();
        regalos = window.REGALOS_DEMO.map((r) => ({ ...r, reservados: res[r.id] || 0 }));
      } else {
        const r = await fetch(C.API_URL + "?action=list", { cache: "no-store" });
        const data = await r.json();
        if (!data.ok) throw new Error(data.error);
        regalos = data.regalos;
      }
      pintarChips(); pintar();
    } catch (e) {
      $("grid").innerHTML = '<p class="vacio">No pudimos cargar la lista 😔. Intenta de nuevo en un momento.</p>';
      console.error(e);
    }
  }

  async function reservar(payload) {
    if (DEMO) {
      const res = leerDemo();
      const r = regalos.find((x) => x.id === payload.id);
      if ((res[payload.id] || 0) >= r.cantidad) return { ok: false, error: "Este regalo ya fue reservado." };
      res[payload.id] = (res[payload.id] || 0) + 1;
      try { localStorage.setItem(LS_KEY, JSON.stringify(res)); } catch {}
      return { ok: true };
    }
    // text/plain evita el preflight CORS con Apps Script
    const r = await fetch(C.API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "reserve", ...payload })
    });
    return r.json();
  }

  // ---------- Render ----------
  function pintarChips() {
    const cats = ["Todos", ...new Set(regalos.map((r) => r.categoria))];
    $("chips").innerHTML = cats.map((c) =>
      `<button class="chip ${c === categoria ? "activo" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  }

  function pintar() {
    const solo = $("chkDisp").checked;
    const lista = regalos.filter((r) =>
      (categoria === "Todos" || r.categoria === categoria) &&
      (!solo || r.reservados < r.cantidad));

    const total = regalos.reduce((a, r) => a + Number(r.cantidad), 0);
    const hechos = regalos.reduce((a, r) => a + Math.min(r.reservados, r.cantidad), 0);
    $("progreso").textContent = `🎁 ${hechos} de ${total} regalos ya tienen dueño`;

    if (!lista.length) {
      $("grid").innerHTML = '<p class="vacio">No hay regalos con estos filtros 🌷</p>';
      return;
    }
    $("grid").innerHTML = lista.map((r) => {
      const quedan = r.cantidad - r.reservados;
      const lleno = quedan <= 0;
      const media = r.imagen
        ? `<img class="card__img" src="${esc(r.imagen)}" alt="" loading="lazy">`
        : `<div class="card__emoji">${esc(r.emoji || "🎁")}</div>`;
      return `<article class="card ${lleno ? "reservado" : ""}">
        ${media}
        <span class="card__cat">${esc(r.categoria)}</span>
        <h3 class="card__nombre">${esc(r.nombre)}</h3>
        ${r.cantidad > 1 ? `<span class="card__quedan">${lleno ? "Completo" : `Quedan ${quedan} de ${r.cantidad}`}</span>` : ""}
        ${r.link ? `<a class="card__link" href="${esc(r.link)}" target="_blank" rel="noopener">Ver dónde comprarlo ↗</a>` : ""}
        <button class="btn" data-id="${esc(r.id)}" ${lleno ? "disabled" : ""}>${lleno ? "Reservado" : "Lo regalo yo 🎁"}</button>
      </article>`;
    }).join("");
  }

  // ---------- Eventos ----------
  $("chips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    categoria = b.dataset.cat; pintarChips(); pintar();
  });
  $("chkDisp").onchange = pintar;

  $("grid").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id]"); if (!b) return;
    seleccionado = regalos.find((r) => r.id === b.dataset.id);
    $("mRegalo").textContent = seleccionado.nombre;
    $("mError").textContent = "";
    $("fNombre").value = localStorage.getItem("elenna_nombre") || "";
    $("modal").showModal();
  });
  $("btnCancelar").onclick = () => $("modal").close();

  $("frm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const nombre = $("fNombre").value.trim();
    if (nombre.length < 2) { $("mError").textContent = "Escribe tu nombre, por favor."; return; }
    const btn = $("btnConfirmar");
    btn.disabled = true; btn.textContent = "Reservando…";
    try {
      const r = await reservar({ id: seleccionado.id, nombre, telefono: $("fTel").value.trim(), mensaje: $("fMsg").value.trim() });
      if (!r.ok) { $("mError").textContent = r.error || "No se pudo reservar."; await cargar(); return; }
      try { localStorage.setItem("elenna_nombre", nombre); } catch {}
      $("modal").close(); $("frm").reset();
      toast(`¡Gracias, ${nombre}! Reservaste: ${seleccionado.nombre} 🤍`);
      await cargar();
    } catch (err) {
      $("mError").textContent = "Error de conexión. Intenta de nuevo.";
    } finally {
      btn.disabled = false; btn.textContent = "Confirmar 🎁";
    }
  });

  let tt;
  function toast(msg) {
    const t = $("toast"); t.textContent = msg; t.classList.add("visible");
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove("visible"), 4000);
  }

  cargar();
})();
