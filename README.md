Git from the Site: https://speedyexotica.github.io/Passcode-Search/ <br>
Git von der Seite: https://speedyexotica.github.io/Passcode-Search/
# Yu-Gi-Oh! Passcode Scanner (Edison)

Eine statische Webseite, die per Handykamera den 8-stelligen Passcode unten links auf einer Yu-Gi-Oh!-Karte liest und prüft, ob die Karte im Edison-Format erlaubt ist (Banliste, Erscheinungsdatum, Errata). Karten lassen sich auch über die Suche nach deutschem oder englischem Namen finden.

Alles läuft im Browser: Die Texterkennung (Tesseract.js), die Kartendaten und die Kartenbilder liegen in diesem Ordner. Das Kamerabild wird nicht gespeichert oder übertragen. Nur der Link „Rulings auf edisonrul.ing“ und die optionale Weiterleitung führen auf eine externe Seite.

## Ordnerstruktur

```
/
├── index.html              Seite mit Layout (CSS) und Sicherheitsrichtlinie (CSP)
├── README.md               diese Beschreibung
└── data/
    ├── js/
    │   ├── app.js          gesamte Programmlogik, Banliste und Edison-Errata
    │   └── edison-cards.json   Kartendaten (Passcode, Namen, Typ, Datum, Text)
    ├── img/
    │   ├── favicon.ico
    │   └── cards_small/    Kartenbilder, Dateiname = Passcode ohne führende Nullen (.webp)
    └── ocr-offline/        Tesseract.js 7.0.0, WASM-Kern, englische Sprachdaten, Lizenzen
```

Alle Pfade in `index.html` und `data/js/app.js` gelten relativ zu `index.html`.

## Veröffentlichen

Den Inhalt dieses Ordners unverändert hochladen, zum Beispiel in ein Repository mit GitHub Pages. Die Kamera funktioniert nur über HTTPS oder `localhost`. Direkt als Datei geöffnet (`file://`) lädt die Kartendatei nicht.

Lokal testen geht mit einem einfachen Webserver im Ordner, zum Beispiel `npx http-server .` oder `python3 -m http.server`.

## Quellen und Lizenzen

- Banliste und Errata: [edisonformat.com](https://www.edisonformat.com/)
- Rulings-Links: [edisonrul.ing](https://edisonrul.ing/)
- Texterkennung: Tesseract.js unter Apache License 2.0, Einzelheiten in `data/ocr-offline/LIZENZEN.txt`

Yu-Gi-Oh! ist eine Marke von Konami. Diese Seite ist ein inoffizielles Fanprojekt.
