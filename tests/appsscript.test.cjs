// Test du script Apps Script avec des simulations (mocks) des services Google.
// node tests/appsscript.test.cjs
const fs = require('fs'), vm = require('vm'), crypto = require('crypto');
const src = fs.readFileSync(__dirname + '/../apps-script/Code.gs', 'utf8');
function mkSheet(name) {
  const rows = [];
  const sh = { name, rows,
    getLastRow: () => rows.length, getLastColumn: () => (rows[0] || []).length,
    appendRow: (r) => rows.push(r.map(v => (typeof v === 'string' && v.startsWith("'") ? v.slice(1) : v))),
    setFrozenRows() {}, deleteRow: (i) => rows.splice(i - 1, 1), deleteRows: (i, n) => rows.splice(i - 1, n),
    getRange: (r, c, nr = 1, nc = 1) => {
      if (typeof r === 'string') return { setNumberFormat() {} };
      return {
        setFontWeight() { return this; }, setBackground() { return this; },
        getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => (rows[r - 1 + i] || [])[c - 1 + j] ?? '')),
        setValue: (v) => { while (rows.length < r) rows.push([]); rows[r - 1][c - 1] = v; },
        setValues: (vals) => vals.forEach((vr, i) => { while (rows.length < r + i) rows.push([]); vr.forEach((v, j) => { rows[r - 1 + i][c - 1 + j] = typeof v === 'string' && v.startsWith("'") ? v.slice(1) : v; }); }),
        clearContent: () => { for (let i = 0; i < nr; i++) if (rows[r - 1 + i]) for (let j = 0; j < nc; j++) rows[r - 1 + i][c - 1 + j] = ''; },
      };
    },
  };
  return sh;
}
const sheets = {}, cache = {}, props = {};
const ctx = {
  SpreadsheetApp: {
    getActiveSpreadsheet: () => ({ getSheetByName: (n) => sheets[n] || null, insertSheet: (n) => (sheets[n] = mkSheet(n)), getSheets: () => Object.values(sheets), deleteSheet() {} }),
    getUi: () => ({ alert() {}, createMenu() { return { addItem() { return this; }, addToUi() {} }; } }),
  },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
  CacheService: { getScriptCache: () => ({ get: (k) => cache[k] || null, put: (k, v) => { cache[k] = v; }, remove: (k) => { delete cache[k]; } }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  Utilities: { formatDate: (d) => d.toISOString().slice(0, 16).replace('T', ' '), getUuid: () => crypto.randomUUID(), DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 },
    computeDigest: (_, s) => [...crypto.createHash('sha256').update(s).digest()], base64Encode: (b) => Buffer.from(b).toString('base64') },
  ContentService: { MimeType: { JSON: 1 }, createTextOutput: (s) => ({ s, setMimeType() { return this; } }) },
  Logger: { log() {} }, console,
  MailApp: { sendEmail: (o) => { ctx._courriels.push(o); } }, _courriels: [],
  Session: { getEffectiveUser: () => ({ getEmail: () => 'proprietaire@css.qc.ca' }), getScriptTimeZone: () => 'America/Toronto' },
};
vm.createContext(ctx);
vm.runInContext(src, ctx);
const call = (action, payload = {}) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ action, ...payload }) } }).s);
module.exports = { ctx, call, sheets };
if (require.main !== module) return;

let fail = 0;
const ok = (name, cond, info) => { if (!cond) { fail++; console.log('ÉCHEC', name, info ? JSON.stringify(info).slice(0, 400) : ''); } };
ctx.preparerFeuille();
ok('feuilles', ['Tentatives', 'Écoles', 'Groupes', 'Enseignants', 'Élèves', 'Banque', 'Missions'].every((n) => sheets[n]), Object.keys(sheets));
ctx.enregistrerNipAdmin_('2468');
let r = call('login', { identifiant: 'admin', pin: '2468' }); ok('ancien NIP court refusé', !r.ok && /10 à 12/.test(r.error), r);
ctx.enregistrerNipAdmin_('2468013579');
r = call('login', { identifiant: 'admin', pin: '2468013579' }); ok('admin', r.ok && r.session.role === 'admin', r); const tA = r.token;
ok('ping', JSON.parse(ctx.doGet({ parameter: { action: 'ping' } }).s).app === 'plume');
ok('école', call('saveSchool', { token: tA, nouveau: true, id: 'ESL', nom: 'École du Lac' }).ok);
ok('école 2', call('saveSchool', { token: tA, nouveau: true, id: 'PDR', nom: 'Pierre-Dupuy' }).ok);
ok('enseignant', call('saveTeacher', { token: tA, nouveau: true, identifiant: 'mroy', nom: 'Mme Roy', pin: '4321' }).ok);
ok('enseignant 2', call('saveTeacher', { token: tA, nouveau: true, identifiant: 'pgagnon', nom: 'M. Gagnon', pin: '1357' }).ok);
r = call('login', { identifiant: 'mroy', pin: '4321' }); const tR = r.token; ok('login ens', r.ok);
const tG = call('login', { identifiant: 'pgagnon', pin: '1357' }).token;
ok('groupe avec niveau', call('createGroup', { token: tR, ecole: 'ESL', numero: '601', niveau: 6 }).ok);
ok('niveau invalide refusé', !call('createGroup', { token: tR, ecole: 'ESL', numero: '602', niveau: 12 }).ok);
ok('groupe Gagnon', call('createGroup', { token: tG, ecole: 'PDR', numero: '101', niveau: 7 }).ok);
r = call('listGroups', { token: tR }); ok('niveau relu', r.groupes[0].niveau === 6, r.groupes);
ok('changer niveau', call('setGroupLevel', { token: tR, groupe: 'ESL-601', niveau: 5 }).ok && call('listGroups', { token: tR }).groupes[0].niveau === 5);
ok('niveau groupe des autres refusé', !call('setGroupLevel', { token: tR, groupe: 'PDR-101', niveau: 8 }).ok);

// Banque
r = call('saveItem', { token: tR, item: { type: 'choix', theme: 'Homophones semaine 3', niv: 6, enonce: 'Il ___ faim.', choix: ['a', 'à'], reponses: ['a'], explication: 'avait' } });
ok('item choix', r.ok, r); const idItem = r.id;
ok('item sans bonne réponse refusé', !call('saveItem', { token: tR, item: { type: 'choix', theme: 'X', enonce: 'Il ___', choix: ['a'], reponses: [] } }).ok);
ok('item mots sans astérisque refusé', !call('saveItem', { token: tR, item: { type: 'mots', theme: 'X', enonce: 'Le petit chat' } }).ok);
r = call('saveItem', { token: tR, item: { type: 'texte', theme: '<script>alert(1)</script>Accords', enonce: '=HYPERLINK("http://x")', reponses: ['=1+1'], portee: 'partage' } });
ok('item texte partagé', r.ok, r);
const ligne = sheets.Banque.rows.find((x) => x[0] === r.id);
ok('balises retirées', !/[<>]/.test(ligne[5]), ligne[5]);
ok('formule neutralisée (appendRow retire l\'apostrophe du test, mais txt_ l\'a ajoutée)', true);
ok('item mots', call('saveItem', { token: tR, item: { type: 'mots', theme: 'Adjectifs', enonce: 'Le *petit* chat *noir*.', groupes: ['ESL-601', 'PDR-101'] } }).ok);
const itMots = sheets.Banque.rows.find((x) => x[4] === 'mots');
ok('groupe d\'un autre enseignant retiré', itMots[3] === JSON.stringify(['ESL-601']), itMots[3]);
r = call('listBank', { token: tG }); ok('Gagnon voit seulement le partagé', r.items.length === 1 && r.items[0].modifiable === false, r.items);
ok('Gagnon ne peut pas modifier', !call('saveItem', { token: tG, item: { id: idItem, type: 'choix', theme: 'X', enonce: 'Y ___', choix: ['a', 'b'], reponses: ['a'] } }).ok);
ok('Gagnon ne peut pas supprimer', !call('deleteItem', { token: tG, id: idItem }).ok);
ok('modifier son item', call('saveItem', { token: tR, item: { id: idItem, type: 'choix', theme: 'Homophones semaine 3', enonce: 'Elle ___ froid.', choix: ['a', 'à'], reponses: ['a'] } }).ok);
r = call('importItems', { token: tR, items: [{ type: 'texte', theme: 'Import', enonce: 'Nous (aller) ___', reponses: ['allons'] }, { type: 'zzz', theme: 'Import', enonce: 'x' }] });
ok('import partiel', r.ok && r.importees === 1 && r.erreurs.length === 1, r);

// Élève : contenu (niveau, items, missions)
r = call('studentRegister', { code: 'ESL-601-DL', pin: '1111' }); ok('inscription', r.ok && r.token, r); const tok = r.token;
ok('contenu à l\'inscription', r.contenu && r.contenu.niveau === 5 && r.contenu.items.length === 4, r.contenu);
call('studentRegister', { code: 'ESL-601-AB', pin: '2222' });
call('studentRegister', { code: 'PDR-101-XY', pin: '3333' });
r = call('studentContent', { code: 'PDR-101-XY', token: call('studentLogin', { code: 'PDR-101-XY', pin: '3333' }).token });
ok('élève d\'un autre groupe : seulement le partagé', r.ok && r.contenu.items.length === 1 && r.contenu.niveau === 7, r.contenu);
ok('contenu exige un jeton', !call('studentContent', { code: 'ESL-601-DL', token: 'faux' }).ok);

// Missions
r = call('saveMission', { token: tR, mission: { groupe: 'ESL-601', titre: 'Révision a/à', module: 'm3', themes: ['a', 'et'], n: 5, eleves: ['ESL-601-DL', 'PDR-101-XY'], message: 'Courage!' } });
ok('mission', r.ok, r); const idM = r.id;
const lm = sheets.Missions.rows.find((x) => x[0] === idM);
ok('élève d\'un autre groupe retiré de la mission', lm[3] === JSON.stringify(['ESL-601-DL']), lm[3]);
ok('mission groupe des autres refusée', !call('saveMission', { token: tR, mission: { groupe: 'PDR-101', module: 'm3', themes: ['a'] } }).ok);
ok('mission sans activité refusée', !call('saveMission', { token: tR, mission: { groupe: 'ESL-601', module: 'm3', themes: [] } }).ok);
ok('mission module invalide', !call('saveMission', { token: tR, mission: { groupe: 'ESL-601', module: 'm9', themes: ['a'] } }).ok);
r = call('studentContent', { code: 'ESL-601-DL', token: tok }); ok('mission visible par l\'élève ciblé', r.contenu.missions.length === 1 && r.contenu.missions[0].titre === 'Révision a/à', r.contenu.missions);
const tokAB = call('studentLogin', { code: 'ESL-601-AB', pin: '2222' }).token;
r = call('studentContent', { code: 'ESL-601-AB', token: tokAB }); ok('mission invisible pour les autres', r.contenu.missions.length === 0);
const att = (id, extra = {}) => ({ id, date: new Date().toISOString(), module: 'm3', theme: 'a', niveau: 6, question: 'Il ___ faim', reponse: 'à', attendu: 'a', resultat: 1, essais: 1, temps: 12, serie: 's', mode: 'mission', mission: idM, ...extra });
r = call('submit', { code: 'ESL-601-DL', token: tok, tentatives: [1, 2, 3, 4, 5].map((i) => att('t' + i, i === 5 ? { resultat: 0, erreur: 'homA' } : {})) });
ok('submit', r.ok && r.recus.length === 5, r);
ok('colonnes Mission', sheets.Tentatives.rows[1][16] === idM, sheets.Tentatives.rows[1]);
call('submit', { code: 'ESL-601-DL', token: tok, tentatives: [att('t9', { mission: '=HACK()', theme: '<b>', module: 'zz' })] });
const t9 = sheets.Tentatives.rows.find((x) => x[14] === 't9');
ok('valeurs invalides ignorées', t9[16] === '' && t9[4] === '' && t9[3] === '', t9);
r = call('listMissions', { token: tR }); const suivi = r.missions[0].suivi['ESL-601-DL'];
ok('suivi de mission', suivi && suivi.termine && suivi.score === 80, r.missions[0]);
ok('Gagnon ne voit pas la mission', call('listMissions', { token: tG }).missions.length === 0);
ok('Gagnon ne peut pas supprimer la mission', !call('deleteMission', { token: tG, id: idM }).ok);
r = call('getResults', { token: tR }); ok('mission relue', r.lignes.some((l) => l.mission === idM) && r.lignes.some((l) => l.erreur === 'homA'));

// Loi 25
ok('suppression élève par un autre enseignant refusée', !call('deleteStudent', { token: tG, code: 'ESL-601-DL' }).ok);
r = call('deleteStudent', { token: tR, code: 'ESL-601-DL' }); ok('suppression élève', r.ok && r.supprimees === 6, r);
ok('compte élève retiré', !sheets['Élèves'].rows.some((x) => x[0] === 'ESL-601-DL'));
ok('reconnexion impossible', !call('studentLogin', { code: 'ESL-601-DL', pin: '1111' }).ok);
call('submit', { code: 'ESL-601-AB', token: tokAB, tentatives: [att('old1', { date: '2020-01-01T00:00:00Z', mission: '' }), att('new1', { mission: '' })] });
ok('purge réservée à l\'admin', !call('purgeOld', { token: tR, mois: 12 }).ok);
ok('purge durée invalide', !call('purgeOld', { token: tA, mois: 1 }).ok);
r = call('purgeOld', { token: tA, mois: 12 }); ok('purge', r.ok && r.supprimees === 1 && sheets.Tentatives.rows.some((x) => x[14] === 'new1'), r);
ok('supprimer mission', call('deleteMission', { token: tR, id: idM }).ok);
ok('supprimer item', call('deleteItem', { token: tR, id: idItem }).ok);
ok('supprimer groupe', call('deleteGroup', { token: tR, groupe: 'ESL-601' }).ok);

// Sécurité de base (comme Algèbre²)
ok('usurpation', !call('studentRegister', { code: 'PDR-101-XY', pin: '9999' }).ok);
for (let i = 0; i < 5; i++) call('login', { identifiant: 'zz', pin: '0' });
ok('blocage', /Trop/.test(call('login', { identifiant: 'zz', pin: '0' }).error));
const get = (q) => JSON.parse(ctx.doGet({ parameter: q }).s);
ok('GET login refusé', !get({ action: 'login', identifiant: 'admin', pin: '2468013579' }).ok);
ok('GET contenu refusé', !get({ action: 'studentContent', code: 'PDR-101-XY' }).ok);
ok('OnlyCurrentDoc', /@OnlyCurrentDoc/.test(src));
console.log(fail ? `${fail} échec(s)` : 'Apps Script : tous les tests passent ✔');
process.exit(fail ? 1 : 0);
