# 🏗️ Architecture Technique — AquaSouss

Ce document détaille l'architecture logicielle, matérielle et les flux de données du système **AquaSouss**.

---

## 1. Vue d'ensemble des couches

| Couche | Technologies | Responsabilités |
| :--- | :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Recharts, WebSocket | Tableau de bord temps réel, carte 2D SVG, interfaces différenciées `ADMIN`/`USER`, chat *Mosa3id* |
| **Backend** | Python FastAPI, SQLAlchemy, Pydantic, WebSocket | API REST sécurisée (JWT), file d'attente séquentielle, gestion des alertes, passerelle Gemini |
| **Base de données** | MySQL 8 (`aquasouss_mvp`) | Persistance multi-exploitations, permissions par secteur, historiques et journaux d'audit |
| **IoT / Embarqué** | ESP32, LoRa, Écran ILI9341, MQTT (Mosquitto) | Exécution locale séquentielle, sécurités hors ligne, arrêt d'urgence physique |

---

## 2. Flux d'une demande d'irrigation (`USER` → `ADMIN` → Matériel)

```mermaid
sequenceDiagram
    actor Tech as Technicien (USER)
    participant Web as Frontend React
    participant API as Backend FastAPI
    actor Admin as Propriétaire (ADMIN)
    participant HW as Simulateur V8 / ESP32 (MQTT)

    Tech->>Web: Clique sur "Demander" (EV1)
    Web->>API: POST /irrigation/request (JWT USER)
    API->>API: Vérifie permission secteur & état sécurité
    API-->>Admin: Notification temps réel (WebSocket)
    Admin->>Web: Clique sur "Approuver"
    Web->>API: POST /irrigation/approve (JWT ADMIN)
    API->>HW: Commande séquentielle : Ouvrir EV1
    HW-->>API: Confirmation EV1 ouverte
    API->>HW: Démarrer Pompe PM
    HW-->>API: Télémétrie (débit, bassin)
    API-->>Web: Mise à jour temps réel (WebSocket)
```

---

## 3. Sécurité & Garde-fous

- **Authentification & Rôles :** hachage des mots de passe avec `bcrypt`, jetons `JWT` signés, contrôle d'accès strict par `farm_id` et par secteur autorisé.
- **Isolation IA (*Mosa3id AquaSouss*) :** l'assistant Gemini est appelé uniquement côté serveur avec un contexte filtré en lecture seule. Il ne dispose d'aucun outil ni endpoint permettant d'actionner la pompe ou les vannes.
- **Bascule Simulation → Matériel réel :** la couche matérielle utilise une interface abstraite pilotée par la variable d'environnement `HARDWARE_MODE` (`simulation` ou `mqtt`), permettant de connecter un boîtier ESP32 physique sans modifier le frontend ni la logique métier.