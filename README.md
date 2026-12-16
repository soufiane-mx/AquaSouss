# 💧 AquaSouss — Irrigation Automatisée & Sécurisée (Souss-Massa)

![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=flat-square&logo=react)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi)
![MySQL](https://img.shields.io/badge/Database-MySQL%208-4479A1?style=flat-square&logo=mysql)
![ESP32](https://img.shields.io/badge/IoT-ESP32%20%2B%20LoRa%20(Wokwi%20V8)-E7352C?style=flat-square&logo=espressif)
![Gemini](https://img.shields.io/badge/AI-Mosa3id%20Darija%20(Read--Only)-4285F4?style=flat-square)

**AquaSouss** est une plateforme AgriTech hybride (**IoT + SaaS**) conçue pour automatiser et sécuriser l'irrigation multisecteur dans le bassin du **Souss-Massa (Maroc)**, tout en garantissant au propriétaire un historique fiable et le contrôle humain à distance.

> 🏆 Projet conçu et développé dans le cadre du **Mega Hackathon** organisé par **Boost Hub — Universiapolis (Agadir)**.

- 🔗 **Simulation matérielle (Wokwi V8) :** [`hardware/wokwi-v8/`](./hardware/wokwi-v8/README.md) *(ajoutez ici votre lien public Wokwi)*
- 🏗️ **Architecture détaillée :** [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- 📄 **Documentation complète (Cahier des charges, L1–L4, Pitch) :** [`docs/`](./docs/)

---

## 🎯 Problème & Solution

Face à la baisse critique de la nappe phréatique du Souss-Massa, les propriétaires d'exploitations de 5 à 40 ha qui délèguent l'irrigation manuelle s'exposent aux erreurs de manipulation, aux incidents hydrauliques et à l'absence de traçabilité.

**AquaSouss** repose sur trois piliers :
1. **Automatisation séquentielle sécurisée :** un seul secteur actif à la fois (`EV1`–`EV3`), confirmation d'ouverture avant démarrage de la pompe `PM`, et arrêt d'urgence physique/logiciel.
2. **Données terrain en temps réel :** suivi du bassin, du débit, de l'humidité du sol et historique cumulé des cycles et volumes.
3. **Contrôle humain conservé :** workflow d'approbation temps réel **Technicien (`USER`) → Propriétaire (`ADMIN`)** via WebSocket, et assistant **Mosa3id AquaSouss** en **Darija / Français** strictement en lecture seule.

---

## 🏗️ Architecture Globale

```mermaid
flowchart LR
    subgraph Terrain["Station de Tête & Parcelles (Wokwi V8 / ESP32)"]
        Bassin["Bassin + Capteur Niveau"] --> ESP32["ESP32 Maître\n(Sécurité locale + Écran ILI9341 + STOP)"]
        Pompe["Pompe PM + Débitmètre"] --> ESP32
        ESP32 -- "Radio LoRa" --> EV1["EV1 · Secteur 1\n(Sonde Humidité)"]
        ESP32 -- "Radio LoRa" --> EV2["EV2 · Secteur 2\n(Sonde Humidité)"]
        ESP32 -- "Radio LoRa" --> EV3["EV3 · Secteur 3\n(Sonde Humidité)"]
    end

    subgraph Cloud["Backend Python FastAPI"]
        MQTT["Adaptateur MQTT /\nSimulateur V8"] --> API["API REST & Moteur\nSéquentiel"]
        API <--> DB[("MySQL 8\naquasouss_mvp")]
        API <--> Gemini["Google Gemini API\n(Mosa3id Lecture Seule)"]
        API --> WS["Serveur WebSocket\nTemps Réel"]
    end

    subgraph Web["Frontend React + Vite"]
        Admin["Interface ADMIN\n(Validation, Carte 2D, Alertes)"]
        Tech["Interface USER\n(Demande d'arrosage)"]
    end

    ESP32 <--> |"Wi-Fi / MQTT"| MQTT
    WS <--> Admin
    WS <--> Tech
```

*(Voir aussi le schéma complet dans [`assets/architecture.png`](./assets/architecture.png)).*

---

## 📁 Structure du Dépôt

```text
AquaSouss/
├── assets/                   # Schéma d'architecture et captures d'écran
├── backend/                  # API Python FastAPI, WebSocket, moteur séquentiel, Gemini & tests
├── database/                 # Export SQL optionnel de la base MySQL (aquasouss_mvp)
├── docs/                     # Cahier des charges, études L1-L4, Pitch Deck, ARCHITECTURE.md
├── frontend/                 # Application Web React + Vite + Tailwind + Carte 2D SVG
├── hardware/                 # Simulation ESP32 Wokwi V8 (sketch.ino, diagram.json, README)
├── .gitignore
└── README.md
```

---

## 📸 Aperçu de l'Application & du Prototype

| Tableau de bord Administrateur | Vue Technicien (Demande & Droits) |
| :---: | :---: |
| ![Dashboard Admin](assets/Screenshots/AquaSouss_Interface_Admin.png) | ![Vue Technicien](assets/Screenshots/AquaSouss_Interface_User.png) |

| Pilotage Irrigation (Admin) | Historique & Suivi |
| :---: | :---: |
| ![Irrigation Admin](assets/Screenshots/AquaSouss_Admin_irrigation.png) | ![Historique](assets/Screenshots/AquaSouss_Historique.png) |

| Assistant Mosa3id (Darija — Lecture seule) | Circuit Embarqué ESP32 (Wokwi V8) |
| :---: | :---: |
| ![Chatbot Darija](assets/Screenshots/AquaSouss_Interface_Mosa3id_AquaSouss.png) | ![Wokwi V8](assets/AquaSouss_wokwi-v8_prototype.png) |

| Écran d'Authentification | Architecture Globale (IoT & SaaS) |
| :---: | :---: |
| ![Authentification](assets/Screenshots/AquaSouss_Authentification.png) | ![Architecture AquaSouss](assets/AquaSouss_Architecture.jpeg) |

## 🚀 Guide Complet d'Installation et de Lancement (Local)

### Prérequis
- **Python 3.12** (version officielle Windows recommandée pour éviter les erreurs de compilation de `cryptography`)
- **Node.js 18+** (`npm`)
- **MySQL 8** (via **XAMPP**, **WAMP** ou **MySQL Server**)
- **Git**

### 1. Cloner le dépôt
```powershell
git clone https://github.com/VOTRE_COMPTE/AquaSouss.git
cd AquaSouss
```

### 2. Démarrer MySQL
1. Ouvrez **XAMPP** (ou WAMP) et démarrez **MySQL** (port `3306`).
2. *(Optionnel)* Créez la base `aquasouss_mvp` dans phpMyAdmin (`http://localhost/phpmyadmin`), ou laissez le script `app.seed` la créer automatiquement.

### 3. Configurer et lancer le Backend (FastAPI)
Ouvrez un **premier terminal PowerShell** à la racine du projet :

```powershell
cd backend

# Créer l'environnement virtuel avec Python 3.12
py -3.12 -m venv venv

# Activer l'environnement virtuel
.\venv\Scripts\Activate.ps1

# Installer les dépendances Python
python -m pip install -r requirements.txt

# Créer le fichier .env à partir du modèle
copy .env.example .env
```

Ouvrez **`backend/.env`** et vérifiez que chaque variable est bien sur sa propre ligne :

```env
DATABASE_URL=mysql+pymysql://root:@localhost:3306/aquasouss_mvp
JWT_SECRET_KEY=aquasouss_secret_key_2026
GEMINI_API_KEY=votre_cle_api_google_gemini
HARDWARE_MODE=simulation
MQTT_BROKER_HOST=localhost
MQTT_BROKER_PORT=1883
```
*(Note : pour XAMPP par défaut, le mot de passe `root` est vide $\rightarrow$ `root:@localhost`. Si votre MySQL a un mot de passe, ajoutez-le entre `root:` et `@localhost`.)*

Initialisez la base de données puis démarrez le serveur :

```powershell
# Créer les tables et les comptes de démonstration (Domaine Souss Nord)
python -m app.seed

# Lancer l'API FastAPI + WebSocket
uvicorn app.main:app --reload --port 8000
```
- **API :** `http://127.0.0.1:8000`
- **Documentation Swagger :** `http://127.0.0.1:8000/docs`

### 4. Lancer le Frontend (React + Vite)
Laissez le premier terminal ouvert, ouvrez un **second terminal PowerShell** à la racine du projet :

```powershell
cd frontend
npm install
npm run dev
```
- **Interface Web :** `http://localhost:5173`

---

## 🔐 Comptes de Démonstration (`Domaine Souss Nord` — 8 ha)

| Rôle | Email | Mot de passe | Permissions |
| :--- | :--- | :--- | :--- |
| **Propriétaire (`ADMIN`)** | `rachid@domaine-souss.ma` | `Admin1234!` | Tableau de bord complet, carte 2D, validation temps réel, alertes, Mosa3id |
| **Technicien (`USER`)** | `youssef@domaine-souss.ma` | `User1234!` | Secteurs assignés, demande d'irrigation soumise à approbation |

*Astuce : ouvrez deux fenêtres côte à côte (dont une en navigation privée) pour connecter Rachid et Youssef simultanément et observer la synchronisation WebSocket en direct.*

---

## 🧪 Tests Automatisés & Simulation Wokwi

### Lancer les tests backend (`pytest`)
```powershell
cd backend
.\venv\Scripts\Activate.ps1
pytest
```

### Tester la simulation matérielle (Wokwi V8)
Consultez [`hardware/wokwi-v8/README.md`](./hardware/wokwi-v8/README.md) pour ouvrir le circuit ESP32 + écran TFT `ILI9341` + 6 boutons physiques (dont l'arrêt d'urgence `STOP`).

---

## 🛠️ Dépannage Rapide

- **Erreur PowerShell sur `Activate.ps1` :** exécutez une fois `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`.
- **Erreur `No module named 'email_validator'` :** lancez `python -m pip install email-validator` dans le `venv`.
- **Erreur MySQL `(1045, Access denied)` :** vérifiez `DATABASE_URL` dans `backend/.env` et assurez-vous que MySQL est démarré dans XAMPP.
- **Mot de passe refusé alors que le seed existe déjà :** réinitialisez le mot de passe de Rachid depuis `backend/` (avec `venv` activé) :
  ```powershell
  python -c "from app.database import SessionLocal; from app.models.models import User; from app.security.auth import hash_password; db = SessionLocal(); u = db.query(User).filter(User.email=='rachid@domaine-souss.ma').first(); u.password_hash = hash_password('Admin1234!'); db.commit(); print('OK')"
  ```

---

## 👥 Équipe & Contexte

Projet réalisé dans le cadre du **Mega Hackathon — Boost Hub (Universiapolis, Agadir)** par une équipe pluridisciplinaire structurée en trois pôles (**Tech**, **Business** et **Métier**) :

- **Soufiane Boukhmira**
- **Ilyas Latrach**
- **Mohamed El Kacemi**