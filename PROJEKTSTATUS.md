# Version 2.5 – integrierter Projektstand vom 25.12.2026

Basis: vollständige ZIP `Lernen-Test-2.4.zip`, ergänzt um das Modul `Texterkennung-und-Pruefwerkzeug.zip` und lokale Korrekturen. Nicht aus 2.0 neu gebaut. Design, Datenmodell und leere Bibliothek bleiben bestehen.

## Korrekturen
- OCR-Text aus Tesseract-Blöcken, über mehrere physische Zeilen verbundene vollständige Sätze.
- Neue Quellenprüfung beim manuellen KI-Import: Die tatsächlich sichtbare Frage und Antwort werden geprüft. Unbelegte oder mehrdeutige Einträge werden verworfen. Lokale Karten bleiben erhalten, wenn der Import keine belegten Einträge liefert.
- Kurze Blätter erhalten auch bei wenigen belegten Antworten Karten und gegebenenfalls offene Quizfragen. Keine voreingestellten Lernpakete hinzugefügt.
- Korrekturen an Rhesusfaktor, Satzbezug und Rechenausdrücken. Matheaufgaben nur in unterstützten Formaten.
- Service Worker nach Änderung neu generiert. Die Testversion verwendet weiterhin die bestehenden Ressourcen der Hauptseite unter ../lernen-fuer-dumme/ (OCR und Audio). Hauptseite nicht verändert.
- Kein API-Dienst eingebunden oder aufgerufen. Kein Schlüssel notwendig für den lokalen Ablauf.

## Nachkorrektur vor der Veröffentlichung (nur js/make.js, kein Design)
- Falsche Antworten nur noch, wenn sie zur Frage passen (gleiche Frageart, gleiche Antwortform, passendes Geschlecht) und die Quellenprüfung sie nicht als ebenfalls richtig einstuft. Sonst weniger Auswahl oder eine offene Frage.
- „Stimmt das?“ mit falscher Aussage nur, wenn der Text ihr klar widerspricht.
- Texterkennung: „Wilhelm Il.“ wird wieder zu „Wilhelm II.“.
- Facherkennung: Wörter zum Wasserkreislauf ergänzt (Blatt wurde als Mathe eingeordnet).
- Browser-Test tests/test.mjs für 2.5 neu geschrieben (ersetzt die überholten test.mjs und audio.mjs).

## Lokal ausgeführte Prüfungen
- Browser mit tatsächlicher OCR auf Beispielbildern, mobile Ansicht 375×667: Button unten mittig, 339×56 px. Neue Bibliothek leer.
- Drei Blut-Fotos: 11 Karten und 14 Quizfragen (einschließlich Arbeitsauftrag). Blatt 2 allein: 3 Karten und 4 Quizfragen. Drei Wasserkreislauf-Fotos: 14 Karten und 15 Quizfragen. Einzelne Inhalte bleiben Lückentexte.
- PDF mit Text: 4 Karten / 2 Fragen. Gescannte PDF mit OCR: 7 Karten / 9 Fragen. Word: 2 Karten / 2 Fragen. In der Format-Stichprobe keine Seitenfehler.
- Kartenbewertung, anschließendes Neuladen und Lernstand, Quiz sowie Audio-Bedienung mit simulierter Gerätestimme getestet.
- Modul- und Integrationstests: 524 absichtlich falsche Frage-Antwort-Paare verworfen. Von 44 gültigen Fällen wurde einer abgelehnt. Im gesonderten Mock-Vergleich wurden fünf falsche Einträge verworfen, aber auch zwei von vier richtigen. Diese Stichproben sind keine Garantie universeller Quellenkorrektheit.
- Fünf vollständige Rechenausdrücke inklusive negativer Zahl, Punkt-vor-Strich und Klammern bestanden; vorhandene Fachtext-Stichproben auf fehlende/unerwünschte Inhalte geprüft.

## Offen
- Die lokale Methode ist regelbasiert; sie erzeugt noch zu viele Lückentexte und kann Aussagen auslassen. Quellenprüfung kann Fehler übersehen oder richtige Antworten verwerfen. Qualität an eigenen realen Blättern beurteilen, bevor die App produktiv eingesetzt wird.
- Echtes iPhone/Android, Kamera, Handschrift und Schatten, die natürliche herunterladbare Stimme und tatsächliche Offline-Audiowiedergabe sind nicht verifiziert.
- Browser-Test tests/test.mjs: Chromium mit emulierten Handys, kein echtes iPhone/Android. Keine vollständige Abdeckung.
- KI-Anbieter und Datenschutzentscheidung offen; Vergleich ist offline vorbereitet. Keine verifizierten Live-Ergebnisse oder Kostenangaben.
- Veröffentlicht als Git-Tag v2.5 in enooxhq/lernen-test. Das ist der einzige gültige Projektstand; 2.0 und 2.0.1 nicht mehr weiterbauen. Hauptversion unverändert. ZIP-Inhalt ist die bisherige vollständige Test-App mit ihrer bestehenden Laufzeitabhängigkeit zu Hauptseiten-Ressourcen.
