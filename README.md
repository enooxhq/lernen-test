# Lernen – Testversion 2.5 (nur eigene Unterlagen)

Siehe `ARCHITEKTUR.md` (Aufbau) und `PROJEKTSTATUS.md` (Integration, Tests und Grenzen).

Getrennte Testversion. Texterkennung und Stimme lädt sie aus `../lernen-fuer-dumme/` (gleiche Adresse), der Speicher ist getrennt.

Einfache Lern-App (PWA) für iPhone, Android und PC. Blatt fotografieren, verstehen, üben, wiederholen.

- Läuft komplett im Browser. Kein Konto, kein Server, keine Werbung, keine laufenden Kosten.
- Fotos, Namen, Noten und Lernstand bleiben nur auf dem eigenen Gerät (IndexedDB).
- In diesem Repository liegen nur App-Code und unpersönliche Testunterlagen. Keine persönlichen Daten.

## Aufbau

| Ordner | Inhalt |
| --- | --- |
| `js/zeilen.js`, `js/saetze.js` | OCR-Text und vollständige Sätze |
| `js/pruefen.js` | konservative Quellenprüfung importierter KI-Fragen |
| `js/make.js` | macht aus Blatt-Text Lerninhalte |
| `js/learn.js` | Wiederholung, Tagesplan, Noten |
| `js/ocr.js` | Texterkennung auf dem Gerät |
| `js/audio.js`, `js/sprache.js` | Vorlesen und Aussprache |
| `erinnerung/` | Kalenderdateien für tägliche Erinnerungen |
| `werkzeug/` | Skripte zum Bauen und Vertonen |

## Testen

`node tests/integration25.mjs`

`node tests/modul/saetze.mjs`, `node tests/modul/aussagen.mjs`, `node tests/modul/karten.mjs`, `node tests/modul/haerte.mjs` und `node tests/modul/blind.mjs`.

Die älteren Browser-Tests enthalten noch Erwartungen an entfernte Fertigthemen. Aktuelle Browser-Stichproben: `PROJEKTSTATUS.md`.

## Ändern

Nach jeder Änderung `node werkzeug/bauen.mjs` ausführen. Das Skript erneuert `sw.js`, damit die Handys die neue Version laden.

## Lizenzen fremder Teile

Texte dazu in `licenses/`.

- Tesseract.js und Tesseract-Sprachdaten (Apache 2.0)
- PDF.js (Apache 2.0)
- ONNX Runtime Web (MIT)
- Lucide-Symbole (ISC)
- Schrift Atkinson Hyperlegible (SIL OFL)
- Stimme: Supertonic 3 von Supertone Inc. Code MIT, Modell [OpenRAIL-M](https://huggingface.co/supertone-oss-archive/supertonic-3/blob/main/LICENSE) mit Nutzungsbeschränkungen. 
- Schrift Lexend (SIL OFL)
