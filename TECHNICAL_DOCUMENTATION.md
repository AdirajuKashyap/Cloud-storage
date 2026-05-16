# Shnoor Cloud - Comprehensive Technical Documentation

Shnoor Cloud is a premium, high-performance cloud storage platform built for seamless file management, secure sharing, and real-time collaboration. This document serves as the single source of truth for the entire system architecture, implementation details, and development guidelines.

---

## 📑 Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Technology Stack](#technology-stack)
3. [Project Directory Structure](#project-directory-structure)
4. [Environment Configuration](#environment-configuration)
5. [Backend Deep Dive](#backend-deep-dive)
   - [Database Schema (MongoDB/Mongoose)](#database-schema)
   - [API Reference (REST)](#api-reference)
   - [Real-time Events (Socket.io)](#real-time-events)
   - [File Proxy & Streaming](#file-proxy--streaming)
6. [Frontend Deep Dive](#frontend-deep-dive)
   - [State Management & Contexts](#state-management--contexts)
   - [Component Architecture](#component-architecture)
   - [Design System & UX](#design-system--ux)
7. [Cloud Integration](#cloud-integration)
   - [Cloudinary Service](#cloudinary-service)
   - [Google Docs Viewer Integration](#google-docs-viewer-integration)
8. [Security Implementation](#security-implementation)
9. [Development & Deployment](#development--deployment)

---

## 🏗 Architecture Overview

Shnoor Cloud follows a decoupled MERN architecture designed for scalability and real-time responsiveness.

```mermaid
graph TD
    User((User))
    subgraph Frontend [React Frontend]
        Vite[Vite Dev Server]
        Context[React Context API]
        Framer[Framer Motion]
    end
    subgraph Backend [Node/Express Server]
        Auth[Passport.js Auth]
        Controller[Controllers]
        Middleware[Middlewares]
        Socket[Socket.io]
    end
    subgraph Data [Storage & Database]
        DB[(MongoDB Atlas)]
        Cloudinary[Cloudinary CDN]
    end

    User <--> Frontend
    Frontend <-->|REST API / JWT| Backend
    Frontend <-->|WebSockets| Socket
    Backend <-->|Mongoose| DB
    Backend <-->|SDK| Cloudinary
```

---

## 🛠 Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS 4.0, Framer Motion, Lucide React, Axios |
| **Backend** | Node.js, Express.js, Socket.io, Passport.js, JWT, Morgan, Helmet |
| **Database** | MongoDB Atlas, Mongoose ODM |
| **Storage** | Cloudinary (Image/Video/Raw hosting) |
| **Infrastructure** | Google Docs Viewer API (Previews), Axios Proxy (Streaming) |

---

## 📁 Project Directory Structure

```text
Shnoor-cloud/
├── client/                 # React Frontend
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── api/            # Axios instance & interceptors
│   │   ├── assets/         # Styles & SVGs
│   │   ├── components/     # Reusable UI components
│   │   │   ├── common/     # Buttons, Inputs, Loaders
│   │   │   ├── dashboard/  # FileExplorer, StorageInfo, ActionMenu
│   │   │   ├── layout/     # Header, Sidebar, NotificationCenter
│   │   │   └── modals/     # UploadModal, ShareModal, PreviewModal
│   │   ├── context/        # Auth, Socket, Notification, Theme Contexts
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Main route components
│   │   └── utils/          # Formatting & helper functions
│   └── vite.config.js      # Vite configuration
├── server/                 # Express Backend
│   ├── config/             # DB connection, Passport strategies
│   ├── controllers/        # Business logic for each route
│   ├── middleware/         # Auth, Error handling, Logging
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API endpoint definitions
│   ├── services/           # External service integrations (Cloudinary)
│   ├── utils/              # API Response/Error helpers
│   └── index.js            # Main entry point
└── TECHNICAL_DOCUMENTATION.md
```

---

## ⚙️ Environment Configuration

### Backend (`server/.env`)
| Variable | Description |
| :--- | :--- |
| `PORT` | Server listening port (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `FRONTEND_URL` | URL of the frontend application for CORS |

### Frontend (`client/.env`)
| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | Base URL for backend API (e.g., `http://localhost:5000/api`) |

---

## 🧠 Backend Deep Dive

### Database Schema

#### **User Model**
Stores user profile and authentication data.
- `googleId`: (String) For OAuth integration.
- `name`: (String) Required.
- `email`: (String) Unique, required.
- `password`: (String) Hashed, hidden by default (`select: false`).
- `avatar`: (String) Profile picture URL.

#### **File Model**
Metadata for every file uploaded to the cloud.
- `fileName`: (String) Original file name.
- `url`: (String) Secure Cloudinary URL.
- `publicId`: (String) Cloudinary resource identifier.
- `type`: (String) MIME type.
- `size`: (Number) Bytes.
- `userId`: (Ref: User) Owner.
- `folderId`: (Ref: Folder) Location (null if root).
- `isDeleted`: (Boolean) Trash status.
- `sharedWith`: (Array) List of user IDs and permissions (`view`, `edit`).
- `isStarred`: (Boolean) Favorite status.

#### **Folder Model**
Directory structure management.
- `name`: (String) Folder name.
- `parentFolder`: (Ref: Folder) Parent directory for nested structures.
- `userId`: (Ref: User) Owner.
- `isDeleted`: (Boolean) Trash status.

#### **Notification Model**
Real-time alerts and persistent updates.
- `recipient`: (Ref: User)
- `sender`: (Ref: User)
- `type`: (`SHARE_FILE`, `SHARE_FOLDER`, `SYSTEM`)
- `message`: (String)
- `link`: (String) Redirect path.
- `isRead`: (Boolean) Status.

### API Reference

#### **Auth Endpoints (`/api/auth`)**
- `POST /register`: Creates a new user and returns JWT in a cookie.
## 📡 API Deep Dive: Complete Endpoint Reference

All endpoints are prefixed with `/api`. Most endpoints require authentication via a JWT provided in the `token` cookie or `Authorization` header.

### 🔐 Authentication (`/auth`)

| Method | Endpoint | Description | Auth | Request Body / Query | Success Response (200/201) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Register new user | No | `{ name, email, password }` | `{ "message": "...", "data": { "_id", "name", "email" } }` |
| `POST` | `/auth/login` | Authenticate user | No | `{ email, password }` | `{ "message": "...", "data": { "_id", "name", "email" } }` |
| `GET` | `/auth/me` | Current user profile | Yes | None | `{ "message": "...", "data": { user_object } }` |
| `POST` | `/auth/logout` | Clear session | Yes | None | `{ "message": "Logged out" }` |
| `GET` | `/auth/users/search` | Search for other users | Yes | `?q=email_or_name` | `{ "data": [{ "_id", "name", "email", "avatar" }] }` |

---

### 📂 File Management (`/files`)

| Method | Endpoint | Description | Auth | Request Body / Query | Success Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/files/upload` | Upload file to cloud | Yes | `multipart/form-data` (file, folderId) | `{ "message": "...", "data": { file_metadata } }` |
| `GET` | `/files` | List files | Yes | `?folderId=id` (optional) | `{ "data": [file_objects] }` |
| `GET` | `/files/search` | Search files & folders | Yes | `?q=filename` | `{ "data": { "folders": [], "files": [] } }` |
| `GET` | `/files/stats` | Storage usage breakdown | Yes | None | `{ "data": { "totalSize", "count", "breakdown": [] } }` |
| `GET` | `/files/view/:id` | Inline file stream | Yes | None | Binary Stream (Inline) |
| `GET` | `/files/download/:id`| Download file stream | Yes | None | Binary Stream (Attachment) |
| `GET` | `/files/signed-url/:id`| Get Cloudinary signed URL | Yes | None | `{ "signedUrl": "..." }` |
| `POST` | `/files/share/:id` | Share with user email | Yes | `{ "email", "permission" }` | `{ "message": "Shared successfully" }` |
| `PATCH` | `/files/:id` | Rename file | Yes | `{ "fileName" }` | `{ "data": { updated_file } }` |
| `PATCH` | `/files/star/:id` | Toggle favorite status | Yes | None | `{ "data": { updated_file } }` |
| `PATCH` | `/files/move/:id` | Move to folder | Yes | `{ "folderId" }` | `{ "data": { updated_file } }` |
| `PATCH` | `/files/restore/:id` | Restore from trash | Yes | None | `{ "message": "Restored" }` |
| `DELETE`| `/files/:id` | Move to trash | Yes | None | `{ "message": "Moved to trash" }` |
| `DELETE`| `/files/permanent/:id`| Permanent deletion | Yes | None | `{ "message": "Deleted permanently" }` |

---

### 📁 Folder Management (`/folders`)

| Method | Endpoint | Description | Auth | Request Body / Query | Success Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/folders` | Create new folder | Yes | `{ "name", "parentFolder" }` | `{ "data": { folder_object } }` |
| `GET` | `/folders` | List subfolders | Yes | `?folderId=id` | `{ "data": [folder_objects] }` |
| `GET` | `/folders/shared` | Get shared folders | Yes | None | `{ "data": [folder_objects] }` |
| `GET` | `/folders/starred` | Get favorite folders | Yes | None | `{ "data": [folder_objects] }` |
| `PATCH` | `/folders/:id` | Rename folder | Yes | `{ "name" }` | `{ "data": { updated_folder } }` |
| `PATCH` | `/folders/star/:id` | Toggle favorite | Yes | None | `{ "data": { updated_folder } }` |
| `PATCH` | `/folders/move/:id` | Move folder | Yes | `{ "parentId" }` | `{ "data": { updated_folder } }` |
| `POST` | `/folders/share/:id` | Share folder with user | Yes | `{ "email", "permission" }` | `{ "message": "Shared" }` |
| `DELETE`| `/folders/:id` | Move to trash | Yes | None | `{ "message": "Moved to trash" }` |

---

### 🔗 Public Sharing (`/shares`)
*These endpoints are used for link-based sharing without required login.*

| Method | Endpoint | Description | Auth | Request Body / Query | Success Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/shares/:token` | Get shared resource meta | No | Token from URL | `{ "data": { resource_meta } }` |
| `GET` | `/shares/:token/view` | View shared stream | No | Token from URL | Binary Stream (Inline) |
| `GET` | `/shares/:token/download`| Download shared stream| No | Token from URL | Binary Stream (Attachment) |
| `POST` | `/shares` | Create public share link | Yes | `{ "targetId", "type" }` | `{ "data": { "token", "link" } }` |

---

### 🔔 Notifications & Activity (`/notifications`, `/activities`)

| Method | Endpoint | Description | Auth | Request Body / Query | Success Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/notifications` | List user notifications | Yes | None | `{ "data": [notifications] }` |
| `PATCH` | `/notifications/read-all`| Mark all as read | Yes | None | `{ "message": "All marked as read" }` |
| `PATCH` | `/notifications/:id/read`| Mark specific as read | Yes | None | `{ "data": { updated_notification } }` |
| `DELETE`| `/notifications/:id` | Delete notification | Yes | None | `{ "message": "Deleted" }` |
| `GET` | `/activities` | Get recent user activity | Yes | `?limit=10` | `{ "data": [activity_logs] }` |

---

## 🛠 Internal Logic & "The Secret Sauce"

### The Multi-Stage Preview Engine
When a user clicks "Preview", the following happens:
1. **Type Detection**: The client identifies the MIME type.
2. **Image/Video/Audio**: The client requests `/api/files/view/:id`. The server proxies the Cloudinary stream directly, injecting `Content-Disposition: inline` to prevent downloads.
3. **Documents (PDF/Docx/Xlsx)**:
   - The client requests a **Signed URL** from `/api/files/signed-url/:id`.
   - The server uses the Cloudinary SDK to generate a time-limited (1 hour) signed URL.
   - The client then embeds a Google Docs Viewer iframe: `https://docs.google.com/viewer?url={SIGNED_URL}&embedded=true`.

### Trash & Restoration System
Deletions in Shnoor Cloud are "Soft Deletions" by default.
- Setting `isDeleted: true` hides the item from the main drive.
- The `Trash` view fetches items with `isDeleted: true`.
- **Restoration**: Simply flips the flag back to `false`.
- **Permanent Delete**: Calls `cloudinary.uploader.destroy()` to remove the physical asset and then removes the DB record.

### Storage Quota Real-time Sync
Whenever a file is uploaded or deleted:
1. The backend recalculates the user's `storageUsed`.
2. A **Socket.io** event `storage_update` (or `file_uploaded`) is emitted to the user's room.
3. The `Sidebar.jsx` component receives the event and updates the visual progress bar instantly without a page refresh.
- **`file_uploaded` (Listen)**: Received after a successful upload processing.
- **`item_deleted` (Listen)**: Syncs deletions across multiple open tabs.

### File Proxy & Streaming
To protect private Cloudinary assets, Shnoor Cloud uses a **Server-side Streaming Proxy**:
1. Frontend requests a file via `/api/files/view/:id`.
2. Backend validates JWT and user permissions.
3. Backend fetches the asset from Cloudinary using internal API keys.
4. Backend pipes the Cloudinary stream directly to the client response with correct headers (`Content-Type`, `Content-Disposition`).
5. **Benefit**: Asset URLs are never exposed to the public, and CORS issues are bypassed.

---

## 🎨 Frontend Deep Dive

### Component Architecture
The UI is built with atomic design principles:
- **`Dashboard`**: The orchestrator page that fetches data and manages layout.
- **`FileExplorer`**: A dynamic grid/list view that handles navigation, drag-and-drop, and selection.
- **`PreviewModal`**: A multi-modal viewer that detects file type and selects the appropriate engine (Image, Video, Audio, or Google Viewer).

### State Management & Contexts
The app uses the React Context API to avoid "prop drilling" and maintain a clean state.
- **`AuthContext`**: Handles authentication state, login/logout logic, and `user` persistence.
- **`SocketContext`**: Manages the persistent WebSocket connection lifecycle.
- **`NotificationContext`**: Orchestrates real-time toasts and the global notification center.
- **`ThemeContext`**: Persists Light/Dark mode preferences in `localStorage`.

### API & Networking (Axios)
The application uses a pre-configured Axios instance (`/src/api/axios.js`):
- **Base URL**: Set to `/api` for clean route definitions.
- **Credentials**: `withCredentials: true` is enabled to automatically send JWT cookies.
- **Interceptors**: A request interceptor attaches the JWT from `localStorage` to the `Authorization` header as a fallback for the cookie-based session.

### Client-side Utilities
- **`handleDownload`**: A robust helper that triggers a download via a hidden `<a>` tag, ensuring that the proxied backend stream is correctly saved with the original file name.
- **Date/Size Formatters**: Used throughout the UI to provide human-readable timestamps and file sizes (MB/GB).

### Design System & UX
- **Glassmorphism**: Use of `backdrop-blur` and high-transparency whites/slates for a premium feel.
- **Micro-interactions**: Framer Motion `AnimatePresence` for modal entries, hover scales, and list reordering.
- **Responsive Design**: Mobile-first approach with a custom sidebar that collapses into a bottom navigation bar on smaller screens.

---

## ☁️ Cloud Integration

### Cloudinary Service
- **Automatic Optimization**: Images are served in WebP format where supported.
- **Video Transcoding**: Videos are processed to ensure compatibility across browsers.
- **Signed URLs**: Used for secure, time-limited access to documents for the Google Viewer.

### Google Docs Viewer Integration
Office documents are rendered via an `iframe` pointing to Google's viewer service. To maintain security:
1. Backend generates a **temporary signed URL** for the document.
2. Signed URL is passed to the Google Viewer API.
3. Document is rendered securely without requiring the user to have a Google account.

---

## 🔒 Security Implementation
- **JWT in HttpOnly Cookies**: Prevents XSS-based token theft.
- **Mongoose Sanitization**: Protects against NoSQL injection.
- **Bcrypt Hashing**: 10-round salt for all passwords.
- **Helmet.js**: Implements security headers like CSP and Frameguard.
- **Permission Middleware**: Strict checks on every file/folder action to ensure the user owns or has been granted access to the resource.

---

## 🚀 Development & Deployment

### Local Development
1. Ensure MongoDB and Node.js are running.
2. Start backend: `cd server && npm run dev`.
3. Start frontend: `cd client && npm run dev`.

### Production Build
1. Build frontend: `cd client && npm run build`.
2. Serves static files from the backend (optional) or deploy as a separate SPA.
3. Recommended Platform: **Vercel** (Frontend) + **Render/Railway** (Backend) + **MongoDB Atlas**.

---
*Generated and maintained by Antigravity AI.*
