# 🗳️ Vote Fokontany — Système de Vote Électronique

> **Projet Final ASP.NET Core + React · L2 GLBD**

## 🏗️ Architecture

```
VoteFokontany/
├── Backend/   ASP.NET Core 8 Web API
│   ├── Controllers/  AuthController, CitoyenController, MainControllers
│   ├── Data/         ApplicationDbContext (EF Core + seed)
│   ├── DTOs/         Tous les DTOs request/response
│   ├── Models/       Entities: Citoyen, Election, Candidat, Vote...
│   ├── Services/     JwtService
│   ├── Program.cs    Config DI, JWT, CORS, Swagger, EF migrations auto
│   └── appsettings.json
│
└── Frontend/  React 18 + Vite
    └── src/
        ├── pages/   Login, Register, Dashboard, Citoyens, Demandes, Elections, Candidats, Vote, Results, VerifyQR
        ├── components/  Sidebar
        ├── services/    api.js (axios)
        └── store/       authStore.js (zustand)
```

## ⚙️ Prérequis

- .NET 8 SDK
- SQL Server (ou SQL Server Express)
- Node.js 18+

## 🚀 Lancement

### Backend

```bash
cd VoteFokontany/Backend
dotnet restore
dotnet ef migrations add InitialCreate
dotnet ef database update
dotnet run
```

API: http://localhost:5000 | Swagger: http://localhost:5000/swagger

### Frontend

```bash
cd VoteFokontany/Frontend
npm install
npm run dev
```

App: http://localhost:5173

## 🔐 Compte admin par défaut

- Email: admin@votefokontany.mg
- Mot de passe: Admin@1234

## 🎯 Workflow

1. Admin crée Élection + Fokontany
2. Agent enregistre Citoyens, valide Demandes CIN
3. Admin/Agent enregistre et valide les Candidats
4. Admin active l'Élection
5. Électeur se connecte et vote
6. Dashboard + Résultats en temps réel
7. Admin vérifie identités via QR Code
