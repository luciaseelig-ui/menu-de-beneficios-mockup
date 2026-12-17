/* Modal de acceso: mismo diseño y misma planilla de leads que las presentaciones de Solu.
   Se carga al principio del <body> de cada página. No es una protección real del contenido. */
(function () {
  'use strict';
  /* Apps Script compartido con otras publicaciones: "presentacion" distingue el origen. */
  var SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzcr9Hhzu0WMofugh9toUhrZwseXDqQPwAziil4Gsz9NimKmSsvi9ARhAntJMahADHj/exec';
  var PRESENTACION = 'Menú de Beneficios · Mockup UX';
  var STORAGE_KEY = 'soluAccesoMenuBeneficios';

  try { if (localStorage.getItem(STORAGE_KEY)) return; } catch (e) {}

  var style = document.createElement('style');
  style.textContent = `
@font-face{font-family:'Hanken Grotesk';font-weight:400;font-display:swap;src:url('acceso/hanken-400.woff2') format('woff2')}
@font-face{font-family:'Hanken Grotesk';font-weight:600;font-display:swap;src:url('acceso/hanken-600.woff2') format('woff2')}
@font-face{font-family:'Hanken Grotesk';font-weight:700;font-display:swap;src:url('acceso/hanken-700.woff2') format('woff2')}
@font-face{font-family:'Hanken Grotesk';font-weight:800;font-display:swap;src:url('acceso/hanken-800.woff2') format('woff2')}
#gt-gate{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:max(24px,1.23rem);background:rgba(12,21,30,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-family:'Hanken Grotesk',sans-serif;-webkit-font-smoothing:antialiased;overflow:hidden}
#gt-gate[hidden]{display:none}
#gt-gate .gt-blob{position:absolute;border-radius:50%;background:linear-gradient(135deg,#5B46F9,#00DCDA);filter:blur(120px);opacity:.18;pointer-events:none}
#gt-gate .gt-b1{width:max(520px,26.65rem);height:max(520px,26.65rem);top:-160px;right:-120px}
#gt-gate .gt-b2{width:max(420px,21.525rem);height:max(420px,21.525rem);bottom:-180px;left:-120px;opacity:.13}
#gt-gate .gt-card{position:relative;z-index:2;width:100%;max-width:max(440px,22.55rem);max-height:calc(100vh - max(48px,2.46rem));overflow:auto;background:#101922;border:1px solid #1a2a3a;border-radius:22px;padding:max(38px,1.948rem) max(34px,1.743rem);box-shadow:0 20px 60px rgba(0,0,0,.4);color:#fff;text-align:left}
#gt-gate .gt-logo{height:max(34px,1.743rem);margin-bottom:max(26px,1.333rem);display:block}
#gt-gate .gt-eyebrow{font-size:.78rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#00DCDA;margin-bottom:max(10px,0.513rem)}
#gt-gate h1{font-size:1.55rem;font-weight:800;line-height:1.18;letter-spacing:-.01em;margin:0 0 max(8px,0.41rem);color:#fff}
#gt-gate .gt-sub{color:#9fb0c0;font-size:.98rem;line-height:1.5;margin:0 0 max(26px,1.333rem)}
#gt-gate label{display:block;font-size:.82rem;font-weight:600;color:#c3ccd6;margin:0 0 max(6px,0.308rem) 2px}
#gt-gate .gt-field{margin-bottom:max(16px,0.82rem)}
#gt-gate input{width:100%;box-sizing:border-box;font-family:inherit;font-size:1rem;color:#fff;background:#0a121a;border:1.5px solid #1a2a3a;border-radius:12px;padding:max(13px,0.666rem) max(15px,0.769rem);outline:none;transition:border-color .15s}
#gt-gate input::placeholder{color:#5b6f81}
#gt-gate input:focus{border-color:#5B46F9}
#gt-gate input.gt-bad{border-color:#ff5d6c}
#gt-gate .gt-err{color:#ff8a94;font-size:.8rem;margin:max(6px,0.308rem) 2px 0;display:none}
#gt-gate .gt-err.gt-show{display:block}
#gt-gate button{width:100%;font-family:inherit;font-weight:800;font-size:1.02rem;color:#fff;background:linear-gradient(135deg,#5B46F9,#00DCDA);border:none;border-radius:50px;padding:max(15px,0.769rem);margin-top:max(8px,0.41rem);cursor:pointer;transition:transform .12s,opacity .2s}
#gt-gate button:hover{transform:translateY(-1px)}
#gt-gate button:disabled{opacity:.6;cursor:not-allowed;transform:none}
#gt-gate .gt-note{color:#657E93;font-size:.78rem;line-height:1.5;margin:max(18px,0.923rem) 0 0;text-align:center}
@media print{#gt-gate{display:none!important}}
html.gt-lock{overflow:hidden}
`;
  document.head.appendChild(style);
  var wrap = document.createElement('div');
  wrap.innerHTML = `
<div id="gt-gate" role="dialog" aria-modal="true" aria-labelledby="gt-title">
  <div class="gt-blob gt-b1"></div><div class="gt-blob gt-b2"></div>
  <div class="gt-card">
    <img class="gt-logo" src="acceso/solu-logo-white.png" alt="Solu">
    <div class="gt-eyebrow">Acceso</div>
    <h1 id="gt-title">Menú de Beneficios · Mejoras de UX</h1>
    <p class="gt-sub">Completá tus datos para acceder al prototipo.</p>
    <form id="gt-form" novalidate>
      <div class="gt-field">
        <label for="gt-nombre">Nombre y apellido</label>
        <input id="gt-nombre" name="nombre" type="text" autocomplete="name" placeholder="Tu nombre y apellido" required>
        <div class="gt-err" id="gt-errNombre">Ingresá tu nombre y apellido.</div>
      </div>
      <div class="gt-field">
        <label for="gt-email">Email</label>
        <input id="gt-email" name="email" type="email" autocomplete="email" placeholder="nombre@empresa.com" required>
        <div class="gt-err" id="gt-errEmail">Ingresá un email válido.</div>
      </div>
      <button id="gt-btn" type="submit">Acceder al prototipo</button>
    </form>
    <p class="gt-note">Usamos tus datos solo para darte acceso y contactarte sobre esta propuesta.</p>
  </div>
</div>
`;
  var gate = wrap.firstElementChild;
  document.body.appendChild(gate);
  document.documentElement.classList.add('gt-lock');

  /* Mientras el modal está abierto, el resto de la página no recibe foco ni clics. */
  function bloquear(v) {
    Array.from(document.body.children).forEach(function (el) { if (el !== gate) el.inert = v; });
  }
  bloquear(true);
  document.addEventListener('DOMContentLoaded', function () { if (gate.isConnected) bloquear(true); });

  var $ = function (id) { return document.getElementById(id); };
  var btn = $('gt-btn');
  $('gt-nombre').focus();

  function setErr(id, errId, show) {
    $(id).classList.toggle('gt-bad', show);
    $(id).setAttribute('aria-invalid', show);
    $(errId).classList.toggle('gt-show', show);
  }

  function continuar() {
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch (e) {}
    bloquear(false);
    gate.remove();
    document.documentElement.classList.remove('gt-lock');
  }

  $('gt-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    /* La primera palabra va a "nombre" y el resto a "apellido" (columnas de la planilla). */
    var completo = $('gt-nombre').value.trim().replace(/\s+/g, ' ');
    var corte = completo.indexOf(' ');
    var email = $('gt-email').value.trim();
    var okN = corte > 0, okE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    setErr('gt-nombre', 'gt-errNombre', !okN);
    setErr('gt-email', 'gt-errEmail', !okE);
    if (!okN || !okE) return;
    btn.disabled = true;
    btn.textContent = 'Enviando...';
    var body = new URLSearchParams({
      nombre: completo.slice(0, corte), apellido: completo.slice(corte + 1), email: email,
      presentacion: PRESENTACION, origen: location.href.split('#')[0]
    });
    /* no-cors: el dato se guarda aunque el navegador no deje leer la respuesta. */
    fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: body }).then(continuar, continuar);
  });
})();
