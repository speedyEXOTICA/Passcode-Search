// Schutz gegen Einbetten in fremde Seiten (Clickjacking). GitHub Pages kann dafuer keinen
// Server-Header (frame-ancestors) senden. Das CSS in index.html verbirgt den Inhalt, bis diese
// Pruefung gelaufen ist. Laeuft die Seite in einem Rahmen, versucht sie, sich daraus zu loesen.
// Blockiert der Browser das, bleibt nur ein Link zum Oeffnen in einem eigenen Fenster sichtbar.
(() => {
  let framed;
  try {
    framed = window.self !== window.top;
  } catch {
    framed = true;
  }
  if (!framed) {
    // Nicht eingebettet: Seite sichtbar machen (bis hierher verbirgt das CSS den Inhalt)
    document.documentElement.classList.add('page-ready');
    return;
  }
  try {
    window.top.location.replace(window.location.href);
  } catch {
    // Fremder Rahmen erlaubt das Herausloesen nicht
  }
  document.documentElement.classList.add('is-framed');
  const notice = document.createElement('p');
  notice.className = 'frame-notice';
  const link = document.createElement('a');
  link.href = window.location.href;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Passcode-Scanner in eigenem Fenster öffnen';
  notice.append('Diese Seite läuft eingebettet in einer anderen Seite. ', link);
  document.body.prepend(notice);
})();
const S = 'https://';
const HOST_EDISON = 'edisonrul.ing';
const EDISON_CUTOFF_DATE = '2010-04-01';
const EDISON_FORBIDDEN_PASSCODES = new Set([
  '72989439', '82301904', '79571449', '34124316', '69015963', '40737112', '56570271', '78706415', '34206604', '31560081', '21593977',
  '08131171', '33184167', '34853266', '44910027', '78010363', '03078576', '63519819', '32646477', '69243953', '57953380', '04031928',
  '17375316', '53129443', '44763025', '23557835', '18144506', '85602018', '46411259', '41482598', '83764718', '74191942', '55144522',
  '70828912', '12580477', '45986603', '42829885', '57728570', '17484499', '61740673', '28566710', '83555666', '35316708',
  '18144507', '83764719'
]);
const EDISON_LIMITED_1_PASSCODES = new Set([
  '08124921', '44519536', '70903634', '07902349', '02009101', '85087012', '09596126', '65192027', '40044918', '33396948', '41470137',
  '95503687', '31305911', '92826944', '33508719', '28297833', '04906301', '80344569', '16226786', '33420078', '14878871', '44330098',
  '26202165', '84290642', '41420027', '23205979', '00423585', '98777036', '73580471', '50321796', '07391448', '46052429', '01475311',
  '87910978', '48976825', '72892473', '94886282', '60682203', '45809008', '67723438', '81439173', '77565204', '42703248', '19613556',
  '23171610', '22046459', '37520316', '43040603', '05318639', '02295440', '58577036', '32807846', '73915051', '72302403', '97077563',
  '36468556', '85742772', '62279055', '32723153', '15800838','44095762', '29843091', '27174286', '46652477', '53582587', 
  '64697231', '17078030', '03136426', '03659803', '96782886'
]);
const EDISON_SEMI_LIMITED_2_PASSCODES = new Set([
  '70095154', '15341821', '09411399', '63665875', '37742478', '57774843', '48686504','12538374', '72426662', '91351370', '91623717',
  '75500286', '98494543', '29401950', '51452091', '93016201', '56747793', '80604092',
  '82732705' // Skill Drain (seit Liste vom 1. Maerz 2010 halb-limitiert)
]);
const LOCAL_EDISON_ERRATA_DE = {
  '89312388': 'Einmal pro Spielzug: Zeige 1 Fusionsmonster von deinem Extra Deck vor und lege 1 Fusionsmaterialmonster, dessen Name auf jener Karte ausdrücklich aufgeführt ist, von deinem Deck auf den Friedhof, und falls du dies tust, wird der Name dieser Karte bis zur End Phase derselbe wie der Name jenes Monsters.',
  '47297616': 'Diese Karte kann nicht als Spezialbeschwörung beschworen werden. Solange diese Karte offen auf dem Spielfeld liegt, wird ihre Eigenschaft auch als FINSTERNIS behandelt. Wenn eine Zauber- oder Fallenkarte aktiviert wird oder der Effekt eines Effektmonsters aktiviert wird, wird die Aktivierung annulliert und diese Karte verliert 500 ATK und DEF. Wenn diese Karte zerstört und auf den Friedhof gelegt wird, wähle 1 Monster in deinem Friedhof. Zerstöre dann alle Karten, die du kontrollierst, und beschwöre das gewählte Monster als Spezialbeschwörung.',
  '42940404': 'Wenn diese Karte als Normalbeschwörung beschworen wird, kannst du deiner Hand 1 „Maschinenwesen“-Monster, außer „Maschinenwesen Antriebsrahmen“, von deinem Deck hinzufügen. Einmal pro Spielzug, während deiner Main Phase, kannst du ein Monster vom Typ Maschine, das du kontrollierst, mit dieser Karte als Ausrüstungskarte ausrüsten ODER diese Karte ausklinken und als Spezialbeschwörung in offener Angriffsposition auf deine Spielfeldseite beschwören. (Solange ein Monster durch diesen Effekt ausgerüstet ist, falls das ausgerüstete Monster durch Kampf zerstört würde, wird stattdessen diese Karte zerstört. Ein Monster kann nur mit 1 Union-Monster gleichzeitig ausgerüstet sein.)',
  '20932152': 'Während deiner Main Phase: Du kannst 1 Monster von deiner Hand auf den Friedhof legen und falls du dies tust, beschwöre diese Karte als Spezialbeschwörung von deiner Hand. Du kannst diese Karte an Stelle von 1 beliebigen „Synchron“-Empfänger für eine Synchrobeschwörung verwenden. Diese Karte kann nicht als Synchromaterialmonster verwendet werden, außer für die Synchrobeschwörung eines Monsters, das ein „Synchron“-Monster als Empfänger aufführt.',
  '88264978': 'Du kannst 1 offenes Monster vom Typ Drache, das du kontrollierst, aus dem Spiel entfernen, um diese Karte als Spezialbeschwörung von deiner Hand zu beschwören. Einmal pro Spielzug, während deiner Main Phase, kannst du 1 Monster vom Typ Drache, außer „Rotäugiger finsterer Metalldrache“, als Spezialbeschwörung von deiner Hand oder deinem Friedhof beschwören.',
  '14878871': 'Du kannst diese offene Karte auf den Friedhof legen, um 2 Monster vom Typ Ungeheuer der Stufe 3 oder niedriger als Spezialbeschwörung aus deinem Deck zu beschwören. Diese Monster werden während der End Phase zerstört.',
  '21502796': 'FLIPP: Du kannst 1 Karte auf dem Spielfeld zerstören. Lege die obersten 3 Karten deines Decks auf den Friedhof.',
  '96782886': 'Du kannst 800 LP zahlen und 1 anderes Monster vom Typ Psi als Tribut anbieten; beschwöre 1 Monster vom Typ Psi der Stufe 4 oder niedriger als Spezialbeschwörung von deinem Deck in die offene Angriffsposition.',
  '26202165': 'Wenn diese Karte vom Spielfeld auf den Friedhof gelegt wird, wähle 1 Monster mit 1500 oder weniger ATK aus deinem Deck, zeige es deinem Gegner und füge es deiner Hand hinzu. Mische dein Deck anschließend.',
  '12538374': 'Während deiner Standby Phase, falls sich diese Karte in deinem Friedhof befindet und du keine Zauber-/Fallenkarten kontrollierst: Du kannst diese Karte als Spezialbeschwörung beschwören. Du darfst keinen offenen „Baumfrosch“ kontrollieren, um diesen Effekt zu aktivieren und aufzulösen.',
  '07391448': '1 Empfänger- + 1 oder mehr Nicht-Empfänger-Monster\nWenn diese Karte ein Monster deines Gegners durch Kampf zerstört und auf den Friedhof legt, kannst du das Monster als Spezialbeschwörung in offener Verteidigungsposition auf deine Spielfeldseite beschwören.',
  '50321796': '1 Empfänger- + 1 oder mehr Nicht-Empfänger-Monster\nDu kannst eine beliebige Anzahl Karten auf den Friedhof abwerfen, um dieselbe Anzahl Karten vom Spielfeld auf die Hand zurückzugeben.',
  '71645242': 'Falls ein oder mehr Monster als Normal- oder Spezialbeschwörung beschworen werden, außer durch den Effekt von „Schwarzer Garten“: Halbiere ihre ATK, zusätzlich beschwört der Beherrscher der Monster 1 „Rosen-Spielmarke“ (Typ Pflanze/FINSTERNIS/Stufe 2/ATK 800/DEF 800) als Spezialbeschwörung in die Angriffsposition auf die Spielfeldseite seines Gegners. (Diese ATK-Verringerung bleibt dauerhaft, selbst falls diese Karte das Spielfeld verlässt.) Du kannst diese Karte und alle Monster vom Typ Pflanze auf dem Spielfeld zerstören; wähle 1 Monster in deinem Friedhof mit ATK in Höhe der Summe der ATK aller jener zerstörten Monster und beschwöre das gewählte Ziel als Spezialbeschwörung.',
  '87910978': 'Zahle 800 Life Points, um 1 offenes Monster zu wählen, das dein Gegner kontrolliert. Übernimm bis zur End Phase die Kontrolle über das gewählte Monster.',
  '77565204': 'Lege Fusionsmaterialmonster, die auf einer Fusionsmonsterkarte aufgeführt sind, von deinem Deck auf den Friedhof und wähle das 1 Fusionsmonster aus deinem Extra Deck. Beschwöre es als Spezialbeschwörung während deiner 2. Standby Phase nach Aktivierung dieser Karte. (Diese Spezialbeschwörung wird als Fusionsbeschwörung behandelt.) Wenn diese Karte vom Spielfeld entfernt wird, zerstöre das Monster. Wenn das Monster zerstört wird, zerstöre diese Karte.',
  '80921533': 'Beide Spieler können Monster als Normalbeschwörung beschwören oder setzen, ohne Tribut(e) anzubieten, indem sie 1000 Life Points x der Anzahl der Monster zahlen, die dafür als Tribut angeboten werden müssten.',
  '47355498': 'Alle „Grabwächter“-Monster erhalten 500 ATK und DEF. Karten im Friedhof eines beliebigen Spielers können nicht aus dem Spiel entfernt werden. Annulliere die Effekte von Zauber-, Fallen- und Effektmonsterkarten, die eine oder mehr Karten im Friedhof als Ziel bestimmen oder die im Friedhof aktiviert werden.',
  '68005187': 'Wähle 1 Monster, das dein Gegner kontrolliert; falls du in diesem Spielzug ein Monster als Tribut anbietest, kannst du jenes gewählte Ziel als Tribut anbieten, als ob du es kontrollieren würdest. Du kannst in dem Spielzug, in dem du diese Karte aktivierst, deine Battle Phase nicht durchführen.',
  '80604091': 'Während deiner Main Phase oder der Battle Phase deines Gegners: Du kannst 500 LP zahlen; während der Auflösung dieses Effekts, beschwöre 1 Monster als Normalbeschwörung / setze es.',
  '80604092': 'Während deiner Main Phase oder der Battle Phase deines Gegners: Du kannst 500 LP zahlen; während der Auflösung dieses Effekts, beschwöre 1 Monster als Normalbeschwörung / setze es.',
  // Weitere funktionale Errata laut https://www.edisonformat.com/functional-errata.html
  // (deutsche Übersetzung der dort genannten Edison-Texte, keine offiziellen deutschen Drucke)
  '25862681': '1 Empfänger- + 1 oder mehr Nicht-Empfänger-Monster\nEinmal pro Spielzug kannst du 1 Monster der Stufe 4 oder niedriger als Spezialbeschwörung von deiner Hand beschwören. Du kannst in dem Spielzug, in dem du diesen Effekt aktivierst, deine Battle Phase nicht durchführen. Einmal pro Spielzug kannst du 1 Spielfeldzauberkarte zerstören. Falls du dies tust, erhältst du 1000 Life Points und kannst deiner Hand 1 Spielfeldzauberkarte von deinem Deck hinzufügen.',
  '29071332': '1 Empfänger- + 1 oder mehr Nicht-Empfänger-Monster\nEinmal pro Spielzug kannst du ein Monster mit dieser Karte ausrüsten ODER diese Karte ausklinken und als Spezialbeschwörung in offener Angriffsposition beschwören. Solange ein Monster durch diesen Effekt ausgerüstet ist, erhält es 1000 ATK. Wenn das ausgerüstete Monster ein Monster durch Kampf zerstört und auf den Friedhof legt, füge deinem Gegner Schaden in Höhe der ATK des zerstörten Monsters zu.',
  '95727991': 'Du kannst 1 Monster als Tribut anbieten, um deinem Gegner Schaden in Höhe der Hälfte der ATK jenes Monsters zuzufügen.',
  '03370104': 'Solange diese Karte offen in Angriffsposition liegt, annulliere die Effekte aller Zauber- oder Fallenkarten, die 1 Monster vom Typ Maschine, das du kontrollierst, als Ziel bestimmen. Wenn diese offene Karte angreift oder angegriffen wird und durch Kampf zerstört und auf den Friedhof gelegt wird, kannst du 1 Karte ziehen.',
  '48092532': 'Wenn diese Karte aus dem Spiel entfernt wird, während sie offen auf deiner Spielfeldseite liegt, beschwöre sie während der End Phase als Spezialbeschwörung.',
  '88643579': '1 Empfänger- + 1 oder mehr FINSTERNIS Nicht-Empfänger-Monster\nEinmal pro Spielzug kannst du diese Karte 500 ATK und DEF verlieren lassen und 1 Monster, das dein Gegner kontrolliert, auf den Friedhof legen.',
  '80168720': 'Wirf 2 Karten aus deiner Hand ab. Wähle 1 offenes Monster und drehe es in die verdeckte Position, aber ändere nicht seine Kampfposition.',
  '76263644': '„Schicksals-HELD - Plasma“ + „Schicksals-HELD - Dogma“\nEine Fusionsbeschwörung dieses Monsters kann nur mit den oben aufgeführten Fusionsmaterialmonstern durchgeführt werden. Einmal pro Spielzug kannst du 1 Monster, das dein Gegner kontrolliert, zerstören und deinem Gegner Schaden in Höhe seiner ATK zufügen. Falls du diesen Effekt aktivierst, kannst du in diesem Spielzug deine Battle Phase nicht durchführen. Während deiner Standby Phase, falls sich diese Karte in deinem Friedhof befindet, kannst du 1 „Schicksals-HELD“-Karte in deinem Friedhof aus dem Spiel entfernen, um diese Karte als Spezialbeschwörung zu beschwören.',
  '34471458': 'Die ATK und DEF dieser Karte entsprechen ihrer Stufe x 200. Während jeder deiner Standby Phasen erhöhe die Stufe dieser Karte um 1 (maximal 12). Wenn diese Karte durch einen Karteneffekt vom Spielfeld entfernt wird, kannst du 1 „Schicksalsdame“-Monster als Spezialbeschwörung von deinem Deck beschwören.',
  '44364207': 'Solange sich diese Karte in Angriffsposition befindet, können offene Monster vom Typ Maschine mit 1200 oder weniger ATK, die du kontrollierst, nicht durch die Effekte von Fallenkarten zerstört werden. Wenn diese offene Karte durch Kampf zerstört und auf den Friedhof gelegt wird, kannst du deiner Hand 1 LICHT Monster vom Typ Maschine der Stufe 4 von deinem Deck hinzufügen.',
  '25132288': '1 Empfänger- + 1 oder mehr LICHT Nicht-Empfänger-Monster\nWenn dieses Monster kämpft, kannst du den Effekt dieser Karte bei der Angriffsdeklaration aktivieren. Falls du dies tust, verliert diese Karte (dauerhaft) 500 ATK und DEF, und das Monster, gegen das sie kämpft, verliert bis zur End Phase 1500 ATK und DEF.',
  '95503687': 'Einmal pro Spielzug kannst du 1 Karte abwerfen, um 1 „Lichtverpflichtet“-Monster der Stufe 4 oder niedriger als Spezialbeschwörung von deinem Friedhof zu beschwören. Während jeder deiner End Phasen lege die obersten 3 Karten deines Decks auf den Friedhof.',
  '45247637': 'Entferne 1 Monster vom Typ Pflanze in deinem Friedhof aus dem Spiel und rüste ein Monster, das dein Gegner kontrolliert, mit dieser Karte aus. Übernimm die Kontrolle über das ausgerüstete Monster. Während deiner End Phase gib die Kontrolle über das ausgerüstete Monster an deinen Gegner. Während deiner Standby Phase übernimm die Kontrolle über das ausgerüstete Monster.',
  '69279219': 'Aktiviere diese Karte nur, indem du 1500 Life Points zahlst, wenn dein Gegner eine Karte mit einem Effekt aktiviert, der 1 oder mehr Monster auf dem Spielfeld zerstören würde. Annulliere die Aktivierung jener Karte und zerstöre sie.',
  '41006930': 'Du kannst 2 FINSTERNIS Monster in deinem Friedhof aus dem Spiel entfernen, um diese Karte bis zur End Phase dieses Spielzugs aus dem Spiel zu entfernen. Du kannst diesen Effekt während des Spielzugs jedes Spielers verwenden. Du kannst diesen Effekt nur einmal pro Spielzug verwenden.',
  '40473581': 'Diese Karte kann nicht als Spezialbeschwörung beschworen werden. Diese Karte kehrt während der End Phase des Spielzugs, in dem sie als Normalbeschwörung beschworen oder aufgedeckt wurde, auf die Hand ihres Besitzers zurück. Der Kampfschaden, den diese Karte den Life Points deines Gegners zufügt, wird halbiert.',
  '09126351': 'Du kannst 1 WASSER Monster abwerfen, um diese Karte als Spezialbeschwörung von deiner Hand zu beschwören. Wenn diese Karte beschworen wird, kannst du 1 WASSER Monster vom Typ Aqua der Stufe 2 oder niedriger von deinem Deck oder von deiner Spielfeldseite wählen und auf den Friedhof legen. Einmal pro Spielzug kannst du 1 Monster, das du kontrollierst, auf die Hand zurückgeben, um in diesem Spielzug zusätzlich zu deiner Normalbeschwörung oder deinem Setzen 1 „Frosch“-Monster, außer „Austauschfrosch“ oder „Frog the Jam“, als Normalbeschwörung zu beschwören.',
  '94634433': 'Aktiviere diese Karte nur während der Battle Phase. Beschwöre 1 Synchromonster als Synchrobeschwörung. (Lege die passenden Synchromaterialmonster auf den Friedhof.)'
};
// Edison-Hinweise, die fuer ganze Kartengruppen gelten (ebenfalls laut edisonformat.com)
const EDISON_GROUP_NOTES_DE = {
  union: 'Edison-Regel für Union-Monster: Ein Monster kann nur mit 1 Union-Monster gleichzeitig ausgerüstet sein. Falls das ausgerüstete Monster zerstört würde, wird stattdessen diese Karte zerstört.',
  spirit: 'Edison-Ruling für Spirit-Monster: Die Rückkehr auf die Hand in der End Phase ist ein Pflichteffekt. Wird er annulliert (z. B. durch „Drache des Lichts und der Finsternis“), aktiviert er erneut, bis er aufgelöst werden kann – auch unter „Kräfte rauben“.',
  lightsworn: 'Edison-Ruling: Das Ablegen der obersten Karten in der End Phase hat keine „Einmal pro Spielzug“-Beschränkung. Wird der Effekt annulliert (z. B. durch „Drache des Lichts und der Finsternis“), aktiviert er erneut, bis er aufgelöst werden kann – auch unter „Kräfte rauben“.'
};
function getEdisonGroupNote(cardEn, cardDe) {
  const type = String(cardEn && cardEn.type || '');
  const name = String(cardEn && cardEn.name || '');
  const text = String(cardDe && cardDe.desc || '');
  if (/union/i.test(type)) return EDISON_GROUP_NOTES_DE.union;
  if (/spirit/i.test(type)) return EDISON_GROUP_NOTES_DE.spirit;
  if (/monster/i.test(type) && (/lightsworn/i.test(name) || name === 'Judgment Dragon') && text.includes('End Phase')) {
    return EDISON_GROUP_NOTES_DE.lightsworn;
  }
  return '';
}
const video = document.getElementById('webcam');
const videoWrapper = document.querySelector('.video-wrapper');
const focusRing = document.getElementById('focusRing');
const scanBox = document.querySelector('.scan-box');
let focusRingTimer = null;
const canvas = document.getElementById('cropCanvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const ocrBrightness = Uint8ClampedArray.from({ length: 256 }, (_, gray) => {
  // Kontrast 1.3 und Helligkeit 1.12 selbst rechnen (ctx.filter fehlt in Safari)
  const contrasted = Math.min(255, Math.max(0, (gray - 127.5) * 1.3 + 127.5));
  const brightened = Math.min(255, contrasted * 1.12);
  return 255 * (brightened / 255) ** 0.75;
});
const statusEl = document.getElementById('status');
// Zeitmessung nur mit ?debug=1 in der Adresse sichtbar
const DEBUG_TIMING = new URLSearchParams(location.search).get('debug') === '1';
const timing = { attempts: 0, hitAttempts: 0, startTs: 0, ocrMs: 0, cardMs: 0, imgMs: null, totalMs: 0 };
let timingEl = null;
if (DEBUG_TIMING) {
  timingEl = document.createElement('div');
  timingEl.id = 'timingDebug';
  timingEl.style.cssText = 'margin-top:6px;font:12px/1.4 monospace;color:#94a3b8;white-space:pre-wrap';
  statusEl.insertAdjacentElement('afterend', timingEl);
}
function renderTiming() {
  if (!timingEl) return;
  timingEl.textContent = 'Versuche bis Treffer: ' + timing.hitAttempts +
    '\nOCR letzter Durchgang: ' + timing.ocrMs + ' ms' +
    '\nKarte prüfen+anzeigen: ' + timing.cardMs + ' ms' +
    '\nKartenbild geladen: ' + (timing.imgMs === null ? '…' : timing.imgMs + ' ms') +
    '\nGesamt Scan→Treffer: ' + timing.totalMs + ' ms';
}
const ocrPreview = document.getElementById('ocrPreview');
const compactLayoutQuery = window.matchMedia('(max-width: 600px), (max-height: 500px) and (pointer: coarse)');
const syncOcrPreview = () => { ocrPreview.open = !compactLayoutQuery.matches; };
syncOcrPreview();
if (compactLayoutQuery.addEventListener) {
  compactLayoutQuery.addEventListener('change', syncOcrPreview);
} else if (compactLayoutQuery.addListener) {
  compactLayoutQuery.addListener(syncOcrPreview);
}
const cardResultEl = document.getElementById('cardResult');
const resultPanelEl = document.getElementById('resultPanel');
function syncCardResultVisibility() {
  const isEmpty = cardResultEl.children.length === 0;
  cardResultEl.hidden = isEmpty;
  if (resultPanelEl) {
    resultPanelEl.hidden = isEmpty;
  }
}
const initialIntroNode = cardResultEl.querySelector('.result-intro')?.cloneNode(true) || null;
syncCardResultVisibility();
const suggestionsBox = document.getElementById('suggestionsBox');
const btnStart = document.getElementById('btnStart');
const btnLight = document.getElementById('btnLight');
const manualInput = document.getElementById('manualQuery');
const autoRedirectCheckbox = document.getElementById('autoRedirect');
const screenLightOverlay = document.getElementById('screenLightOverlay');
let worker = null;
let ocrInitialization = null;
let ocrShowStatus = false;
let isScanning = false;
let autoScanTimeout = null;
let autoScanEnabled = false;
let cameraSessionId = 0;
let hardwareTorchSupported = false;
const AUTO_SCAN_PAUSE_MS = 10;
const OCR_TARGET_HEIGHT = 150;   // Pixelhoehe des Scan-Ausschnitts fuer die OCR
const VOTE_WINDOW = 6;           // letzte Durchgaenge, die zaehlen
const VOTES_NEEDED = 2;          // so oft muss derselbe Passcode gelesen werden
let recentReads = [];
const MAX_OCR_ERRORS = 3;
let ocrErrorCount = 0;
function checkSecureCameraContext() {
  return window.location.protocol !== 'file:' && Boolean(window.isSecureContext);
}
let lastFoundCode = '';
let activeCardRequestId = 0;
function hasLiveCameraTrack() {
  const stream = video?.srcObject;
  return Boolean(stream && typeof stream.getVideoTracks === 'function' &&
    stream.getVideoTracks().some(track => track.readyState === 'live'));
}
let liveSearchTimer = null;
let currentSuggestions = [];
let activeSuggestionIndex = -1;
// Tesseract.js, WASM-Kern und Sprachdaten liegen lokal im Ordner data/ocr-offline.
// Alle Pfade gelten relativ zur Seite (index.html), nicht zu dieser Skriptdatei.
const OCR_ASSET_PATH = 'data/ocr-offline';
const OCR_LOAD_STALL_MS = 90000;  // max. Zeit ohne Ladefortschritt
const OCR_LOAD_MAX_MS = 300000;   // absolute Obergrenze fuer das erste Laden
function loadTesseractScript() {
  if (window.Tesseract) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const sc = document.createElement('script');
    sc.src = OCR_ASSET_PATH + '/tesseract.min.js';
    sc.onload = resolve;
    sc.onerror = () => {
      sc.remove();
      reject(new Error('OCR-Dateien nicht gefunden – der Ordner „' + OCR_ASSET_PATH + '“ fehlt auf dem Server.'));
    };
    document.head.appendChild(sc);
  });
}
// Gleiche Regel wie edisonrul.ing: Akzente weg, Satzzeichen (. / & ' " usw.) ersatzlos
// entfernen, Leerzeichen und Bindestriche zu einem Bindestrich zusammenfassen.
// Beispiele: "D.D. Crow" -> dd-crow, "Destiny HERO - Malicious" -> destiny-hero-malicious
function getSlugAndFolder(englishCardName) {
  const slug = String(englishCardName || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const firstChar = slug.charAt(0);
  const folder = /[0-9]/.test(firstChar) ? '0-9' : firstChar;
  return { folder, slug };
}
// Karten ohne eigene Rulings-Seite (in edison-cards.json mit "nr":1 markiert)
// fuehren zur Buchstaben-Uebersicht statt auf eine nicht vorhandene Seite.
function buildEdisonRulingUrl(englishCardName, hasOwnPage = true) {
  const { folder, slug } = getSlugAndFolder(englishCardName);
  return S + HOST_EDISON + '/cards/' + folder + (hasOwnPage ? '/' + slug : '') + '.html';
}
function getEdisonAllowedCount(passcode) {
  const paddedCode = String(passcode || '').padStart(8, '0');
  if (EDISON_LIMITED_1_PASSCODES.has(paddedCode)) {
    return {
      maxCopies: 1,
      badgeText: 'LIMITIERT: 1X IM DECK (EDISON)',
      badgeClass: 'badge-limited'
    };
  }
  if (EDISON_SEMI_LIMITED_2_PASSCODES.has(paddedCode)) {
    return {
      maxCopies: 2,
      badgeText: 'HALB-LIMITIERT: 2X IM DECK (EDISON)',
      badgeClass: 'badge-limited'
    };
  }
  return {
    maxCopies: 3,
    badgeText: 'ERLAUBT: BIS ZU 3X IM DECK (EDISON)',
    badgeClass: 'badge-legal'
  };
}
function getRelatedPasscodes(card, paddedCode) {
  const codes = new Set([paddedCode]);
  if (card.id) codes.add(String(card.id).padStart(8, '0'));
  if (Array.isArray(card.card_images)) {
    card.card_images.forEach(img => {
      if (img && img.id) codes.add(String(img.id).padStart(8, '0'));
    });
  }
  return [...codes];
}
// Reine Pruefung: nutzt nur id, card_images, type und misc_info[0].tcg_date.
// Namen, Texte und Bilder dienen ausschliesslich der Anzeige.
function isCardInEdisonPool(card, passcode = null) {
  if (!card || typeof card !== 'object') {
    return {
      legal: false,
      reason: 'Kartendaten nicht im Edison-Pool vorhanden.'
    };
  }
  const paddedCode = String(passcode || card.id || '').padStart(8, '0');
  // Hauptpasscode und alle Alternativ-Artworks pruefen, die strengste Regel gilt
  const relatedCodes = getRelatedPasscodes(card, paddedCode);
  const cardType = (card.type || '').toLowerCase();
  if (
    cardType.includes('xyz') ||
    cardType.includes('pendulum') ||
    cardType.includes('link') ||
    cardType.includes('skill')
  ) {
    return {
      legal: false,
      reason: 'Kartentyp („' + card.type + '“) existierte im Edison-Format (April 2010) noch nicht.'
    };
  }
  // In edison-cards.json mit "nx" markiert: trotz Datum nicht im Edison-Pool
  // (z. B. erst spaeter im TCG erschienen oder keine offizielle Turnierkarte)
  if (card.edisonExcludedReason) {
    return {
      legal: false,
      reason: card.edisonExcludedReason
    };
  }
  if (relatedCodes.some(code => EDISON_FORBIDDEN_PASSCODES.has(code))) {
    return {
      legal: false,
      reason: 'Diese Karte war auf der EDISON-Banlist verboten.'
    };
  }
  const misc = Array.isArray(card.misc_info) ? card.misc_info[0] : null;
  if (misc) {
    if (!misc.tcg_date) {
      return {
        legal: false,
        reason: 'Kein TCG-Veröffentlichungsdatum vorhanden (OCG-Only / nicht im Edison-Format spielbar).'
      };
    }
    if (misc.tcg_date > EDISON_CUTOFF_DATE) {
      return {
        legal: false,
        reason: 'Die Karte erschien im TCG erst am ' + misc.tcg_date + ' (nach dem Edison-Format 2010).'
      };
    }
  }
  const allowance = relatedCodes
    .map(getEdisonAllowedCount)
    .reduce((strictest, current) => (current.maxCopies < strictest.maxCopies ? current : strictest));
  return {
    legal: true,
    tcgDate: misc ? misc.tcg_date : 'Vor April 2010',
    maxCopies: allowance.maxCopies,
    badgeText: allowance.badgeText,
    badgeClass: allowance.badgeClass
  };
}
// Errata ueber Haupt-Passcode und alle Alternativ-Artworks suchen, damit auch ein
// gescanntes Alternativ-Artwork (z. B. Rettungskatze 14878872) den Edison-Text bekommt.
function resolveErrata(cardEn, paddedCode, cardDe = null) {
  const relatedCodes = cardEn ? getRelatedPasscodes(cardEn, paddedCode) : [paddedCode];
  const errataCode = relatedCodes.find(code => LOCAL_EDISON_ERRATA_DE[code]);
  if (errataCode) return { germanText: LOCAL_EDISON_ERRATA_DE[errataCode], source: 'ERRATA' };
  if (cardDe && cardDe.desc) {
    return { germanText: cardDe.desc, source: 'Kartendatei', note: getEdisonGroupNote(cardEn, cardDe) };
  }
  return null;
}
// Nur diese Ladeschritte werden (auf Deutsch) angezeigt; alle anderen Meldungen von Tesseract werden ignoriert
const OCR_LOAD_STATUS_DE = {
  'loading tesseract core': 'Lade OCR-Kern…',
  'initializing tesseract': 'Starte OCR…',
  'loading language traineddata': 'Lade OCR-Sprachdaten…',
  'initializing api': 'Initialisiere OCR…'
};
function initOCR(showStatus = true) {
  if (showStatus) ocrShowStatus = true;
  if (worker) return Promise.resolve();
  if (ocrInitialization) {
    if (ocrShowStatus) statusEl.textContent = 'Lade OCR-Bibliothek…';
    return ocrInitialization;
  }
  if (ocrShowStatus) statusEl.textContent = 'Lade OCR-Bibliothek…';
  ocrInitialization = (async () => {
    await loadTesseractScript();
    const assetBase = new URL(OCR_ASSET_PATH, document.baseURI).href;
    let abandoned = false;
    let loadFinished = false;
    // Abbruch nur, wenn das Laden haengt: jede Fortschrittsmeldung setzt den Zaehler zurueck.
    // Grosszuegig bemessen, weil eine einzelne Datei (OCR-Kern, ca. 4 MB) bei schwachem
    // Mobilnetz ohne Zwischenmeldung laden kann. Zusaetzlich gibt es eine feste Obergrenze.
    let stallTimer;
    let hardTimer;
    let rejectTimeout = () => {};
    const armStallTimer = () => {
      clearTimeout(stallTimer);
      stallTimer = setTimeout(() => rejectTimeout(new Error('OCR-Dateien laden nicht weiter (Netz zu langsam oder unterbrochen).')), OCR_LOAD_STALL_MS);
    };
    const workerPromise = Tesseract.createWorker('eng', 1, {
      workerPath: assetBase + '/worker.min.js',
      workerBlobURL: false,
      corePath: assetBase,
      langPath: assetBase,
      cacheMethod: 'write',
      logger: message => {
        if (!loadFinished) armStallTimer();
        if (!ocrShowStatus || !message.status) return;
        const text = OCR_LOAD_STATUS_DE[message.status];
        if (!text) return;
        const showPercent = message.status === 'loading language traineddata'
          && Number.isFinite(message.progress) && message.progress < 1;
        statusEl.textContent = text + (showPercent ? ' (' + Math.round(message.progress * 100) + '%)' : '');
      }
    }).then(createdWorker => {
      if (abandoned) {
        createdWorker.terminate();
        throw new Error('OCR-Worker wurde nach Zeitüberschreitung beendet.');
      }
      return createdWorker;
    });
    workerPromise.catch(() => {}); // spaete Fehler eines aufgegebenen Versuchs nicht als unbehandelt melden
    let newWorker;
    try {
      newWorker = await Promise.race([
        workerPromise,
        new Promise((_, reject) => {
          rejectTimeout = reject;
          armStallTimer();
          hardTimer = setTimeout(() => reject(new Error('Zeitüberschreitung beim Laden der OCR-Dateien.')), OCR_LOAD_MAX_MS);
        })
      ]);
    } catch (error) {
      abandoned = true;
      throw error;
    } finally {
      loadFinished = true;
      clearTimeout(stallTimer);
      clearTimeout(hardTimer);
    }
    try {
      await newWorker.setParameters({ tessedit_char_whitelist: '0123456789', tessedit_pageseg_mode: '7' });
      worker = newWorker;
      if (ocrShowStatus) statusEl.textContent = 'Bereit! Halte den 8-stelligen Passcode in den grünen Rahmen.';
      ocrShowStatus = false; // nach dem Laden meldet der OCR-Logger nichts mehr in die Statuszeile
    } catch (error) {
      await newWorker.terminate();
      throw error;
    }
  })().catch(error => {
    ocrInitialization = null;
    throw error;
  });
  return ocrInitialization;
}
function setLightState(isOn, useScreenFallback = false) {
  btnLight.setAttribute('aria-pressed', String(isOn));
  if (useScreenFallback) {
    screenLightOverlay.hidden = !isOn;
    btnLight.textContent = isOn ? 'Aufheller Aus' : 'Display-Aufheller';
  } else {
    screenLightOverlay.hidden = true;
    btnLight.textContent = isOn ? 'Licht Ausschalten' : 'Licht Einschalten';
  }
}
function supportsHardwareTorch(track) {
  if (!track || typeof track.getCapabilities !== 'function') return false;
  try {
    const caps = track.getCapabilities();
    return Boolean(caps && 'torch' in caps && caps.torch);
  } catch {
    return false;
  }
}
const INITIAL_CAMERA_ZOOM_TARGET = 2.2;
const isIOSWebKit = (
  /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
);
let cameraFocusSupported = false;
let cameraZoomSupported = false;
// iOS-Hauptversion (z. B. 15) oder 0, wenn kein iOS erkannt wird
function getIOSMajorVersion() {
  if (!isIOSWebKit) return 0;
  const m = navigator.userAgent.match(/(?:iPhone|CPU) OS (\d+)_/) || navigator.userAgent.match(/Version\/(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}
const IOS_TOO_OLD_FOR_OCR = (() => { const v = getIOSMajorVersion(); return v > 0 && v < 16; })();
const IOS_TOO_OLD_MESSAGE = 'Die Texterkennung braucht iOS 16 oder neuer. Bitte iOS aktualisieren – die Suche per Name oder Passcode funktioniert trotzdem.';

// Bildschirm waehrend des Scannens anlassen (Wake Lock, falls vom Browser unterstuetzt)
let screenWakeLock = null;
async function requestScreenWakeLock() {
  if (!('wakeLock' in navigator) || screenWakeLock) return;
  try {
    screenWakeLock = await navigator.wakeLock.request('screen');
    screenWakeLock.addEventListener('release', () => { screenWakeLock = null; }, { once: true });
  } catch {
    screenWakeLock = null;
  }
}
function releaseScreenWakeLock() {
  const lock = screenWakeLock;
  screenWakeLock = null;
  if (lock) lock.release().catch(() => {});
}

function getTrackCapabilitiesSafe(track) {
  if (!track || typeof track.getCapabilities !== 'function') return null;
  try {
    return track.getCapabilities() || null;
  } catch {
    return null;
  }
}

async function applyInitialZoomIfSupported(track) {
  cameraZoomSupported = false;
  if (!track || typeof track.applyConstraints !== 'function') {
    return false;
  }
  const caps = getTrackCapabilitiesSafe(track);
  if (!caps || typeof caps.zoom !== 'object' || caps.zoom === null) {
    return false;
  }
  const minZoom = typeof caps.zoom.min === 'number' ? caps.zoom.min : 1;
  const maxZoom = typeof caps.zoom.max === 'number' ? caps.zoom.max : minZoom;
  if (!(maxZoom > minZoom)) {
    return false;
  }
  const desiredZoom = Math.min(maxZoom, Math.max(minZoom, INITIAL_CAMERA_ZOOM_TARGET));
  const step = typeof caps.zoom.step === 'number' && caps.zoom.step > 0 ? caps.zoom.step : 0;
  const steppedZoom = step > 0
    ? Math.min(maxZoom, Math.max(minZoom, minZoom + Math.round((desiredZoom - minZoom) / step) * step))
    : desiredZoom;
  if (steppedZoom > minZoom) {
    try {
      await track.applyConstraints({ advanced: [{ zoom: steppedZoom }] });
      cameraZoomSupported = true;
      return true;
    } catch {
      cameraZoomSupported = false;
      return false;
    }
  }
  cameraZoomSupported = true;
  return true;
}

function applyContinuousFocusIfSupported(track) {
  cameraFocusSupported = false;
  if (!track || typeof track.applyConstraints !== 'function') {
    return false;
  }
  const caps = getTrackCapabilitiesSafe(track);
  if (!caps || !Array.isArray(caps.focusMode)) {
    return false;
  }
  cameraFocusSupported = caps.focusMode.includes('continuous') || caps.focusMode.includes('single-shot');
  if (caps.focusMode.includes('continuous')) {
    try {
      Promise.resolve(track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] })).catch(() => {});
    } catch {
      // Ignore if WebKit rejects initial continuous focus constraint.
    }
  }
  return cameraFocusSupported;
}
function waitForNextPaintFrame() {
  return new Promise(resolve => {
    requestAnimationFrame(() => {
      requestAnimationFrame(resolve);
    });
  });
}
async function waitForVideoFrameReady(videoEl, timeoutMs = 5000) {
  if (videoEl.videoWidth > 0 && videoEl.videoHeight > 0 && videoEl.readyState >= 2) {
    if (typeof videoEl.requestVideoFrameCallback === 'function') {
      await new Promise(resolve => {
        let done = false;
        const finish = () => {
          if (!done) {
            done = true;
            resolve();
          }
        };
        const timer = setTimeout(finish, 80);
        videoEl.requestVideoFrameCallback(() => {
          clearTimeout(timer);
          finish();
        });
      });
    }
    await waitForNextPaintFrame();
    return;
  }
  await new Promise((resolve, reject) => {
    let settled = false;
    const cleanup = () => {
      videoEl.removeEventListener('loadedmetadata', checkReady);
      videoEl.removeEventListener('loadeddata', checkReady);
      videoEl.removeEventListener('canplay', checkReady);
      clearTimeout(timeout);
    };
    const checkReady = () => {
      if (settled) return;
      if (videoEl.videoWidth > 0 && videoEl.videoHeight > 0 && videoEl.readyState >= 2) {
        settled = true;
        cleanup();
        resolve();
      }
    };
    const timeout = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Kamerabild wurde nicht rechtzeitig bereit.'));
    }, timeoutMs);
    videoEl.addEventListener('loadedmetadata', checkReady);
    videoEl.addEventListener('loadeddata', checkReady);
    videoEl.addEventListener('canplay', checkReady);
    checkReady();
  });
  await waitForNextPaintFrame();
}
async function requestCameraStreamWithFallback() {
  const constraintProfiles = [
    { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
    { video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 }, height: { ideal: 480 } }, audio: false },
    { video: { facingMode: 'environment' }, audio: false },
    { video: true, audio: false }
  ];
  let lastError;
  for (const constraints of constraintProfiles) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (err) {
      lastError = err;
      if (err?.name === 'NotAllowedError' || err?.name === 'SecurityError') {
        throw err;
      }
    }
  }
  throw lastError || new Error('Kamera konnte nicht gestartet werden.');
}
function scrollPageToTopOnCameraStart() {
  if (window.scrollY <= 0) return;
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  } catch {
    window.scrollTo(0, 0);
  }
}
btnStart.addEventListener('pointerdown', () => {
  // Auf zu altem iOS laeuft die Texterkennung nicht: dann auch nichts vorladen
  if (!video.srcObject && !worker && !IOS_TOO_OLD_FOR_OCR) {
    initOCR(false).catch(() => {});
  }
});
function resetCardResultView() {
  activeCardRequestId++;
  clearTimeout(liveSearchTimer);
  liveSearchTimer = null;
  hideSuggestions();
  manualInput.value = '';
  statusEl.textContent = 'Bereit! Name oder Passcode eingeben';
  lastFoundCode = '';
  cardResultEl.replaceChildren();
  if (initialIntroNode) {
    cardResultEl.appendChild(initialIntroNode.cloneNode(true));
  }
  syncCardResultVisibility();
}

btnStart.addEventListener('click', async () => {
  if (video.srcObject) {
    stopCamera(false, false);
    return;
  }
  resetCardResultView();
  if (IOS_TOO_OLD_FOR_OCR) {
    statusEl.textContent = IOS_TOO_OLD_MESSAGE;
    return;
  }
  ocrPreview.open = true;
  scrollPageToTopOnCameraStart();
  btnStart.disabled = true;
  statusEl.textContent = 'Kamera wird gestartet…';
  const startSessionId = ++cameraSessionId;
  const ocrPromise = initOCR(!worker).catch(err => {
    if (startSessionId === cameraSessionId && hasLiveCameraTrack()) {
      statusEl.textContent = 'OCR-Ladefehler: ' + err.message;
    }
    throw err;
  });
  ocrPromise.catch(() => {});
  let cameraPromise;
  try {
    if (!checkSecureCameraContext() || !navigator.mediaDevices?.getUserMedia) {
      throw new Error('Kamerazugriff ist auf Smartphones nur über HTTPS oder localhost möglich (nicht über file://).');
    }
    cameraPromise = requestCameraStreamWithFallback().then(stream => {
      if (startSessionId !== cameraSessionId) {
        stream.getTracks().forEach(track => track.stop());
        return null;
      }
      video.srcObject = stream;
      return stream;
    });
    const stream = await cameraPromise;
    if (!stream || startSessionId !== cameraSessionId) return;
    const [track] = stream.getVideoTracks();
    if (track?.readyState === 'live') {
      await applyInitialZoomIfSupported(track);
      video.style.transform = cameraZoomSupported ? '' : 'scale(1.6)';
      video.style.transformOrigin = 'center center';
      applyContinuousFocusIfSupported(track);
      hardwareTorchSupported = supportsHardwareTorch(track);
      setLightState(false, !hardwareTorchSupported);
      btnLight.hidden = false;
      btnLight.disabled = false;
      track.addEventListener('ended', () => {
        if (startSessionId === cameraSessionId) {
          stopCamera(false, false);
        }
      }, { once: true });
    }
    videoWrapper.classList.add('can-focus');
    btnStart.textContent = 'Kamera stoppen';
    btnStart.disabled = false;
    await video.play().catch(() => {});
    await waitForVideoFrameReady(video, 5000).catch(() => {});
    if (startSessionId !== cameraSessionId || !hasLiveCameraTrack()) return;
    lastFoundCode = '';
    requestScreenWakeLock();
    const iosDistanceTip = (isIOSWebKit && (!cameraFocusSupported || !cameraZoomSupported))
      ? ' (bei Nahunschärfe etwas mehr Abstand halten)'
      : '';
    statusEl.textContent = (worker
      ? 'Kamera aktiv – Auto-Scan startet sofort…'
      : 'Kamera aktiv – lade OCR (einmalig, danach im Cache)…') + iosDistanceTip;
    startAutoScan();
  } catch (err) {
    if (cameraPromise) {
      await cameraPromise.then(stream => {
        stream?.getTracks().forEach(track => track.stop());
        if (video.srcObject === stream) video.srcObject = null;
      }).catch(() => {});
    }
    stopCamera(true);
    if (err?.name === 'NotAllowedError') {
      statusEl.textContent = 'Kamerazugriff verweigert – bitte Kamera-Berechtigung in den Browser-Einstellungen erlauben.';
    } else {
      statusEl.textContent = 'Fehler: ' + err.message;
    }
  }
});
function stopCamera(preserveStatus = false, resetResult = true) {
  cameraSessionId++;
  recentReads = [];
  stopAutoScan();
  isScanning = false;
  if (resetResult) {
    resetCardResultView();
  }
  const stream = video.srcObject;
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    video.srcObject = null;
  }
  video.pause();
  video.style.transform = '';
  videoWrapper.classList.remove('can-focus');
  focusRing.classList.remove('active');
  if (focusRingTimer !== null) {
    clearTimeout(focusRingTimer);
    focusRingTimer = null;
  }
  btnStart.disabled = false;
  btnStart.textContent = 'Kamera starten';
  releaseScreenWakeLock();
  hardwareTorchSupported = false;
  cameraFocusSupported = false;
  cameraZoomSupported = false;
  btnLight.hidden = true;
  btnLight.disabled = true;
  setLightState(false, false);
  if (!preserveStatus && !resetResult) {
    statusEl.textContent = 'Kamera und Auto-Scan gestoppt.';
  }
}
function showFocusIndicator(clientX, clientY) {
  const rect = videoWrapper.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
  const y = Math.min(Math.max(clientY - rect.top, 0), rect.height);
  focusRing.style.left = x + 'px';
  focusRing.style.top = y + 'px';
  focusRing.classList.remove('active');
  void focusRing.offsetWidth;
  focusRing.classList.add('active');
  if (focusRingTimer !== null) clearTimeout(focusRingTimer);
  focusRingTimer = setTimeout(() => {
    focusRing.classList.remove('active');
    focusRingTimer = null;
  }, 650);
}

async function triggerTapToFocus(clientX, clientY) {
  if (!hasLiveCameraTrack()) return;
  showFocusIndicator(clientX, clientY);
  const track = video.srcObject.getVideoTracks()[0];
  const distanceHint = ' (Tipp: ggf. 15–20 cm Abstand halten.)';
  const caps = getTrackCapabilitiesSafe(track);
  if (!track || !caps || typeof track.applyConstraints !== 'function') {
    statusEl.textContent = isIOSWebKit
      ? 'Autofokus wird von iOS/WebKit hier nicht direkt gesteuert' + distanceHint
      : 'Fokus-Impuls gesetzt – halte die Karte ruhig im Rahmen.';
    return;
  }
  const hasFocusMode = Array.isArray(caps.focusMode) && caps.focusMode.length > 0;
  const supportsPoi = 'pointsOfInterest' in caps;
  if (!hasFocusMode && !supportsPoi) {
    statusEl.textContent = isIOSWebKit
      ? 'Tap-to-Focus auf diesem iOS-Gerät nicht unterstützt' + distanceHint
      : 'Manueller Fokus hier nicht unterstützt – Karte etwas weiter weghalten.';
    return;
  }
  const rect = video.getBoundingClientRect();
  const normX = rect.width > 0 ? Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1) : 0.5;
  const normY = rect.height > 0 ? Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1) : 0.5;
  const advancedConstraints = [];

  if (hasFocusMode) {
    if (caps.focusMode.includes('single-shot')) {
      advancedConstraints.push(supportsPoi
        ? { focusMode: 'single-shot', pointsOfInterest: [{ x: normX, y: normY }] }
        : { focusMode: 'single-shot' });
    }
    if (caps.focusMode.includes('continuous')) {
      advancedConstraints.push(supportsPoi
        ? { focusMode: 'continuous', pointsOfInterest: [{ x: normX, y: normY }] }
        : { focusMode: 'continuous' });
    }
  } else if (supportsPoi) {
    advancedConstraints.push({ pointsOfInterest: [{ x: normX, y: normY }] });
  }

  try {
    if (advancedConstraints.length > 0) {
      await track.applyConstraints({ advanced: advancedConstraints });
      statusEl.textContent = 'Autofokus neu ausgerichtet – Passcode im Rahmen halten.';
      return;
    }
  } catch {
    // Fallback: retry focusMode without pointsOfInterest for partial WebKit support.
    if (hasFocusMode && caps.focusMode.includes('continuous')) {
      try {
        await track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] });
        statusEl.textContent = 'Fokus-Impuls ausgelöst – halte den Passcode ruhig.';
        return;
      } catch {
        // Fall through to gentle guidance below.
      }
    }
  }
  statusEl.textContent = isIOSWebKit
    ? 'Fokus-Steuerung unter iOS/WebKit begrenzt' + distanceHint
    : 'Fokus-Impuls gesetzt – halte die Karte ruhig im Rahmen.';
}

video.addEventListener('click', (e) => {
  if (!hasLiveCameraTrack()) return;
  triggerTapToFocus(e.clientX, e.clientY);
});

btnLight.addEventListener('click', async () => {
  const track = video.srcObject?.getVideoTracks()[0];
  if (track?.readyState !== 'live') {
    statusEl.textContent = 'Kamera ist nicht aktiv.';
    return;
  }
  const nextState = btnLight.getAttribute('aria-pressed') !== 'true';
  if (!hardwareTorchSupported) {
    setLightState(nextState, true);
    statusEl.textContent = nextState
      ? 'Display-Aufheller aktiv (iOS/Browser sperrt Hardware-Blitz).'
      : 'Display-Aufheller ausgeschaltet.';
    return;
  }
  btnLight.disabled = true;
  try {
    await track.applyConstraints({ advanced: [{ torch: nextState }] });
    if (track.readyState === 'live') {
      setLightState(nextState, false);
      statusEl.textContent = nextState ? 'Kameralicht eingeschaltet.' : 'Kameralicht ausgeschaltet.';
    }
  } catch {
    hardwareTorchSupported = false;
    if (track.readyState === 'live') {
      setLightState(nextState, true);
      statusEl.textContent = nextState
        ? 'Hardware-Blitz blockiert – Display-Aufheller eingeschaltet.'
        : 'Display-Aufheller ausgeschaltet.';
    }
  } finally {
    btnLight.disabled = false;
  }
});
function computeScanCropRect() {
  if (!video.videoWidth || !video.videoHeight || video.readyState < 2) return null;
  const videoRect = video.getBoundingClientRect();
  const scanRect = scanBox.getBoundingClientRect();
  if (!videoRect.width || !videoRect.height || !scanRect.width || !scanRect.height) return null;

  const interLeft = Math.max(videoRect.left, scanRect.left);
  const interTop = Math.max(videoRect.top, scanRect.top);
  const interRight = Math.min(videoRect.right, scanRect.right);
  const interBottom = Math.min(videoRect.bottom, scanRect.bottom);
  const interWidth = interRight - interLeft;
  const interHeight = interBottom - interTop;
  if (interWidth <= 2 || interHeight <= 2) return null;

  const videoAspect = video.videoWidth / video.videoHeight;
  const viewAspect = videoRect.width / videoRect.height;
  const scale = viewAspect > videoAspect
    ? videoRect.width / video.videoWidth
    : videoRect.height / video.videoHeight;

  const renderedWidth = video.videoWidth * scale;
  const renderedHeight = video.videoHeight * scale;
  const videoLeft = videoRect.left + (videoRect.width - renderedWidth) / 2;
  const videoTop = videoRect.top + (videoRect.height - renderedHeight) / 2;

  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
  const sx = clamp((interLeft - videoLeft) / scale, 0, Math.max(0, video.videoWidth - 1));
  const sy = clamp((interTop - videoTop) / scale, 0, Math.max(0, video.videoHeight - 1));
  const sw = clamp(interWidth / scale, 1, video.videoWidth - sx);
  const sh = clamp(interHeight / scale, 1, video.videoHeight - sy);
  if (sw < 4 || sh < 4) return null;

  return { sx, sy, sw, sh };
}

function captureAndPreprocess() {
  const crop = computeScanCropRect();
  if (!crop) return false;
  // Feste Zielhoehe: gleich genaue, aber deutlich schnellere OCR als bei grossen Ausschnitten
  const scale = Math.min(3, Math.max(0.2, OCR_TARGET_HEIGHT / crop.sh));
  canvas.width = Math.max(1, Math.min(1000, Math.round(crop.sw * scale)));
  canvas.height = Math.max(1, Math.round(crop.sh * scale));
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(video, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, canvas.width, canvas.height);
  ctx.restore();
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let offset = 0; offset < data.length; offset += 4) {
    const gray = Math.round(0.299 * data[offset] + 0.587 * data[offset + 1] + 0.114 * data[offset + 2]);
    const value = ocrBrightness[gray];
    data[offset] = data[offset + 1] = data[offset + 2] = value;
  }
  ctx.putImageData(imgData, 0, 0);
  return true;
}

// Aus den erkannten Ziffern den Passcode waehlen. Liest die Texterkennung mehr als 8 Ziffern
// (z. B. eine Stoerziffer vor oder hinter dem Passcode), gewinnt der 8er-Ausschnitt, den es in
// der Kartendatei gibt; sonst der erste, damit unbekannte Karten weiter gemeldet werden.
function pickPasscodeCandidate(digits) {
  if (digits.length < 8) return null;
  const windows = [];
  for (let i = 0; i + 8 <= digits.length; i++) windows.push(digits.slice(i, i + 8));
  if (localCardsByPasscode) {
    const known = windows.find(code => localCardsByPasscode.has(code));
    if (known) return known;
  }
  return windows[0];
}

async function performScan() {
  if (isScanning || !hasLiveCameraTrack()) return;
  isScanning = true;
  const scanSessionId = cameraSessionId;
  try {
    const frameReady = captureAndPreprocess();
    if (!worker) {
      if (scanSessionId !== cameraSessionId || !hasLiveCameraTrack()) return;
      statusEl.textContent = frameReady
        ? 'Ausschnitt erfasst – OCR startet sofort…'
        : 'Kamerabild noch nicht bereit – lade OCR…';
      await initOCR(!frameReady);
      if (scanSessionId !== cameraSessionId || !hasLiveCameraTrack()) return;
      if (!captureAndPreprocess()) {
        statusEl.textContent = 'Kamerabild noch nicht bereit – bitte kurz warten.';
        return;
      }
    } else if (!frameReady) {
      if (scanSessionId === cameraSessionId && hasLiveCameraTrack()) {
        statusEl.textContent = 'Kamerabild noch nicht bereit – bitte kurz warten.';
      }
      return;
    }
    statusEl.textContent = 'Analysiere Bildausschnitt...';
    const tOcr = performance.now();
    if (!timing.startTs) timing.startTs = tOcr;
    const result = await worker.recognize(canvas);
    timing.ocrMs = Math.round(performance.now() - tOcr);
    timing.attempts++;
    if (DEBUG_TIMING) renderTiming();
    if (scanSessionId !== cameraSessionId || !hasLiveCameraTrack()) return;
    ocrErrorCount = 0;
    const cleaned = result.data.text.replace(/\D/g, '');
    const candidate = pickPasscodeCandidate(cleaned);
    recentReads.push(candidate);
    if (recentReads.length > VOTE_WINDOW) recentReads.shift();
    const votedCode = candidate && recentReads.filter(c => c === candidate).length >= VOTES_NEEDED ? candidate : null;
    if (candidate && !votedCode && scanSessionId === cameraSessionId && hasLiveCameraTrack()) {
      statusEl.textContent = 'Passcode gelesen – bestätige…';
    }
    if (votedCode) {
      const passcode = votedCode;
      recentReads = [];
      if (passcode !== lastFoundCode && scanSessionId === cameraSessionId && hasLiveCameraTrack()) {
        lastFoundCode = passcode;
        const tCard = performance.now();
        timing.imgMs = null;
        timing.hitAttempts = timing.attempts;
        timing.totalMs = Math.round(tCard - timing.startTs);
        await fetchCardAndRedirect(passcode, true);
        timing.cardMs = Math.round(performance.now() - tCard);
        timing.startTs = 0;
        if (DEBUG_TIMING) renderTiming();
        timing.attempts = 0;
        if (scanSessionId !== cameraSessionId) return;
      }
    } else if (!candidate && scanSessionId === cameraSessionId && hasLiveCameraTrack()) {
      statusEl.textContent = cleaned
        ? 'Unvollständig erkannt ("' + cleaned + '") – Karte ruhiger halten.'
        : 'Keine Ziffern erkannt – Position und Licht prüfen.';
    }
  } catch (e) {
    if (worker) {
      try { await worker.terminate(); } catch {}
      worker = null;
      ocrInitialization = null;
    }
    if (scanSessionId === cameraSessionId && hasLiveCameraTrack()) {
      ocrErrorCount++;
      if (ocrErrorCount >= MAX_OCR_ERRORS) {
        stopCamera(true, false);
        statusEl.textContent = 'OCR-Fehler: ' + e.message + ' – Kamera gestoppt, bitte erneut starten.';
      } else {
        statusEl.textContent = 'OCR-Fehler: ' + e.message + ' – neuer Versuch…';
      }
    }
  } finally {
    if (scanSessionId === cameraSessionId) {
      isScanning = false;
    }
  }
}
function attachCardImageFallback(imgEl, fallbackSrc = '') {
  if (!imgEl) return;
  imgEl.addEventListener('error', () => {
    const currentSrc = imgEl.getAttribute('src') || '';
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      imgEl.setAttribute('src', fallbackSrc);
      return;
    }
    imgEl.hidden = true;
  }, { once: true });
}
// Kartenbilder liegen lokal im Ordner data/img/cards_small (Dateiname = Passcode ohne fuehrende Nullen)
const CARD_IMAGE_PATH = 'data/img/cards_small';
function buildLocalCardImageUrl(cardId, imageId = null) {
  const numericId = String(parseInt(String(cardId || ''), 10));
  if (!numericId || numericId === 'NaN' || numericId === '0') return '';
  const assetId = (imageId !== null && imageId !== undefined && String(imageId).trim() !== '')
    ? String(parseInt(String(imageId), 10))
    : numericId;
  return CARD_IMAGE_PATH + '/' + assetId + '.webp';
}
function collectCardArtworks(cardDe, cardEn, passcode = '') {
  const seen = new Set();
  const artworks = [];
  const fallbackCardId = passcode || (cardDe && cardDe.id) || (cardEn && cardEn.id) || '';
  const addArtworkUrl = (imageId = null) => {
    const candidate = fallbackCardId ? buildLocalCardImageUrl(fallbackCardId, imageId) : '';
    if (candidate && !seen.has(candidate)) {
      seen.add(candidate);
      artworks.push(candidate);
    }
  };
  const sources = [
    ...(cardDe && Array.isArray(cardDe.card_images) ? cardDe.card_images : []),
    ...(cardEn && Array.isArray(cardEn.card_images) ? cardEn.card_images : [])
  ];
  sources.forEach((entry) => {
    if (entry && typeof entry === 'object') {
      addArtworkUrl(entry.id);
    }
  });
  if (artworks.length === 0 && fallbackCardId) {
    addArtworkUrl(fallbackCardId);
  }
  return artworks;
}
function renderCardPreview(cardEn, cardDe, passcode, legality, errata, edisonUrl, hasRulingPage = true) {
  cardResultEl.replaceChildren();
  const displayCard = cardDe || cardEn;
  const edisonData = errata;
  const artworks = collectCardArtworks(cardDe, cardEn, passcode);
  const badge = document.createElement('span');
  badge.className = 'status-badge ' + (legality.badgeClass || 'badge-legal');
  badge.textContent = legality.badgeText || ('BIS ZU ' + legality.maxCopies + 'X IM DECK');
  const title = document.createElement('h2');
  title.className = 'card-title';
  title.textContent = cardDe && cardDe.name !== cardEn.name
    ? cardDe.name + ' (' + cardEn.name + ')'
    : displayCard.name;
  cardResultEl.appendChild(title);
  cardResultEl.appendChild(badge);
  const showcase = document.createElement('div');
  showcase.className = 'psct-card-showcase';
  const mediaCol = document.createElement('div');
  mediaCol.className = 'psct-card-media';
  const defaultPasscodeImg = buildLocalCardImageUrl(passcode || cardEn?.id || cardDe?.id || '');
  const nextFallbackUrl = artworks.find(url => url && url !== artworks[0]) || (defaultPasscodeImg && defaultPasscodeImg !== artworks[0] ? defaultPasscodeImg : '');
  const img = document.createElement('img');
        attachCardImageFallback(img, nextFallbackUrl);
  if (DEBUG_TIMING) {
    const tImg = performance.now();
    img.addEventListener('load', () => { timing.imgMs = Math.round(performance.now() - tImg); renderTiming(); }, { once: true });
  }
  img.src = artworks[0] || defaultPasscodeImg || '';
  img.alt = displayCard.name;
  mediaCol.appendChild(img);
  if (artworks.length > 1) {
    const switcher = document.createElement('div');
    switcher.className = 'artwork-switcher';
    artworks.forEach((url, idx) => {
      const artBtn = document.createElement('button');
      artBtn.type = 'button';
      artBtn.className = 'artwork-btn' + (idx === 0 ? ' active' : '');
      artBtn.textContent = 'Bild ' + (idx + 1);
      artBtn.addEventListener('click', () => {
        img.hidden = false;
        img.src = url;
        switcher.querySelectorAll('.artwork-btn').forEach(b => b.classList.remove('active'));
        artBtn.classList.add('active');
      });
      switcher.appendChild(artBtn);
    });
    mediaCol.appendChild(switcher);
  }
  const bodyCol = document.createElement('div');
  bodyCol.className = 'psct-card-body';
  const errataBadge = document.createElement('span');
  errataBadge.className = 'box-label label-edison';
  // Kartendatei enthaelt heutige (PSCT-)Texte; echte Edison-Texte gibt es nur fuer Karten mit Errata
  if (!edisonData) {
    errataBadge.textContent = 'Kartentext';
  } else if (edisonData.source === 'ERRATA') {
    errataBadge.textContent = 'Edison-Text (funktionale Errata)';
  } else if (edisonData.note) {
    errataBadge.textContent = 'Kartentext (heutige Formulierung)';
  } else {
    errataBadge.textContent = 'Kartentext (heutige Formulierung, in Edison gleiche Wirkung)';
  }
  const textDiv = document.createElement('div');
  textDiv.textContent = edisonData ? edisonData.germanText : 'Kein Kartentext vorhanden.';
  bodyCol.appendChild(errataBadge);
  bodyCol.appendChild(textDiv);
  if (edisonData && edisonData.note) {
    const noteDiv = document.createElement('div');
    noteDiv.className = 'edison-note';
    noteDiv.textContent = edisonData.note;
    bodyCol.appendChild(noteDiv);
  }
  showcase.appendChild(mediaCol);
  showcase.appendChild(bodyCol);
  cardResultEl.appendChild(showcase);
  const linkDirect = document.createElement('a');
  linkDirect.href = edisonUrl;
  linkDirect.target = '_blank';
  linkDirect.rel = 'noopener';
  linkDirect.className = 'btn-link btn-edison';
  linkDirect.textContent = hasRulingPage ? 'Rulings auf edisonrul.ing' : 'Kartenliste auf edisonrul.ing (keine eigene Seite)';
  cardResultEl.appendChild(linkDirect);
  syncCardResultVisibility();
}
function hideSuggestions() {
  suggestionsBox.hidden = true;
  suggestionsBox.classList.remove('flip-up', 'compact');
  suggestionsBox.style.maxHeight = '';
  manualInput.setAttribute('aria-expanded', 'false');
  manualInput.removeAttribute('aria-activedescendant');
  currentSuggestions = [];
  activeSuggestionIndex = -1;
}
// Vorschlagsliste in den sichtbaren Bereich legen. Auf Smartphones verdeckt die
// Bildschirmtastatur den Platz unter dem Suchfeld; dann erscheint die Liste darueber.
// visualViewport beschreibt den Bereich, der neben der Tastatur noch sichtbar ist.
const SUGGESTIONS_MAX_HEIGHT = 250;
const SUGGESTIONS_MIN_HEIGHT_BELOW = 160;
const SUGGESTIONS_COMPACT_HEIGHT = 150;
// Groesste bisher gesehene Fensterhoehe (je Breite, also je Ausrichtung). Ist die sichtbare
// Flaeche deutlich kleiner, waehrend das Suchfeld den Fokus hat, ist die Tastatur offen.
const KEYBOARD_MIN_HEIGHT = 120;
let fullViewportHeight = 0;
let fullViewportWidth = 0;
function getVisibleViewportHeight() {
  return window.visualViewport ? window.visualViewport.height : window.innerHeight;
}
function trackFullViewportHeight() {
  if (window.innerWidth !== fullViewportWidth) {
    fullViewportWidth = window.innerWidth;
    fullViewportHeight = 0;
  }
  fullViewportHeight = Math.max(fullViewportHeight, window.innerHeight, getVisibleViewportHeight());
}
trackFullViewportHeight();
function isKeyboardLikelyOpen() {
  trackFullViewportHeight();
  return document.activeElement === manualInput
    && getVisibleViewportHeight() < fullViewportHeight - KEYBOARD_MIN_HEIGHT;
}
function positionSuggestions() {
  if (suggestionsBox.hidden) return;
  const vv = window.visualViewport;
  const viewTop = vv ? vv.offsetTop : 0;
  const viewBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
  const inputRect = manualInput.getBoundingClientRect();
  const spaceBelow = viewBottom - inputRect.bottom - 14;
  const spaceAbove = inputRect.top - viewTop - 14;
  // Nur bei offener Tastatur nach oben klappen; sonst wuerde die Liste auf kleinen
  // Handys den Knopf „Kamera starten“ verdecken.
  const flipUp = isKeyboardLikelyOpen() && spaceBelow < SUGGESTIONS_MIN_HEIGHT_BELOW && spaceAbove > spaceBelow;
  suggestionsBox.classList.toggle('flip-up', flipUp);
  const space = flipUp ? spaceAbove : spaceBelow;
  // Nach oben nie hoeher als der freie Platz (sonst ragt die Liste ueber den Bildschirmrand);
  // nach unten mindestens 96 px, dort kann die Seite weiterscrollen.
  const maxHeight = flipUp
    ? Math.max(0, Math.min(SUGGESTIONS_MAX_HEIGHT, space))
    : Math.max(96, Math.min(SUGGESTIONS_MAX_HEIGHT, space));
  suggestionsBox.style.maxHeight = Math.round(maxHeight) + 'px';
  // Wenig Platz (Querformat mit Tastatur): Kopfzeile ausblenden, damit mehr Vorschlaege sichtbar sind
  suggestionsBox.classList.toggle('compact', maxHeight < SUGGESTIONS_COMPACT_HEIGHT);
}
let positionSuggestionsFrame = 0;
function schedulePositionSuggestions() {
  if (positionSuggestionsFrame || suggestionsBox.hidden) return;
  positionSuggestionsFrame = requestAnimationFrame(() => {
    positionSuggestionsFrame = 0;
    positionSuggestions();
  });
}
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', trackFullViewportHeight);
  window.visualViewport.addEventListener('resize', schedulePositionSuggestions);
  window.visualViewport.addEventListener('scroll', schedulePositionSuggestions);
}
window.addEventListener('resize', trackFullViewportHeight);
window.addEventListener('resize', schedulePositionSuggestions);
window.addEventListener('scroll', schedulePositionSuggestions, { passive: true });
function scrollToCardResult() {
  if (window.matchMedia('(max-width: 900px)').matches) {
    cardResultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
// Lokale Kartendatei (data/js/edison-cards.json): Quelle fuer Pruefung, Suche und Anzeige.
// Es gibt keinen API-Fallback: ohne diese Datei meldet die Seite, dass die Datenbank fehlt.
const LOCAL_CARDS_FILE = 'data/js/edison-cards.json';
let localCardsByPasscode = null;
let localSuggestionIndex = [];
// Fuer den Vergleich nur Buchstaben und Ziffern behalten: "Goyo-Wächter" findet "Goyowächter",
// "DD Crow" findet "D.D. Crow", "Strasse" findet "Straße".
function normalizeCardSearchText(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('de').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '');
}
function localEntryToCards(entry) {
  const mainId = parseInt(entry.p, 10);
  const images = [mainId, ...(entry.a || [])].map(id => ({ id }));
  const misc_info = [{ tcg_date: entry.d || '' }];
  return {
    cardEn: { id: mainId, name: entry.en, type: entry.t, desc: '', card_images: images, misc_info, hasRulingPage: !entry.nr, edisonExcludedReason: entry.nx || '' },
    cardDe: { id: mainId, name: entry.de || entry.en, type: entry.t, desc: entry.x || '', card_images: images, misc_info }
  };
}
const localCardsReady = (async () => {
  try {
    const res = await fetch(LOCAL_CARDS_FILE);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    if (!json || !Array.isArray(json.cards)) throw new Error('Ungueltiges Format');
    const byPasscode = new Map();
    const index = [];
    json.cards.forEach(entry => {
      const { cardEn, cardDe } = localEntryToCards(entry);
      const record = { cardEn, cardDe };
      byPasscode.set(entry.p, record);
      (entry.a || []).forEach(altId => byPasscode.set(String(altId).padStart(8, '0'), record));
      index.push({
        code: entry.p,
        nameEn: entry.en,
        nameDe: entry.de || entry.en,
        type: entry.t,
        thumb: buildLocalCardImageUrl(entry.p),
        isEdison: isCardInEdisonPool(cardEn, entry.p).legal,
        searchEn: normalizeCardSearchText(entry.en),
        searchDe: normalizeCardSearchText(entry.de || entry.en)
      });
    });
    localCardsByPasscode = byPasscode;
    localSuggestionIndex = index;
  } catch {
    localCardsByPasscode = null;
    localSuggestionIndex = [];
  }
})();
async function queryLocalSuggestions(queryText, autoOpenSingle) {
  const query = String(queryText || '').trim();
  const isNumericQuery = /^\d+$/.test(query);
  const normalized = isNumericQuery ? query : normalizeCardSearchText(query);
  if (!normalized) {
    // nur Satzzeichen eingegeben – sonst wuerde jede Karte passen
    renderSuggestionsList([], queryText, { rawCount: 0 });
    return;
  }
  const matches = localSuggestionIndex.filter(card => isNumericQuery
    ? matchesPasscodePrefix(card.code, query)
    : (card.searchEn.includes(normalized) || card.searchDe.includes(normalized)));
  matches.sort((a, b) => {
    if (a.isEdison !== b.isEdison) return a.isEdison ? -1 : 1;
    const aExact = a.code === normalized || a.searchEn === normalized || a.searchDe === normalized;
    const bExact = b.code === normalized || b.searchEn === normalized || b.searchDe === normalized;
    if (aExact !== bExact) return aExact ? -1 : 1;
    if (isNumericQuery) return a.code.localeCompare(b.code);
    const aStarts = a.searchEn.startsWith(normalized) || a.searchDe.startsWith(normalized);
    const bStarts = b.searchEn.startsWith(normalized) || b.searchDe.startsWith(normalized);
    if (aStarts !== bStarts) return aStarts ? -1 : 1;
    return a.nameDe.localeCompare(b.nameDe, 'de');
  });
  if (autoOpenSingle) {
    // Bei Enter: zuerst die Karte, deren Name genau passt – auch wenn sie
    // nicht zulaessig ist, damit der Grund angezeigt wird (z. B. "Topf der Gier"
    // darf nicht stattdessen "Geist des Topf der Gier" oeffnen).
    // Sonst nur oeffnen, wenn es ueberhaupt genau einen Treffer gibt.
    // Bei Zahlen: genau dieser Passcode (fuehrende Nullen duerfen fehlen, auch Alternativ-Artworks)
    const paddedQuery = isNumericQuery ? query.padStart(8, '0') : '';
    const exact = isNumericQuery
      ? (query.length <= 8 && localCardsByPasscode && localCardsByPasscode.has(paddedQuery) ? { code: paddedQuery } : null)
      : matches.find(card => card.searchEn === normalized || card.searchDe === normalized);
    const target = exact || (matches.length === 1 ? matches[0] : null);
    if (target) {
      lastFoundCode = target.code;
      await fetchCardAndRedirect(target.code);
      return;
    }
  }
  renderSuggestionsList(matches, queryText, { rawCount: matches.length, numeric: isNumericQuery });
}
const DB_MISSING_MESSAGE = 'Kartendatenbank nicht geladen – die Datei data/js/edison-cards.json fehlt auf dem Server.';
async function fetchCardAndRedirect(passcode, stopCameraOnSuccess = false) {
  const requestId = ++activeCardRequestId;
  const paddedCode = String(passcode).padStart(8, '0');
  hideSuggestions();
  manualInput.blur(); // Tastatur schließen, damit sie die Karte nicht verdeckt
  statusEl.textContent = 'Prüfe Edison-Zulässigkeit für Passcode ' + paddedCode + '...';
  await localCardsReady;
  if (requestId !== activeCardRequestId) return;
  const showNoResult = (message) => {
    cardResultEl.replaceChildren();
    syncCardResultVisibility();
    if (lastFoundCode === paddedCode) lastFoundCode = '';
    // Feld leeren, damit die naechste Eingabe nicht angehaengt wird;
    // die Fehlermeldung (mit Passcode) bleibt in der Statuszeile sichtbar
    manualInput.value = '';
    statusEl.textContent = message;
  };
  if (!localCardsByPasscode) {
    showNoResult(DB_MISSING_MESSAGE);
    return;
  }
  const local = localCardsByPasscode.get(paddedCode);
  if (!local) {
    showNoResult('Die Karte (' + paddedCode + ') ist nicht im Edison-Karten-Pool.');
    return;
  }
  const { cardEn, cardDe } = local;
  const legality = isCardInEdisonPool(cardEn, paddedCode);
  if (!legality.legal) {
    lastFoundCode = '';
    stopCamera(true, false);
    showNoResult(cardDe.name + ' (' + paddedCode + ')' + (legality.reason ? ': ' + legality.reason : ''));
    return;
  }
  manualInput.value = '';
  ocrPreview.open = false;
  if (stopCameraOnSuccess) stopCamera(true, false);
  else lastFoundCode = '';
  const edisonUrl = buildEdisonRulingUrl(cardEn.name, cardEn.hasRulingPage !== false);
  if (autoRedirectCheckbox.checked) {
    statusEl.textContent = 'Edison-Treffer: ' + cardDe.name + ' – leite weiter...';
    stopAutoScan();
    try {
      window.location.assign(edisonUrl);
    } catch {
      statusEl.textContent = 'Weiterleitung blockiert – nutze den Link zu edisonrul.ing.';
    }
    return;
  }
  renderCardPreview(cardEn, cardDe, paddedCode, legality, resolveErrata(cardEn, paddedCode, cardDe), edisonUrl, cardEn.hasRulingPage !== false);
  scrollToCardResult();
  statusEl.textContent = cardDe.name + ': (' + paddedCode + ') gefunden';
}
const MAX_SUGGESTIONS_SHOWN = 20;
function renderSuggestionsList(matches, queryText, options = {}) {
  const { rawCount = null, numeric = false } = options;
  const validMatches = Array.isArray(matches) ? matches.filter(m => m && m.isEdison !== false) : [];
  suggestionsBox.replaceChildren();
  currentSuggestions = validMatches;
  activeSuggestionIndex = -1;
  manualInput.removeAttribute('aria-activedescendant');
  if (validMatches.length === 0) {
    hideSuggestions();
    if (rawCount === 0 && numeric) {
      statusEl.textContent = 'Kein Passcode beginnt mit „' + queryText + '“ – Ziffern prüfen.';
    } else if (rawCount === 0) {
      statusEl.textContent = 'Kein Kartenname „' + queryText + '“ gefunden – Schreibweise prüfen oder andere Karte testen.';
    } else {
      statusEl.textContent = 'Keine gültige Edison-Karte für „' + queryText + '“ gefunden.';
    }
    return;
  }
  const header = document.createElement('div');
  header.className = 'suggestion-header';
  const countLabel = document.createElement('span');
  countLabel.textContent = validMatches.length > MAX_SUGGESTIONS_SHOWN
    ? 'Edison-Vorschläge (' + MAX_SUGGESTIONS_SHOWN + ' von ' + validMatches.length + ')'
    : 'Edison-Vorschläge (' + validMatches.length + ')';
  const keyboardHint = document.createElement('span');
  keyboardHint.className = 'kbd-hint';
  keyboardHint.textContent = '↑↓ wählen   Enter öffnen';
  header.append(countLabel, keyboardHint);
  suggestionsBox.appendChild(header);
  validMatches.slice(0, MAX_SUGGESTIONS_SHOWN).forEach((item, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'suggestion-option-' + index;
    btn.className = 'suggestion-item';
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', 'false');
    btn.dataset.index = index;
    if (item.thumb) {
      const thumb = document.createElement('img');
      thumb.src = item.thumb;
      thumb.alt = '';
      thumb.className = 'suggestion-thumb';
      btn.appendChild(thumb);
    }
    const infoDiv = document.createElement('div');
    infoDiv.className = 'suggestion-info';
    const strong = document.createElement('strong');
    strong.textContent = item.nameDe && item.nameEn && item.nameDe !== item.nameEn
      ? item.nameDe + ' (' + item.nameEn + ')'
      : (item.nameDe || item.nameEn || item.code);
    const metaSpan = document.createElement('span');
    metaSpan.className = 'suggestion-meta';
    metaSpan.textContent = 'Passcode: ' + item.code;
    infoDiv.appendChild(strong);
    infoDiv.appendChild(metaSpan);
    btn.appendChild(infoDiv);
    btn.addEventListener('click', () => {
      activeSuggestionIndex = -1;
      manualInput.removeAttribute('aria-activedescendant');
      manualInput.value = item.nameDe || item.nameEn || item.code;
      lastFoundCode = item.code;
      fetchCardAndRedirect(item.code);
    });
    suggestionsBox.appendChild(btn);
  });
  suggestionsBox.hidden = false;
  positionSuggestions();
  manualInput.setAttribute('aria-expanded', 'true');
  const excludedCount = rawCount !== null ? rawCount - validMatches.length : 0;
  statusEl.textContent = validMatches.length + ' gültige Edison-Vorschläge für „' + queryText + '“'
    + (excludedCount > 0 ? ' (' + excludedCount + ' weitere nicht im Edison-Pool).' : '.');
}
function matchesPasscodePrefix(code, query) {
  return code.startsWith(query) || code.replace(/^0+/, '').startsWith(query);
}
async function queryLiveEdisonSuggestions(queryText, autoOpenSingle = false) {
  statusEl.textContent = 'Suche Edison-Vorschläge für „' + queryText + '“...';
  await localCardsReady;
  if (!localCardsByPasscode) {
    statusEl.textContent = DB_MISSING_MESSAGE;
    return;
  }
  await queryLocalSuggestions(queryText, autoOpenSingle);
}
function updateActiveSuggestionHighlight() {
  const items = suggestionsBox.querySelectorAll('.suggestion-item');
  let activeId = null;
  items.forEach((el, idx) => {
    const isSelected = idx === activeSuggestionIndex;
    el.setAttribute('aria-selected', String(isSelected));
    if (isSelected) {
      el.classList.add('active');
      activeId = el.id;
      el.scrollIntoView({ block: 'nearest' });
    } else {
      el.classList.remove('active');
    }
  });
  if (activeId) {
    manualInput.setAttribute('aria-activedescendant', activeId);
  } else {
    manualInput.removeAttribute('aria-activedescendant');
  }
}
manualInput.addEventListener('input', () => {
  clearTimeout(liveSearchTimer);
  hideSuggestions();
  const raw = manualInput.value.trim();
  if (!raw) {
    hideSuggestions();
    statusEl.textContent = 'Bereit! Name oder Passcode eingeben';
    return;
  }
  if (/^\d+$/.test(raw)) {
    hideSuggestions();
    if (raw.length === 8) {
      statusEl.textContent = '8-stelliger Passcode eingegeben – drücke Enter bzw. die Such-Taste der Tastatur.';
      return;
    }
    if (raw.length < 2) {
      statusEl.textContent = 'Bitte mindestens 2 Ziffern für Live-Passcode-Vorschläge eingeben...';
      return;
    }
    statusEl.textContent = 'Suche passende Edison-Passcodes für „' + raw + '“...';
    liveSearchTimer = setTimeout(() => queryLiveEdisonSuggestions(raw, false), 220);
    return;
  }
  if (raw.length < 2) {
    hideSuggestions();
    statusEl.textContent = 'Bitte mindestens 2 Buchstaben für Live-Vorschläge eingeben...';
    return;
  }
  liveSearchTimer = setTimeout(() => {
    queryLiveEdisonSuggestions(raw, false);
  }, 220);
});
manualInput.addEventListener('keydown', (e) => {
  const items = suggestionsBox.querySelectorAll('.suggestion-item');
  if (e.key === 'ArrowDown' && items.length > 0) {
    e.preventDefault();
    activeSuggestionIndex = (activeSuggestionIndex + 1) % items.length;
    updateActiveSuggestionHighlight();
    return;
  }
  if (e.key === 'ArrowUp' && items.length > 0) {
    e.preventDefault();
    activeSuggestionIndex = (activeSuggestionIndex - 1 + items.length) % items.length;
    updateActiveSuggestionHighlight();
    return;
  }
  if (e.key === 'Escape') {
    hideSuggestions();
    return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    if (activeSuggestionIndex >= 0 && items[activeSuggestionIndex]) {
      items[activeSuggestionIndex].click();
    } else {
      handleManualSearch();
    }
  }
});
function scheduleAutoScan() {
  if (autoScanTimeout !== null) {
    clearTimeout(autoScanTimeout);
    autoScanTimeout = null;
  }
  if (!autoScanEnabled || !hasLiveCameraTrack()) {
    stopAutoScan();
    return;
  }
  const scheduledSessionId = cameraSessionId;
  autoScanTimeout = setTimeout(async () => {
    autoScanTimeout = null;
    if (scheduledSessionId !== cameraSessionId || !autoScanEnabled || !hasLiveCameraTrack()) {
      stopAutoScan();
      return;
    }
    await performScan();
    if (scheduledSessionId === cameraSessionId && autoScanEnabled && hasLiveCameraTrack()) {
      scheduleAutoScan();
    } else {
      stopAutoScan();
    }
  }, AUTO_SCAN_PAUSE_MS);
}
window.addEventListener('pagehide', () => {
  stopCamera(true);
});
window.addEventListener('beforeunload', () => {
  stopCamera(true);
});
document.addEventListener('visibilitychange', () => {
  // Auch während des Kamerastarts stoppen (Button ist dann deaktiviert)
  if (document.hidden && (video.srcObject || btnStart.disabled)) {
    stopCamera(true, false);
    statusEl.textContent = 'Kamera gestoppt (App gewechselt) – zum Weiterscannen „Kamera starten“ tippen.';
  }
});
function startAutoScan() {
  if (!hasLiveCameraTrack()) {
    statusEl.textContent = 'Kamerastream nicht aktiv – bitte Kamera erneut starten.';
    return;
  }
  ocrErrorCount = 0;
  autoScanEnabled = true;
  performScan().finally(() => {
    if (autoScanEnabled && hasLiveCameraTrack()) {
      scheduleAutoScan();
    }
  });
}
function stopAutoScan() {
  autoScanEnabled = false;
  if (autoScanTimeout !== null) {
    clearTimeout(autoScanTimeout);
    autoScanTimeout = null;
  }
}
function handleManualSearch() {
  clearTimeout(liveSearchTimer);
  const raw = manualInput.value.trim();
  if (!raw) {
    statusEl.textContent = 'Bitte einen Passcode oder einen Kartennamen eingeben.';
    return;
  }
  if (/^\d{8}$/.test(raw)) {
    lastFoundCode = raw;
    fetchCardAndRedirect(raw);
    return;
  }
  if (/^\d{1,7}$/.test(raw)) {
    // Kurze Zahl: passenden Passcode (ohne fuehrende Nullen) oeffnen, sonst Vorschlaege zeigen
    queryLiveEdisonSuggestions(raw, true);
    return;
  }
  // Mit Pfeiltasten gewaehlter Vorschlag hat Vorrang; sonst entscheidet der genaue Name
  if (activeSuggestionIndex >= 0 && currentSuggestions[activeSuggestionIndex]) {
    const target = currentSuggestions[activeSuggestionIndex];
    lastFoundCode = target.code;
    fetchCardAndRedirect(target.code);
    return;
  }
  queryLiveEdisonSuggestions(raw, true);
}
manualInput.addEventListener('focus', () => {
  // Manuelle Suche und Auto-Scan nicht gleichzeitig laufen lassen
  if (video.srcObject || btnStart.disabled) {
    stopCamera(true, false);
    statusEl.textContent = 'Kamera gestoppt – du kannst jetzt suchen. Zum Scannen „Kamera starten“ tippen.';
  }
});
autoRedirectCheckbox.addEventListener('change', () => {
  lastFoundCode = '';
});
document.addEventListener('click', (e) => {
  if (!suggestionsBox.hidden && !suggestionsBox.contains(e.target) && e.target !== manualInput) {
    hideSuggestions();
  }
});
// Die OCR-Dateien (rund 7 MB) laden erst, wenn „Kamera starten“ angetippt wird (siehe pointerdown
// oben), nicht schon beim Seitenaufruf. Wer nur sucht, laedt sie nie. Nach dem ersten Laden liegen
// sie im Browser-Speicher.
