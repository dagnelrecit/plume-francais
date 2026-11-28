/**
 * app.js — Espace élève : connexion, choix de l'activité, séries, missions, bilan, tableau de bord.
 */
import { CONFIG } from './config.js';
import { MODULE_BY_ID, modulesVisibles, generate, pickMixed, themeLabel, themesDisponibles, setBanque, NIVEAUX } from './gen/index.js';
import { verifier } from './fr/check.js';
import { escapeHtml, h, toast, fmtDuree, fmtDate, pct, texteBrut } from './ui/render.js';
import * as store from './storage.js';
import * as B from './badges.js';
import { surveillerMisesAJour } from './maj.js';
import * as FB from './feedback.js';

const LOCAL = store.LOCAL;
const app = document.getElementById('app');
const state = { view: null, series: null, q: null, sessionAttempts: [], eleve: null, profil: null, etapeNip: null, contenu: null };
const ACCENTS = ['é', 'è', 'ê', 'à', 'â', 'ç', 'ù', 'û', 'ô', 'î', 'ï', 'ë', 'œ', "'"];

/* ================================================================== */
/* Statistiques                                                        */
/* ================================================================== */
export function computeStats(hist) {
  let ok = 0, streak = 0;
  for (const a of hist) { if (a.resultat > 0) { ok++; streak++; } else streak = 0; }
  return { n: hist.length, ok, streak };
}
const statsEleve = () => store.statsProfil(state.profil || store.profilVide());
const niveauEleve = () => Number(store.prefs.get('niveau:' + (state.eleve?.code || ''), 0)) || (state.contenu && state.contenu.niveau) || CONFIG.NIVEAU_PAR_DEFAUT;

/* ================================================================== */
/* Navigation                                                          */
/* ================================================================== */
function go(view, params = {}) {
  state.view = view;
  document.body.dataset.view = view;
  app.innerHTML = '';
  ({ login: viewLogin, home: viewHome, setup: viewSetup, drill: viewDrill, summary: viewSummary, dashboard: viewDashboard })[view](params);
  updateHeader();
  window.scrollTo({ top: 0 });
  const f = app.querySelector('[autofocus]');
  if (f && !isTouch()) f.focus();
}
const isTouch = () => window.matchMedia('(pointer: coarse)').matches;

function updateHeader() {
  const e = state.eleve;
  const badge = document.getElementById('studentBadge');
  const nav = document.getElementById('studentNav');
  if (e && state.view !== 'login') {
    badge.hidden = false; nav.hidden = false;
    badge.textContent = store.codeAffiche(e.code);
    const p = state.profil || store.profilVide();
    const niv = B.progresNiveau(p.xp);
    document.getElementById('pastilleSerie').innerHTML = `🔥 <b>${B.serieJours(p.jours)}</b>`;
    document.getElementById('pastilleNiveau').innerHTML = `⭐ Niv. <b>${niv.n}</b>`;
    document.getElementById('pastilleNiveau').title = `${niv.xp} XP — prochain niveau à ${niv.haut} XP`;
  } else { badge.hidden = true; nav.hidden = true; }
  document.getElementById('enteteStats').hidden = badge.hidden;
}

/* ================================================================== */
/* Connexion (identique à Algèbre² : école + groupe + initiales + NIP)  */
/* ================================================================== */
function viewLogin() {
  state.eleve = null; state.profil = null; state.etapeNip = null; state.series = null; state.sessionAttempts = []; state.contenu = null;
  store.sessionOnglet(null);
  if (store.hubObligatoire()) { location.replace(store.HUB); return; }
  const codes = store.codesRecents();
  app.appendChild(h('section', { class: 'login-wrap' }, `
    <div class="login-hero">
      <h1>Prêt·e à écrire sans fautes?</h1>
      <p>Des séries courtes en conjugaison, accords, homophones et grammaire, avec une explication claire quand tu te trompes.</p>
      <ul class="hero-list">
        <li><b>4 modules</b> du programme, de la 5<sup>e</sup> année à la 2<sup>e</sup> secondaire</li>
        <li><b>2 essais</b> par question, puis la règle et un exemple</li>
        <li><b>Des missions</b> de ton enseignant·e pour progresser</li>
      </ul>
    </div>
    <div class="card login-card">
      <h2>Salut! 👋</h2>
      <p class="muted small">${!store.avecEcole() ? 'Entre ton numéro de groupe et tes initiales.' : 'Choisis ton école, puis entre ton numéro de groupe et tes initiales. Utilise <b>toujours le même code</b> : ta progression te suit sur tous les appareils.'}</p>
      <form id="loginForm" autocomplete="off" novalidate>
        <div id="etapeCode">
          ${!store.avecEcole() ? '' : `<label class="field"><span>École</span><select id="inEcole"><option value="">— Choisis ton école —</option>${store.ecoles().map((e) => `<option value="${escapeHtml(e.id)}" ${e.id === store.prefs.get('ecole', '') ? 'selected' : ''}>${escapeHtml(e.nom)}</option>`).join('')}</select></label><p class="form-error" id="aucuneEcole" hidden>Aucune école n'est encore créée. Ton enseignant·e doit d'abord l'ajouter dans l'espace enseignant (onglet 🏛️ Écoles).</p>`}
          <div class="field-row">
            <label class="field"><span>Groupe</span><input id="inGroupe" inputmode="numeric" maxlength="4" placeholder="601"></label>
            <label class="field"><span>Initiales</span><input id="inInitiales" maxlength="5" placeholder="DL" autocapitalize="characters" style="text-transform:uppercase"></label>
          </div>
          <p class="aide">Ton code : <b id="apercuCode">—</b>. Si un ou une élève de ton groupe a les mêmes initiales, ajoute un chiffre (ex. DL2).</p>
          <button class="btn btn-primary btn-lg" type="submit" id="btnContinuer">Continuer →</button>
        </div>
        <div id="etapeNip" hidden>
          <p id="nipTitre" class="nip-titre"></p>
          <label class="field"><span>NIP (4 chiffres)</span><input id="inNip" class="nip-input" type="password" inputmode="numeric" maxlength="4"></label>
          <label class="field" id="champNip2"><span>Confirme ton NIP</span><input id="inNip2" class="nip-input" type="password" inputmode="numeric" maxlength="4"></label>
          <button class="btn btn-primary btn-lg" type="submit" id="btnEntrer">Entrer</button>
          <div class="actions spread">
            <button type="button" class="btn btn-ghost btn-sm" id="btnRetourCode">← Ce n'est pas moi</button>
            <button type="button" class="btn btn-ghost btn-sm" id="btnNipOublie">NIP oublié?</button>
          </div>
        </div>
        <p class="form-error" id="loginError" role="alert"></p>
      </form>
      ${codes.length ? `<div class="anciens-codes"><p class="muted small">Déjà utilisé sur cet appareil${LOCAL ? '' : ' (ton NIP sera demandé)'} :</p>${codes.map((c) => `<span class="puce-code"><button type="button" data-code="${escapeHtml(c)}">${escapeHtml(store.codeAffiche(c))}</button><button type="button" class="retirer" data-retirer="${escapeHtml(c)}" aria-label="Retirer ce code de cet appareil">✕</button></span>`).join('')}</div>` : ''}
      <p class="privacy">🔒 Aucun nom n'est enregistré : seulement ton groupe et tes initiales (Loi 25). <a href="confidentialite.html">Confidentialité</a></p>
      ${LOCAL ? `<p class="mode-local">📴 Mode local : les résultats restent sur cet appareil.${store.raisonLocal() === 'invalide'
        ? '<br><b>L\'adresse du script Google dans <code>js/config.js</code> semble mal copiée</b> : elle doit commencer par <code>https://script.google.com/</code> et se terminer par <code>/exec</code>.'
        : '<br><span class="small">Pour brancher la feuille Google, colle l\'URL du script dans <code>js/config.js</code> (voir le README).</span>'}</p>` : ''}
    </div>`));
  const $ = (id) => document.getElementById(id);
  const err = (msg, champ) => { $('loginError').textContent = msg; if (champ) { champ.focus(); if (champ.select) champ.select(); } };
  const lireCode = () => {
    const ec = store.avecEcole() ? $('inEcole').value : 'LOCAL';
    const g = $('inGroupe').value.replace(/\D/g, '');
    const i = $('inInitiales').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    return { ec, g, i, code: ec && g && i ? `${ec}-${g}-${i}` : '' };
  };
  const montrer = (etape, mode) => {
    $('etapeCode').hidden = etape !== 'code';
    $('etapeNip').hidden = etape !== 'nip';
    $('loginError').textContent = '';
    if (etape === 'nip') {
      const premiere = mode === 'register';
      const nom = escapeHtml(store.codeAffiche(state.etapeNip.code));
      $('nipTitre').innerHTML = premiere
        ? `Première connexion pour <b>${nom}</b> 🎉<br>Choisis un NIP de 4 chiffres. <b>Garde-le secret</b> : il protège ta progression.`
        : `Bon retour, <b>${nom}</b>!<br>Entre ton NIP.${mode === 'offline' ? ' <span class="muted">(hors ligne)</span>' : ''}`;
      $('champNip2').hidden = !premiere;
      $('inNip').value = ''; $('inNip2').value = '';
      $('btnNipOublie').hidden = premiere;
      $('inNip').focus();
    }
  };
  async function validerCode(codeImpose) {
    let code = codeImpose;
    if (!code) {
      const { ec, g, i, code: c } = lireCode();
      if (store.avecEcole() && !ec) return err('Choisis ton école.', $('inEcole'));
      if (!/^\d{1,4}$/.test(g)) return err('Entre ton numéro de groupe (des chiffres seulement).', $('inGroupe'));
      if (!/^[A-Z]{2,4}\d?$/.test(i)) return err('Entre 2 à 4 initiales (lettres), suivies au besoin d\'un chiffre.', $('inInitiales'));
      code = c;
      if (store.avecEcole()) store.prefs.set('ecole', ec);
    }
    if (LOCAL) return reussir(code, null);
    const btn = $('btnContinuer'); btn.disabled = true; btn.textContent = 'Vérification…';
    try {
      const r = await store.verifierCode(code);
      state.etapeNip = { code, mode: r.mode };
      montrer('nip', r.mode);
    } catch (e) { err(e.message, $('inGroupe')); } finally { btn.disabled = false; btn.textContent = 'Continuer →'; }
  }
  async function validerNip() {
    const nip = $('inNip').value.trim();
    if (!/^\d{4}$/.test(nip)) return err('Ton NIP contient exactement 4 chiffres.', $('inNip'));
    const { code, mode } = state.etapeNip;
    if (mode === 'register' && $('inNip2').value.trim() !== nip) return err('Les deux NIP ne sont pas identiques.', $('inNip2'));
    const btn = $('btnEntrer'); btn.disabled = true; btn.textContent = 'Connexion…';
    try { reussir(code, await store.entrerNip(code, nip, mode)); }
    catch (e) { err(e.serveur || mode === 'offline' ? e.message : 'Impossible de joindre le serveur. Réessaie dans un instant.', $('inNip')); }
    finally { btn.disabled = false; btn.textContent = 'Entrer'; }
  }
  $('loginForm').addEventListener('input', () => { const c = lireCode().code; $('apercuCode').textContent = c ? store.codeAffiche(c) : '—'; $('loginError').textContent = ''; });
  $('loginForm').addEventListener('submit', (e) => { e.preventDefault(); if (!$('etapeNip').hidden) validerNip(); else validerCode(); });
  $('btnRetourCode').onclick = () => { state.etapeNip = null; montrer('code'); $('inGroupe').focus(); };
  $('btnNipOublie').onclick = () => err('Demande à ton enseignant·e de réinitialiser ton NIP. Ta progression sera conservée.');
  app.querySelector('.anciens-codes')?.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.retirer) { store.retirerCodeRecent(b.dataset.retirer); go('login'); return; }
    const c = store.decouperCode(b.dataset.code);
    if (store.avecEcole() && c.ecole !== 'LOCAL') $('inEcole').value = c.ecole;
    $('inGroupe').value = c.numero; $('inInitiales').value = c.initiales;
    validerCode(b.dataset.code);
  });
  if (!LOCAL) store.chargerEcoles().then((liste) => {
    const sel = $('inEcole'); if (!sel) return;
    $('aucuneEcole').hidden = liste.length > 0;
    const actuel = sel.value || store.prefs.get('ecole', '');
    sel.innerHTML = '<option value="">— Choisis ton école —</option>' + liste.map((e) => `<option value="${escapeHtml(e.id)}" ${e.id === actuel ? 'selected' : ''}>${escapeHtml(e.nom)}</option>`).join('');
  });
}

function appliquerContenu(c) {
  state.contenu = c || { niveau: null, items: [], missions: [] };
  setBanque(state.contenu.items);
  if (state.profil) state.profil.niveau = niveauEleve();
}

function reussir(code, progressionServeur) {
  store.memoriserConnexion(code);
  const c = store.decouperCode(code);
  state.eleve = { code, ...c };
  const fusion = store.fusionnerProfils(store.lireProfil(code), progressionServeur);
  state.profil = Object.assign(store.profilVide(), fusion || {});
  appliquerContenu(store.contenuMemorise(code));
  store.sauverProfil(code, state.profil);
  if (LOCAL || JSON.stringify(fusion) === JSON.stringify(progressionServeur)) store.store.del('fr:sale:' + code);
  go('home');
  store.planifierEnvoi(300);
  // Contenu à jour (activités et missions de l'enseignant) en arrière-plan
  store.chargerContenu(code).then((ct) => {
    if (!state.eleve || state.eleve.code !== code) return;
    const avant = JSON.stringify([state.contenu.items.length, state.contenu.missions.map((m) => m.id), state.contenu.niveau]);
    appliquerContenu(ct);
    if (state.view === 'home' && avant !== JSON.stringify([ct.items.length, ct.missions.map((m) => m.id), ct.niveau])) go('home');
  });
}

/* ================================================================== */
/* Accueil                                                             */
/* ================================================================== */
const missionsActives = () => (state.contenu?.missions || []).filter((m) => !(state.profil?.missions || {})[m.id]);
function libelleMission(m) {
  const mod = MODULE_BY_ID[m.module];
  const themes = (m.themes || []).map((t) => themeLabel(m.module, t)).join(', ');
  return `${mod ? mod.icone + ' ' + mod.titre : ''}${themes ? ' · ' + themes : ''}`;
}

function viewHome() {
  const stats = statsEleve();
  const niv = niveauEleve();
  const missions = missionsActives();
  const faites = (state.contenu?.missions || []).filter((m) => (state.profil?.missions || {})[m.id]);
  const cards = modulesVisibles().map((m) => {
    const s = stats.byModule[m.id];
    const rate = s ? pct(s.ok, s.n) : null;
    return `<button class="module-card${m.perso ? ' perso' : ''}" data-module="${m.id}" style="--mc:${m.couleur}">
      <span class="module-num" aria-hidden="true">${m.icone}</span>
      <span class="module-body"><b>${escapeHtml(m.titre)}</b><small>${escapeHtml(m.resume)}</small></span>
      <span class="module-stat">${rate === null ? '<em>Nouveau</em>' : `<span class="mini-bar"><span style="width:${rate}%"></span></span>${rate} %`}</span>
    </button>`;
  }).join('');
  const p = state.profil || store.profilVide();
  const nv = B.progresNiveau(p.xp), sj = B.serieJours(p.jours);
  app.appendChild(h('section', { class: 'home' }, `
    <div class="home-head">
      <div><h1>Choisis ton entraînement</h1><p class="muted">Niveau : <b>${escapeHtml(NIVEAUX[niv])}</b> <button class="link" id="chNiveau">changer</button></p></div>
      <div class="home-kpis">
        <div class="kpi"><b>${stats.n}</b><span>exercices</span></div>
        <div class="kpi"><b>${stats.n ? pct(stats.ok, stats.n) + ' %' : '—'}</b><span>réussite</span></div>
        <div class="kpi"><b>${stats.best}</b><span>meilleure série</span></div>
      </div>
    </div>
    ${missions.length ? `<div class="card missions"><h2>🎯 Mes missions <span class="muted small">données par ton enseignant·e</span></h2>
      <ul class="liste-missions">${missions.map((m) => `<li><div><b>${escapeHtml(m.titre || 'Mission')}</b><br><span class="muted small">${escapeHtml(libelleMission(m))} · ${Number(m.n) || 10} questions${m.echeance ? ` · à faire d'ici le ${escapeHtml(m.echeance)}` : ''}</span>${m.message ? `<p class="message-ens">💬 ${escapeHtml(m.message)}</p>` : ''}</div>
      <button class="btn btn-accent" data-mission="${escapeHtml(m.id)}">Commencer</button></li>`).join('')}</ul></div>` : ''}
    <div class="card niveau-carte">
      <div class="niveau-badge">⭐<b>${nv.n}</b></div>
      <div class="niveau-info"><div class="niveau-ligne"><b>Niveau ${nv.n}</b><span class="muted small">${nv.xp} XP · encore ${nv.haut - nv.xp} XP pour le niveau ${nv.n + 1}</span></div>
        <span class="jauge-xp"><span style="width:${nv.pct}%"></span></span>
        <span class="muted small">${sj > 1 ? `🔥 ${sj} jours de suite : continue!` : sj === 1 ? '🔥 Tu as pratiqué aujourd\'hui. Reviens demain pour allonger ta série!' : 'Un peu chaque jour, c\'est la clé : commence ta série 🔥'}</span></div>
    </div>
    <div class="modules">${cards}
      <button class="module-card mixte" data-mixte="1">
        <span class="module-num">★</span>
        <span class="module-body"><b>Défi mixte</b><small>Questions de tous les modules, avec plus de questions dans tes points à travailler</small></span>
        <span class="module-stat">Go!</span>
      </button>
    </div>
    ${faites.length ? `<p class="muted small">✅ Missions terminées : ${faites.map((m) => escapeHtml(m.titre || 'Mission') + ` (${state.profil.missions[m.id].score} %)`).join(' · ')}</p>` : ''}
    <h2 class="titre-section">🏅 Mes badges <span class="muted small">${(p.badges || []).length} / ${B.BADGES.length}</span></h2>
    <div class="badges">${B.BADGES.map((b) => { const a = (p.badges || []).includes(b.id);
      return `<div class="badge-carte ${a ? 'obtenu' : ''}" title="${escapeHtml(b.desc)}"><span aria-hidden="true">${a ? b.icone : '🔒'}</span><b>${escapeHtml(b.nom)}</b><small>${escapeHtml(b.desc)}</small></div>`; }).join('')}</div>`));
  app.querySelectorAll('[data-module]').forEach((b) => b.addEventListener('click', () => go('setup', { moduleId: b.dataset.module })));
  app.querySelector('[data-mixte]').addEventListener('click', () => go('setup', { mixte: true }));
  app.querySelectorAll('[data-mission]').forEach((b) => b.addEventListener('click', () => lancerMission(b.dataset.mission)));
  document.getElementById('chNiveau').onclick = () => go('setup', { niveauSeul: true });
}

function lancerMission(id) {
  const m = (state.contenu?.missions || []).find((x) => x.id === id);
  if (!m) return;
  const mod = MODULE_BY_ID[m.module];
  const niveau = Number(m.niveau) || niveauEleve();
  const themes = (m.themes || []).filter((t) => mod && mod.themes[t]);
  if (!mod || (!themes.length && !m.mixte)) { toast('Cette mission n\'est pas disponible sur cet appareil. Recharge la page.', 'warn'); return; }
  startSeries({ mode: 'mission', missionId: m.id, missionTitre: m.titre, moduleId: m.module, themes: themes.length ? themes : themesDisponibles(m.module, niveau), n: Math.min(30, Number(m.n) || 10), diff: m.diff || 'prog', niveau });
}

/* ================================================================== */
/* Choix de l'activité                                                 */
/* ================================================================== */
function viewSetup({ moduleId, mixte, niveauSeul }) {
  const stats = statsEleve();
  const nDefault = store.prefs.get('nQuestions', CONFIG.QUESTIONS_PAR_SERIE);
  let niv = niveauEleve();
  const m = moduleId ? MODULE_BY_ID[moduleId] : null;
  const chipsThemes = () => {
    if (niveauSeul) return '';
    if (mixte) return `<fieldset class="chips"><legend>Modules inclus</legend>${modulesVisibles().map((x) => `
      <label class="chip"><input type="checkbox" name="mod" value="${x.id}" ${x.perso ? '' : 'checked'}><span>${x.icone} ${escapeHtml(x.titre)}</span></label>`).join('')}</fieldset>`;
    const ids = themesDisponibles(m.id, niv);
    if (!ids.length) return '<p class="mode-local">Aucune activité à ce niveau pour l\'instant.</p>';
    return `<fieldset class="chips"><legend>Activités <button type="button" class="link" id="toggleAll">tout sélectionner</button></legend>${ids.map((t, i) => {
      const s = stats.byTheme[`${m.id}/${t}`];
      const tag = s && s.n >= 3 ? `<em class="${s.ok / s.n >= 0.8 ? 'good' : s.ok / s.n < 0.6 ? 'weak' : ''}">${pct(s.ok, s.n)} %</em>` : '';
      return `<label class="chip"><input type="checkbox" name="theme" value="${t}" ${i === 0 || m.perso ? 'checked' : ''}><span>${escapeHtml(m.themes[t].label)} ${tag}</span></label>`;
    }).join('')}</fieldset>`;
  };
  const sec = h('section', { class: 'setup' });
  const dessiner = () => {
    sec.innerHTML = `
    <button class="btn btn-ghost back" id="back">← Accueil</button>
    <div class="card setup-card" style="--mc:${m ? m.couleur : 'var(--accent)'}">
      <p class="eyebrow">${m ? `${m.icone} Module ${escapeHtml(String(m.num))}` : niveauSeul ? 'Réglage' : '★ Défi mixte'}</p>
      <h1>${escapeHtml(m ? m.titre : niveauSeul ? 'Mon niveau' : 'Défi mixte')}</h1>
      <form id="setupForm">
        <fieldset class="chips"><legend>Niveau scolaire${state.contenu?.niveau ? ` <span class="muted small">(ton groupe : ${escapeHtml(NIVEAUX[state.contenu.niveau])})</span>` : ''}</legend>
          ${[5, 6, 7, 8].map((n) => `<label class="chip"><input type="radio" name="niveau" value="${n}" ${n === niv ? 'checked' : ''}><span>${NIVEAUX[n]}</span></label>`).join('')}</fieldset>
        ${chipsThemes()}
        ${niveauSeul ? '' : `<fieldset class="chips"><legend>Difficulté</legend>
          ${[['prog', 'Progressive (recommandé)'], ['1', 'Facile (choix de réponses)'], ['2', 'Moyen'], ['3', 'Difficile (réponses à écrire)']].map(([v, l], i) => `
          <label class="chip"><input type="radio" name="diff" value="${v}" ${i === 0 ? 'checked' : ''}><span>${l}</span></label>`).join('')}</fieldset>
        <fieldset class="chips"><legend>Nombre de questions</legend>
          ${[5, 10, 15, 20].map((n) => `<label class="chip"><input type="radio" name="n" value="${n}" ${n === nDefault ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>`}
        <p class="form-error" id="setupError"></p>
        <button class="btn btn-primary btn-lg" type="submit">${niveauSeul ? 'Enregistrer' : 'Lancer la série →'}</button>
      </form>
    </div>`;
    sec.querySelector('#back').onclick = () => go('home');
    const ta = sec.querySelector('#toggleAll');
    if (ta) ta.onclick = () => { const boxes = sec.querySelectorAll('input[name=theme]'); const all = [...boxes].every((b) => b.checked); boxes.forEach((b) => { b.checked = !all; }); };
    sec.querySelectorAll('input[name=niveau]').forEach((r) => { r.onchange = () => { niv = Number(r.value); if (!niveauSeul && !mixte) { const f = new FormData(sec.querySelector('#setupForm')); dessiner(); sec.querySelector(`input[name=diff][value="${f.get('diff')}"]`).checked = true; sec.querySelector(`input[name=n][value="${f.get('n')}"]`).checked = true; } }; });
    sec.querySelector('#setupForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      niv = Number(fd.get('niveau')) || niv;
      store.prefs.set('niveau:' + state.eleve.code, niv);
      state.profil.niveau = niv;
      if (niveauSeul) { go('home'); return; }
      const n = Number(fd.get('n'));
      store.prefs.set('nQuestions', n);
      const diff = fd.get('diff') || 'prog';
      if (mixte) {
        const mods = fd.getAll('mod');
        if (!mods.length) { sec.querySelector('#setupError').textContent = 'Choisis au moins un module.'; return; }
        startSeries({ mode: 'mixte', modules: mods, n, diff, niveau: niv });
      } else {
        const themes = fd.getAll('theme');
        if (!themes.length) { sec.querySelector('#setupError').textContent = 'Choisis au moins une activité.'; return; }
        startSeries({ mode: 'module', moduleId, themes, n, diff, niveau: niv });
      }
    });
  };
  dessiner();
  app.appendChild(sec);
}

/* ================================================================== */
/* Série                                                               */
/* ================================================================== */
function startSeries(cfg) {
  const stats = statsEleve().byTheme;
  const plan = [];
  if (cfg.mode === 'module' || cfg.mode === 'mission') {
    let sac = [];
    for (let i = 0; i < cfg.n; i++) {
      if (!sac.length) sac = [...cfg.themes].sort(() => Math.random() - 0.5);
      plan.push({ m: cfg.moduleId, t: sac.pop() });
    }
  } else if (cfg.mode === 'mixte') {
    for (let i = 0; i < cfg.n; i++) { const x = pickMixed(stats, cfg.modules, cfg.niveau); if (x) plan.push(x); }
  } else if (cfg.mode === 'erreurs' || cfg.mode === 'cible') {
    cfg.items.forEach((it) => plan.push(it));
  }
  if (!plan.length) { toast('Aucune question disponible pour ce choix.', 'warn'); return; }
  state.series = { id: store.uid(), cfg, plan, index: 0, results: [], streak: 0, best: 0, start: Date.now(), xp: 0, nouveauxBadges: [], niveauAvant: B.niveau(state.profil?.xp), complete: false, termine: false };
  nextQuestion();
}
function difficultyFor(i, n, cfg, item) {
  if (item.d) return item.d;
  if (cfg.diff && cfg.diff !== 'prog') return Number(cfg.diff);
  return Math.min(3, 1 + Math.floor((i * 3) / n));
}
function nextQuestion() {
  const S = state.series;
  if (S.index >= S.plan.length) { S.complete = true; terminerSerie(); store.viderFile(); go('summary'); return; }
  const item = S.plan[S.index];
  const d = difficultyFor(S.index, S.plan.length, S.cfg, item);
  let q;
  try { q = generate(item.m, item.t, { d, niveau: S.cfg.niveau || niveauEleve() }); }
  catch (e) { S.plan.splice(S.index, 1); nextQuestion(); return; }
  state.q = { ...q, attempts: 0, shownAt: performance.now(), done: false, lastInput: '', wrongChoices: new Set(), selected: new Set() };
  go('drill');
}

function lireAVoixHaute(html) {
  if (!('speechSynthesis' in window)) return;
  const texte = texteBrut(String(html).replace(/<span class="trou">[^<]*<\/span>/g, ' … '));
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texte);
  u.lang = 'fr-CA'; u.rate = 0.92;
  const voix = speechSynthesis.getVoices().find((v) => /^fr[-_]CA/i.test(v.lang)) || speechSynthesis.getVoices().find((v) => /^fr/i.test(v.lang));
  if (voix) u.voice = voix;
  speechSynthesis.speak(u);
}

function viewDrill() {
  const S = state.series, q = state.q;
  const m = MODULE_BY_ID[q.module];
  const progress = Math.round((S.index / S.plan.length) * 100);
  const intention = FB.INTENTIONS[`${q.module}/${q.theme}`];
  const sec = h('section', { class: 'drill', style: `--mc:${m.couleur}` });
  const phrase = q.answerType === 'mots' ? q.phraseHtml((i) => q.tokens[i].cliquable) : q.phrase;
  sec.innerHTML = `
    <div class="drill-top">
      <button class="btn btn-ghost" id="quit" title="Quitter la série">✕ Quitter</button>
      <div class="drill-title"><span class="pill">${m.icone} ${escapeHtml(m.titre)}</span> ${escapeHtml(q.themeLabel)} <span class="diff d${q.difficulty}" title="Difficulté">${'●'.repeat(q.difficulty)}${'○'.repeat(3 - q.difficulty)}</span></div>
      <div class="drill-count"><b>${S.index + 1}</b> / ${S.plan.length}</div>
      <div class="streak ${S.streak >= 3 ? 'hot' : ''}" title="Bonnes réponses de suite">⚡ ${S.streak}</div>
    </div>
    <div class="progress"><span style="width:${progress}%"></span></div>
    ${S.cfg.mode === 'mission' ? `<p class="intention">🎯 Mission : <b>${escapeHtml(S.cfg.missionTitre || '')}</b></p>` : intention ? `<p class="intention">🎯 ${escapeHtml(intention)}</p>` : ''}
    <article class="card qcard">
      <p class="qprompt">${q.prompt}</p>
      ${phrase ? `<div class="qphrase${q.answerType === 'mots' ? ' mots' : ''}">${phrase}${CONFIG.LECTURE_VOIX_HAUTE && 'speechSynthesis' in window ? '<button type="button" class="btn-icone voix" id="voix" title="Écouter la phrase" aria-label="Écouter la phrase">🔊</button>' : ''}</div>` : ''}
      <div id="answerZone"></div>
      <div id="feedback" class="feedback" aria-live="polite"></div>
    </article>`;
  app.appendChild(sec);
  document.getElementById('quit').onclick = () => {
    if (S.results.length === 0 || confirm('Quitter la série? Tes réponses déjà données sont conservées.')) { terminerSerie(); store.viderFile(); S.results.length ? go('summary') : go('home'); }
  };
  const v = document.getElementById('voix');
  if (v) v.onclick = () => lireAVoixHaute(q.answerType === 'mots' ? q.tokens.map((t) => t.txt).join(' ') : q.phrase);
  buildAnswerZone();
}

function buildAnswerZone() {
  const q = state.q;
  const zone = document.getElementById('answerZone');
  zone.innerHTML = '';
  if (q.answerType === 'choice') {
    const wrap = h('div', { class: 'choices', role: 'radiogroup' });
    q.choices.forEach((c, i) => {
      const b = h('button', { type: 'button', class: 'choice', 'data-i': i }, `<span class="choice-key">${String.fromCharCode(65 + i)}</span><span>${c.html}</span>`);
      b.addEventListener('click', () => { if (!q.done && !q.wrongChoices.has(i)) submit(i); });
      wrap.appendChild(b);
    });
    zone.appendChild(wrap);
    return;
  }
  if (q.answerType === 'mots') {
    app.querySelectorAll('.qphrase .mot').forEach((b) => {
      b.addEventListener('click', () => {
        if (q.done) return;
        const i = Number(b.dataset.mot);
        q.selected.has(i) ? q.selected.delete(i) : q.selected.add(i);
        b.classList.toggle('selected', q.selected.has(i));
        b.setAttribute('aria-pressed', String(q.selected.has(i)));
      });
      b.setAttribute('aria-pressed', 'false');
    });
    const act = h('div', { class: 'actions' });
    const btn = h('button', { class: 'btn btn-primary', id: 'checkBtn' }, 'Vérifier');
    btn.onclick = () => submit([...q.selected]);
    act.appendChild(btn); zone.appendChild(act);
    return;
  }
  // Réponse à écrire
  const row = h('div', { class: 'input-row' });
  row.innerHTML = `<input id="answer" class="answer-input" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${escapeHtml(q.placeholder || 'Écris ta réponse…')}" aria-label="Ta réponse" autofocus>
    <button class="btn btn-primary" id="checkBtn">Vérifier</button>`;
  zone.appendChild(row);
  const input = row.querySelector('input');
  const barre = h('div', { class: 'accents', role: 'group', 'aria-label': 'Lettres accentuées' });
  ACCENTS.forEach((a) => {
    const k = h('button', { type: 'button', class: 'k', tabindex: '-1' }, escapeHtml(a));
    k.addEventListener('mousedown', (e) => e.preventDefault());
    k.addEventListener('click', () => {
      if (q.done) return;
      const s = input.selectionStart ?? input.value.length, e2 = input.selectionEnd ?? s;
      input.value = input.value.slice(0, s) + a + input.value.slice(e2);
      input.setSelectionRange(s + a.length, s + a.length);
      input.focus({ preventScroll: true });
    });
    barre.appendChild(k);
  });
  zone.appendChild(barre);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(input.value); } });
  row.querySelector('#checkBtn').onclick = () => submit(input.value);
  if (q.lastInput) input.value = q.lastInput;
  setTimeout(() => { if (!isTouch()) input.focus(); }, 30);
}

/* ------------------------------------------------------------------ */
const BRAVO = ['Bravo!', 'Exact!', 'Excellent!', 'Bien joué!', 'Parfait!', 'C\'est ça!'];
const RETRY = ['Pas tout à fait…', 'Presque…', 'Ce n\'est pas ça…'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

function submit(input) {
  const q = state.q;
  if (q.done) { nextAfterFeedback(); return; }
  const r = verifier(q, input);
  const fb = document.getElementById('feedback');
  if (r.status === 'invalid') { fb.className = 'feedback fb-invalid'; fb.innerHTML = `<p>✎ ${escapeHtml(r.message)}</p>`; return; }
  q.attempts++;
  q.lastInput = typeof input === 'string' ? input : '';
  if (r.status === 'correct') { finish(true, input); return; }
  const diag = r.status === 'accent' ? { code: 'accents', msg: FB.ERREURS.accents.msg } : FB.diagnostiquer(q, input);
  if (diag && !q.diag1) q.diag1 = diag.code;
  q.dernierDiag = diag;
  if (q.attempts < CONFIG.ESSAIS_PAR_QUESTION) {
    fb.className = 'feedback fb-retry';
    const conseil = diag ? diag.msg : (r.message || FB.indiceProcessus(q) || 'Relis attentivement et essaie encore.');
    const pouce = FB.premiereEtape(q);
    fb.innerHTML = `<p class="fb-title">${pick(RETRY)} <span class="muted">Essai ${q.attempts + 1} sur ${CONFIG.ESSAIS_PAR_QUESTION}</span></p>
      ${r.message && diag ? `<p>${escapeHtml(r.message)}</p>` : ''}
      <p class="fb-diag">💡 ${escapeHtml(conseil)}</p>
      ${pouce ? '<button type="button" class="link" id="voirPouce">Besoin d\'un coup de pouce?</button><div id="pouceBox"></div>' : ''}`;
    const vp = document.getElementById('voirPouce');
    if (vp) vp.onclick = () => { q.indiceUtilise = true; vp.remove(); document.getElementById('pouceBox').innerHTML = `<p class="coup-de-pouce">👉 ${pouce}</p>`; const inp = document.getElementById('answer'); if (inp && !isTouch()) inp.focus(); };
    if (q.answerType === 'choice') {
      q.wrongChoices.add(input);
      const b = app.querySelector(`.choice[data-i="${input}"]`);
      if (b) { b.classList.add('wrong'); b.disabled = true; }
    } else if (q.answerType === 'mots') {
      app.querySelectorAll('.qphrase .mot').forEach((b) => b.classList.add('shake'));
      setTimeout(() => app.querySelectorAll('.qphrase .mot').forEach((b) => b.classList.remove('shake')), 400);
    } else {
      const inp = document.getElementById('answer');
      inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 400);
      inp.select();
    }
    return;
  }
  finish(false, input);
}

function explicationHtml(q) {
  const e = q.explication || {};
  return `${e.regle ? `<p class="regle">📘 ${e.regle}</p>` : ''}
    ${e.phraseComplete ? `<p class="phrase-complete">✔ ${e.phraseComplete}</p>` : ''}
    ${(e.etapes || []).length ? `<ul class="etapes">${e.etapes.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
    ${e.tableau || ''}`;
}
function answerToText(q, input) {
  if (q.answerType === 'choice') return q.choices[input] ? q.choices[input].txt : '';
  if (q.answerType === 'mots') return (input || []).sort((a, b) => a - b).map((i) => q.tokens[i]?.txt).join(', ');
  return String(input ?? '');
}

function finish(success, input) {
  const q = state.q, S = state.series;
  q.done = true;
  const temps = Math.round((performance.now() - q.shownAt) / 1000);
  const resultat = success ? q.attempts : 0;
  S.results.push({ q, success, resultat, input, temps, diag: q.diag1 || null });
  if (success) { S.streak++; S.best = Math.max(S.best, S.streak); } else S.streak = 0;
  const att = {
    id: store.uid(), date: new Date().toISOString(), module: q.module, theme: q.theme, themeLabel: q.themeLabel,
    niveau: q.niv || S.cfg.niveau || '', question: String(q.questionTxt || '').slice(0, 400), reponse: answerToText(q, input).slice(0, 200),
    attendu: String(q.attenduTxt || '').slice(0, 200), resultat, essais: q.attempts, temps, serie: S.id, mode: S.cfg.mode, erreur: q.diag1 || '',
    mission: S.cfg.missionId || '', item: q.itemId || '',
  };
  store.enregistrerTentative(state.eleve.code, att);
  store.ajouterAuProfil(state.profil, att);
  state.profil.best = Math.max(state.profil.best || 0, S.best);
  if (success && q.attempts === 1 && q.answerType === 'text') state.profil.ecritsSansFaute = (state.profil.ecritsSansFaute || 0) + 1;
  const xp = B.xpReponse(q, resultat);
  const nivAvant = B.niveau(state.profil.xp);
  state.profil.xp = (state.profil.xp || 0) + xp;
  S.xp += xp;
  const nouveaux = B.verifierBadges(state.profil, statsEleve(), { serieMax: S.best, niveau: niveauEleve() });
  store.sauverProfil(state.eleve.code, state.profil);
  state.sessionAttempts.push(att);
  annoncerBadges(nouveaux);
  if (B.niveau(state.profil.xp) > nivAvant) annoncerNiveau();
  updateHeader();

  if (q.answerType === 'choice') {
    app.querySelectorAll('.choice').forEach((b) => { const i = Number(b.dataset.i); b.disabled = true; if (i === q.answer) b.classList.add('correct'); else if (input === i) b.classList.add('wrong'); });
  } else if (q.answerType === 'mots') {
    const bons = new Set(q.answer);
    app.querySelectorAll('.qphrase .mot').forEach((b) => { const i = Number(b.dataset.mot); b.disabled = true; if (bons.has(i)) b.classList.add(q.selected.has(i) ? 'correct' : 'manque'); else if (q.selected.has(i)) b.classList.add('wrong'); });
  } else {
    const inp = document.getElementById('answer');
    if (inp) { inp.readOnly = true; inp.classList.add(success ? 'ok' : 'ko'); }
    const acc = app.querySelector('.accents'); if (acc) acc.classList.add('dim');
  }
  const top = app.querySelector('.streak');
  if (top) { top.textContent = `⚡ ${S.streak}`; top.classList.toggle('hot', S.streak >= 3); }
  const fb = document.getElementById('feedback');
  if (success) {
    fb.className = 'feedback fb-ok';
    const proc = q.attempts === 1 ? FB.felicitation(q) : null;
    fb.innerHTML = `<p class="fb-title">✓ ${pick(BRAVO)} ${proc ? `<span class="fb-proc">${escapeHtml(proc)}</span>` : ''} ${q.attempts > 1 ? '<span class="muted">(au 2e essai)</span>' : ''} <span class="xp-gain">+${xp} XP</span></p>
      <details class="steps-box"><summary>Voir l'explication</summary>${explicationHtml(q)}</details>`;
  } else {
    fb.className = 'feedback fb-ko';
    fb.innerHTML = `<p class="fb-title">La bonne réponse : <span class="bonne">${q.reponseHtml || escapeHtml(q.attenduTxt)}</span></p>
      ${q.dernierDiag ? `<p class="fb-diag">💡 ${escapeHtml(q.dernierDiag.msg)}</p>` : ''}
      <div class="steps-box open">${explicationHtml(q)}</div>`;
  }
  const act = h('div', { class: 'actions' });
  const last = S.index + 1 >= S.plan.length;
  const nb = h('button', { class: 'btn btn-primary', id: 'nextBtn' }, last ? 'Voir mon bilan →' : 'Question suivante →');
  nb.onclick = nextAfterFeedback;
  act.appendChild(nb);
  fb.appendChild(act);
  const chk = document.getElementById('checkBtn'); if (chk) chk.hidden = true;
  setTimeout(() => nb.focus({ preventScroll: !success }), 50);
  if (!success) fb.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function nextAfterFeedback() { if ('speechSynthesis' in window) speechSynthesis.cancel(); state.series.index++; nextQuestion(); }

function annoncerBadges(liste, memoriser = true) {
  if (!liste.length) return;
  if (memoriser && state.series) state.series.nouveauxBadges.push(...liste);
  B.confettis();
  liste.forEach((b, i) => setTimeout(() => toast(`<span class="toast-icone">${b.icone}</span> Nouveau badge : <b>${escapeHtml(b.nom)}</b>`, 'trophee', 3500, true), 300 + i * 900));
}
function annoncerNiveau() { B.confettis(); toast(`<span class="toast-icone">⭐</span> Niveau <b>${B.niveau(state.profil.xp)}</b> atteint!`, 'trophee', 3500, true); }

/** Fin de série : bonus d'XP, mission terminée et badges de fin (seulement si la série est terminée au complet). */
function terminerSerie() {
  const S = state.series;
  if (!S || S.termine || !S.results.length) return;
  S.termine = true;
  if (!S.complete) return;
  const n = S.results.length;
  const premiers = S.results.filter((r) => r.resultat === 1).length;
  const second = S.results.filter((r) => r.resultat === 2).length;
  const score = Math.round(((premiers + second * 0.5) / n) * 100);
  const bonus = B.xpFinSerie(n, premiers);
  const nivAvant = B.niveau(state.profil.xp);
  state.profil.xp += bonus; S.xp += bonus; S.bonus = bonus;
  if (S.cfg.mode === 'mission') { state.profil.missions = state.profil.missions || {}; const ancien = state.profil.missions[S.cfg.missionId]; if (!ancien || ancien.score < score) state.profil.missions[S.cfg.missionId] = { score, date: new Date().toISOString().slice(0, 10) }; }
  const nouveaux = B.verifierBadges(state.profil, statsEleve(), { serieMax: S.best, fin: { mode: S.cfg.mode, n, premiers, score }, niveau: niveauEleve() });
  store.sauverProfil(state.eleve.code, state.profil);
  if (B.niveau(state.profil.xp) > nivAvant) setTimeout(annoncerNiveau, 600);
  S.nouveauxBadges.push(...nouveaux);
  setTimeout(() => { annoncerBadges(nouveaux, false); if (score >= 90 && !nouveaux.length) B.confettis(); }, 400);
}

/* ================================================================== */
/* Bilan                                                               */
/* ================================================================== */
function viewSummary() {
  const S = state.series;
  const n = S.results.length;
  const first = S.results.filter((r) => r.resultat === 1).length;
  const second = S.results.filter((r) => r.resultat === 2).length;
  const fails = S.results.filter((r) => !r.success);
  const score = n ? Math.round(((first + second * 0.5) / n) * 100) : 0;
  const time = S.results.reduce((s, r) => s + r.temps, 0);
  const msg = score >= 90 ? 'Superbe maîtrise!' : score >= 70 ? 'Très bon travail!' : score >= 50 ? 'Tu progresses, continue!' : 'Relis les explications et réessaie : c\'est comme ça qu\'on apprend.';
  const pe = FB.prochaineEtape(S.results);
  app.appendChild(h('section', { class: 'summary' }, `
    <div class="card summary-card">
      <div class="score-ring" style="--p:${score}"><span>${score}<small>%</small></span></div>
      <div>
        <h1>${S.cfg.mode === 'mission' && S.complete ? '🎯 Mission accomplie! ' : ''}${msg}</h1>
        <div class="summary-stats">
          <span class="tag ok">✓ ${first} du premier coup</span><span class="tag mid">↻ ${second} au 2e essai</span><span class="tag ko">✕ ${fails.length} à revoir</span>
          <span class="tag">⏱ ${fmtDuree(time)}</span><span class="tag">⚡ meilleure série : ${S.best}</span>
          <span class="tag xp">⭐ +${S.xp} XP${S.bonus ? ` <small>(dont ${S.bonus} de bonus)</small>` : ''}</span>
        </div>
        ${S.complete ? '' : '<p class="note-interrompue">⏸️ Série interrompue : tes réponses comptent, mais le bonus d\'XP, les missions et les badges de fin de série se gagnent en terminant la série au complet.</p>'}
        ${(() => { const nv = B.progresNiveau(state.profil.xp); return `<div class="niveau-mini"><span><b>Niveau ${nv.n}</b>${nv.n > S.niveauAvant ? ' <span class="tag ok">Nouveau niveau! 🎉</span>' : ''}</span><span class="jauge-xp"><span style="width:${nv.pct}%"></span></span><span class="muted small">${nv.xp} / ${nv.haut} XP</span></div>`; })()}
      </div>
    </div>
    ${S.nouveauxBadges.length ? `<div class="card"><h2>🏅 Badge${S.nouveauxBadges.length > 1 ? 's' : ''} débloqué${S.nouveauxBadges.length > 1 ? 's' : ''}!</h2><div class="badges">${S.nouveauxBadges.map((b) => `<div class="badge-carte obtenu nouveau"><span aria-hidden="true">${b.icone}</span><b>${escapeHtml(b.nom)}</b><small>${escapeHtml(b.desc)}</small></div>`).join('')}</div></div>` : ''}
    ${pe ? `<div class="card prochaine ${pe.type}"><h2>${pe.type === 'reussite' ? '🌟 Ce que tu maîtrises' : '🧭 Ta prochaine étape'}</h2>
        <p class="pe-texte">${escapeHtml(pe.texte)}</p>${pe.rappel ? `<p class="muted">${escapeHtml(pe.rappel)}</p>` : ''}
        ${pe.pratique ? '<button class="btn btn-accent" id="pratiquer">Pratiquer ce point (5 questions)</button>' : ''}</div>` : ''}
    <div class="summary-actions">
      ${fails.length ? '<button class="btn btn-accent" id="redo">M\'exercer sur mes erreurs</button>' : ''}
      <button class="btn btn-primary" id="again">${S.cfg.mode === 'mission' ? 'Refaire la mission' : 'Nouvelle série'}</button>
      <button class="btn btn-ghost" id="menu">Accueil</button>
    </div>
    <div class="card"><h2>Détail de la série</h2>
      <ol class="review">${S.results.map((r) => `
        <li class="${r.success ? 'ok' : 'ko'}">
          <span class="rv-icon">${r.resultat === 1 ? '✓' : r.resultat === 2 ? '↻' : '✕'}</span>
          <span class="rv-q"><small>${escapeHtml(r.q.themeLabel)}</small><span class="rv-text">${escapeHtml(String(r.q.questionTxt || '').slice(0, 160))}</span></span>
          <span class="rv-a">${r.q.reponseHtml || escapeHtml(r.q.attenduTxt)}</span>
        </li>`).join('')}</ol>
    </div>`));
  document.getElementById('menu').onclick = () => go('home');
  const parent = S.cfg.parent || S.cfg;
  document.getElementById('again').onclick = () => startSeries(parent);
  const pr = document.getElementById('pratiquer');
  if (pr) pr.onclick = () => startSeries({ mode: 'cible', parent, niveau: S.cfg.niveau, items: Array.from({ length: 5 }, () => ({ ...pe.pratique })) });
  const redo = document.getElementById('redo');
  if (redo) redo.onclick = () => startSeries({ mode: 'erreurs', parent, niveau: S.cfg.niveau, items: fails.map((f) => ({ m: f.q.module, t: f.q.theme, d: f.q.difficulty })) });
}

/* ================================================================== */
/* Tableau de bord élève                                               */
/* ================================================================== */
function viewDashboard() {
  const st = statsEleve();
  const sess = computeStats(state.sessionAttempts);
  const niv = niveauEleve();
  const modulesHtml = modulesVisibles().map((m) => {
    const s = st.byModule[m.id];
    const themes = themesDisponibles(m.id, niv).map((t) => {
      const ts = st.byTheme[`${m.id}/${t}`];
      if (!ts) return `<tr class="untried"><td>${escapeHtml(m.themes[t].label)}</td><td colspan="2" class="muted">pas encore essayé</td></tr>`;
      const r = pct(ts.ok, ts.n);
      const cls = ts.n < 3 ? '' : r >= 80 ? 'good' : r < 60 ? 'weak' : 'mid';
      return `<tr><td>${escapeHtml(m.themes[t].label)}</td><td>${ts.n}</td><td><span class="rate ${cls}">${r} %</span>${cls === 'weak' ? ' <em class="weak-tag">à travailler</em>' : ''}</td></tr>`;
    }).join('');
    return `<div class="card dash-mod" style="--mc:${m.couleur}">
      <h3>${m.icone} ${escapeHtml(m.titre)} <span class="muted">${s ? pct(s.ok, s.n) + ' %' : ''}</span></h3>
      <table class="tbl"><thead><tr><th>Activité</th><th>Essais</th><th>Réussite</th></tr></thead><tbody>${themes}</tbody></table>
    </div>`;
  }).join('');
  const recent = [...state.sessionAttempts].reverse().slice(0, 30);
  app.appendChild(h('section', { class: 'dashboard' }, `
    <button class="btn btn-ghost back" id="back">← Accueil</button>
    <h1>Mon tableau de bord</h1>
    <div class="kpis">
      <div class="kpi big"><b>${st.n}</b><span>exercices au total</span></div>
      <div class="kpi big"><b>${st.n ? pct(st.ok, st.n) : 0} %</b><span>taux de réussite</span></div>
      <div class="kpi big"><b>${st.n ? pct(st.first, st.n) : 0} %</b><span>réussis du 1<sup>er</sup> coup</span></div>
      <div class="kpi big"><b>${st.best}</b><span>meilleure série ⚡</span></div>
      <div class="kpi big"><b>${st.n ? fmtDuree(st.time / st.n) : '—'}</b><span>temps moyen</span></div>
    </div>
    <div class="card"><h2>Aujourd'hui (cette session)</h2>
      ${sess.n ? `<p>${sess.n} exercices · ${pct(sess.ok, sess.n)} % de réussite · série en cours : ⚡ ${sess.streak}</p>
      <ol class="history">${recent.map((a) => `<li class="${a.resultat ? 'ok' : 'ko'}"><span>${a.resultat === 1 ? '✓' : a.resultat === 2 ? '↻' : '✕'}</span><span>${escapeHtml(themeLabel(a.module, a.theme))}</span><span class="muted">${fmtDate(a.date).split(' ')[1] || ''}</span></li>`).join('')}</ol>`
      : '<p class="muted">Aucun exercice pour l\'instant dans cette session.</p>'}
    </div>
    <div class="dash-grid">${modulesHtml}</div>
    <p class="muted small">${LOCAL ? 'Mode local : historique conservé sur cet appareil.' : 'Ta progression est sauvegardée en ligne : tu la retrouves sur tous tes appareils.'}</p>`));
  document.getElementById('back').onclick = () => go('home');
}

/* ================================================================== */
/* Démarrage                                                           */
/* ================================================================== */
function initChrome() {
  document.getElementById('appName').textContent = CONFIG.NOM_APP;
  document.getElementById('appSub').textContent = CONFIG.SOUS_TITRE;
  store.initApparence(document.getElementById('btnTheme'), document.getElementById('btnLecture'));
  document.getElementById('navDash').onclick = () => go('dashboard');
  document.getElementById('navHome').onclick = () => go('home');
  document.getElementById('navLogout').onclick = () => {
    if (state.view === 'drill' && !window.confirm('Changer d\'élève? La série en cours sera interrompue.')) return;
    store.viderFile();
    if (store.HUB && (store.viaHub() || store.hubObligatoire())) { location.href = store.HUB; return; }
    go('login');
  };
  if (store.viaHub()) document.getElementById('navLogout').textContent = '← Hub';
  const sync = document.getElementById('syncStatus');
  store.surSync((st) => {
    if (st.mode === 'local') { sync.textContent = '📴 Local'; sync.title = 'Mode local : les résultats restent sur cet appareil'; return; }
    if (st.relogin) { sync.textContent = '🔑 Reconnecte-toi'; sync.title = 'Ta session a expiré : reconnecte-toi pour envoyer tes résultats'; return; }
    if (st.enCours) { sync.textContent = '⏳ Envoi…'; return; }
    if (st.attente) { sync.textContent = `⏳ ${st.attente}`; sync.title = `${st.attente} réponse(s) en attente d'envoi (elles partiront au retour du réseau)`; return; }
    sync.textContent = '☁️'; sync.title = 'Résultats synchronisés';
  });
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented) return;
    if (e.key === 'Enter' && state.view === 'drill' && state.q && state.q.done && document.activeElement?.id !== 'nextBtn') { e.preventDefault(); nextAfterFeedback(); }
    // Raccourcis A, B, C, D pour les choix de réponses
    if (state.view === 'drill' && state.q && !state.q.done && state.q.answerType === 'choice' && /^[a-f]$/i.test(e.key) && document.activeElement?.tagName !== 'INPUT') {
      const i = e.key.toLowerCase().charCodeAt(0) - 97;
      if (i < state.q.choices.length && !state.q.wrongChoices.has(i)) submit(i);
    }
  });
  window.addEventListener('pagehide', () => { store.viderFile(); });
  store.enregistrerServiceWorker();
  surveillerMisesAJour();
}

initChrome();
(async () => {
  const codeHub = store.recevoirJetonHub();
  if (codeHub) {
    document.getElementById('navLogout').textContent = '← Hub';
    try { reussir(codeHub, await store.ouvrirSessionHub(codeHub)); }
    catch (e) { toast(e.message || 'Reconnecte-toi depuis le hub.', 'erreur', 5000); go('login'); }
    return;
  }
  const code = store.sessionOnglet();
  if (code && store.decouperCode(code)) { reussir(code, null); return; }
  go('login');
})();
