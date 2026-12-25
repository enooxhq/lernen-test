# Lernen – Architektur (Testversion 2.5)

Kernidee: **Nur eigene Unterlagen.** Die Bibliothek ist beim ersten Start leer. Es gibt keine mitgelieferten Themen, Glossare oder Ausbildungsinhalte. Alles Gelernte entsteht aus Foto, PDF, Word oder Text des Nutzers.

## Ablauf
Eingabe (`app.js` add/read) → Text (`ocr.js` für Foto/PDF, `docx.js` für Word, Tastatur) → Prüfen und Korrigieren (review) → Lernmaterial (`make.js`) → Quellen (`quelle.js`) → Speicher (`db.js`) → Lernen (Karteikarten, Quiz, Audio, Zusammenfassung) → Wiederholung (`learn.js`).

## Module
| Datei | Aufgabe | Erweiterbar durch |
| --- | --- | --- |
| `js/make.js` | Regelbasierte Umwandlung Text → Karten, Quiz, Lücken, offene Fragen, Zusammenfassung. Nur Inhalte und Wörter aus dem Text. | Austauschbar durch KI-Erzeuger (gleiche Rückgabe `{summary,simple,items}`) |
| `js/zeilen.js`, `js/saetze.js` | OCR-Zeilen verbinden, Satzgrenzen erkennen. | – |
| `js/pruefen.js` | Regelbasierte Prüfung sichtbarer KI-Fragen und Antworten gegen Quellen. Kann richtige Inhalte ablehnen und Fehler übersehen. | – |
| `js/quelle.js` | Ordnet jede Frage der Seite zu, auf der die Antwort steht. | – |
| `js/docx.js` | Liest Word-Dateien (Text, Seitenumbrüche) ohne Server. | Weitere Formate (z. B. .txt, .odt) |
| `js/ocr.js` | Texterkennung auf dem Gerät. | – |
| `js/learn.js` | Wiederholabstände (Leitner 0/1/3/7/14/30/60 Tage), Tagesplan. | – |
| `js/audio.js`, `js/sprache.js`, `js/stimme-worker.js` | Vorlesen, natürliche Stimme, Geschwindigkeit. | – |
| `js/db.js` | IndexedDB: Themen, Bilder/Originale, Fortschritt. | – |
| `js/app.js` | Oberfläche und Routen. | Spätere Aufteilung in Ansichten |
| `sw.js` | Offline-Dateien. Nach jeder Änderung neu bauen: `node werkzeug/bauen.mjs` | – |

## Datenmodell Thema
`{id, kind:'sheet', title, subject, text, images[], files[], pageCount, summary[], simple[], items[]}`
Item: `{id, type: card|mc|input|task, q, a, opts?, ex, pg?}`; `pg` = Seite der Quelle, `ex` = Fundstelle im Blatt.

## Regeln gegen erfundene Inhalte
- Antworten, falsche Antwortmöglichkeiten (Wörter), Zusammenfassung und Erklärungen stammen nur aus dem Text.
- Zahlen als falsche Antworten sind rein rechnerisch abgeleitet.
- Aufgaben ohne passende Stelle im Blatt zeigen: „Für diese Aufgabe gibt es noch keine Lösung. Schau auf deinem Blatt nach.“
- Zu wenig Text (keine verwertbaren Karten oder Fragen) ergibt eine Fehlermeldung statt leerer Karten.
- Gleiches Blatt zweimal: Hinweis „Schon vorhanden“.

## KI-Integration (nicht eingebaut, wartet auf Freigabe)
Siehe `KI-EMPFEHLUNG.md` und `ki-test/` (Testwerkzeug mit Quellenprüfung). Der Erzeuger in `make.js` hat eine feste Schnittstelle, ein KI-Erzeuger kann später daneben stehen, mit Prüfung gegen den Originaltext.
