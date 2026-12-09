<p align="center">
  <img src="icons/icon.svg" width="96" alt="flixCountry-Icon">
</p>

<h1 align="center">flixCountry</h1>
<p align="center"><b>Welche Netflix-Titel laufen auch in einem zweiten Land? – als Firefox-Add-on</b></p>

<p align="center">
  <img src="docs/preview.svg" alt="Beispiel: Länder-Dropdown neben der Suche, Flaggen auf verfügbaren Kacheln">
</p>

> Inoffizielles Add-on. Nicht verbunden mit Netflix.

## Wofür

Für alle, die mit jemandem in einem anderen Land gemeinsam Netflix schauen – zum Beispiel in einer Fernbeziehung. Netflix zeigt dir nur den Katalog deines aktuellen Landes. flixCountry markiert darin, **was es auch im zweiten Land im Abo gibt**, damit ihr schneller etwas Gemeinsames findet.

## Was es macht

- Neben der Netflix-Suche erscheint ein **Dropdown mit Länderflagge**. Dort wählst du genau ein zweites Land (oder „Aus“).
- Titel, die **auch dort auf Netflix** laufen, bekommen die Flagge.
- Titel, die es dort **nicht** gibt, werden abgedunkelt – oder auf Wunsch ganz ausgeblendet.
- Funktioniert in jedem Land: Das „erste“ Land ist immer das, in dem du gerade bist.

## Installation

1. Unter [**Releases**](../../releases) die neueste `.xpi`-Datei herunterladen.
2. In Firefox `about:addons` öffnen → Zahnrad → **„Add-on aus Datei installieren…“** → Datei wählen.
3. **TMDB-Schlüssel eintragen** (kostenlos): auf [themoviedb.org](https://www.themoviedb.org) registrieren → Einstellungen → API → Schlüssel kopieren → in `about:addons` → flixCountry → Einstellungen einfügen.

Die Datei ist von Mozilla signiert und funktioniert in jedem normalen Firefox (ab Version 140).

## So funktioniert es

```
Netflix-Kachel (Netflix-ID)
  └─► Wikidata: Netflix-ID → IMDb-ID
  └─► TMDB: IMDb-ID → Film/Serie
  └─► TMDB „Watch Providers“ (Daten von JustWatch): in welchen Ländern im Netflix-Abo?
```

Ergebnisse werden 3 Tage lokal gespeichert – ein Wechsel des Zweitlands lädt nichts neu.

## Datenschutz

Es werden nur **Titel und Netflix-ID** der angezeigten Kacheln an Wikidata und TMDB geschickt – ohne Cookies, ohne Kontodaten, ohne Tracking. Dein TMDB-Schlüssel bleibt in deinem Browser. Details: [DATENSCHUTZ.md](DATENSCHUTZ.md).

Verfügbarkeitsdaten: TMDB / JustWatch. Dieses Produkt nutzt die TMDB-API, ist aber nicht von TMDB unterstützt oder zertifiziert.

## Selbst entwickeln

Reines JavaScript ohne Build-Schritt – der Code im Repo ist genau der Code im Add-on.

```
manifest.json
src/
├── background/            Hintergrund: Netflix-ID → Länder mit Netflix-Abo
│   ├── net.js             Begrenzung paralleler Anfragen
│   ├── tmdb.js            TMDB-Zugriff mit deinem Schlüssel
│   ├── wikidata.js        Netflix-ID → IMDb-ID (gebündelte Abfragen)
│   ├── availability.js    Verfügbarkeit pro Land, mit Cache
│   └── main.js            Einstieg: Nachrichten vom Inhaltsskript
├── content/               auf netflix.com
│   ├── state.js           gewähltes Land, Einstellungen, Ergebnisse
│   ├── ui.js              kleiner DOM-Helfer
│   ├── control.js         Länder-Dropdown neben der Suche
│   ├── tiles.js           Kacheln markieren (Flagge / abdunkeln / ausblenden)
│   ├── main.js            Einstieg: Einstellungen laden, auf Änderungen reagieren
│   └── content.css
├── shared/countries.js    Länderliste (Inhaltsskript + Einstellungen)
└── options/               Einstellungsseite
tests/                     Tests ohne Internet
```

Die Dateien werden in der Reihenfolge aus `manifest.json` geladen und teilen sich einen gemeinsamen Bereich – deshalb kommen Hilfsdateien zuerst und `main.js` zuletzt.

```bash
node tests/load-order.test.mjs   # alle Dateien laden in Manifest-Reihenfolge fehlerfrei
npx web-ext lint                 # Mozillas Prüfung
npx web-ext build                # Paket nach dist/ (README, Tests usw. bleiben draußen)
```

Vorübergehend laden: `about:debugging#/runtime/this-firefox` → „Temporäres Add-on laden…“ → `manifest.json`.
