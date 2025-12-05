# AI Agent System - Desktop Application

This repository contains the source code for the AI Agent System desktop application, a powerful tool designed to assist with managing applications, startups, and meetings using advanced AI capabilities.

## 🏗️ Architecture Overview

The application is built using a modern tech stack, combining a **React** frontend wrapped in **Electron** for desktop capabilities, communicating with a **Python** backend.

### 🖥️ Frontend Architecture

The frontend is a React application built with Vite and TailwindCSS, running inside an Electron container.

#### **Key Technologies**
- **React**: UI library for building the user interface.
- **Vite**: Build tool and development server.
- **TailwindCSS**: Utility-first CSS framework for styling.
- **Electron**: Framework for building cross-platform desktop apps with web technologies.
- **TypeScript**: Typed superset of JavaScript for better code quality.

#### **Directory Structure**

*   **`src/`**: Root of the React application.
    *   `App.tsx`: Main application component handling routing and layout.
    *   `index.tsx`: Entry point for the React app.
    *   `index.css`: Global styles and Tailwind directives.

*   **`components/`**: Reusable UI components.
    *   `DashboardLayout.tsx`: Main layout wrapper with sidebar, header, and window controls.
    *   `Sidebar.tsx`: Navigation sidebar.
    *   `Header.tsx`: Top header with search and breadcrumbs.
    *   `LoginPage.tsx`: Authentication screen.
    *   `ApplicationTable.tsx`, `StartupTable.tsx`, `MeetingTable.tsx`: Data display tables.

*   **`services/`**: API and service integration.
    *   `api.ts`: Centralized API client handling HTTP requests to the backend. It manages headers (API key, JWT) and normalizes responses.
    *   `audioService.ts`: Handles audio recording and processing logic.

*   **`electron/`**: Electron main process files.
    *   `main.cjs`: The entry point for the Electron app. Handles window creation, IPC (Inter-Process Communication) events, and native system interactions.
    *   `preload.cjs`: Preload script that exposes safe APIs to the renderer process via `contextBridge`.

*   **`additional ui elements/`**: Standalone HTML files for specific windows.
    *   `detacheble-window.html`: The floating "Ask AI" window with audio visualization.
    *   `diff.html`: Interface for reviewing AI-suggested changes.
    *   `feedback.html`: Feedback form.
    *   `forms.html`: Dynamic forms interface.

#### **Electron Integration**
The frontend communicates with the Electron main process via IPC channels defined in `electron/preload.cjs`. Key features include:
- **Window Management**: Custom close, minimize, and maximize buttons trigger IPC events (`close-main-window`, etc.).
- **Detachable Window**: The "Ask AI" feature spawns a separate, always-on-top transparent window managed by `electron/main.cjs`.
- **Audio Capture**: Access to system audio sources via `desktopCapturer`.

---

### ⚙️ Backend Architecture

The backend is a Python-based server (likely FastAPI) that exposes RESTful APIs and handles data processing.

#### **Key Directories (`backend/app/`)**
*   **`main.py`**: Application entry point and server configuration.
*   **`routers/`**: Defines API endpoints grouped by functionality.
*   **`models/`**: Pydantic models defining data schemas.
*   **`services/`**: Business logic and external service integrations.
*   **`database/`**: Database connection and query handlers (MongoDB).

#### **API Structure**
The backend exposes endpoints under the `/api` prefix:
*   **`/api/applications`**: CRUD operations for application data.
*   **`/api/startups`**: Management of startup portfolios.
*   **`/api/meetings`**: Handling meeting records, transcripts, and summaries.

---

### 🔗 Frontend-Backend Integration

The integration between the frontend and backend is seamless, utilizing HTTP proxies and WebSockets.

#### **1. API Proxy**
In development, **Vite** is configured (`vite.config.ts`) to proxy requests starting with `/api` to the backend server at `http://localhost:8000`. This avoids CORS issues and simplifies development.

```typescript
// vite.config.ts
proxy: {
  '/api': {
    target: 'http://localhost:8000',
    changeOrigin: true,
    secure: false,
  }
}
```

#### **2. API Client (`services/api.ts`)**
The frontend uses a centralized `api` object to make requests. It automatically injects necessary headers:
*   `x-api-key`: For API access control.
*   `authorization`: JWT token for user authentication.

#### **3. Real-time Communication**
*   **WebSockets**: Used for real-time features like streaming audio transcription. The detachable window connects to WebSocket endpoints (e.g., `/api/meetings/ws/audio`) to stream microphone and system audio to the backend for processing.

---

## 🚀 Getting Started

### Prerequisites
*   **Node.js** (v16 or higher)
*   **Python** (v3.8 or higher)
*   **MongoDB** (running locally or accessible URI)

### Installation

1.  **Install Frontend Dependencies**
    ```bash
    npm install
    ```

2.  **Environment Setup**
    Create a `.env` file in the root directory (or `.env.local`) with the following keys:
    ```env
    GEMINI_API_KEY=your_gemini_key
    INTERNAL_API_KEY=your_internal_key
    JWT_TOKEN=your_jwt_token
    ```

3.  **Backend Setup**
    (Refer to backend documentation for specific setup, typically involves installing `requirements.txt` and running the Python server).

### Running the Application

To run the application in development mode (Frontend + Electron):

```bash
npm run electron:dev
```

This command runs `concurrently` to:
1.  Start the Vite dev server (`npm run dev`).
2.  Wait for the dev server to be ready.
3.  Launch the Electron app pointing to the local dev server.

---

## 🛠️ Troubleshooting

*   **Connection Refused**: If you see `ECONNREFUSED` errors for `/api` requests, ensure your backend server is running on port 8000.
*   **Window Controls Not Working**: Ensure the window is frameless and the IPC handlers are correctly registered in `main.cjs`.
