# Hansen & Kruse – fiktiver Malerbetrieb (Testprojekt)

Test-Website für einen erfundenen Hamburger Malerbetrieb. Alle Namen, Zahlen, Adressen und Kundenstimmen sind erfunden.

Statisch, ohne Build-Schritt und ohne Bibliotheken: `index.html`, `leistungen.html`, `projekte.html`, `kontakt.html`, dazu `css/style.css` und `js/app.js`. Zum Ansehen reicht das Öffnen von `index.html` oder `python3 -m http.server`.

## Bewusste Entscheidungen

- **Pinsel statt Mauszeiger:** Der Cursor ist ein selbst gezeichneter Pinsel in der gewählten Farbe. Ein Klick lässt einen Tropfen fallen (Fall, Aufprall, Spritzer). Auf Touchgeräten entfällt er, dort gibt es normale Bedienung.
- **Angemalte Buttons und Marker:** Hover-Flächen, Überschrift-Marker und Menü-Unterstriche werden per Pinselstrich-Maske (SVG-Maske mit ausgefranstem Rand) hineingezogen, nicht einfach eingeblendet.
- **Farbtropfen-Kanten** zwischen Abschnitten, Malerkrepp an Karten, Körnung über der Seite und ein schräges Laufband sollen die Seite handgemacht statt nach Template wirken lassen.
- **Eine Farbe für die ganze Seite:** Die Auswahl (Wand, Farbfächer, Leistungen) färbt Akzente, Menü-Unterstriche, Fortschrittsstreifen und Hover-Flächen und bleibt beim Seitenwechsel erhalten.
- **Wand zum Selbststreichen** im Hero (Canvas), dazu „Rest streichen“ mit Farbwalze.
- **Vorher/Nachher-Regler** mit echtem Bereichs-Eingabefeld, damit er per Tastatur und Touch bedienbar bleibt. Die Zimmer sind aus CSS gezeichnet, keine Stockfotos.
- **Bewegung abschaltbar:** Bei „Bewegung reduzieren“ entfallen Cursor-Spur, Einblend-Effekte, Lauftext und Walzen-Animation.
- **Farbmengen-Rechner** als kleine echte Funktion statt reiner Optik.
- **Kein Versand:** Das Kontaktformular sendet nichts, es zeigt nur eine Bestätigung.
- **Handwerk statt Template:** keine Frameworks, jede Zeile ist selbst geschrieben und erklärbar.

## Schrift

Überschriften: Inter Display Black (`fonts/inter-display-black.woff2`, auf Latin zugeschnitten), SIL Open Font License 1.1, © The Inter Project Authors (https://github.com/rsms/inter). Selbst gehostet, kein Google-Fonts-Link. Fließtext nutzt die Systemschrift.
