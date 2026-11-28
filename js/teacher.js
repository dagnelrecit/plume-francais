/**
 * teacher.js — Espace enseignant (enseignant.html), sur le modèle d'Algèbre² :
 * identifiant + NIP; onglets Élèves, Soutien et missions, Thèmes difficiles, Banque, Mes groupes,
 * Écoles*, Enseignants*, Mon compte (* administrateur).
 */
import { CONFIG } from './config.js';
import { MODULES, MODULE_BY_ID, MODULES_FIXES, themeLabel, themesDisponibles, setBanque, NIVEAUX } from './gen/index.js';
import { questionDepuisItem } from './gen/perso.js';
import { h, escapeHtml as e, toast, fmtDuree, fmtDate, pct } from './ui/render.js';
import * as S from './storage.js';
import * as B from './badges.js';
import { surveillerMisesAJour } from './maj.js';
import { ERREURS } from './feedback.js';
import { lireCsv, itemsDepuisCsv } from './csv.js';

const app = document.getElementById('app');
const T = {
  token: null, session: null, lignes: [], groupes: [], ecoles: [], orphelins: [], enseignants: [], banque: [], missions: [],
  tab: 'eleves', f: { groupe: '', eleve: '', module: '', du: '', au: '' }, brouillonMission: null, itemEdite: null,
};
try { const v = JSON.parse(sessionStorage.getItem('fr:ens') || 'null'); if (v) { T.token = v.token; T.session = v.session; } } catch (err) { /* rien */ }
/* Arrivée depuis le hub : jeton signé dans l'adresse (#hub=…). Les comptes, écoles, groupes et NIP se gèrent alors dans le hub. */
const versHub = () => { if (S.HUB) location.href = S.HUB + 'enseignant.html'; };
(() => {
  let m; try { m = /(?:^|[#&])hub=([\w.-]+)/.exec(location.hash); } catch (err) { return; }
  if (!m) return;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* ok */ }
  try {
    const p = JSON.parse(decodeURIComponent(escape(atob(m[1].split('.')[0].replace(/-/g, '+').replace(/_/g, '/')))));
    if ((p.r !== 't' && p.r !== 'a') || Date.now() > p.exp) return;
    T.token = m[1]; T.session = { role: p.r === 'a' ? 'admin' : 'enseignant', nom: p.nom || p.id, hub: true };
    sessionStorage.setItem('fr:ens', JSON.stringify({ token: T.token, session: T.session }));
  } catch (err) { /* jeton illisible : connexion normale */ }
})();
const enHub = () => !!(T.session && T.session.hub);

S.initApparence(document.getElementById('btnTheme'), document.getElementById('btnLecture'));
surveillerMisesAJour();

/* ---------- Outils ---------- */
const nomEcole = (id) => (T.ecoles.find((x) => x.id === id) || {}).nom || S.nomEcole(id);
function nomGroupe(g) {
  const [ec, num] = String(g).split('-');
  return ec === 'LOCAL' ? `Groupe ${num}` : `${nomEcole(ec)} · ${num}`;
}
const ini = (code) => S.initialesAffichees((S.decouperCode(code) || {}).initiales || code);
const tauxClasse = (r) => (r >= 80 ? 'good' : r < 60 ? 'weak' : 'mid');
const apiT = (action, data = {}, delai) => S.api(action, { token: T.token, ...data }, delai);
const niveauGroupe = (g) => (T.groupes.find((x) => x.groupe === g) || {}).niveau || null;
const modulesAvecDonnees = () => MODULES.filter((m) => !m.perso || T.banque.length || T.lignes.some((l) => l.module === 'perso'));

function deuxClics(btn, action, texte = 'Confirmer?') {
  let arme = false, minuterie;
  const libelle = btn.textContent;
  btn.addEventListener('click', async () => {
    if (!arme) { arme = true; btn.textContent = texte; btn.classList.add('arme'); minuterie = setTimeout(() => { arme = false; btn.textContent = libelle; btn.classList.remove('arme'); }, 4000); return; }
    clearTimeout(minuterie); btn.disabled = true;
    try { await action(); } catch (err) { toast(err.message, 'err'); btn.disabled = false; btn.textContent = libelle; btn.classList.remove('arme'); arme = false; }
  });
}

function majEntete() {
  const qui = document.getElementById('qui'), out = document.getElementById('btnDeconnexion');
  const connecte = !!T.session;
  qui.hidden = !connecte; out.hidden = !connecte;
  if (connecte) qui.textContent = `${T.session.role === 'admin' ? '🛡️' : '🧑‍🏫'} ${T.session.nom}`;
  if (connecte && enHub()) out.textContent = '← Hub';
  out.onclick = async () => {
    if (enHub()) { sessionStorage.removeItem('fr:ens'); T.token = null; T.session = null; versHub(); return; }
    if (!S.LOCAL && T.token) { try { await apiT('logout'); } catch (err) { /* rien */ } }
    sessionStorage.removeItem('fr:ens'); T.token = null; T.session = null; vueConnexion();
  };
}

/* ================= Mode local : banque et missions sur cet appareil ================= */
const L = {
  banque: () => S.store.get('fr:local:banque', []),
  missions: () => S.store.get('fr:local:missions', []),
  sauverBanque: (l) => S.store.set('fr:local:banque', l),
  sauverMissions: (l) => S.store.set('fr:local:missions', l),
};
async function action(nom, donnees = {}) {
  if (!S.LOCAL) return apiT(nom, donnees);
  // Émulation locale des actions de la banque et des missions
  const uid = () => S.uid().replace(/-/g, '').slice(0, 12);
  if (nom === 'saveItem') {
    const l = L.banque(); const it = { ...donnees.item, auteur: 'admin', modifiable: true, actif: donnees.item.actif !== false, modifieLe: new Date().toISOString() };
    if (it.id) { const i = l.findIndex((x) => x.id === it.id); if (i >= 0) l[i] = it; } else { it.id = 'q' + uid(); l.push(it); }
    L.sauverBanque(l); return { ok: true, id: it.id };
  }
  if (nom === 'importItems') { const l = L.banque(); donnees.items.forEach((x) => l.push({ ...x, id: 'q' + uid(), auteur: 'admin', modifiable: true, actif: true })); L.sauverBanque(l); return { ok: true, importees: donnees.items.length, erreurs: [] }; }
  if (nom === 'deleteItem') { L.sauverBanque(L.banque().filter((x) => x.id !== donnees.id)); return { ok: true }; }
  if (nom === 'saveMission') {
    const l = L.missions(); const m = { ...donnees.mission, active: donnees.mission.active !== false, auteur: 'admin', creeLe: new Date().toISOString() };
    if (m.id) { const i = l.findIndex((x) => x.id === m.id); if (i >= 0) l[i] = m; } else { m.id = 'm' + uid(); l.push(m); }
    L.sauverMissions(l); return { ok: true, id: m.id };
  }
  if (nom === 'deleteMission') { L.sauverMissions(L.missions().filter((x) => x.id !== donnees.id)); return { ok: true }; }
  throw new Error('Action non disponible en mode local.');
}
function missionsLocales() {
  return L.missions().map((m) => {
    const suivi = {};
    const cible = m.eleves && m.eleves.length ? m.eleves : [...new Set(T.lignes.filter((l) => l.groupe === m.groupe).map((l) => l.code))];
    cible.forEach((c) => { suivi[c] = { n: 0, termine: false, score: null }; });
    T.lignes.filter((l) => l.mission === m.id).forEach((l) => {
      const x = suivi[l.code] = suivi[l.code] || { n: 0, p: 0, s: 0 };
      x.n++; x.p = (x.p || 0) + (l.resultat === 1 ? 1 : 0); x.s = (x.s || 0) + (l.resultat === 2 ? 1 : 0);
      x.termine = x.n >= m.n; x.score = Math.round(((x.p + x.s * 0.5) / x.n) * 100);
    });
    return { ...m, suivi };
  });
}

/* ================= Connexion ================= */
function vueConnexion() {
  majEntete();
  app.innerHTML = `
    <form class="card login-card narrow" id="fNip" autocomplete="on">
      <div style="font-size:2.4rem" aria-hidden="true">🔐</div>
      <h1>Espace enseignant</h1>
      <p class="muted">Connecte-toi avec ton identifiant et ton NIP.</p>
      <label class="field"><span>Identifiant</span><input id="inId" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="ex. dcyr" ${S.LOCAL ? 'value="admin"' : ''}></label>
      <label class="field"><span>NIP</span><input id="inNip" class="nip-input" type="password" inputmode="numeric" maxlength="12" autocomplete="current-password"></label>
      <p class="form-error" id="err" role="alert"></p>
      <button class="btn btn-primary btn-lg" id="btnNip">Entrer</button>
      <p class="aide" style="margin-top:.8rem">${S.LOCAL ? '📴 Mode local : NIP défini dans <code>js/config.js</code> (NIP_LOCAL). Seuls les résultats de cet appareil sont visibles.' : 'Pas de compte? <button type="button" class="link" id="lienDemande">Demander un compte enseignant</button>'}</p>
    </form>`;
  const lien = app.querySelector('#lienDemande');
  if (lien) lien.onclick = vueDemande;
  const f = app.querySelector('#fNip');
  (S.LOCAL ? f.querySelector('#inNip') : f.querySelector('#inId')).focus();
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const id = f.querySelector('#inId').value.trim(), nip = f.querySelector('#inNip').value.trim();
    const btn = f.querySelector('#btnNip'); btn.disabled = true;
    try {
      if (S.LOCAL) {
        if (nip !== String(CONFIG.NIP_LOCAL)) throw new Error('NIP incorrect.');
        T.session = { id: 'admin', role: 'admin', nom: 'Mode local' }; T.token = 'local';
      } else {
        const r = await S.api('login', { identifiant: id, pin: nip });
        T.token = r.token; T.session = r.session;
      }
      sessionStorage.setItem('fr:ens', JSON.stringify({ token: T.token, session: T.session }));
      charger();
    } catch (err) { f.querySelector('#err').textContent = err.message; btn.disabled = false; }
  });
}

async function vueDemande() {
  app.innerHTML = `
    <form class="card login-card narrow" id="fDemande" autocomplete="off">
      <div style="font-size:2.4rem" aria-hidden="true">🧑‍🏫</div>
      <h1>Demander un compte</h1>
      <p class="muted small">Ta demande sera envoyée à l'administrateur. Tu pourras te connecter dès qu'elle sera approuvée.</p>
      <label class="field"><span>Ton nom (visible par l'administrateur)</span><input name="nom" maxlength="60" placeholder="ex. Mme Tremblay" required></label>
      <label class="field"><span>École</span><select name="ecole" required><option value="">Chargement…</option></select></label>
      <label class="field"><span>Identifiant de connexion</span><input name="identifiant" maxlength="20" autocapitalize="off" spellcheck="false" placeholder="ex. mtremblay" required>
        <small>2 à 20 caractères : lettres minuscules, chiffres, point ou tiret.</small></label>
      <div class="field-row">
        <label class="field"><span>NIP (4 à 8 chiffres)</span><input name="pin" type="password" inputmode="numeric" maxlength="8" required></label>
        <label class="field"><span>Confirme ton NIP</span><input name="pin2" type="password" inputmode="numeric" maxlength="8" required></label>
      </div>
      <label class="field"><span>Ton courriel <em>(facultatif)</em></span><input name="courriel" type="email" maxlength="120" placeholder="pour être avisé·e de l'approbation">
        <small>Utilisé seulement pour t'aviser quand ton compte est activé.</small></label>
      <p class="form-error" id="err" role="alert"></p>
      <button class="btn btn-primary btn-lg" id="btnEnvoyer">Envoyer ma demande</button>
      <p class="aide" style="margin-top:.8rem"><button type="button" class="link" id="retour">← Retour à la connexion</button></p>
    </form>`;
  const f = app.querySelector('#fDemande');
  f.querySelector('#retour').onclick = vueConnexion;
  const ecoles = await S.chargerEcoles();
  f.ecole.innerHTML = ecoles.length ? '<option value="">— Choisis ton école —</option>' + ecoles.map((x) => `<option value="${e(x.id)}">${e(x.nom)}</option>`).join('') : '<option value="">Aucune école n\'est encore créée</option>';
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    const err = f.querySelector('#err');
    if (d.pin !== d.pin2) { err.textContent = 'Les deux NIP ne sont pas identiques.'; return; }
    if (!/^(?:[\p{L}'’ -]|\.(?= |$))+$/u.test(String(d.nom || '').trim().replace(/\s+/g, ' '))) { err.textContent = 'Ton nom ne peut contenir que des lettres, des espaces, des tirets et des apostrophes (ex. Mme Tremblay).'; return; }
    const btn = f.querySelector('#btnEnvoyer'); btn.disabled = true; btn.textContent = 'Envoi…';
    try {
      await S.api('teacherSignup', { nom: d.nom, ecole: d.ecole, identifiant: d.identifiant.trim().toLowerCase(), pin: d.pin, courriel: d.courriel });
      app.innerHTML = `<div class="card login-card narrow"><div style="font-size:2.4rem" aria-hidden="true">📨</div><h1>Demande envoyée!</h1>
        <p>L'administrateur a été avisé. Dès que ta demande sera approuvée, tu pourras te connecter avec l'identifiant <b>${e(d.identifiant.trim().toLowerCase())}</b> et ton NIP${d.courriel ? ' (tu recevras aussi un courriel)' : ''}.</p>
        <button class="btn btn-primary" id="ok">Retour à la connexion</button></div>`;
      app.querySelector('#ok').onclick = vueConnexion;
    } catch (ex) { err.textContent = ex.message; btn.disabled = false; btn.textContent = 'Envoyer ma demande'; }
  });
}

/* ================= Chargement ================= */
async function charger() {
  majEntete();
  app.innerHTML = '<div class="card loading">Chargement des résultats…</div>';
  try {
    if (S.LOCAL) {
      T.lignes = S.tentativesLocales().map(normaliser);
      T.groupes = [...new Set(T.lignes.map((l) => l.groupe))].map((g) => ({ groupe: g, enseignant: 'admin', nomEnseignant: 'Mode local', resultats: T.lignes.filter((l) => l.groupe === g).length, niveau: null }));
      T.ecoles = []; T.orphelins = []; T.enseignants = [];
      T.banque = L.banque(); T.missions = missionsLocales();
    } else {
      const admin = T.session.role === 'admin';
      const [res, grp, ens, ban, mis] = await Promise.all([apiT('getResults', {}, 45000), apiT('listGroups'), admin && !enHub() ? apiT('listTeachers') : Promise.resolve(null), apiT('listBank'), apiT('listMissions', {}, 45000)]);
      T.lignes = (res.lignes || []).map(normaliser);
      T.groupes = grp.groupes || []; T.ecoles = grp.ecoles || []; T.orphelins = grp.orphelins || [];
      T.enseignants = ens ? ens.enseignants : (grp.enseignants || []);
      T.banque = ban.items || []; T.missions = mis.missions || [];
    }
    setBanque(T.banque);
    vueTableau();
  } catch (err) {
    if (/session expirée/i.test(err.message)) {
      const hub = enHub(); sessionStorage.removeItem('fr:ens'); T.session = null; toast(err.message, 'warn');
      if (hub && S.HUB) { setTimeout(versHub, 1200); return; }
      vueConnexion(); return;
    }
    app.innerHTML = `<div class="card"><p class="form-error">Impossible de charger les données : ${e(err.message)}</p><button class="btn btn-primary" id="re">Réessayer</button></div>`;
    app.querySelector('#re').onclick = charger;
  }
}
function normaliser(a) {
  const c = S.decouperCode(a.code) || {};
  return { ...a, groupe: a.groupe || c.groupe || '', initiales: c.initiales || '', resultat: Number(a.resultat) || 0, temps: Number(a.temps) || 0, essais: Number(a.essais) || 0, mission: a.mission || '' };
}

/* ================= Tableau de bord ================= */
const ONGLETS = [
  ['eleves', '👥 Élèves'], ['soutien', '🎯 Soutien et missions'], ['themes', '🔥 Points difficiles'], ['banque', '✏️ Banque'], ['groupes', '🏫 Mes groupes', 'cloud'],
  ['ecoles', '🏛️ Écoles', 'admin'], ['enseignants', '🧑‍🏫 Enseignants', 'admin'], ['compte', '⚙️ Mon compte'],
];
function vueTableau() {
  const admin = T.session.role === 'admin';
  app.innerHTML = `
    <div class="teacher-head">
      <div><p class="eyebrow">Espace enseignant</p><h1>Bonjour ${e(T.session.nom)}</h1></div>
      <button class="btn btn-ghost" id="btnActualiser">↻ Actualiser</button>
    </div>
    <nav class="tabs" role="tablist" style="flex-wrap:wrap">${ONGLETS.filter(([, , cond]) => !cond || (cond === 'admin' ? admin && !S.LOCAL && !enHub() : !S.LOCAL))
      .map(([id, lib]) => { const n = id === 'enseignants' ? T.enseignants.filter((x) => x.enAttente).length : 0;
        return `<button role="tab" data-tab="${id}" aria-selected="${T.tab === id}" class="${T.tab === id ? 'active' : ''}">${lib}${n ? ` <span class="compteur">${n}</span>` : ''}</button>`; }).join('')}</nav>
    ${admin && T.tab !== 'enseignants' && T.enseignants.some((x) => x.enAttente) ? `<p class="mode-local">📨 ${T.enseignants.filter((x) => x.enAttente).length} demande(s) de compte enseignant en attente : <button class="link" id="voirDemandes">voir les demandes</button></p>` : ''}
    <div id="corps"></div>`;
  app.querySelector('#btnActualiser').onclick = charger;
  const vd = app.querySelector('#voirDemandes'); if (vd) vd.onclick = () => { T.tab = 'enseignants'; vueTableau(); };
  app.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { T.tab = b.dataset.tab; vueTableau(); }; });
  ({ eleves: ongletEleves, soutien: ongletSoutien, themes: ongletThemes, banque: ongletBanque, groupes: ongletGroupes, ecoles: ongletEcoles, enseignants: ongletEnseignants, compte: ongletCompte })[T.tab]();
}

/* ---------- Filtres communs ---------- */
function filtrer() {
  const f = T.f;
  const du = f.du ? new Date(f.du + 'T00:00:00') : null, au = f.au ? new Date(f.au + 'T23:59:59') : null;
  return T.lignes.filter((a) => (!f.groupe || a.groupe === f.groupe) && (!f.eleve || a.code === f.eleve) && (!f.module || a.module === f.module)
    && (!du || new Date(a.date) >= du) && (!au || new Date(a.date) <= au));
}
const tousGroupes = () => [...new Set([...T.groupes.map((g) => g.groupe), ...T.lignes.map((l) => l.groupe)])].filter(Boolean).sort();
function filtresHtml() {
  const f = T.f;
  const eleves = [...new Set(T.lignes.filter((a) => !f.groupe || a.groupe === f.groupe).map((a) => a.code))].sort();
  return `<div class="card filters">
    <label>Groupe<select data-f="groupe"><option value="">Tous</option>${tousGroupes().map((g) => `<option value="${e(g)}" ${f.groupe === g ? 'selected' : ''}>${e(nomGroupe(g))}</option>`).join('')}</select></label>
    <label>Élève<select data-f="eleve"><option value="">Tous</option>${eleves.map((c) => `<option value="${e(c)}" ${f.eleve === c ? 'selected' : ''}>${e(f.groupe ? ini(c) : S.codeAffiche(c))}</option>`).join('')}</select></label>
    <label>Module<select data-f="module"><option value="">Tous</option>${modulesAvecDonnees().map((m) => `<option value="${m.id}" ${f.module === m.id ? 'selected' : ''}>${m.icone} ${e(m.titre)}</option>`).join('')}</select></label>
    <label>Du<input type="date" data-f="du" value="${e(f.du)}"></label>
    <label>Au<input type="date" data-f="au" value="${e(f.au)}"></label>
    <button class="btn btn-ghost" id="fReset">Réinitialiser</button>
  </div>`;
}
function lierFiltres(corps, redessiner) {
  corps.querySelectorAll('[data-f]').forEach((el) => { el.onchange = () => { T.f[el.dataset.f] = el.value; if (el.dataset.f === 'groupe') T.f.eleve = ''; redessiner(); }; });
  corps.querySelector('#fReset').onclick = () => { T.f = { groupe: '', eleve: '', module: '', du: '', au: '' }; redessiner(); };
}

function agreger(lignes) {
  const par = new Map();
  for (const a of lignes) {
    if (!par.has(a.code)) par.set(a.code, { code: a.code, groupe: a.groupe, n: 0, ok: 0, first: 0, temps: 0, last: '', themes: {} });
    const s = par.get(a.code);
    s.n++; if (a.resultat > 0) s.ok++; if (a.resultat === 1) s.first++; s.temps += a.temps;
    if (!s.last || a.date > s.last) s.last = a.date;
    const k = `${a.module}/${a.theme}`;
    (s.themes[k] = s.themes[k] || { n: 0, ok: 0 }).n++; if (a.resultat > 0) s.themes[k].ok++;
  }
  return [...par.values()].map((s) => ({ ...s, faibles: Object.entries(s.themes).filter(([, t]) => t.n >= 3 && t.ok / t.n < 0.6).sort((x, y) => x[1].ok / x[1].n - y[1].ok / y[1].n).map(([k]) => k) }))
    .sort((a, b) => a.groupe.localeCompare(b.groupe) || a.code.localeCompare(b.code));
}
const etiquetteTheme = (k) => { const [m, t] = k.split('/'); return `${MODULE_BY_ID[m]?.icone || ''} ${themeLabel(m, t)}`; };

/* ---------- 👥 Élèves ---------- */
function ongletEleves() {
  const corps = document.getElementById('corps');
  const lignes = filtrer();
  const rangs = agreger(lignes);
  const n = lignes.length, ok = lignes.filter((a) => a.resultat > 0).length, first = lignes.filter((a) => a.resultat === 1).length;
  const tm = n ? lignes.reduce((s, a) => s + a.temps, 0) / n : 0;
  const groupes = [...new Set(lignes.map((a) => a.groupe))].sort();
  const mods = modulesAvecDonnees();
  corps.innerHTML = `${filtresHtml()}
    <div class="kpis">
      <div class="kpi big"><b>${rangs.length}</b><span>élèves actifs</span></div>
      <div class="kpi big"><b>${n}</b><span>exercices complétés</span></div>
      <div class="kpi big"><b>${pct(ok, n)} %</b><span>taux de réussite</span></div>
      <div class="kpi big"><b>${pct(first, n)} %</b><span>réussis du 1<sup>er</sup> coup</span></div>
      <div class="kpi big"><b>${fmtDuree(tm)}</b><span>temps moyen / question</span></div>
    </div>
    <div class="card"><h2>Réussite par groupe et par module</h2>
      ${groupes.length ? `<div class="tbl-wrap"><table class="tbl heatmap"><thead><tr><th>Groupe</th>${mods.map((m) => `<th title="${e(m.titre)}">${m.icone} ${e(m.titre)}</th>`).join('')}</tr></thead><tbody>
      ${groupes.map((g) => `<tr><th>${e(nomGroupe(g))}</th>${mods.map((m) => {
        const ma = lignes.filter((a) => a.groupe === g && a.module === m.id);
        if (!ma.length) return '<td class="heat none">—</td>';
        const r = pct(ma.filter((a) => a.resultat > 0).length, ma.length);
        return `<td class="heat" style="--r:${r}" title="${ma.length} exercices">${r} %</td>`;
      }).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="muted">Aucune donnée pour ces filtres.</p>'}
    </div>
    <div class="card">
      <h2>Résultats par élève <span class="muted small">— clique sur un élève pour ouvrir sa fiche</span></h2>
      ${rangs.length ? `<div class="tbl-wrap"><table class="tbl students">
        <thead><tr><th>Groupe</th><th>Élève</th><th>Exercices</th><th>Réussite</th><th>1<sup>er</sup> coup</th><th>Temps moyen</th><th>Points en difficulté</th><th>Dernière activité</th></tr></thead>
        <tbody>${rangs.map((r) => { const t = pct(r.ok, r.n); return `<tr class="clickable" data-code="${e(r.code)}">
          <td>${e(nomGroupe(r.groupe))}</td><td><b>${e(ini(r.code))}</b></td><td>${r.n}</td>
          <td><span class="rate ${tauxClasse(t)}">${t} %</span></td><td>${pct(r.first, r.n)} %</td><td>${fmtDuree(r.temps / r.n)}</td>
          <td>${r.faibles.length ? r.faibles.slice(0, 3).map((k) => `<span class="weak-tag">${e(etiquetteTheme(k))}</span>`).join(' ') : '<span class="muted">—</span>'}</td>
          <td class="muted">${fmtDate(r.last)}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="muted">Aucune tentative pour ces filtres.</p>'}
    </div>
    <div id="fiche"></div>`;
  lierFiltres(corps, ongletEleves);
  corps.querySelectorAll('tr[data-code]').forEach((tr) => { tr.onclick = () => ficheEleve(tr.dataset.code, lignes); });
}

async function ficheEleve(code, lignes) {
  const box = document.getElementById('fiche');
  const miens = lignes.filter((a) => a.code === code).sort((a, b) => (a.date < b.date ? 1 : -1));
  const themes = {};
  miens.forEach((a) => { const k = `${a.module}/${a.theme}`; const t = themes[k] = themes[k] || { n: 0, ok: 0, t: 0 }; t.n++; t.t += a.temps; if (a.resultat > 0) t.ok++; });
  const faibles = Object.entries(themes).filter(([, t]) => t.n >= 3 && t.ok / t.n < 0.6).map(([k]) => k);
  const groupe = (S.decouperCode(code) || {}).groupe || '';
  box.innerHTML = `<div class="card detail">
    <div class="card-head"><h2>${e(ini(code))} — ${e(nomGroupe(groupe))}</h2><button class="btn btn-ghost" id="fermer">Fermer</button></div>
    ${S.LOCAL ? '' : '<p id="etatCompte" class="muted">Vérification du compte…</p>'}
    ${faibles.length ? `<p>🎯 Points à travailler : ${faibles.map((k) => `<span class="weak-tag">${e(etiquetteTheme(k))}</span>`).join(' ')} <button class="btn btn-sm btn-accent" id="missionEleve">Créer une mission pour cet élève</button></p>` : ''}
    ${(() => { const l = erreursFrequentes(miens); return l.length ? `<h3>💡 Ses erreurs fréquentes</h3>${erreursHtml(l, false)}` : ''; })()}
    <div class="t-grid">
      <div><h3>Par activité</h3><table class="tbl"><thead><tr><th>Activité</th><th>Essais</th><th>Réussite</th><th>Temps moy.</th></tr></thead><tbody>
        ${Object.entries(themes).sort().map(([k, t]) => { const r = pct(t.ok, t.n); return `<tr><td>${e(etiquetteTheme(k))}</td><td>${t.n}</td><td><span class="rate ${tauxClasse(r)}">${r} %</span></td><td>${fmtDuree(t.t / t.n)}</td></tr>`; }).join('')}
      </tbody></table></div>
      <div><h3>Dernières réponses</h3><div class="tbl-wrap tall"><table class="tbl small"><thead><tr><th>Date</th><th>Question</th><th>Réponse</th><th>Attendu</th><th></th></tr></thead><tbody>
        ${miens.slice(0, 80).map((a) => `<tr><td class="muted">${fmtDate(a.date)}</td><td>${e(a.question)}</td><td>${e(a.reponse)}</td><td>${e(a.attendu)}</td><td>${a.resultat === 1 ? '✓' : a.resultat === 2 ? '↻' : '✕'}</td></tr>`).join('')}
      </tbody></table></div></div>
    </div>
    ${S.LOCAL ? '' : `<details class="steps-box"><summary>🔒 Données personnelles (Loi 25)</summary><p class="muted small">Supprime définitivement le compte de cet élève (NIP, progression) et toutes ses réponses. Pense à exporter le CSV avant, au besoin.</p><button class="btn btn-sm btn-ghost danger" id="supprEleve">Supprimer toutes les données de cet élève</button></details>`}
  </div>`;
  box.querySelector('#fermer').onclick = () => { box.innerHTML = ''; };
  const me = box.querySelector('#missionEleve');
  if (me) me.onclick = () => { const [m, t] = faibles[0].split('/'); T.brouillonMission = { groupe, eleves: [code], module: m, themes: faibles.filter((k) => k.startsWith(m + '/')).map((k) => k.split('/')[1]), titre: `Révision : ${themeLabel(m, t)}` }; T.tab = 'soutien'; vueTableau(); };
  const se = box.querySelector('#supprEleve');
  if (se) deuxClics(se, async () => { const r = await apiT('deleteStudent', { code }); toast(`Données supprimées (${r.supprimees} réponse(s)).`, 'ok', 4000); charger(); }, 'Supprimer définitivement?');
  box.scrollIntoView({ behavior: 'smooth' });
  if (S.LOCAL) return;
  try {
    const info = await apiT('studentInfo', { code });
    const p = box.querySelector('#etatCompte');
    const pr = info.progression || {};
    p.innerHTML = `Compte : ${enHub() ? '🔗 géré par le hub' : info.nipDefini ? '🔑 NIP défini' : '⚠️ aucun NIP (l\'élève en choisira un à sa prochaine connexion)'}${info.maj ? ` · progression mise à jour le ${fmtDate(info.maj)}` : ''}<br>⭐ Niveau ${B.niveau(pr.xp)} (${pr.xp || 0} XP) · 🔥 ${B.serieJours(pr.jours)} jour(s) de suite · 🏅 ${(pr.badges || []).length} badge(s) ${(pr.badges || []).map((id) => (B.BADGES.find((b) => b.id === id) || {}).icone || '').join(' ')} · 🎯 ${Object.keys(pr.missions || {}).length} mission(s) terminée(s) `;
    if (info.nipDefini && !enHub()) {
      const b = h('button', { class: 'btn btn-sm btn-ghost danger' }, 'Réinitialiser le NIP');
      p.appendChild(b);
      deuxClics(b, async () => { await apiT('resetStudentPin', { code }); toast('NIP réinitialisé : l\'élève en choisira un nouveau. Sa progression est conservée.', 'ok', 5000); ficheEleve(code, lignes); });
    }
  } catch (err) { box.querySelector('#etatCompte').textContent = err.message; }
}

/* ---------- Erreurs fréquentes ---------- */
function erreursFrequentes(lignes) {
  const par = {};
  lignes.forEach((a) => {
    if (!a.erreur || !ERREURS[a.erreur]) return;
    const x = par[a.erreur] = par[a.erreur] || { code: a.erreur, n: 0, eleves: new Set() };
    x.n++; x.eleves.add(a.code);
  });
  return Object.values(par).sort((a, b) => b.n - a.n);
}
function erreursHtml(liste, avecEleves = true, avecMission = false) {
  if (!liste.length) return '<p class="muted">Aucune erreur fréquente reconnue pour ces filtres.</p>';
  const max = liste[0].n;
  return `<ul class="hard erreurs">${liste.slice(0, 10).map((x) => { const info = ERREURS[x.code]; return `<li><span><b>${e(info.nom.charAt(0).toUpperCase() + info.nom.slice(1))}</b><br><span class="muted small">${e(info.msg)}</span>
    ${avecMission && info.pratique ? `<br><button class="btn btn-sm btn-accent" data-mission-erreur="${e(x.code)}">🎯 Mission pour ces ${x.eleves.size} élève(s)</button>` : ''}</span>
    <span class="mini-bar"><span style="width:${Math.round((100 * x.n) / max)}%"></span></span><b>${x.n}×${avecEleves ? `<br><span class="muted small">${x.eleves.size} élève${x.eleves.size > 1 ? 's' : ''}</span>` : ''}</b></li>`; }).join('')}</ul>`;
}

/* ---------- 🔥 Points difficiles ---------- */
function ongletThemes() {
  const corps = document.getElementById('corps');
  const lignes = filtrer();
  const groupes = [...new Set(lignes.map((a) => a.groupe))].sort();
  const cles = [...new Set(lignes.map((a) => `${a.module}/${a.theme}`))].sort();
  const stat = (filtre) => { const l = lignes.filter(filtre); return { n: l.length, ok: l.filter((a) => a.resultat > 0).length }; };
  const lignesThemes = cles.map((k) => ({ k, ...stat((a) => `${a.module}/${a.theme}` === k) })).filter((x) => x.n);
  const pires = [...lignesThemes].filter((x) => x.n >= 5).sort((a, b) => a.ok / a.n - b.ok / b.n).slice(0, 8);
  const erreurs = erreursFrequentes(lignes);
  corps.innerHTML = `${filtresHtml()}
    <div class="card"><h2>💡 Erreurs fréquentes${T.f.groupe ? ` — ${e(nomGroupe(T.f.groupe))}` : ''}</h2>
      <p class="muted small">Erreurs reconnues avec certitude dans les réponses des élèves. Choisis un groupe dans les filtres pour préparer ta mini-leçon${T.f.groupe ? ' ou créer une mission ciblée' : ''}.</p>
      ${erreursHtml(erreurs, true, !!T.f.groupe)}
    </div>
    <div class="card"><h2>Activités à cibler en mini-leçon</h2>
      ${pires.length ? `<ul class="hard">${pires.map((x) => { const r = pct(x.ok, x.n); return `<li><span>${e(etiquetteTheme(x.k))} <span class="muted small">(${x.n} essais)</span></span><span class="mini-bar"><span style="width:${r}%"></span></span><b>${r} %</b></li>`; }).join('')}</ul>` : '<p class="muted">Pas encore assez de données (5 essais par activité).</p>'}
    </div>
    <div class="card"><h2>Carte de chaleur : activité × groupe</h2>
      ${lignesThemes.length ? `<div class="tbl-wrap"><table class="tbl heatmap"><thead><tr><th>Activité</th>${groupes.map((g) => `<th>${e(nomGroupe(g))}</th>`).join('')}</tr></thead><tbody>
      ${lignesThemes.map((x) => `<tr><th>${e(etiquetteTheme(x.k))}</th>${groupes.map((g) => { const s = stat((a) => a.groupe === g && `${a.module}/${a.theme}` === x.k); if (!s.n) return '<td class="heat none">—</td>'; const r = pct(s.ok, s.n); return `<td class="heat" style="--r:${r}" title="${s.n} essais">${r} %</td>`; }).join('')}</tr>`).join('')}
      </tbody></table></div>` : '<p class="muted">Aucune donnée pour ces filtres.</p>'}
    </div>`;
  lierFiltres(corps, ongletThemes);
  corps.querySelectorAll('[data-mission-erreur]').forEach((b) => {
    b.onclick = () => {
      const x = erreurs.find((y) => y.code === b.dataset.missionErreur);
      const p = ERREURS[x.code].pratique;
      T.brouillonMission = { groupe: T.f.groupe, eleves: [...x.eleves], module: p.m, themes: [p.t], titre: `Revoir ${ERREURS[x.code].nom}`, message: ERREURS[x.code].msg };
      T.tab = 'soutien'; vueTableau();
    };
  });
}

/* ---------- 🎯 Soutien et missions ---------- */
function elevesASoutenir(groupe) {
  const lignes = T.lignes.filter((a) => a.groupe === groupe);
  const rangs = agreger(lignes);
  const parTheme = {};
  rangs.forEach((r) => Object.entries(r.themes).forEach(([k, t]) => {
    if (t.n >= 5 && t.ok / t.n < 0.6) (parTheme[k] = parTheme[k] || []).push({ code: r.code, taux: pct(t.ok, t.n), n: t.n });
  }));
  const globaux = rangs.filter((r) => r.n >= 10 && r.ok / r.n < 0.6);
  const limite = new Date(Date.now() - 14 * 86400000).toISOString();
  const inactifs = rangs.filter((r) => r.last < limite);
  return { parTheme: Object.entries(parTheme).sort((a, b) => b[1].length - a[1].length), globaux, inactifs, rangs };
}
function ongletSoutien() {
  const corps = document.getElementById('corps');
  const groupes = T.groupes.map((g) => g.groupe).sort();
  if (!groupes.length && !S.LOCAL) { corps.innerHTML = '<div class="card"><p class="muted">Crée d\'abord un groupe (onglet 🏫 Mes groupes).</p></div>'; return; }
  const gSel = T.f.groupe && (groupes.includes(T.f.groupe) || S.LOCAL) ? T.f.groupe : (groupes[0] || tousGroupes()[0] || '');
  T.f.groupe = gSel;
  const sout = gSel ? elevesASoutenir(gSel) : { parTheme: [], globaux: [], inactifs: [], rangs: [] };
  const missions = T.missions.filter((m) => !gSel || m.groupe === gSel);
  corps.innerHTML = `
    <div class="card filters"><label>Groupe<select id="sGroupe">${(groupes.length ? groupes : tousGroupes()).map((g) => `<option value="${e(g)}" ${g === gSel ? 'selected' : ''}>${e(nomGroupe(g))}${niveauGroupe(g) ? ` (${e(NIVEAUX[niveauGroupe(g)])})` : ''}</option>`).join('')}</select></label>
      <p class="muted small" style="margin:0;flex:1">Une <b>mission</b> est une série ciblée qui apparaît sur l'accueil des élèves visés. Tu vois ensuite qui l'a terminée et avec quel résultat.</p></div>
    <div class="card"><h2>🧭 Élèves à soutenir</h2>
      ${sout.parTheme.length ? `<p class="muted small">Activités où des élèves ont au moins 5 essais et moins de 60 % de réussite.</p><ul class="hard soutien">${sout.parTheme.map(([k, liste]) => `<li><span><b>${e(etiquetteTheme(k))}</b><br><span class="muted small">${liste.map((x) => `${e(ini(x.code))} (${x.taux} %)`).join(' · ')}</span></span>
        <button class="btn btn-sm btn-accent" data-cible="${e(k)}">🎯 Mission pour ${liste.length} élève${liste.length > 1 ? 's' : ''}</button></li>`).join('')}</ul>` : '<p class="muted">Aucune difficulté marquée pour l\'instant (il faut au moins 5 essais par activité).</p>'}
      ${sout.globaux.length ? `<p>⚠️ Réussite globale sous 60 % : ${sout.globaux.map((r) => `<b>${e(ini(r.code))}</b> (${pct(r.ok, r.n)} %)`).join(' · ')}</p>` : ''}
      ${sout.inactifs.length ? `<p class="muted">💤 Aucune activité depuis 14 jours : ${sout.inactifs.map((r) => e(ini(r.code))).join(', ')}</p>` : ''}
    </div>
    <form class="card" id="fMission"><h2>${T.brouillonMission && T.brouillonMission.id ? '✏️ Modifier la mission' : '➕ Nouvelle mission'}</h2><div id="formMission"></div></form>
    <div class="card"><h2>Missions${gSel ? ` — ${e(nomGroupe(gSel))}` : ''}</h2>
      ${missions.length ? missions.map((m) => missionHtml(m)).join('') : '<p class="muted">Aucune mission pour ce groupe.</p>'}
    </div>`;
  corps.querySelector('#sGroupe').onchange = (ev) => { T.f.groupe = ev.target.value; T.brouillonMission = null; ongletSoutien(); };
  corps.querySelectorAll('[data-cible]').forEach((b) => {
    b.onclick = () => {
      const [m, t] = b.dataset.cible.split('/');
      const liste = sout.parTheme.find(([k]) => k === b.dataset.cible)[1];
      T.brouillonMission = { groupe: gSel, eleves: liste.map((x) => x.code), module: m, themes: [t], titre: `Révision : ${themeLabel(m, t)}` };
      dessinerFormMission(corps, gSel, sout); corps.querySelector('#fMission').scrollIntoView({ behavior: 'smooth' });
    };
  });
  dessinerFormMission(corps, gSel, sout);
  corps.querySelectorAll('[data-modif-mission]').forEach((b) => { b.onclick = () => { const m = T.missions.find((x) => x.id === b.dataset.modifMission); T.brouillonMission = { ...m }; dessinerFormMission(corps, gSel, sout); corps.querySelector('#fMission').scrollIntoView({ behavior: 'smooth' }); }; });
  corps.querySelectorAll('[data-active-mission]').forEach((cb) => { cb.onchange = async () => { const m = T.missions.find((x) => x.id === cb.dataset.activeMission); try { await action('saveMission', { mission: { ...m, active: cb.checked } }); toast(cb.checked ? 'Mission activée.' : 'Mission désactivée (invisible pour les élèves).', 'ok'); charger(); } catch (err) { toast(err.message, 'err'); } }; });
  corps.querySelectorAll('[data-suppr-mission]').forEach((b) => deuxClics(b, async () => { await action('deleteMission', { id: b.dataset.supprMission }); toast('Mission supprimée.', 'ok'); charger(); }));
}
function missionHtml(m) {
  const suivi = Object.entries(m.suivi || {});
  const finis = suivi.filter(([, x]) => x.termine);
  const moy = finis.length ? Math.round(finis.reduce((s, [, x]) => s + (x.score || 0), 0) / finis.length) : null;
  const mod = MODULE_BY_ID[m.module];
  return `<div class="mission-item card" style="box-shadow:none;margin-bottom:.7rem">
    <div class="card-head"><div><b>${e(m.titre || 'Mission')}</b> <span class="muted small">${mod ? mod.icone + ' ' + e(mod.titre) : ''} · ${(m.themes || []).map((t) => e(themeLabel(m.module, t))).join(', ')} · ${m.n} questions${m.niveau ? ' · ' + e(NIVEAUX[m.niveau]) : ''}${m.echeance ? ' · échéance ' + e(m.echeance) : ''}</span>
      <br><span class="small">${m.eleves && m.eleves.length ? `👤 ${m.eleves.length} élève(s) visé(s)` : '👥 tout le groupe'} · ✅ ${finis.length} / ${suivi.length} terminée(s)${moy !== null ? ` · moyenne ${moy} %` : ''}</span></div>
      <div class="actions-cell"><label class="switch"><input type="checkbox" data-active-mission="${e(m.id)}" ${m.active !== false ? 'checked' : ''}><span>active</span></label>
        <button class="btn btn-sm btn-ghost" data-modif-mission="${e(m.id)}">Modifier</button><button class="btn btn-sm btn-ghost danger" data-suppr-mission="${e(m.id)}">Supprimer</button></div></div>
    ${suivi.length ? `<div class="etat-mission">${suivi.sort().map(([c, x]) => `<span class="${x.termine ? 'pastille-ok' : 'pastille-ko'}" title="${x.n} réponse(s)${x.derniere ? ' · ' + fmtDate(x.derniere) : ''}">${x.termine ? '✅' : x.n ? '⏳' : '○'} ${e(ini(c))}${x.score !== null && x.score !== undefined ? ` ${x.score} %` : ''}</span>`).join(' · ')}</div>` : ''}
  </div>`;
}
function dessinerFormMission(corps, groupe, sout) {
  const b = T.brouillonMission || { groupe, module: 'm1', themes: [], eleves: [] };
  const niv = Number(b.niveau) || niveauGroupe(groupe) || CONFIG.NIVEAU_PAR_DEFAUT;
  const codes = [...new Set([...sout.rangs.map((r) => r.code), ...(b.eleves || [])])].sort();
  const box = corps.querySelector('#formMission');
  const mods = MODULES.filter((m) => !m.perso || T.banque.length);
  const themes = themesDisponibles(b.module, m8(niv, b.module));
  box.innerHTML = `<div class="grille-form">
    <label>Titre<input name="titre" maxlength="80" value="${e(b.titre || '')}" placeholder="ex. Révision des homophones"></label>
    <label>Module<select name="module">${mods.map((m) => `<option value="${m.id}" ${m.id === b.module ? 'selected' : ''}>${m.icone} ${e(m.titre)}</option>`).join('')}</select></label>
    <label>Niveau des questions<select name="niveau">${[5, 6, 7, 8].map((n) => `<option value="${n}" ${n === niv ? 'selected' : ''}>${NIVEAUX[n]}</option>`).join('')}</select></label>
    <label>Nombre de questions<input name="n" type="number" min="3" max="30" value="${Number(b.n) || 10}"></label>
    <label>Échéance <small>(facultatif)</small><input name="echeance" type="date" value="${e(b.echeance || '')}"></label>
    <div class="plein"><b class="small">Activités</b><div class="cases">${themes.map((t) => `<label><input type="checkbox" name="themes" value="${e(t)}" ${(b.themes || []).includes(t) ? 'checked' : ''}> ${e(themeLabel(b.module, t))}</label>`).join('') || '<span class="muted">Aucune activité à ce niveau.</span>'}</div></div>
    <div class="plein"><b class="small">Élèves visés</b> <span class="muted small">(aucune case cochée = tout le groupe, y compris les élèves qui n'ont pas encore commencé)</span>
      <div class="cases">${codes.map((c) => `<label><input type="checkbox" name="eleves" value="${e(c)}" ${(b.eleves || []).includes(c) ? 'checked' : ''}> ${e(ini(c))}</label>`).join('') || '<span class="muted">Aucun élève n\'a encore pratiqué : la mission sera visible pour tout le groupe.</span>'}</div></div>
    <label class="plein">Message aux élèves <small>(facultatif)</small><textarea name="message" maxlength="300" placeholder="ex. Relis la règle du participe passé avec être avant de commencer.">${e(b.message || '')}</textarea></label>
  </div>
  <div class="actions" style="justify-content:flex-start"><button class="btn btn-primary">${b.id ? 'Enregistrer' : 'Créer la mission'}</button>${b.id || T.brouillonMission ? '<button type="button" class="btn btn-ghost" id="annulerMission">Annuler</button>' : ''}</div>`;
  const f = corps.querySelector('#fMission');
  const relire = () => { const d = new FormData(f); return { ...b, groupe, titre: d.get('titre'), module: d.get('module'), niveau: Number(d.get('niveau')), n: Number(d.get('n')), echeance: d.get('echeance'), themes: d.getAll('themes'), eleves: d.getAll('eleves'), message: d.get('message') }; };
  f.querySelector('[name=module]').onchange = () => { T.brouillonMission = { ...relire(), themes: [] }; dessinerFormMission(corps, groupe, sout); };
  f.querySelector('[name=niveau]').onchange = () => { T.brouillonMission = relire(); dessinerFormMission(corps, groupe, sout); };
  const an = f.querySelector('#annulerMission'); if (an) an.onclick = () => { T.brouillonMission = null; dessinerFormMission(corps, groupe, sout); };
  f.onsubmit = async (ev) => {
    ev.preventDefault();
    const m = relire();
    if (!m.themes.length) { toast('Choisis au moins une activité.', 'err'); return; }
    try { await action('saveMission', { mission: m }); toast(m.id ? 'Mission modifiée.' : 'Mission créée : elle apparaît sur l\'accueil des élèves visés.', 'ok', 4000); T.brouillonMission = null; charger(); } catch (err) { toast(err.message, 'err'); }
  };
}
const m8 = (niv, module) => (module === 'perso' ? 8 : niv);

/* ---------- ✏️ Banque d'items ---------- */
const TYPES = { choix: 'Choix multiple', texte: 'Réponse à écrire', mots: 'Mots à cliquer' };
function ongletBanque() {
  const corps = document.getElementById('corps');
  const miens = T.banque.filter((x) => x.modifiable);
  const partages = T.banque.filter((x) => !x.modifiable);
  const themes = [...new Set(T.banque.map((x) => x.theme))].sort();
  corps.innerHTML = `
    <div class="card"><h2>✏️ Ajouter mes propres questions</h2>
      <p class="muted small">Tes questions apparaissent chez les élèves de tes groupes dans le module « ✏️ Activités de mon enseignant·e », regroupées par thème. Tu peux aussi les utiliser dans une mission.
      Le contenu est affiché tel quel (aucun code HTML) : n'y mets aucun renseignement personnel.</p>
      <form id="fItem"></form>
    </div>
    <div class="card"><h2>📥 Importer un fichier CSV</h2>
      <p class="muted small">Colonnes (séparées par des points-virgules) : <code>type;theme;niveau;consigne;enonce;bonne_reponse;autres_reponses;explication</code>. Types : choix, texte ou mots. Dans « autres_reponses », sépare les choix (ou les réponses acceptées) par une barre verticale « | ».</p>
      <div class="actions" style="justify-content:flex-start"><button class="btn btn-ghost" id="modeleCsv">⬇ Télécharger le modèle</button><label class="btn btn-primary">📂 Choisir un fichier CSV<input type="file" id="fichierCsv" accept=".csv,text/csv" hidden></label></div>
      <div id="resultatImport"></div>
    </div>
    <div class="card"><h2>Mes questions (${miens.length})</h2>${listeItemsHtml(miens, true)}</div>
    ${partages.length ? `<div class="card"><h2>Questions partagées par des collègues (${partages.length})</h2><p class="muted small">Elles sont visibles par tous les élèves. Seul leur auteur peut les modifier.</p>${listeItemsHtml(partages, false)}</div>` : ''}
    <datalist id="themesExistants">${themes.map((t) => `<option value="${e(t)}">`).join('')}</datalist>`;
  dessinerFormItem(corps);
  corps.querySelector('#modeleCsv').onclick = () => telecharger('plume-modele-questions.csv', [
    ['type', 'theme', 'niveau', 'consigne', 'enonce', 'bonne_reponse', 'autres_reponses', 'explication'],
    ['choix', 'Homophones — semaine 3', '6', 'Choisis le bon homophone.', 'Mon frère ___ un nouveau vélo.', 'a', 'à', 'On peut remplacer par « avait ».'],
    ['texte', 'Verbes au futur', '5', 'Conjugue le verbe au futur simple.', 'Demain, nous (aller) ___ au parc.', 'irons', 'nous irons', 'Aller au futur : radical ir-.'],
    ['mots', 'Adjectifs', '5', 'Clique sur les adjectifs.', 'Le *petit* chat *noir* dort.', '', '', 'petit et noir précisent le nom chat.'],
  ]);
  corps.querySelector('#fichierCsv').onchange = (ev) => importerCsv(ev.target.files[0], corps);
  corps.querySelectorAll('[data-modif-item]').forEach((b) => { b.onclick = () => { T.itemEdite = T.banque.find((x) => x.id === b.dataset.modifItem); dessinerFormItem(corps); corps.querySelector('#fItem').scrollIntoView({ behavior: 'smooth' }); }; });
  corps.querySelectorAll('[data-dupliquer-item]').forEach((b) => { b.onclick = () => { const x = T.banque.find((y) => y.id === b.dataset.dupliquerItem); T.itemEdite = { ...x, id: null, portee: 'moi' }; dessinerFormItem(corps); corps.querySelector('#fItem').scrollIntoView({ behavior: 'smooth' }); }; });
  corps.querySelectorAll('[data-actif-item]').forEach((cb) => { cb.onchange = async () => { const x = T.banque.find((y) => y.id === cb.dataset.actifItem); try { await action('saveItem', { item: { ...x, actif: cb.checked } }); charger(); } catch (err) { toast(err.message, 'err'); } }; });
  corps.querySelectorAll('[data-suppr-item]').forEach((b) => deuxClics(b, async () => { await action('deleteItem', { id: b.dataset.supprItem }); toast('Question supprimée.', 'ok'); charger(); }));
}
function listeItemsHtml(liste, modifiable) {
  if (!liste.length) return '<p class="muted">Aucune question pour l\'instant.</p>';
  const parTheme = {};
  liste.forEach((x) => (parTheme[x.theme] = parTheme[x.theme] || []).push(x));
  return Object.entries(parTheme).sort().map(([th, items]) => `<h3>${e(th)} <span class="muted small">${items.length} question(s)${items[0].nomAuteur && !modifiable ? ' · ' + e(items[0].nomAuteur) : ''}</span></h3>
    <div class="tbl-wrap"><table class="tbl small"><thead><tr><th>Type</th><th>Énoncé</th><th>Réponse</th><th>Niveau</th>${modifiable ? '<th>Portée</th><th>Active</th><th></th>' : '<th></th>'}</tr></thead><tbody>
    ${items.map((x) => `<tr><td>${e(TYPES[x.type] || x.type)}</td><td>${e(x.enonce)}</td><td>${e(x.type === 'mots' ? (String(x.enonce).match(/\*([^*]+)\*/g) || []).join(' ').replace(/\*/g, '') : (x.reponses || [])[0] || '')}</td><td>${x.niv ? e(NIVEAUX[x.niv]) : 'Tous'}</td>
      ${modifiable ? `<td>${x.portee === 'partage' ? '🌐 partagée' : x.groupes && x.groupes.length ? '🏫 ' + x.groupes.map((g) => e(nomGroupe(g))).join(', ') : '👥 mes groupes'}</td>
      <td><label class="switch"><input type="checkbox" data-actif-item="${e(x.id)}" ${x.actif !== false ? 'checked' : ''}><span></span></label></td>
      <td class="actions-cell"><button class="btn btn-sm btn-ghost" data-modif-item="${e(x.id)}">Modifier</button><button class="btn btn-sm btn-ghost danger" data-suppr-item="${e(x.id)}">Supprimer</button></td>`
      : `<td><button class="btn btn-sm btn-ghost" data-dupliquer-item="${e(x.id)}">Copier dans mes questions</button></td>`}</tr>`).join('')}
    </tbody></table></div>`).join('');
}
function dessinerFormItem(corps) {
  const x = T.itemEdite || { type: 'choix', niv: 0, portee: 'moi', choix: [], reponses: [], groupes: [] };
  const f = corps.querySelector('#fItem');
  const mesGroupes = T.groupes.filter((g) => T.session.role === 'admin' || g.enseignant === T.session.id).map((g) => g.groupe);
  const autres = x.type === 'choix' ? (x.choix || []).filter((c) => c !== (x.reponses || [])[0]) : (x.reponses || []).slice(1);
  f.innerHTML = `<div class="grille-form">
    <label>Type de question<select name="type">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}" ${k === x.type ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <label>Thème <small>(regroupe tes questions)</small><input name="theme" maxlength="60" list="themesExistants" value="${e(x.theme || '')}" placeholder="ex. Homophones — semaine 3" required></label>
    <label>Niveau<select name="niv"><option value="0">Tous les niveaux</option>${[5, 6, 7, 8].map((n) => `<option value="${n}" ${Number(x.niv) === n ? 'selected' : ''}>${NIVEAUX[n]}</option>`).join('')}</select></label>
    <label>Consigne <small>(facultatif)</small><input name="consigne" maxlength="200" value="${e(x.consigne || '')}" placeholder="${x.type === 'mots' ? 'ex. Clique sur les adjectifs.' : 'ex. Choisis le bon homophone.'}"></label>
    <label class="plein">Énoncé${x.type === 'mots' ? ' <small>— entoure les mots à cliquer d\'astérisques : Le *petit* chat *noir* dort.</small>' : ' <small>— « ___ » (3 traits de soulignement) affiche un trou</small>'}<textarea name="enonce" maxlength="400" required>${e(x.enonce || '')}</textarea></label>
    ${x.type === 'mots' ? '' : `<label>${x.type === 'choix' ? 'Bonne réponse' : 'Réponse attendue'}<input name="bonne" maxlength="120" value="${e((x.reponses || [])[0] || '')}" required></label>
    <label>${x.type === 'choix' ? 'Mauvaises réponses <small>(séparées par |)</small>' : 'Autres réponses acceptées <small>(facultatif, séparées par |)</small>'}<input name="autres" maxlength="600" value="${e(autres.join(' | '))}" placeholder="${x.type === 'choix' ? 'à | as' : 'nous irons'}"></label>`}
    <label class="plein">Explication affichée après la réponse <small>(facultatif, recommandé)</small><textarea name="explication" maxlength="400">${e(x.explication || '')}</textarea></label>
    <label>Coup de pouce <small>(facultatif)</small><input name="indice" maxlength="200" value="${e(x.indice || '')}" placeholder="ex. Remplace par « avait »."></label>
    <label>Qui voit cette question?<select name="portee"><option value="moi" ${x.portee !== 'partage' ? 'selected' : ''}>Les élèves de mes groupes</option>${S.LOCAL ? '' : `<option value="partage" ${x.portee === 'partage' ? 'selected' : ''}>Tous les élèves (partager avec mes collègues)</option>`}</select></label>
    ${mesGroupes.length > 1 && !S.LOCAL ? `<div class="plein"><b class="small">Limiter à certains groupes</b> <span class="muted small">(facultatif)</span><div class="cases">${mesGroupes.map((g) => `<label><input type="checkbox" name="groupes" value="${e(g)}" ${(x.groupes || []).includes(g) ? 'checked' : ''}> ${e(nomGroupe(g))}</label>`).join('')}</div></div>` : ''}
    <div class="plein"><b class="small">Aperçu</b><div class="apercu" id="apercu"></div></div>
  </div>
  <div class="actions" style="justify-content:flex-start"><button class="btn btn-primary">${x.id ? 'Enregistrer les modifications' : 'Ajouter la question'}</button>${T.itemEdite ? '<button type="button" class="btn btn-ghost" id="annulerItem">Annuler</button>' : ''}</div>`;
  const lire = () => {
    const d = new FormData(f);
    const type = d.get('type');
    const autresL = String(d.get('autres') || '').split('|').map((s) => s.trim()).filter(Boolean);
    const bonne = String(d.get('bonne') || '').trim();
    return { ...x, type, theme: d.get('theme'), niv: Number(d.get('niv')), consigne: d.get('consigne'), enonce: d.get('enonce'), explication: d.get('explication'), indice: d.get('indice'), portee: d.get('portee'), groupes: d.getAll('groupes'),
      choix: type === 'choix' ? [bonne, ...autresL] : [], reponses: type === 'mots' ? [] : [bonne, ...(type === 'texte' ? autresL : [])].filter(Boolean) };
  };
  const apercu = () => {
    const it = lire();
    const box = f.querySelector('#apercu');
    try {
      if (!it.enonce) { box.innerHTML = '<span class="muted">L\'aperçu apparaîtra ici.</span>'; return; }
      const q = questionDepuisItem({ ...it, id: 'apercu' });
      const ph = q.answerType === 'mots' ? q.phraseHtml(() => true) : q.phrase;
      box.innerHTML = `<p><b>${q.prompt}</b></p>${ph ? `<div class="qphrase${q.answerType === 'mots' ? ' mots' : ''}" style="padding-right:1rem">${ph}</div>` : ''}
        ${q.answerType === 'choice' ? `<div class="choices">${q.choices.map((c, i) => `<span class="choice ${i === q.answer ? 'correct' : ''}">${c.html}</span>`).join('')}</div>` : ''}
        ${q.answerType === 'text' ? `<p class="small">Réponses acceptées : ${q.accept.map(e).join(' · ') || '<span class="form-error">aucune</span>'}</p>` : ''}
        ${q.answerType === 'mots' ? `<p class="small">Mots attendus : ${e(q.attenduTxt) || '<span class="form-error">aucun (ajoute des *astérisques*)</span>'}</p>` : ''}`;
    } catch (err) { box.textContent = err.message; }
  };
  f.querySelector('[name=type]').onchange = () => { T.itemEdite = { ...lire(), type: f.querySelector('[name=type]').value }; dessinerFormItem(corps); };
  f.oninput = apercu;
  apercu();
  const an = f.querySelector('#annulerItem'); if (an) an.onclick = () => { T.itemEdite = null; dessinerFormItem(corps); };
  f.onsubmit = async (ev) => {
    ev.preventDefault();
    const it = lire();
    if (it.type === 'choix' && it.choix.length < 2) { toast('Ajoute au moins une mauvaise réponse.', 'err'); return; }
    if (it.type === 'mots' && !/\*[^*]+\*/.test(it.enonce)) { toast('Marque les mots à cliquer avec des astérisques : Le *petit* chat.', 'err'); return; }
    try { await action('saveItem', { item: it }); toast(it.id ? 'Question modifiée.' : 'Question ajoutée.', 'ok'); T.itemEdite = it.id ? null : { ...it, id: null, enonce: '', reponses: [], choix: [], explication: '', indice: '' }; charger(); }
    catch (err) { toast(err.message, 'err'); }
  };
}
async function importerCsv(fichier, corps) {
  if (!fichier) return;
  const box = corps.querySelector('#resultatImport');
  try {
    if (fichier.size > 500000) throw new Error('Fichier trop volumineux (500 Ko au maximum).');
    const items = itemsDepuisCsv(lireCsv(await fichier.text()));
    if (!items.length) throw new Error('Aucune question trouvée dans le fichier.');
    const r = await action('importItems', { items });
    box.innerHTML = `<p class="mode-local">✅ ${r.importees} question(s) importée(s).${(r.erreurs || []).length ? `<br>Lignes ignorées : ${r.erreurs.map(e).join(' · ')}` : ''}</p>`;
    setTimeout(charger, 1500);
  } catch (err) { box.innerHTML = `<p class="form-error">${e(err.message)}</p>`; }
}

/* ---------- 🏫 Mes groupes ---------- */
function ongletGroupes() {
  const corps = document.getElementById('corps');
  const admin = T.session.role === 'admin';
  const hub = enHub();
  const actives = hub ? [] : T.ecoles.filter((x) => x.actif);
  const proprios = [{ identifiant: 'admin', nom: 'Administrateur' }, ...T.enseignants.filter((x) => x.actif)];
  const optNiv = (sel) => `<option value="">—</option>${[5, 6, 7, 8].map((n) => `<option value="${n}" ${Number(sel) === n ? 'selected' : ''}>${NIVEAUX[n]}</option>`).join('')}`;
  corps.innerHTML = `
    <form class="card form-inline" id="fGroupe">
      <h2>Créer un groupe</h2>
      ${actives.length ? `
      <label>École<select name="ecole" required>${actives.map((x) => `<option value="${e(x.id)}">${e(x.nom)}</option>`).join('')}</select></label>
      <label>Numéro<input name="numero" inputmode="numeric" maxlength="4" placeholder="601" required></label>
      <label>Niveau<select name="niveau" required>${optNiv(CONFIG.NIVEAU_PAR_DEFAUT)}</select></label>
      ${admin ? `<label>Enseignant<select name="proprietaire">${proprios.map((p) => `<option value="${e(p.identifiant)}">${e(p.nom)}</option>`).join('')}</select></label>` : ''}
      <button class="btn btn-primary">Créer</button>
      <p class="muted small">Le niveau détermine les activités proposées par défaut aux élèves (ils peuvent choisir un autre niveau pour réviser ou se mettre au défi). Dans une école, un numéro n'appartient qu'à un seul enseignant.</p>`
      : `<p class="mode-local">${hub ? '🔗 Les groupes, les écoles et les NIP se gèrent dans le hub. Ici : niveau, résultats et suivi.' : admin ? 'Crée d\'abord une école dans l\'onglet 🏛️ Écoles.' : 'Aucune école active : demande à l\'administrateur d\'en créer une.'}</p>`}
    </form>
    <div class="card"><h2>${admin ? 'Tous les groupes' : 'Mes groupes'}</h2>
      ${T.groupes.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Groupe</th><th>Niveau</th><th>Enseignant</th><th>Tentatives</th><th>Actions</th></tr></thead><tbody>
      ${T.groupes.slice().sort((a, b) => a.groupe.localeCompare(b.groupe)).map((g) => `<tr>
        <td><b>${e(nomGroupe(g.groupe))}</b> <span class="muted small">${e(g.groupe)}</span></td>
        <td><select data-niveau="${e(g.groupe)}">${optNiv(g.niveau)}</select></td>
        <td>${admin && !hub ? `<select data-reattribuer="${e(g.groupe)}">${proprios.map((p) => `<option value="${e(p.identifiant)}" ${p.identifiant === g.enseignant ? 'selected' : ''}>${e(p.nom)}</option>`).join('')}</select>` : e(g.nomEnseignant)}</td>
        <td>${g.resultats}</td>
        <td class="actions-cell"><button class="btn btn-sm btn-ghost danger" data-effacer="${e(g.groupe)}">Effacer les résultats</button>${hub ? '' : `<button class="btn btn-sm btn-ghost danger" data-supprimer="${e(g.groupe)}">Supprimer le groupe</button>`}</td></tr>`).join('')}
      </tbody></table></div>` : '<p class="muted">Aucun groupe pour l\'instant.</p>'}
      <p class="muted small">« Effacer les résultats » garde le groupe et les NIP des élèves. « Supprimer le groupe » retire aussi les comptes élèves et les missions du groupe. Pense à exporter le CSV avant (⚙️ Mon compte).</p>
    </div>
    ${admin && T.orphelins.length ? `<div class="card"><h2>Résultats orphelins</h2><p class="muted small">Tentatives dont le groupe n'existe plus : attribue-les à un enseignant pour les revoir, ou efface-les.</p>
      <table class="tbl"><tbody>${T.orphelins.map((o) => `<tr><td>${e(o.groupe)}</td><td>${o.resultats} tentatives</td><td><select data-reattribuer="${e(o.groupe)}"><option value="">Attribuer à…</option>${proprios.map((p) => `<option value="${e(p.identifiant)}">${e(p.nom)}</option>`).join('')}</select></td><td><button class="btn btn-sm btn-ghost danger" data-effacer="${e(o.groupe)}">Effacer</button></td></tr>`).join('')}</tbody></table></div>` : ''}`;
  const f = corps.querySelector('#fGroupe');
  if (f.querySelector('[name=numero]')) f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    try { await apiT('createGroup', d); toast(`Groupe ${d.numero} créé.`, 'ok'); charger(); } catch (err) { toast(err.message, 'err'); }
  });
  corps.querySelectorAll('[data-niveau]').forEach((sel) => { sel.onchange = async () => { if (!sel.value) return; try { await apiT('setGroupLevel', { groupe: sel.dataset.niveau, niveau: Number(sel.value) }); toast('Niveau modifié.', 'ok'); charger(); } catch (err) { toast(err.message, 'err'); } }; });
  corps.querySelectorAll('[data-reattribuer]').forEach((sel) => { sel.onchange = async () => { if (!sel.value) return; try { await apiT('reassignGroup', { groupe: sel.dataset.reattribuer, proprietaire: sel.value }); toast('Groupe réattribué.', 'ok'); charger(); } catch (err) { toast(err.message, 'err'); } }; });
  corps.querySelectorAll('[data-effacer]').forEach((b) => deuxClics(b, async () => { const r = await apiT('deleteGroup', { groupe: b.dataset.effacer, resultatsSeulement: true }); toast(`${r.supprimees} tentative(s) effacée(s).`, 'ok'); charger(); }));
  corps.querySelectorAll('[data-supprimer]').forEach((b) => deuxClics(b, async () => { await apiT('deleteGroup', { groupe: b.dataset.supprimer }); toast('Groupe supprimé.', 'ok'); charger(); }, 'Supprimer vraiment?'));
}

/* ---------- 🏛️ Écoles (administrateur) ---------- */
function ongletEcoles() {
  const corps = document.getElementById('corps');
  corps.innerHTML = `
    <form class="card form-inline" id="fEcole"><h2>Ajouter une école</h2>
      <label>Code court<input name="id" maxlength="6" placeholder="ESL" style="text-transform:uppercase" required></label>
      <label>Nom visible par les élèves<input name="nom" maxlength="80" placeholder="École du Lac" required></label>
      <button class="btn btn-primary">Ajouter</button>
      <p class="muted small">Le code (2 à 6 lettres ou chiffres) fait partie du code des élèves (ex. ESL-601-DL) : il ne change plus. Le nom peut être modifié.</p>
    </form>
    <div class="card"><h2>Écoles</h2>
      ${T.ecoles.length ? `<table class="tbl"><thead><tr><th>Code</th><th>Nom</th><th>Groupes</th><th>Active</th><th></th></tr></thead><tbody>
      ${T.ecoles.map((x) => `<tr><td><code class="code">${e(x.id)}</code></td>
        <td><input class="inline-input" data-renommer="${e(x.id)}" value="${e(x.nom)}" maxlength="80"></td><td>${x.groupes}</td>
        <td><label class="switch"><input type="checkbox" data-active="${e(x.id)}" ${x.actif ? 'checked' : ''}><span>${x.actif ? 'oui' : 'non'}</span></label></td>
        <td>${x.groupes ? '' : `<button class="btn btn-sm btn-ghost danger" data-suppr="${e(x.id)}">Supprimer</button>`}</td></tr>`).join('')}
      </tbody></table>` : '<p class="muted">Aucune école. Ajoute tes écoles avant de créer des groupes.</p>'}
    </div>`;
  corps.querySelector('#fEcole').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(ev.target));
    try { await apiT('saveSchool', { nouveau: true, id: d.id.toUpperCase(), nom: d.nom }); toast('École ajoutée.', 'ok'); charger(); } catch (err) { toast(err.message, 'err'); }
  });
  corps.querySelectorAll('[data-renommer]').forEach((inp) => { inp.onchange = async () => { try { await apiT('saveSchool', { id: inp.dataset.renommer, nom: inp.value }); toast('Nom modifié.', 'ok'); } catch (err) { toast(err.message, 'err'); } }; });
  corps.querySelectorAll('[data-active]').forEach((cb) => { cb.onchange = async () => { try { await apiT('saveSchool', { id: cb.dataset.active, actif: cb.checked }); charger(); } catch (err) { toast(err.message, 'err'); } }; });
  corps.querySelectorAll('[data-suppr]').forEach((b) => deuxClics(b, async () => { await apiT('deleteSchool', { id: b.dataset.suppr }); toast('École supprimée.', 'ok'); charger(); }));
}

/* ---------- 🧑‍🏫 Enseignants (administrateur) ---------- */
function ongletEnseignants() {
  const corps = document.getElementById('corps');
  const attente = T.enseignants.filter((x) => x.enAttente);
  const comptes = T.enseignants.filter((x) => !x.enAttente);
  corps.innerHTML = `
    ${attente.length ? `<div class="card demandes"><h2>📨 Demandes en attente (${attente.length})</h2>
      <table class="tbl"><thead><tr><th>Nom</th><th>Identifiant</th><th>École indiquée</th><th>Courriel</th><th>Demandé le</th><th></th></tr></thead><tbody>
      ${attente.map((x) => `<tr><td><b>${e(x.nom)}</b></td><td><code>${e(x.identifiant)}</code></td><td>${e(x.ecole)}</td><td>${e(x.courriel) || '<span class="muted">—</span>'}</td><td class="muted">${fmtDate(x.creeLe)}</td>
        <td class="actions-cell"><button class="btn btn-sm btn-primary" data-approuver="${e(x.identifiant)}">✓ Approuver</button><button class="btn btn-sm btn-ghost danger" data-refuser="${e(x.identifiant)}">Refuser</button></td></tr>`).join('')}
      </tbody></table><p class="muted small">Approuver active le compte${attente.some((x) => x.courriel) ? ' et envoie un courriel à l\'enseignant s\'il en a donné un' : ''}. Refuser supprime la demande.</p></div>` : ''}
    <form class="card form-inline" id="fEns"><h2>Ajouter un enseignant</h2>
      <label>Nom<input name="nom" maxlength="60" placeholder="Mme Roy" required></label>
      <label>Identifiant<input name="identifiant" maxlength="20" placeholder="mroy" autocapitalize="off" required></label>
      <label>NIP de départ<input name="pin" inputmode="numeric" maxlength="8" placeholder="4 à 8 chiffres" required></label>
      <button class="btn btn-primary">Ajouter</button>
      <p class="muted small">Transmets l'identifiant et le NIP à l'enseignant : il pourra changer son NIP dans ⚙️ Mon compte. Chaque enseignant ne voit que ses groupes.</p>
    </form>
    <div class="card"><h2>Comptes enseignants</h2>
      ${comptes.length ? `<table class="tbl"><thead><tr><th>Nom</th><th>Identifiant</th><th>Groupes</th><th>Actif</th><th>Nouveau NIP</th><th></th></tr></thead><tbody>
      ${comptes.map((x) => `<tr><td>${e(x.nom)}</td><td><code>${e(x.identifiant)}</code></td><td>${(x.groupes || []).map((g) => e(nomGroupe(g))).join(', ') || '—'}</td>
        <td><label class="switch"><input type="checkbox" data-actif="${e(x.identifiant)}" ${x.actif ? 'checked' : ''}><span>${x.actif ? 'oui' : 'non'}</span></label></td>
        <td><form class="mini-form" data-nip="${e(x.identifiant)}"><input name="pin" inputmode="numeric" maxlength="8" placeholder="NIP"><button class="btn btn-sm btn-ghost">OK</button></form></td>
        <td>${(x.groupes || []).length ? '' : `<button class="btn btn-sm btn-ghost danger" data-suppr="${e(x.identifiant)}">Supprimer</button>`}</td></tr>`).join('')}
      </tbody></table>` : '<p class="muted">Aucun compte enseignant pour l\'instant.</p>'}
    </div>`;
  corps.querySelector('#fEns').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(ev.target));
    try { await apiT('saveTeacher', { nouveau: true, ...d, identifiant: d.identifiant.toLowerCase() }); toast('Compte créé.', 'ok'); charger(); } catch (err) { toast(err.message, 'err'); }
  });
  corps.querySelectorAll('[data-actif]').forEach((cb) => { cb.onchange = async () => { try { await apiT('saveTeacher', { identifiant: cb.dataset.actif, actif: cb.checked }); charger(); } catch (err) { toast(err.message, 'err'); } }; });
  corps.querySelectorAll('form[data-nip]').forEach((f) => f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try { await apiT('saveTeacher', { identifiant: f.dataset.nip, pin: f.pin.value.trim() }); toast('Nouveau NIP enregistré.', 'ok'); f.reset(); } catch (err) { toast(err.message, 'err'); }
  }));
  corps.querySelectorAll('[data-suppr]').forEach((b) => deuxClics(b, async () => { await apiT('deleteTeacher', { identifiant: b.dataset.suppr }); toast('Compte supprimé.', 'ok'); charger(); }));
  corps.querySelectorAll('[data-approuver]').forEach((b) => { b.onclick = async () => { b.disabled = true; try { await apiT('saveTeacher', { identifiant: b.dataset.approuver, actif: true }); toast('Compte approuvé : l\'enseignant peut maintenant se connecter.', 'ok', 4000); charger(); } catch (err) { toast(err.message, 'err'); b.disabled = false; } }; });
  corps.querySelectorAll('[data-refuser]').forEach((b) => deuxClics(b, async () => { await apiT('deleteTeacher', { identifiant: b.dataset.refuser }); toast('Demande refusée.', 'ok'); charger(); }, 'Refuser vraiment?'));
}

/* ---------- ⚙️ Mon compte ---------- */
function ongletCompte() {
  const corps = document.getElementById('corps');
  const lignes = filtrer();
  const admin = T.session.role === 'admin';
  corps.innerHTML = `
    <div class="card"><h2>Exporter les résultats (CSV, compatible Excel)</h2>
      <p class="muted small">L'export suit les filtres de l'onglet 👥 Élèves (actuellement : ${lignes.length} tentative${lignes.length > 1 ? 's' : ''}).</p>
      <div class="actions" style="justify-content:flex-start"><button class="btn btn-primary" id="csvDetail">⬇ CSV détaillé (une ligne par question)</button><button class="btn btn-ghost" id="csvSommaire">⬇ CSV sommaire (une ligne par élève)</button></div>
    </div>
    ${S.LOCAL || enHub() ? (enHub() ? '<p class="mode-local">🔗 Ton NIP se change dans le hub.</p>' : '') : `<form class="card form-inline" id="fMonNip"><h2>Changer mon NIP</h2>
      <label>Nouveau NIP ${admin ? '(10 à 12 chiffres)' : '(4 à 8 chiffres)'}<input name="n1" type="password" inputmode="numeric" maxlength="${admin ? 12 : 8}" required></label>
      <label>Confirme<input name="n2" type="password" inputmode="numeric" maxlength="${admin ? 12 : 8}" required></label>
      <button class="btn btn-primary">Enregistrer</button></form>`}
    ${admin && !S.LOCAL ? `<form class="card form-inline" id="fPurge"><h2>🔒 Conservation des données (Loi 25)</h2>
      <p class="muted small">Efface les réponses détaillées plus anciennes que la durée choisie (la progression des élèves — XP, badges — est conservée). Recommandation : fin de chaque année scolaire, après l'export CSV.</p>
      <label>Effacer les réponses de plus de<select name="mois">${[6, 10, 12, 18, 24, 36].map((m) => `<option value="${m}" ${m === 12 ? 'selected' : ''}>${m} mois</option>`).join('')}</select></label>
      <button class="btn btn-ghost danger" id="btnPurge" type="button">Effacer les anciennes réponses</button></form>` : ''}`;
  corps.querySelector('#csvDetail').onclick = () => exporterDetail(lignes);
  corps.querySelector('#csvSommaire').onclick = () => exporterSommaire(agreger(lignes));
  const f = corps.querySelector('#fMonNip');
  if (f) f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (f.n1.value !== f.n2.value) { toast('Les deux NIP ne sont pas identiques.', 'err'); return; }
    try { await apiT('changePin', { nouveau: f.n1.value }); toast('NIP modifié.', 'ok'); f.reset(); } catch (err) { toast(err.message, 'err'); }
  });
  const bp = corps.querySelector('#btnPurge');
  if (bp) deuxClics(bp, async () => { const r = await apiT('purgeOld', { mois: Number(corps.querySelector('#fPurge').mois.value) }); toast(`${r.supprimees} ancienne(s) réponse(s) effacée(s).`, 'ok', 4000); charger(); }, 'Effacer vraiment?');
}

/* ---------- CSV : point-virgule + BOM pour Excel en français ---------- */
const cell = (v) => {
  let s = String(v ?? '');
  if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[;"\n\r\t]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
function telecharger(nom, rangees) {
  const blob = new Blob(['﻿' + rangees.map((r) => r.map(cell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = h('a', { href: URL.createObjectURL(blob), download: nom });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const jour = () => new Date().toISOString().slice(0, 10);
function exporterDetail(lignes) {
  const res = { 0: 'Échec', 1: 'Réussi (1er essai)', 2: 'Réussi (2e essai)' };
  const titreMission = (id) => (T.missions.find((m) => m.id === id) || {}).titre || id;
  telecharger(`plume-detaille-${jour()}.csv`, [
    ['Date', 'Groupe', 'Élève (code)', 'Module', 'Activité', 'Niveau', 'Question', 'Réponse de l\'élève', 'Réponse attendue', 'Résultat', 'Essais', 'Temps (s)', 'Mode', 'Mission', 'Erreur diagnostiquée'],
    ...lignes.map((a) => [fmtDate(a.date), nomGroupe(a.groupe), a.code, MODULE_BY_ID[a.module]?.titre || a.module, themeLabel(a.module, a.theme), a.niveau,
      String(a.question).replace(/^'/, ''), String(a.reponse).replace(/^'/, ''), String(a.attendu).replace(/^'/, ''), res[a.resultat] ?? a.resultat, a.essais, a.temps, a.mode, a.mission ? titreMission(a.mission) : '', a.erreur && ERREURS[a.erreur] ? ERREURS[a.erreur].nom : ''])]);
}
function exporterSommaire(rangs) {
  const mods = MODULES_FIXES;
  telecharger(`plume-sommaire-${jour()}.csv`, [
    ['Groupe', 'Élève (code)', 'Exercices', 'Réussite (%)', '1er coup (%)', 'Temps moyen (s)', 'Points en difficulté', 'Dernière activité', ...mods.map((m) => `${m.titre} réussite (%)`)],
    ...rangs.map((r) => [nomGroupe(r.groupe), r.code, r.n, pct(r.ok, r.n), pct(r.first, r.n), Math.round(r.temps / r.n), r.faibles.map(etiquetteTheme).join(', '), fmtDate(r.last),
      ...mods.map((m) => { const ts = Object.entries(r.themes).filter(([k]) => k.startsWith(m.id + '/')); const n = ts.reduce((s, [, t]) => s + t.n, 0); return n ? pct(ts.reduce((s, [, t]) => s + t.ok, 0), n) : ''; })])]);
}

/* ---------- Démarrage ---------- */
if (T.session && (T.token || S.LOCAL)) charger(); else vueConnexion();
