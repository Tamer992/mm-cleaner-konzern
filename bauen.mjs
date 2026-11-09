// Erzeugt die Unterseiten aus index.html (Kopf, Menü, Fuß) und den Inhalten unten.
// Aufruf: node bauen.mjs
import fs from 'fs';

const home = fs.readFileSync('index.html', 'utf8');
const SVG_PFEIL = '<svg viewBox="0 0 20 12" aria-hidden="true"><path d="M0 6H17M12 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const CSS_V = (home.match(/stil\.css\?v=(\d+)/) || [])[1] || '1';

const between = (s, a, b) => { const i = s.indexOf(a); const j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Marke fehlt: ' + a); return s.slice(i, j); };
const kopf = between(home, '<div class="kopfblock"', '<main id="inhalt">');
const fuss = between(home, '<footer class="fuss">', '<div class="anrufleiste">') ;
const leiste = between(home, '<div class="anrufleiste">', '<script src="js/app.js');

// Abschnitt (samt umgebendem Band) aus der Startseite holen
function grab(id) {
  const pos = home.indexOf(`id="${id}"`);
  if (pos < 0) throw new Error('Abschnitt fehlt: ' + id);
  let start = home.lastIndexOf('<section', pos);
  const before = home.slice(Math.max(0, start - 80), start);
  const m = before.match(/<div class="band[^"]*">\s*$/);
  const end = home.indexOf('</section>', pos) + '</section>'.length;
  if (m) {
    const bs = start - m[0].length;
    const be = home.indexOf('</div>', end) + '</div>'.length;
    return home.slice(bs, be);
  }
  return home.slice(start, end);
}

// Verweise für Unterseiten umschreiben: #anker -> index.html#anker, #kontakt -> kontakt.html
function fix(html) {
  return html
    .replace(/href="#kontakt"/g, 'href="kontakt.html"')
    .replace(/href="#top"/g, 'href="index.html"')
    .replace(/href="#([a-z][\w-]*)"/g, 'href="index.html#$1"');
}

const LEISTUNGEN = [
  {
    slug: 'unterhaltsreinigung', name: 'Unterhaltsreinigung', kurz: 'Früh, abends oder nachts', foto: 'gastro-boden.jpg',
    alt: 'Restaurant mit schwarz-weißem Fliesenboden, gereinigt',
    meta: 'Unterhaltsreinigung für Büros, Praxen und Verwaltung in Philippsburg und Umgebung. Feste Zeiten, Schlüsselprotokoll, schriftliches Leistungsverzeichnis.',
    lead: 'Regelmäßig, zu Zeiten, die Ihren Betrieb nicht stören. Früh, abends oder nachts, mit eigenem Schlüsselprotokoll.',
    verz: [
      ['Papierkörbe leeren, Müll trennen', 'Büroräume, Teeküche, Flure', 'täglich'],
      ['Böden saugen und feucht wischen', 'alle Räume', 'täglich'],
      ['Schreibtische und freie Flächen', 'Arbeitsplätze, Besprechungsräume', 'täglich'],
      ['Sanitär reinigen, Papier und Seife auffüllen', 'Toiletten, Waschbecken', 'täglich'],
      ['Teeküche: Spüle, Arbeitsfläche, Fronten', 'Küchenbereich', 'täglich'],
      ['Türklinken und Lichtschalter', 'Türen, Schalter', '2× pro Woche'],
      ['Glastüren innen', 'Eingang, Besprechungsräume', 'monatlich'],
    ],
    objekte: ['Büros und Verwaltung', 'Praxen und Pflegeeinrichtungen', 'Treppenhäuser', 'Kitas und Schulen', 'Handel und Gastronomie', 'Produktions- und Lagerflächen'],
    fragen: [
      ['Wann reinigen Sie?', 'Früh, abends oder nachts, je nachdem, wann Ihr Betrieb ruht. Die Zeiten legen wir bei der Begehung fest.'],
      ['Wer hat Zugang zu den Räumen?', 'Nur das eingewiesene Team. Schlüssel und Transponder werden gegen Quittung übergeben und im Objekt-Protokoll geführt.'],
      ['Was passiert mit Unterlagen auf dem Schreibtisch?', 'Wir reinigen, ohne Unterlagen zu bewegen. Clean-Desk-Regeln und Datenschutz sind Teil der Einweisung.'],
    ],
  },
  {
    slug: 'glas-und-fassade', name: 'Glas und Fassade', kurz: 'Auch in der Höhe', foto: 'mauer.jpg',
    alt: 'Gartenmauer, rechte Hälfte vom Schmutz befreit',
    meta: 'Glas- und Fassadenreinigung in Philippsburg und Umgebung: Fensterflächen, Glasfronten, Wintergärten und Steinreinigung, auch in der Höhe.',
    lead: 'Fensterflächen, Glasfronten und Wintergärten. Auch in der Höhe, mit Hubsteiger oder Seilzugangstechnik.',
    verz: [
      ['Fensterflächen innen und außen', 'alle Fenster des Objekts', 'vierteljährlich'],
      ['Glasfronten und Eingangsbereiche', 'Eingang, Schaufenster', 'monatlich'],
      ['Rahmen und Fensterbänke', 'zusammen mit den Scheiben', 'mit der Fensterreinigung'],
      ['Wintergärten', 'Glasflächen, Rahmen, Dachfenster', 'halbjährlich'],
      ['Fassaden, Mauern und Außenflächen', 'Steinreinigung, Entfernen von Verschmutzung', 'nach Vereinbarung'],
      ['Arbeit in der Höhe', 'Hubsteiger oder Seilzugangstechnik', 'nach Vereinbarung'],
    ],
    objekte: ['Büro- und Verwaltungsgebäude', 'Geschäfte mit Schaufenstern', 'Praxen und Kliniken', 'Wohnanlagen', 'Hallen und Betriebsgebäude'],
    fragen: [
      ['Reinigen Sie auch in der Höhe?', 'Ja, mit Hubsteiger oder Seilzugangstechnik. Welche Technik passt, klären wir bei der Begehung.'],
      ['Wie oft sollten Fenster gereinigt werden?', 'Das hängt von Lage und Nutzung ab. Im Leistungsverzeichnis halten wir den Turnus pro Fläche fest.'],
    ],
  },
  {
    slug: 'sanitaer-und-hygiene', name: 'Sanitär und Hygiene', kurz: 'Nach Hygieneplan', foto: 'kita-waschraum.jpg',
    alt: 'Waschraum mit glänzend gereinigten Bodenfliesen',
    meta: 'Sanitär- und Hygienereinigung nach Hygieneplan in Philippsburg und Umgebung: desinfizierende Reinigung, farbcodierte Tücher, Verbrauchsmaterial.',
    lead: 'Desinfizierende Reinigung nach Hygieneplan. Verbrauchsmaterial wird bevorratet und nachgefüllt.',
    verz: [
      ['Toiletten und Waschbecken desinfizierend reinigen', 'alle Sanitärräume', 'täglich'],
      ['Armaturen und Spiegel', 'alle Sanitärräume', 'täglich'],
      ['Böden im Sanitärbereich', 'Fliesen, Fugen', 'täglich'],
      ['Papier, Seife und Handtücher auffüllen', 'alle Spender', 'täglich'],
      ['Duschen und Umkleiden', 'Sozialräume', 'täglich'],
      ['Farbcodierte Tücher je Bereich', 'schriftlich dokumentiert', 'bei jeder Reinigung'],
    ],
    objekte: ['Praxen und Pflege', 'Kitas und Schulen', 'Büros und Verwaltung', 'Gastronomie', 'Industrie und Sozialräume'],
    fragen: [
      ['Welche Mittel setzen Sie in Praxen ein?', 'Ausschließlich gelistete Desinfektionsmittel, abgestimmt auf Ihren Hygieneplan. Das Sicherheitsdatenblatt liegt im Objekt.'],
      ['Wer füllt das Verbrauchsmaterial nach?', 'Wir bevorraten Papier, Seife und Handtücher und füllen sie bei jeder Reinigung nach.'],
    ],
  },
  {
    slug: 'grund-und-sonderreinigung', name: 'Grund- und Sonderreinigung', kurz: 'Nach Umbau, Auszug oder Wasserschaden', foto: 'kita-boden.jpg',
    alt: 'Kita-Eingangsbereich mit glänzend gepflegtem Boden',
    meta: 'Grund- und Sonderreinigung in Philippsburg und Umgebung: nach Umbau, Auszug oder Wasserschaden, Steinböden schleifen, Böden versiegeln.',
    lead: 'Nach Umbau, Auszug oder Wasserschaden. Steinböden schleifen, Böden versiegeln, Teppiche extrahieren.',
    verz: [
      ['Reinigung nach Umbau', 'Staub, Folien- und Farbreste', 'einmalig'],
      ['Reinigung nach Auszug', 'Räume übergabefertig', 'einmalig'],
      ['Nach Wasserschaden', 'Flächen reinigen, Trocknung begleiten', 'nach Einsatz'],
      ['Steinböden schleifen', 'Naturstein, Terrazzo', 'einmalig'],
      ['Böden versiegeln', 'Schutzschicht nach der Grundreinigung', 'einmalig'],
      ['Teppiche extrahieren', 'Tiefenreinigung', 'einmalig'],
    ],
    objekte: ['Büros nach dem Umbau', 'Praxen und Läden', 'Hallen nach Bauarbeiten', 'Kitas und Schulen', 'Gewerbeflächen bei Auszug'],
    fragen: [
      ['Wie schnell können Sie starten?', 'Die Begehung erfolgt innerhalb einer Woche. Bei Dringlichkeit, etwa nach einem Wasserschaden, starten wir früher.'],
      ['Übergeben Sie die Fläche abnahmefertig?', 'Ja. Hallen und Räume nach Bauarbeiten übergeben wir besenrein, Böden nach Vereinbarung gepflegt oder versiegelt.'],
    ],
  },
  {
    slug: 'aussenanlagen-und-winterdienst', name: 'Außenanlagen und Winterdienst', kurz: 'Räumen und Streuen ab 4 Uhr', foto: 'halle.jpg',
    alt: 'Große Halle nach Bauarbeiten, Boden besenrein',
    meta: 'Außenanlagen und Winterdienst in Philippsburg und Umgebung: Räumen und Streuen ab 4 Uhr, Parkflächen, Laub, Kehrmaschine, mit Zeitstempel dokumentiert.',
    lead: 'Räumen und Streuen ab 4 Uhr. Parkflächen, Laub und Kehrmaschine, dokumentiert mit Zeitstempel.',
    verz: [
      ['Räumen und Streuen ab 4 Uhr', 'Zugänge, Zufahrten, Parkplätze', 'bei Schnee und Glätte'],
      ['Parkflächen und Zufahrten kehren', 'Kehrmaschine', 'wöchentlich'],
      ['Laub entfernen', 'Grünflächen, Wege, Parkplätze', 'saisonal'],
      ['Kehrmaschine für größere Flächen', 'Hof, Halle, Betriebsgelände', 'nach Turnus'],
      ['Dokumentation mit Zeitstempel', 'für Ihre Verkehrssicherungspflicht', 'bei jedem Einsatz'],
    ],
    objekte: ['Büro- und Verwaltungsgebäude', 'Betriebsgelände und Hallen', 'Geschäfte mit Parkplatz', 'Wohnanlagen', 'Kitas und Schulen'],
    fragen: [
      ['Wann beginnt der Winterdienst?', 'Räumen und Streuen starten ab 4 Uhr, damit Zugänge vor Betriebsbeginn frei sind.'],
      ['Wie weisen Sie den Winterdienst nach?', 'Jeder Einsatz wird mit Zeitstempel dokumentiert. Das hilft Ihnen bei der Verkehrssicherungspflicht.'],
    ],
  },
];

const KOPF_SEITE = (t) => t;
function head({ title, desc }) {
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0a2a45">
<link rel="icon" href="logo/favicon.png" type="image/png">
<link rel="preload" href="fonts/MonaSans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/stil.css?v=${CSS_V}">
<script src="js/js.js"></script>
</head>
<body>
<div id="oben-marke" class="oben-marke" aria-hidden="true"></div>
<a class="skip" href="#inhalt">Zum Inhalt springen</a>

`;
}
const ende = `
<script src="js/app.js?v=${CSS_V}" defer></script>
</body>
</html>
`;

function seite({ title, desc, main }) {
  return head({ title, desc }) + fix(kopf) + '<main id="inhalt">\n' + fix(main) + '\n</main>\n\n' + fix(fuss) + fix(leiste) + ende;
}

const krumen = (...teile) => `<nav class="krumen" aria-label="Brotkrumen"><ol>${teile.map((t, i) => (t.href ? `<li><a href="${t.href}">${t.name}</a></li>` : `<li aria-current="page">${t.name}</li>`)).join('')}</ol></nav>`;

const kontaktband = `
  <section class="kontaktband" aria-labelledby="h-kb">
    <div class="kontaktband__innen wrap">
      <div>
        <h2 id="h-kb">Wir melden uns innerhalb eines Werktags.</h2>
        <p>Schildern Sie Ihr Objekt in drei Sätzen und wählen Sie einen Tag für die Begehung.</p>
      </div>
      <div class="kontaktband__rechts">
        <a class="kontaktband__nummer" href="tel:+4917658862041">0176 58862041</a>
        <a class="btn" href="#kontakt"><span>Angebot anfordern</span><svg viewBox="0 0 20 12" aria-hidden="true"><path d="M0 6H17M12 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></a>
      </div>
    </div>
  </section>`;

for (const L of LEISTUNGEN) {
  const weitere = LEISTUNGEN.filter(x => x.slug !== L.slug);
  const main = `
  <div class="band band--hero band--seite">
    <section class="subhero wrap" aria-labelledby="h1">
      <div class="subhero__text">
        ${krumen({ name: 'Start', href: '#top' }, { name: 'Leistungen', href: '#leistungen' }, { name: L.name })}
        <h1 id="h1">${L.name} in Philippsburg und Umgebung</h1>
        <p class="subhero__lead">${L.lead}</p>
        <div class="hero__knoepfe">
          <a class="btn" href="#kontakt"><span>Angebot anfordern</span>${SVG_PFEIL.replace('stroke-width="1.6"', 'stroke-width="1.8"')}</a>
          <a class="btn btn--linie btn--tel" href="tel:+4917658862041"><span>0176 58862041</span></a>
        </div>
      </div>
      <figure class="subhero__bild">
        <div class="ebene ebene--hinten" aria-hidden="true"></div>
        <img class="ebene ebene--vorn" src="bilder/${L.foto}" width="1080" height="805" alt="${L.alt}" decoding="async">
      </figure>
    </section>
  </div>

  <section class="abschnitt wrap" id="verzeichnis" aria-labelledby="h-verz">
    <div class="linie" aria-hidden="true"></div>
    <div class="kopfzeile">
      <h2 id="h-verz" class="reveal">Leistungsverzeichnis</h2>
      <p class="reveal">Beispiel für ${L.name}. Ihr Verzeichnis erhalten Sie nach der Begehung pro Raum, mit Turnus.</p>
    </div>
    <div class="verz-wrap reveal">
      <table class="verz">
        <thead><tr><th scope="col">Leistung</th><th scope="col">Umfang</th><th scope="col">Turnus</th></tr></thead>
        <tbody>
${L.verz.map(r => `          <tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('\n')}
        </tbody>
      </table>
    </div>
  </section>

  <div class="band band--tint">
    <section class="abschnitt wrap" aria-labelledby="h-obj">
      <div class="linie" aria-hidden="true"></div>
      <div class="kopfzeile"><h2 id="h-obj" class="reveal">Für welche Objekte</h2></div>
      <ul class="objekte">
${L.objekte.map((o, i) => `        <li class="reveal"${i % 3 ? ` data-delay="${i % 3}"` : ''}>${o}</li>`).join('\n')}
      </ul>
    </section>
  </div>

  <section class="abschnitt wrap" id="fragen" aria-labelledby="h-fr">
    <div class="linie" aria-hidden="true"></div>
    <div class="kopfzeile"><h2 id="h-fr" class="reveal">Fragen zu ${L.name}</h2></div>
    <div class="faq reveal">
${L.fragen.map((f, i) => `      <details name="faq"${i === 0 ? ' open' : ''}><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('\n')}
    </div>
  </section>

  <div class="band band--tint">
    <section class="abschnitt wrap" aria-labelledby="h-wl">
      <div class="linie" aria-hidden="true"></div>
      <div class="kopfzeile"><h2 id="h-wl" class="reveal">Weitere Leistungen</h2></div>
      <ul class="weitere">
${weitere.map((w, i) => `        <li class="reveal"${i % 2 ? ' data-delay="1"' : ''}><a href="${w.slug}.html"><span class="weitere__name">${w.name}</span><span class="weitere__kurz">${w.kurz}</span>${SVG_PFEIL}</a></li>`).join('\n')}
      </ul>
    </section>
  </div>
${kontaktband}`;
  fs.writeFileSync(`${L.slug}.html`, seite({ title: `${L.name} Philippsburg | MM Cleaner`, desc: L.meta, main }));
}

// Kontakt
{
  const kontakt = grab('kontakt').replace('<h2 id="h-kontakt" class="reveal">', '<h1 id="h-kontakt" class="reveal">').replace('Wir melden uns innerhalb eines Werktags.</h2>', 'Wir melden uns innerhalb eines Werktags.</h1>');
  const ablauf = grab('ablauf');
  const main = `
  <div class="band band--hero band--seite">
    <section class="subhero subhero--text wrap" aria-labelledby="h1">
      <div class="subhero__text">
        ${krumen({ name: 'Start', href: '#top' }, { name: 'Kontakt' })}
        <h1 id="h1">Angebot anfordern</h1>
        <p class="subhero__lead">Beschreiben Sie Ihr Objekt, wir melden uns innerhalb eines Werktags und vereinbaren die Begehung.</p>
      </div>
    </section>
  </div>
  ${kontakt.replace(/<h1 id="h-kontakt"/, '<h2 id="h-kontakt"').replace('Werktags.</h1>', 'Werktags.</h2>')}
  ${ablauf}
`;
  fs.writeFileSync('kontakt.html', seite({ title: 'Angebot anfordern | MM Cleaner Gebäudereinigung', desc: 'Angebot für Gebäudereinigung in Philippsburg und Umgebung anfordern. Wir melden uns innerhalb eines Werktags und vereinbaren die Begehung.', main }));
}

// Über uns
{
  const main = `
  <div class="band band--hero band--seite">
    <section class="subhero subhero--text wrap" aria-labelledby="h1">
      <div class="subhero__text">
        ${krumen({ name: 'Start', href: '#top' }, { name: 'Über uns' })}
        <h1 id="h1">MM Cleaner Gebäudereinigung</h1>
        <p class="subhero__lead">Gebäudereinigung für Büros, Praxen, Produktion und Handel in Philippsburg und Umgebung. Feste Ansprechperson, schriftliches Leistungsverzeichnis, monatliche Objektkontrolle.</p>
      </div>
    </section>
  </div>
  ${grab('team')}
  ${grab('standards')}
  ${grab('kunden')}
  ${grab('gebiet')}
${kontaktband}`;
  fs.writeFileSync('ueber-uns.html', seite({ title: 'Über uns | MM Cleaner Gebäudereinigung', desc: 'MM Cleaner Gebäudereinigung aus Philippsburg: feste Ansprechperson, schriftliche Zusagen, Reinigung für Büros, Praxen, Produktion und Handel.', main }));
}


// Rechtliche Seiten (Platzhalter bis zu den echten Angaben)
for (const [datei, titel, inhalt] of [
  ['impressum.html', 'Impressum', '<p>[PLATZHALTER: Vor Veröffentlichung durch die echten Angaben ersetzen (Paragraf 5 DDG): Firmenname, Rechtsform, Anschrift, Vertretungsberechtigte, Telefon, E-Mail, Handelsregister, Umsatzsteuer-ID, Eintrag in die Handwerksrolle.]</p><h2>MM Cleaner Gebäudereinigung</h2><p>[ERGÄNZEN: Anschrift]<br>Philippsburg</p><p>Telefon: <a href="tel:+4917658862041">0176 58862041</a><br>E-Mail: <a href="mailto:info@mmcleaner.de">info@mmcleaner.de</a></p>'],
  ['datenschutz.html', 'Datenschutz', '<p>[PLATZHALTER: Datenschutzerklärung. Vor Veröffentlichung ergänzen: Verantwortlicher, Kontaktformular, Server-Protokolle, Betroffenenrechte, Hosting.]</p>'],
]) {
  const main = `
  <div class="band band--hero band--seite">
    <section class="subhero subhero--text wrap" aria-labelledby="h1">
      <div class="subhero__text">
        ${krumen({ name: 'Start', href: '#top' }, { name: titel })}
        <h1 id="h1">${titel}</h1>
      </div>
    </section>
  </div>
  <section class="abschnitt wrap rechtlich" aria-label="${titel}">
    ${inhalt}
  </section>`;
  fs.writeFileSync(datei, seite({ title: titel + ' | MM Cleaner Gebäudereinigung', desc: titel + ' von MM Cleaner Gebäudereinigung, Philippsburg.', main }));
}

console.log('gebaut:', LEISTUNGEN.length + 4, 'Seiten');
