# 🚀 Guide d'Installation et de Lancement — AquaSouss

Ce guide détaille toutes les étapes et commandes nécessaires pour installer, configurer et lancer l'application **AquaSouss** en local sur votre machine (Windows PowerShell).

---

## 1. Prérequis

Assurez-vous d'avoir installé les outils suivants avant de commencer :
- **Python 3.10+** (avec `pip`)
- **Node.js 18+** (avec `npm`)
- **MySQL 8** (via **XAMPP**, **WAMP** ou **MySQL Server**)
- **Git**

---

## 2. Cloner le projet

Ouvrez un terminal PowerShell dans le dossier de votre choix et exécutez :

```powershell
git clone https://github.com/VOTRE_COMPTE/AquaSouss.git
cd AquaSouss
```

---

## 3. Démarrer et préparer la base de données MySQL

1. Ouvrez **XAMPP** (ou WAMP) et cliquez sur **Start** à côté de **MySQL** (port `3306`).
2. Ouvrez **phpMyAdmin** dans votre navigateur : `http://localhost/phpmyadmin`.
3. Créez une nouvelle base de données vide nommée **`aquasouss_mvp`** (encodage `utf8mb4_unicode_ci`).

*(Optionnel : si vous avez exporté un fichier SQL dans `database/aquasouss_mvp.sql`, vous pouvez l'importer directement via l'onglet **Importer** de phpMyAdmin. Sinon, le script `seed.py` à l'étape suivante créera les tables et les données automatiquement.)*

---

## 4. Configurer et lancer le Backend (FastAPI)

Ouvrez un **premier terminal PowerShell** à la racine du projet :

```powershell
# 1. Entrer dans le dossier backend
cd backend

# 2. Créer l'environnement virtuel Python
python -m venv venv

# 3. Activer l'environnement virtuel
.\venv\Scripts\Activate.ps1

# 4. Installer les dépendances Python
pip install -r requirements.txt

# 5. Créer le fichier de configuration .env à partir du modèle
copy .env.example .env
```

Ouvrez le fichier **`backend/.env`** et renseignez vos propres paramètres :

```env
DATABASE_URL=mysql+pymysql://root:VOTRE_MOT_DE_PASSE@localhost:3306/aquasouss_mvp
JWT_SECRET_KEY=une_cle_secrete_longue_et_aleatoire
GEMINI_API_KEY=votre_cle_api_google_gemini
HARDWARE_MODE=simulation
```

*(Note : si vous utilisez XAMPP par défaut sans mot de passe root, laissez vide après `root:` $\rightarrow$ `mysql+pymysql://root:@localhost:3306/aquasouss_mvp`.)*

Initialisez la base de données (une seule fois) puis démarrez le serveur :

```powershell
# Initialiser les tables et les données de démonstration (Domaine Souss Nord)
python -m app.seed

# Lancer le serveur API + WebSocket
uvicorn app.main:app --reload --port 8000
```

- **Vérification :** l'API est active sur `http://127.0.0.1:8000` et la documentation interactive Swagger sur **`http://127.0.0.1:8000/docs`**.

---

## 5. Lancer le Frontend (React + Vite)

Laissez le premier terminal ouvert, ouvrez un **second terminal PowerShell** à la racine du projet, puis exécutez :

```powershell
# 1. Entrer dans le dossier frontend
cd frontend

# 2. Installer les dépendances Node.js (une seule fois)
npm install

# 3. Démarrer le serveur de développement
npm run dev
```

- **Vérification :** ouvrez **`http://localhost:5173`** dans votre navigateur (Chrome / Edge).

---

## 6. Comptes de démonstration

Une fois sur la page de connexion (`Domaine Souss Nord` — 8 ha) :

| Rôle | Email | Mot de passe | Accès |
| :--- | :--- | :--- | :--- |
| **Propriétaire (`ADMIN`)** | `rachid@domaine-souss.ma` | `Admin1234!` | Tableau de bord complet, carte 2D, approbation temps réel, alertes, Mosa3id |
| **Technicien (`USER`)** | `youssef@domaine-souss.ma` | `User1234!` | Secteurs assignés, demande d'irrigation soumise à validation |

*Astuce de test : ouvrez deux fenêtres côte à côte (dont une en navigation privée) pour connecter Rachid et Youssef en même temps et observer la synchronisation WebSocket en direct.*

---

## 7. Lancer les tests automatisés (`pytest`)

Depuis le dossier `backend/` (avec l'environnement virtuel activé) :

```powershell
cd backend
.\venv\Scripts\Activate.ps1
pytest
```

---

## 8. Tester la simulation matérielle (Wokwi V8)

1. Rendez-vous sur le lien public Wokwi indiqué dans [`hardware/wokwi-v8/README.md`](../hardware/wokwi-v8/README.md).
2. Cliquez sur le bouton vert **Start Simulation** pour démarrer l'ESP32 Maître et l'écran TFT `ILI9341`.
3. Utilisez les 6 boutons physiques (`NEXT`, `PLUS`, `MINUS`, `OK`, `RETOUR`, et le bouton rouge `STOP` pour l'arrêt d'urgence).

---

## 9. Arrêter les serveurs & Dépannage rapide

- **Arrêter un serveur :** cliquez dans son terminal et appuyez sur **`Ctrl + C`**.
- **Erreur PowerShell sur `Activate.ps1` (*exécution de scripts désactivée*) :** exécutez une fois :
  ```powershell
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
  ```
- **Erreur de connexion MySQL :** vérifiez que le service MySQL est bien démarré en vert dans XAMPP/WAMP et que la base `aquasouss_mvp` existe.
- **Port 8000 ou 5173 déjà utilisé :** fermez les anciens terminaux ouverts ou relancez avec un autre port (ex. `--port 8001`).