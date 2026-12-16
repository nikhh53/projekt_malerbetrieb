# Voss & Söhne – fiktiver Malerbetrieb (Testprojekt)

Test-Website für einen erfundenen Hamburger Malerbetrieb. Alle Namen, Zahlen, Adressen und Kundenstimmen sind erfunden.

Statisch, ohne Build-Schritt und ohne Bibliotheken: `index.html`, `leistungen.html`, `projekte.html`, `kontakt.html`, dazu `css/style.css` und `js/app.js`. Zum Ansehen reicht das Öffnen von `index.html` oder `python3 -m http.server`.

## Bewusste Entscheidungen

- **Pinsel statt Mauszeiger:** Der Cursor ist ein Pinsel, der eine verblassende Farbspur in der gewählten Farbe zieht. Auf Touchgeräten entfällt er, dort gibt es normale Bedienung.
- **Eine Farbe für die ganze Seite:** Die Auswahl (Wand, Farbfächer, Leistungen) färbt Akzente, Menü-Unterstriche, Fortschrittsstreifen und Hover-Flächen und bleibt beim Seitenwechsel erhalten.
- **Wand zum Selbststreichen** im Hero (Canvas), dazu „Rest streichen“ mit Farbwalze.
- **Vorher/Nachher-Regler** mit echtem Bereichs-Eingabefeld, damit er per Tastatur und Touch bedienbar bleibt. Die Zimmer sind aus CSS gezeichnet, keine Stockfotos.
- **Bewegung abschaltbar:** Bei „Bewegung reduzieren“ entfallen Cursor-Spur, Einblend-Effekte, Lauftext und Walzen-Animation.
- **Farbmengen-Rechner** als kleine echte Funktion statt reiner Optik.
- **Kein Versand:** Das Kontaktformular sendet nichts, es zeigt nur eine Bestätigung.
- **Handwerk statt Template:** keine Frameworks, jede Zeile ist selbst geschrieben und erklärbar.
