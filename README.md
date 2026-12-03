# ⚡ Full-Stack Code Formatter

A browser-based JavaScript/JSX code formatter built with React, TypeScript, Monaco Editor, and an Express/Prettier AST backend. Designed with a dual-pane IDE workspace, real-time formatting rule controls, and structured syntax-error diagnostics.

🔗 **Live Demo:** code-formatter-tool-gamma.vercel.app  
🔗 **API Endpoint:** https://code-formatter-tool.onrender.com

---

## ✨ Features

* **Dual-Pane Monaco IDE Workspace:** Side-by-side dark-mode input and read-only formatted output editors powered by `@monaco-editor/react` with dynamic `tabSize` synchronization.
* **Custom Formatting Rules:** Configure Prettier AST transformations on the fly—toggle single vs. double quotes, remove or preserve semicolons, and switch indentation between 2 and 4 spaces.
* **Structured Syntax Error Diagnostics:** Gracefully catches invalid JavaScript syntax via Prettier's Babel parser (`400 Bad Request`), surfacing descriptive error messages alongside exact `line` and `column` locations.
* **Input & Middleware Validation:** Client-side empty-input guards paired with custom Express validation middleware (`validateFormatInput`) to reject empty or whitespace-only payloads before invoking the AST engine.

---

## 🛠️ Tech Stack

**Frontend**
* React & TypeScript (Vite)
* Monaco Editor (`@monaco-editor/react`)
* Fetch API with environment-aware base URL configuration

**Backend**
* Node.js & Express
* Prettier (`babel` parser)
* CORS & custom request validation middleware

**Deployment**
* **Frontend:** Vercel (`VITE_API_URL` configured for production builds)
* **Backend:** Render Web Service

---

## 🏗️ Architecture Overview

1. **Client Request:** The React client captures raw editor text and formatting rules (`useSingleQuotes`, `removeSemicolons`, `tabWidth`) and sends a `POST /api/format` JSON payload to the Express API.
2. **Validation Middleware:** `validateFormatInput` verifies that `code` is a non-empty string before passing control to the formatting route.
3. **AST Transformation:** Express invokes `prettier.format()` asynchronously using the `babel` parser and user-selected rules, returning the formatted output and metadata (`rulesApplied`, `timestamp`).
4. **Error Handling:** If Prettier throws a `SyntaxError`, Express extracts `error.loc.line` and `error.loc.column` into a structured `400` response rendered as an alert banner above the input editor.

---

## 🚀 Local Setup

### Prerequisites
* Node.js (v18+ recommended)
* npm

### 1. Clone the Repository
```bash
git clone https://github.com/rkeonso/code-formatter-tool.git
cd <your-code-formatter-repo>

## Architecture Overview

```text
[ React Client (Vercel) ] 
       │ 
       │ POST { code, options }
       ▼ 
[ Express API (Render) ] ──▶ [ Prettier AST Engine ]
       │                                │
       ├────── Formatted Output ────────┤ (Success)
       │                                │
       └────── Line/Col Syntax Error ───┘ (Failure)