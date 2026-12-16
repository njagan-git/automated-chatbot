#  Automated Chatbot - AI-Powered Automation Portal

Automated Chatbot is a highly advanced, full-stack web application designed to automate complex  Services (like VAHAN vehicle searches and E-ID registrations) through a seamless, conversational AI interface. 

**Google's Gemini LLM** for natural language intent parsing and **Playwright** for headless web automation, users can execute multi-step government portal tasks simply by chatting.

---

## Live Demo

**[Automated Chatbot](https://automated-chatbot-frontend.vercel.app/)**

---

##  Deployed Links

- **Main Chatbot App (Frontend)**: [https://automated-chatbot-frontend.vercel.app](https://automated-chatbot-frontend.vercel.app)
- **Vahan Mock Portal (Frontend)**: [https://automated-chatbot-vahan-frontend.vercel.app](https://automated-chatbot-vahan-frontend.vercel.app)
- **E-ID Mock Portal (Frontend)**: [https://automated-chatbot-eid-frontend.vercel.app](https://automated-chatbot-eid-frontend.vercel.app)
- **Main Chatbot API (Backend)**: [https://automated-chatbot-main-backend.onrender.com](https://automated-chatbot-main-backend.onrender.com)
- **Mock Vahan API (Backend)**: [https://automated-chatbot-vahan.onrender.com](https://automated-chatbot-vahan.onrender.com)
- **Mock E-ID API (Backend)**: [https://automated-chatbot-eid.onrender.com](https://automated-chatbot-eid.onrender.com)

---

##  Architecture Diagram
![System Architecture](./docs/architecture.png)

---

##  Key Features

- **AI Intent Routing:** Uses Gemini 3.1 Flash-Lite to intelligently parse user inputs, detect missing parameters (like missing vehicle state codes), and route the conversation to the correct automation flow.
- **Headless Automation:** Automates interactions with portals (filling forms, fetching data) using Playwright.
- **Server-Driven UI (SDUI):** The React frontend is completely decoupled from the forms. The AI backend dictates exactly which form fields to render (`DynamicForm`), meaning new government services can be added without writing any new frontend code.
- **Enterprise-Grade Security:** 
  - JWT-based authentication with Access and Refresh tokens.
  - OTP verification system backed by **Redis** for fast, secure, temporary caching.
  - `bcrypt` password and OTP hashing.
- **Modern React UI:** A sleek, fully componentized React (Vite) frontend with real-time state management for handling complex chat flows and in-memory Base64 image rendering.

---

##  Documentation

- [Architecture Overview](./docs/ARCHITECTURE.md)
- [Frontend Low-Level Design (LLD)](./docs/FRONTEND_LLD.md)
- [Backend Low-Level Design (LLD)](./docs/BACKEND_LLD.md)

---

##  Technology Stack

- **Frontend:** React 19, Vite, React Router, Axios, Lucide Icons.
- **Backend:** Node.js, Express.js.
- **Database/Cache:** MongoDB Atlas, Redis (Upstash).
- **Automation & AI:** Playwright, Google Generative AI (Gemini).
- **Authentication:** JSON Web Tokens (JWT), bcryptjs, Brevo (Email API).

---

##  Getting Started

### 1. Prerequisites
- Node.js (22.x, v22.17.1 recommended)
- MongoDB Atlas account (or local MongoDB)
- Redis Cloud account (e.g., Upstash)
- Google Gemini API Key
- Brevo API Key (for sending OTP emails)

### 2. Environment Variables
Create a `.env` file in `backend/v1/` with the following variables:
```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
REFRESH_TOKEN_SECRET=your_refresh_secret
GEMINI_API_KEY=your_gemini_api_key
BREVO_API_KEY=your_brevo_api_key
REDIS_URL=your_redis_connection_url
BREVO_FROM_EMAIL=your_verified_sender_email
BREVO_FROM_NAME=your_sender_name
NODE_ENV=development
HEADLESS=true
frontend_url=your_frontend_url
VAHAN_MOCK_URL=your_vahan_frontend_url
EID_MOCK_URL=your_eid_frontend_url
VAHAN_BACKEND_URL=your_vahan_backend_url
EID_BACKEND_URL=your_eid_backend_url
```

###  Enterprise Security

To ensure the platform is secure and ready for production, we implemented several safety measures:

- **Rate Limiting (Stopping Hackers & Spammers):** 
  - **Global Limit:** We limit how many requests any single user can make. This ensures one bad actor can't crash the server by sending fake traffic, and prevents anyone from spamming .
  - **Auth Limit:** We heavily restrict the `/login` and `/sendOtp` routes. If someone tries to guess a password or spam emails, they are blocked after 5 attempts. This completely stops brute-force hacking.
- **Stateless Authentication (JWT):** The app uses JSON Web Tokens (JWT) to securely remember who is logged in. The frontend automatically attaches this token to every request behind the scenes.
- **Protected Routes:** You cannot access the AI or Web Automation features without being fully logged in. The backend verifies your token before doing any work.

---

##  Installation & Setup

**Backend Setup:**
```bash
cd backend/v1
npm install
npx playwright install chromium
npm start
```

**Frontend Setup:**
```bash
cd frontend/v2
npm install
npm run dev
```

### 4. Usage
Navigate to `http://localhost:5173` in your browser. Register a new account, verify your email via the Redis-backed OTP system, and start chatting with the assistant!

---

