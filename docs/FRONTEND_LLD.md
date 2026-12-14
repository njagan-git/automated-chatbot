# Frontend Low-Level Design (LLD) Principles

This document tracks the engineering patterns and architectural decisions implemented in the frontend. It is organized feature-by-feature. Under each feature, we map the specific implementation to its classic **Gang of Four (GoF) Design Pattern**.

---

## 1. Authentication & Security

### Global Auth State Management
* **GoF Pattern:** Observer Pattern 
* **Location:** `src/context/AuthContext.jsx` & `src/main.jsx`
* **Description:** 
  Any component can instantly access this vault using the `useAuth()` hook. These components act as "Observers"; whenever the AuthContext state changes, React automatically notifies and re-renders all subscribed components, eliminating messy Prop Drilling.

### Route Protection & Redirection
* **GoF Pattern:** Proxy Pattern 
* **Location:** `src/App.jsx` (`<ProtectedRoute>`, `<AuthRoute>`)
* **Description:** We used Higher-Order Components (HOCs) to act as a security bouncer (Proxy). The `<ProtectedRoute>` intercepts the rendering request for the Dashboard, checking the global `AuthContext`. If the user is unauthenticated, the Proxy forces an instant redirect to `/login`. The actual components (`Dashboard`, `Login`) remain pure and contain zero security logic.

### API Token Injection & Refreshing
* **GoF Pattern:** Chain of Responsibility (via Interceptor)
* **Location:** `src/api/axios.js`
* **Description:** Acts as a toll booth for network traffic. Every outgoing API call is intercepted and stamped with the `Authorization` header. If a response returns a `401 Unauthorized` error, the response interceptor automatically pauses the app, fetches a new token via the `/refresh-token` endpoint, and seamlessly retries the original request without disrupting the user.

---

## 2. Form & Data Management



### Multi-Step Form Logic
* **GoF Pattern:** State Pattern (Behavioral)
* **Location:** `src/pages/Register.jsx`
* **Description:** Instead of massive, hard-to-read `if/else` or `switch` statements to figure out which UI elements to render during the 2-step registration flow, we implemented Polymorphic mapping. A `stepComponents` dictionary object maps a state index (`1` or `2`) directly to the exact UI behavior required. When the internal state changes, the object dynamically changes its class and behavior.

---

## 3. UI Component Architecture



### Chatbot UI State Encapsulation
* **GoF Pattern:** Facade Pattern
* **Location:** `src/hooks/useChatbot.js`
* **Description:** Acts as a Facade over the highly complex chatbot logic. It completely hides the underlying Axios HTTP calls to the AI, message array mutation, and loading UI boolean states (`isThinking`) behind a simple, unified interface (`sendMessage`, `handleSduiFormSubmit`). The `Dashboard.jsx` effortlessly consumes this hook, strictly maintaining the separation of Controller logic and View rendering.
