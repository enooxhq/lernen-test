# Lernen – Testversion 2.0

Getrennte Testversion. Texterkennung und Stimme lädt sie aus `../lernen-fuer-dumme/` (gleiche Adresse), der Speicher ist getrennt.

Einfache Lern-App (PWA) für iPhone, Android und PC. Blatt fotografieren, verstehen, üben, wiederholen.

- Läuft komplett im Browser. Kein Konto, kein Server, keine Werbung, keine laufenden Kosten.
- Fotos, Namen, Noten und Lernstand bleiben nur auf dem eigenen Gerät (IndexedDB).
- In diesem Repository liegen nur App-Code, allgemeine Lernthemen und Tondateien. Keine persönlichen Daten.

## Aufbau

| Ordner | Inhalt |
| --- | --- |
| `js/packs.js` | fertige Lernthemen |
| `js/make.js` | macht aus Blatt-Text Lerninhalte |
| `js/learn.js` | Wiederholung, Tagesplan, Noten |
| `js/ocr.js` | Texterkennung auf dem Gerät |
| `js/audio.js`, `js/sprache.js` | Vorlesen und Aussprache |
| `audio/` | fertige Tondateien zu den Themen |
| `erinnerung/` | Kalenderdateien für tägliche Erinnerungen |
| `werkzeug/` | Skripte zum Bauen und Vertonen |

## Testen

`npm i playwright && npx playwright install chromium && APP1=../lernen-fuer-dumme node tests/test.mjs`

## Ändern

Nach jeder Änderung `node werkzeug/bauen.mjs` ausführen. Das Skript erneuert `sw.js`, damit die Handys die neue Version laden.

## Lizenzen fremder Teile

Texte dazu in `licenses/`.

- Tesseract.js und Tesseract-Sprachdaten (Apache 2.0)
- PDF.js (Apache 2.0)
- ONNX Runtime Web (MIT)
- Lucide-Symbole (ISC)
- Schrift Atkinson Hyperlegible (SIL OFL)
- Stimme: Supertonic 3 von Supertone Inc. Code MIT, Modell [OpenRAIL-M](https://huggingface.co/supertone-oss-archive/supertonic-3/blob/main/LICENSE) mit Nutzungsbeschränkungen. Die Tondateien in `audio/` sind künstlich erzeugt.
- Schrift Lexend (SIL OFL)
