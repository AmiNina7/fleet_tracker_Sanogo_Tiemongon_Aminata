# Fleet Tracker — Système de Suivi de Flotte avec Géolocalisation

## Description
Application web complète permettant de gérer et visualiser en temps réel la position de véhicules sur une carte interactive.

## Stack Technique
- Frontend : React + React Leaflet
- Backend : Node.js + Express
- Base de données : PostgreSQL + PostGIS
- Carte : OpenStreetMap via Leaflet

## Fonctionnalités
- Authentification utilisateur (login / mot de passe)
- CRUD véhicules (ajouter, modifier, supprimer)
- Enregistrement de positions GPS
- Affichage des véhicules sur carte interactive
- Historique des trajets (polyline)
- Recherche géographique par rayon
- Recherche du véhicule le plus proche

## Installation

### Prérequis
- Node.js v18+
- PostgreSQL 18 + PostGIS

### Base de données
1. Créer la base de données :
```sql
CREATE DATABASE fleet_tracker;
\c fleet_tracker
CREATE EXTENSION IF NOT EXISTS postgis;
```

2. Créer les tables :
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE vehicles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  plate VARCHAR(20) UNIQUE NOT NULL,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE positions (
  id SERIAL PRIMARY KEY,
  vehicle_id INTEGER REFERENCES vehicles(id) ON DELETE CASCADE,
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  recorded_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_positions_location ON positions USING GIST(location);
CREATE INDEX idx_positions_vehicle ON positions(vehicle_id);
CREATE INDEX idx_positions_time ON positions(recorded_at);

INSERT INTO users (username, password) VALUES ('admin', 'admin123');
```

### Backend
```bash
cd backend
npm install
```

Crée un fichier `.env` dans `backend/` :
```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fleet_tracker
DB_USER=postgres
DB_PASSWORD=admin123
```

Lance le serveur :
```bash
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Utilisation
1. Ouvre **http://localhost:5173**
2. Connecte-toi avec `admin` / `admin123`
3. Ajoute des véhicules dans l'onglet **Véhicules**
4. Enregistre des positions GPS dans l'onglet **Position**
5. Visualise les trajets sur la carte en cliquant **Trajet**
6. Recherche des véhicules proches dans l'onglet **Recherche**

## Architecture Backend
```
backend/
├── src/
│   ├── routes/        # Définition des URLs
│   ├── controllers/   # Logique des requêtes HTTP
│   ├── services/      # Logique métier et requêtes DB
│   └── db/            # Connexion PostgreSQL
└── server.js          # Point d'entrée
```

## Identifiants par défaut
| Champ | Valeur |
|-------|--------|
| Username | admin |
| Password | admin123 |