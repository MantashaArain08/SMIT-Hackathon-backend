# ⚙️ QuickAI — AI Tools Backend

A Node.js and Express backend that powers the AI tools, authentication, database operations, image processing, and resume analysis for the QuickAI platform.

## 🌐 Live Demo

[Open QuickAI Backend](https://smit-hackathon-backend-fawn.vercel.app/?utm_source=chatgpt.com)

> This URL provides the deployed backend/API service rather than the main user interface.

## 📌 About The Project

QuickAI Backend is the server-side API for the QuickAI AI-powered content creation and productivity platform.

It handles authenticated AI requests, article generation, blog title generation, image processing, resume analysis, user creation history, and database operations. The backend uses Gemini 2.5 Flash through Google's OpenAI-compatible API endpoint and connects to Neon for persistent data storage.

The backend also uses Clerk for authentication, Cloudinary for image handling, Multer for file uploads, and PDF parsing for resume analysis. Protected AI routes require authentication before processing requests.

## ✨ Features

- AI article generation
- AI blog title and heading generation
- AI image generation API
- Image background removal
- Image object removal
- AI resume review
- PDF resume processing
- User creation history
- Published creation retrieval
- Creation likes
- Clerk authentication
- Free and Premium usage handling
- Cloudinary image processing and storage
- Neon database integration
- Protected AI API routes
- REST API architecture
- CORS support
- Environment-based configuration

The available AI endpoints include article generation, blog title generation, image generation, background removal, object removal and resume review.

## 🛠️ Technologies Used

- Node.js
- Express.js
- JavaScript
- Clerk Express
- Google Gemini API
- OpenAI SDK
- Neon Serverless PostgreSQL
- Cloudinary
- Axios
- Multer
- PDF Parse
- CORS
- dotenv
- Nodemon
- Vercel
- Git
- GitHub

These technologies are based on the backend repository's actual `package.json` and server implementation.

## 📂 Project Structure

```text
SMIT-Hackathon-backend/
│
├── configs/
│   ├── cloudinary.js
│   ├── db.js
│   └── multer.js
│
├── controllers/
│   ├── aiController.js
│   └── userController.js
│
├── middlewares/
│   └── auth.js
│
├── routes/
│   ├── aiRoutes.js
│   └── userRoutes.js
│
├── server.js
├── package.json
├── package-lock.json
├── Dockerfile
├── vercel.json
└── README.md
```

The repository contains separate configuration, controller, middleware and route layers, with `server.js` acting as the main Express entry point.

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/MantashaArain08/SMIT-Hackathon-backend.git
```

### 2. Navigate to the project

```bash
cd SMIT-Hackathon-backend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file containing the required credentials and configuration for:

```env
PORT=your_port
CLERK_SECRET_KEY=your_clerk_secret_key
GEMINI_API_KEY=your_gemini_api_key
NEON_DATABASE_URL=your_database_url
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
CLIPDROP_API_KEY=your_clipdrop_api_key
```

Use the exact variable names required by the current application configuration when setting up the project locally.

### 5. Start the development server

```bash
npm run server
```

Or:

```bash
npm start
```

## ▶️ Run Locally

After starting the backend, the Express server provides the API used by the QuickAI frontend.

The server includes a public root endpoint that responds with:

```text
Server is Live!
```

The AI routes are protected and require authentication.

## 📋 Main Sections

### AI Routes

The backend exposes authenticated endpoints for:

```text
POST /api/ai/generate-article
POST /api/ai/generate-blog-title
POST /api/ai/generate-image
POST /api/ai/remove-image-background
POST /api/ai/remove-image-object
POST /api/ai/resume-review
```

These routes connect the frontend tools with the corresponding AI and image-processing services.

### AI Article Generation

Uses Gemini 2.5 Flash to generate structured Markdown articles with configurable length ranges. Generated content is stored in the database.

### Blog Title Generation

Generates a professional blog title and seven main headings based on the user's keyword and category.

### Image Processing

The backend supports image generation, background removal and object removal using external AI/image-processing services and Cloudinary.

### Resume Review

Accepts a PDF resume, extracts its text and sends it to Gemini for structured resume analysis covering summary, strengths and weaknesses.

### User Data

The backend retrieves a user's creations, retrieves published creations and allows authenticated users to like or unlike creations.

### Authentication

Clerk is integrated into the Express server, and protected AI routes require authentication before access is granted.

### Database

Neon Serverless PostgreSQL is used to store generated creations and related user data.

## 🎯 Learning Goals

- Building a Node.js and Express backend
- Creating REST API routes
- Structuring controllers and routes
- Implementing authentication middleware
- Integrating Clerk with Express
- Integrating Gemini AI with the OpenAI SDK
- Working with Neon PostgreSQL
- Handling image uploads
- Processing PDF files
- Using Cloudinary for image operations
- Managing API requests with Axios
- Working with environment variables
- Connecting a React frontend to a backend API
- Deploying a backend service with Vercel

## 🌍 Deployment

The backend is deployed separately from the frontend.

### Backend API

[QuickAI Backend Deployment](https://smit-hackathon-backend-fawn.vercel.app/?utm_source=chatgpt.com)

### Related Frontend

[QuickAI Frontend Repository](https://github.com/MantashaArain08/SMIT-Hackathon-frontend?utm_source=chatgpt.com)

### Frontend Live Application

[QuickAI Live Demo](https://smit-hackathon-frontend-pi.vercel.app/?utm_source=chatgpt.com)

## 👩‍💻 Author

**Mantasha Arain**

Frontend / Full Stack Developer

## 📄 License

This project was created as part of an SMIT Hackathon and for learning and educational purposes.
