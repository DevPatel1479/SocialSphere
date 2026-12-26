# SocialSphere

> **Live App:** [https://socialsphere-web-opal.vercel.app](https://socialsphere-web-opal.vercel.app)
> **Live API:** [https://socialsphere-w09n.onrender.com/api/v1/health](https://socialsphere-w09n.onrender.com/api/v1/health)

A clean, production-grade Mini Social Post web application built for the **3W Full Stack Internship Assignment (Task 1)**, visually inspired by the **TaskPlanet Social Page**.

## Key Features

- **Authentication:** Signup & login with email, username, display name, and hashed password (`bcryptjs` + JWT Bearer tokens).
- **Create Post:** Share **text**, an **image upload**, or **both** (neither field is individually mandatory). Supports click-to-browse and drag & drop.
- **Strict Image Upload Validation:** Allows genuine **JPG, PNG, WebP, and GIF** files only — blocks videos, SVGs (XSS), PDFs, and spoofed extensions via **binary magic-byte header verification** (`multer.memoryStorage()` + custom validator).
- **Render-Safe Image Storage (Strategy Pattern):**
  - Uses **Cloudinary CDN** (max **5 MB**, auto-resized/compressed) when Cloudinary env vars are provided.
  - Falls back automatically to validated **MongoDB Data URIs** (max **2 MB**) when Cloudinary env vars are omitted, so uploaded images **survive Render free-tier restarts** with zero disk writes.
- **Public Feed & Discovery:** Paginated public feed with search (users & post text), filter pills (`All Posts`, `Most Liked`, `Most Commented`, `With Images`, `My Posts`), and dark/light theme toggle.
- **Instant Likes & Comments:** Optimistic UI updates for likes (with rollback on error), atomic MongoDB `$push`/`$pull` + `$inc` updates, **Liked By usernames modal**, and embedded comments modal with quick conversation-starter chips.
- **Strictly Two MongoDB Collections:** `users` and `posts` (likes & comments are embedded inside `posts` with usernames preserved).
- **Plain CSS Styling:** Modular CSS design tokens with zero TailwindCSS.

## Tech Stack

- **Frontend (`frontend/`):** React 18, Vite, Plain CSS (custom design tokens, dark/light themes), `lucide-react`.
- **Backend (`backend/`):** Node.js, Express, Mongoose, Zod, Multer, Cloudinary SDK, Helmet, CORS, Express Rate Limit, JWT, `bcryptjs`.
- **Database:** MongoDB Atlas (`users` & `posts` collections only).

## Architecture (OOP & SOLID)

```text
backend/src/
├── app.js                  # Composition root (Dependency Injection)
├── server.js               # Entry point & graceful shutdown
├── config/                 # Zod-validated env config & DB lifecycle class
├── errors/                 # AppError hierarchy (400, 401, 403, 404, 409, 422)
├── middlewares/            # Logger (request ID), sanitize, rate limit, upload, auth, validate, error handler
├── models/                 # Mongoose schemas (`users`, `posts`)
├── repositories/           # Data access layer (indexed pagination, atomic updates)
├── services/               # Auth, Post, Password, Token, ImageStorage (Strategy Pattern)
├── controllers/            # Thin HTTP adapters
├── validators/             # Zod request schemas
├── routes/                 # Versioned REST routes (`/api/v1/...`)
└── utils/                  # ApiResponse, asyncHandler, magic-byte image validator

frontend/src/
├── config/                 # API base URL & constants
├── services/               # Normalized Fetch client (`FormData` + JSON) & API services
├── context/                # AuthContext, ThemeContext, ToastContext
├── hooks/                  # useFeed (pagination + optimistic updates), useDebounce
├── styles/                 # Modular plain CSS (`tokens`, `base`, `layout`, `components`, `modals`)
└── components/
    ├── common/             # Avatar, Button, EmptyState, Modal, PostSkeleton
    ├── layout/             # Navbar, SearchBar
    ├── auth/               # AuthModal (Login / Signup tabs)
    ├── feed/               # CreatePostCard, FilterChips, PostCard, PostList, PaginationBar
    └── post/               # PostDetailModal, CommentItem, LikedByModal
```

## API Endpoints (`/api/v1`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | API, DB, and active image storage status/limit |
| `POST` | `/auth/signup` | Public | Create account (Zod validated) |
| `POST` | `/auth/login` | Public | Authenticate and issue JWT |
| `GET` | `/auth/me` | Required | Get current authenticated user |
| `GET` | `/posts` | Optional | Paginated feed (`page`, `limit`, `sort`, `filter`, `search`, `author`) |
| `GET` | `/posts/:postId` | Optional | Fetch full post & sorted comments |
| `POST` | `/posts` | Required | Create post (`multipart/form-data`: `text`, `image`) |
| `POST` | `/posts/:postId/like` | Required | Atomic like/unlike toggle (stores username) |
| `POST` | `/posts/:postId/comments` | Required | Add embedded comment (stores username) |
| `DELETE` | `/posts/:postId` | Required | Delete own post |

## Local Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # Fill in MONGODB_URI and a strong JWT_SECRET
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env   # Defaults to http://localhost:5000/api/v1
npm run dev
```

### Demo Accounts (Seeded Sample Data)
- `aarav.demo@socialsphere.app` / `Demo@1234`
- `priya.demo@socialsphere.app` / `Demo@1234`
- `rohan.demo@socialsphere.app` / `Demo@1234`

## Deployment

### Backend on Render
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Environment Variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=<your-vercel-url>`
- Optional (Recommended for CDN image uploads up to 5 MB): `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER=socialsphere/posts`

### Frontend on Vercel / Netlify
- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variable: `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1`
