# [BANDNAME] – Band-Website

Website für die Band auf Basis des Claude-Designs.

## Struktur

| Ordner | Inhalt | Versioniert? |
| --- | --- | --- |
| `design/` | Claude-Design-Export (`.dc.html`, `_runtime/`, Assets) – vormals `template/` | nein (in `.gitignore`) |
| `media/` | Rohbilder & GIF – vormals `Erste Bilder/` | nein (in `.gitignore`) |
| `site/` | die eigentliche Website (folgt) | ja |

## Design lokal ansehen

Im Ordner `design/` einen lokalen Server starten, z. B.:

```powershell
cd design
python -m http.server 8000
```

Danach öffnen:

- Startseite: <http://localhost:8000/Main.dc.html>
- Termine: <http://localhost:8000/Termine.dc.html>

## Hinweise

- `design/` und `media/` sind bewusst nicht im Git – so bleiben der große Design-Export und die Rohbilder draußen, bis wir sie final aufbereitet übernehmen.
- Im Design stehen noch Platzhalter wie `[BANDNAME]`, `[STADT]`, `[Titel des Stücks]` usw.
