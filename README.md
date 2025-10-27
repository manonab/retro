# 📼 RetroPop

Une application **Next.js 14** pour une **marketplace rétro** (jeux, consoles, objets de collection).  
RetroPop permet de publier, gérer et explorer des annonces dans un univers visuel VHS/nostalgie.

---

## ✨ Fonctionnalités

- 🔐 **Auth & Users** : inscription, connexion via Supabase Auth
- 📦 **Produits** : création, édition, suppression d’annonces avec images
- 🖼 **Images** : upload et gestion de plusieurs visuels par produit
- 🗂 **Catégories** : navigation par catégories (consoles, jeux, goodies…)
- 🔍 **Recherche & filtres** : recherche textuelle dans les produits
- 💾 **React Query** : cache & état de synchronisation avec Supabase
- 🎨 **UI** : design rétro (VHS, stickers, neon vibes) avec Tailwind + shadcn/ui

---

## 🛠️ Stack technique

- ⚡ [Next.js 14](https://nextjs.org/) (App Router, Client/Server Components)
- 🎨 [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- 📡 [Supabase](https://supabase.com/) (DB PostgreSQL + Auth + Storage)
- 🔄 [TanStack Query](https://tanstack.com/query) (data fetching & cache)
- ✅ [TypeScript](https://www.typescriptlang.org/) + [Zod](https://zod.dev/) (validation)

---

## 🚀 Démarrage local

### 1. Installer les dépendances

```bash
npm install
```

### 2. Lancer le projet

```bash
npm dev
```

Le site est accessible sur http://localhost:3000

### 3. Variables d’environnement

Crée un fichier .env.local :

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```
