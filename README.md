# Shnoor Cloud ☁️

A premium cloud file storage web application similar to Google Drive, built with the MERN stack.

## 🚀 Tech Stack
- **Frontend**: React.js, Tailwind CSS, Framer Motion, Lucide Icons
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Storage**: Cloudinary
- **Authentication**: Google OAuth 2.0 (Passport.js) + JWT
- **Real-time**: Socket.IO

## 🛠️ Features
- **Secure Auth**: Sign in with Google.
- **File Management**: Upload, rename, delete, and download files.
- **Folder System**: Create and navigate nested folders.
- **Premium UI**: Glassmorphism design with dark mode and smooth animations.
- **Activity Logs**: Track your uploads, deletes, and shares in real-time.
- **Search**: Fast file and folder search.
- **Sharing**: Generate shareable links (View/Edit access).

## 📦 Setup Instructions

### 1. Prerequisites
- Node.js (v16+)
- MongoDB Atlas account
- Google Cloud Console project (for OAuth)
- Cloudinary account

### 2. Backend Setup
1. Navigate to the server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Environment Variables:
   Create a `.env` file (I have already created one for you with the keys you provided) and ensure it has:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_uri
   JWT_SECRET=your_jwt_secret
   GOOGLE_CLIENT_ID=your_google_id
   GOOGLE_CLIENT_SECRET=your_google_secret
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   FRONTEND_URL=http://localhost:3000
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## 📝 License
MIT
