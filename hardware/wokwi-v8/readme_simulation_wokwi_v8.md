# 🔧 Prototype Embarqué — AquaSouss Wokwi V8 (ESP32)

Ce dossier contient le prototype matériel simulé sous **Wokwi (ESP32)** validant la logique de pilotage local, le séquençage strict des électrovannes et l'arrêt d'urgence physique sans dépendance à Internet.

🔗 **Tester la simulation en ligne :** `[Collez ici votre lien public Wokwi]`

---

## 📦 Contenu du dossier
- `sketch.ino` : firmware ESP32 (menu local, machine à états séquentielle, sécurités).
- `diagram.json` : schéma de câblage complet exporté depuis Wokwi.
- `libraries.txt` : bibliothèques Arduino utilisées (ex. affichage TFT `ILI9341`).

---

## 🧩 Composants simulés
- **ESP32 Maître :** contrôleur principal exécutant les sécurités locales.
- **Écran TFT ILI9341 :** affichage du menu local (*Irrigation manuelle*, *Irrigation automatique*, *Réseau hydraulique*, *Synchroniser horloges*, *Alertes et sécurité*, *Historique et bilan*) et de l'état temps réel de `PM` et `EV1–EV3`.
- **6 boutons physiques :**
  - `NEXT` : naviguer dans le menu.
  - `PLUS` / `MINUS` : ajuster les paramètres (durée, secteur).
  - `OK` : valider une action.
  - `RETOUR` : revenir à l'écran précédent.
  - `STOP` *(rouge)* : **arrêt d'urgence immédiat** (coupe la pompe `PM`, ferme toutes les vannes et verrouille le système).
- **Sorties hydrauliques :** commande de la pompe principale `PM` et 3 stations distantes (`EV1`, `EV2`, `EV3`) reliées via bus/radio LoRa simulé.

---

## 🛡️ Règles de sécurité embarquées
1. **Un seul secteur actif à la fois :** impossible d'ouvrir deux électrovannes simultanément.
2. **Ordre d'allumage strict :** ouverture de la vanne confirmée → démarrage de la pompe `PM`.
3. **Ordre d'arrêt strict :** arrêt de la pompe `PM` → fermeture de la vanne.
4. **Autonomie hors ligne :** le contrôleur protège l'installation même en cas de coupure Wi-Fi / Internet.