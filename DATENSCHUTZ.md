# Datenschutz – flixCountry

flixCountry ist ein inoffizielles Add-on und nicht mit Netflix verbunden.

## Welche Daten werden übertragen?
Wenn ein Zweitland gewählt ist, liest das Add-on auf netflix.com die **Netflix-IDs** und **Titel** der angezeigten Kacheln aus (Website-Inhalt). Diese werden an folgende Dienste gesendet:

- **Wikidata** (query.wikidata.org): Netflix-IDs, um die zugehörige IMDb-ID zu ermitteln.
- **TMDB** (api.themoviedb.org): IMDb-ID bzw. – falls keine gefunden wurde – der Titel zur Suche, sowie deine TMDB-ID-Abfragen zur Verfügbarkeit (Watch-Provider, Daten von JustWatch). Dabei wird dein eigener TMDB-Schlüssel mitgeschickt.

Es werden keine Kontodaten, Profilnamen, Verläufe oder sonstige persönliche Daten von Netflix gelesen oder übertragen. Die Dienste sehen wie bei jedem Webzugriff deine IP-Adresse; es gelten deren Datenschutzerklärungen.

## Was wird lokal gespeichert?
- `storage.sync`: dein TMDB-Schlüssel, das gewählte Zweitland, die Einstellung „ausblenden/abdunkeln“.
- `storage.local`: Cache pro Titel (Netflix-ID → Länder mit Netflix-Abo-Verfügbarkeit), ca. 3 Tage gültig. Über „Cache leeren“ in den Einstellungen löschbar.

## Tracking
Kein Tracking, keine Analyse, keine Werbung, keine Weitergabe an Dritte außer den oben genannten Abfragen.
