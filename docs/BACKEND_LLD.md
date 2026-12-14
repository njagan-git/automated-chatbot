# Backend Low-Level Design (LLD) Principles

This document tracks the engineering patterns and architectural decisions implemented in the Gov Chatbot backend. It is organized feature-by-feature. Under each feature, we map the specific lines of code to classic **Gang of Four (GoF) Design Patterns**.

---

## 1. Core Infrastructure

### Database Connection Management
* **GoF Pattern:** Singleton
* **Location:** `server.js`, `config/db.js`,`config/redis.js`
* **Description:** Node.js module caching ensures `connectDB()` and `redisClient` only ever create exactly one global connection pool for the entire application.

---

## 2. Authentication System

### Middleware-Driven Validation
* **GoF Pattern:** Chain of Responsibility
* **Location:** `routes/auth-routes.js`, `middleware/verifyEmail.js`, `middleware/auth-middleware.js`
* **Description:** 
  - **Chain of Responsibility:** The HTTP request is passed down a chain of handlers. For example, both `/register` and `/reset-password` are protected by `verifyEmail`. If the OTP fails validation, the chain halts. If it succeeds, it calls `next()` to pass execution directly to the final controllers.

---

## 3. Automation System

### Headless Engine Management
* **GoF Pattern:** Singleton
* **Location:** `automation/core/BrowserManager.js`
* **Description:** Prevents RAM and CPU exhaustion by ensuring that the massive Playwright Chromium engine only boots up exactly *once* when the server starts. Incoming user requests don't spawn new browsers; they merely open lightweight, isolated "Contexts" (incognito tabs) inside the globally shared Singleton browser engine.

### Web Scraping Orchestration
* **GoF Pattern:** Facade
* **Location:** `automation/searchVehicle.js`, `automation/registerVehicle.js`, `automation/transferOwnership.js`, `automation/searchEid.js`, `automation/registerEid.js`
* **Description:** Hides the massive complexity of Playwright, `BrowserManager`, and Navigators behind single function calls for the controllers to use.

### Dynamic Task Routing
* **GoF Pattern:** Command Pattern
* **Location:** `controllers/automationController.js`
* **Description:** Instead of a massive `if/else` block, it uses a dictionary map (`taskControllers`) to select and invoke the correct function based on the `taskType` string. Because the caller isn't choosing between interchangeable algorithms (which would be the Strategy pattern), but rather the input strictly dictates one unrelated handler, this acts as a **Dispatch Table**. It strictly follows the core intent of the **Command Pattern** by decoupling the invoker and the receiver.

### Route Delegation
* **GoF Pattern:** Adapter
* **Location:** `controllers/vehicleSearchController.js`, `controllers/vehicleRegisterController.js`, `controllers/vehicleTransferController.js`, `controllers/eidSearchController.js`, `controllers/eidRegisterController.js`
* **Description:** Takes the complex Express HTTP Request (`req`), extracts `req.body` and `req.user`, and *adapts* it into clean Javascript objects (`taskData`) that the internal automation scripts can process.

### Framework Decoupling & UI Abstraction
* **GoF Pattern:** Adapter & Template Method
* **Location:** `automation/core/BasePage.js`
* **Description:** 
  - **Adapter:** The class adapts and wraps the raw, complex Playwright API syntax (`this.page.locator`) into simple, unified methods (`this.type`, `this.click`). If the underlying automation framework changes, only this Adapter needs to be rewritten, protecting all other scripts.
  - **Template Method:** The `executeAndWaitForSuccess` function defines a strict algorithm skeleton (catch dialogs -> execute action -> wait for UI success -> cleanup dialogs). Child classes (`VahanAuth`, `VahanSearch`) simply pass in a 1-line arrow function representing the unique action they need to execute.
