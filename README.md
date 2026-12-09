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

```bash
# vorübergehend laden: about:debugging#/runtime/this-firefox → „Temporäres Add-on laden…“ → manifest.json
npx web-ext lint --ignore-files DATENSCHUTZ.md README.md docs
npx web-ext build --ignore-files DATENSCHUTZ.md README.md docs
```

Reines JavaScript ohne Build-Schritt – der Code im Repo ist genau der Code im Add-on.
