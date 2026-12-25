# KI-Qualitätsvergleich – vorbereitet, nicht live getestet

Nur die enthaltenen unpersönlichen Beispielblätter (Blut und Wasserkreislauf) verwenden. Keine echten Schulblätter mit persönlichen Daten, keine Schlüssel in Dateien, Chats oder der öffentlichen App.

## Kostenlos und ohne Netz testen

Aus dem Projektordner:

```
node ki-test/run.mjs --mock
node ki-test/run.mjs --dry --blatt wasser
```

Der Mock enthält vier gültige und fünf absichtlich falsche Einträge zum Blut. Die Quellenprüfung verwirft alle fünf falschen, aber auch zwei gültige Einträge. Das ist ein beobachteter Qualitätsgrenzfall, kein Produktivtest eines KI-Modells. Der Bericht in `ki-test/ergebnisse/` vergleicht die lokalen Karten mit der Mock-Antwort. Die heuristische Abdeckung ist lediglich ein Anhaltspunkt.

## Später – erst nach Freigabe

Der Live-Aufruf für Gemini ist gesperrt. OpenAI und Anthropic sind vorbereitet, aber nicht mit einem echten Zugang getestet. Vor einem Test: Anbieterbedingungen und Modellkennung prüfen, Kostenlimit festlegen, Freigabe einholen. Schlüssel nur als Umgebungsvariable `OPENAI_API_KEY` bzw. `ANTHROPIC_API_KEY`. Für den echten Aufruf sind ausdrücklich `--live --provider openai --model MODELLKENNUNG` oder `--live --provider anthropic --model MODELLKENNUNG` nötig. `--verify-ai` löst einen weiteren kostenpflichtigen Aufruf aus. Ein aktueller Preis wird nicht angenommen. Die Auswertung zeigt den gemeldeten Tokenverbrauch.
