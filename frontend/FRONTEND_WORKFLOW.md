# AutoTrack Frontend — Workflow & Architecture

This document describes how the AutoTrack Angular frontend is organized, how runtime flows work (login/signup/navigation), what key technologies and patterns are used, and where validation / state handling occurs.

---

**Table of contents**
- Overview
- Tech stack
- Folder structure (high level)
- Routing & lazy modules
- Authentication flow (login/signup/token handling)
- Guards & Interceptors
- Services & API interaction
- Forms & validation (including email validation)
- State & storage
- Running the app
- Where to change validation or behavior

---

**Overview**

The frontend is a standard Angular single-page application. It provides role-based areas for Admin, Customer, and Service Agent users. Routing uses lazy-loaded feature modules for those role-specific sections. The app uses simple global services for API interaction and a minimal client-side state stored in `localStorage`.

**Tech stack**
- Angular (v16+ as scaffolded by Angular CLI)
- TypeScript
- Browser HTML5 forms + Angular template-driven forms (`FormsModule`)
- HTTP via `HttpClient`

**High-level folder structure**

- `src/app/` — application source
  - `pages/` — feature pages and lazy modules: `admin/`, `agent/`, `customer/`, `login/`, `signup/`, `home/`
  - `services/` — HTTP services that call backend APIs (`auth.service.ts`, `admin.service.ts`, `agent.service.ts`, `customer.service.ts`, `toast.service.ts`)
  - `interceptors/` — `auth.interceptor.ts` (adds Bearer token to requests)
  - `guards/` — `auth.guard.ts` (ensures user is authenticated and authorized by role)
  - `models/` — request/response interfaces (e.g., `auth.models.ts`)
  - `components/` — small shared components like `toast/`

**Routing & lazy modules**

- Root routes are defined in `src/app/app-routing.module.ts`.
- Public routes: `/` (Home), `/login`, `/signup`.
- Role-protected routes are lazy-loaded and guarded:
  - `/admin` loads `pages/admin/admin.module` and requires `ADMIN` role.
  - `/customer` loads `pages/customer/customer.module` and requires `CUSTOMER` role.
  - `/agent` loads `pages/agent/agent.module` and requires `SERVICE_AGENT` role.
- Each protected route uses `canActivate: [AuthGuard]` and passes the allowed `roles` via `data` on the route.

**Authentication flow**

- Login
  - Login form binds to `LoginRequest` (`userName`, `password`) and calls `AuthService.login()`.
  - `AuthService.login()` POSTs to the backend at `http://localhost:8000/auth/login` and expects a `LoginResponse` containing a `token`, `role`, and `status`.
  - On success, the service stores `token`, `role`, and `status` in `localStorage`, attempts to decode the JWT payload to extract `userId` and `username`, and then the app redirects the user to a role-specific dashboard using `AuthService.redirectByRole()`.

- Signup
  - Signup form is implemented at `pages/signup/signup.component.(ts|html)`.
  - The frontend requires certain fields depending on the selected role (e.g., `email` is required if `selectedRole === 'CUSTOMER'`). If validation fails, the component sets a user-visible `errorMsg` and prevents the network request.
  - The component calls `AuthService.signup()` which POSTs to `http://localhost:8000/auth/signup`.

**Token handling and redirect logic**

- Tokens are stored in `localStorage` under the key `token`. Other keys saved: `role`, `status`, `userId`, `username`.
- `AuthInterceptor` reads `localStorage.token` and adds an `Authorization: Bearer <token>` header to outgoing HTTP requests.
- `AuthGuard` checks `AuthService.isLoggedIn()` (presence of `token`) and the user's `role` to validate access to protected routes. If not logged in, it navigates to `/login`. If the role does not match the route's `roles`, it redirects to the user's dashboard via `redirectByRole()`.

**Services & API interaction**

- `AuthService` handles login, signup, logout, and common getters (`getToken()`, `getRole()`, `getStatus()`, `getUserId()`, `getUsername()`).
- Other services (e.g., `admin.service.ts`, `agent.service.ts`, `customer.service.ts`) follow a similar pattern: they use `HttpClient` to call backend endpoints and return Observables for components to subscribe to.

**Guards & Interceptors**

- `AuthInterceptor` is provided at the root and automatically attaches the Bearer token from `localStorage` to outgoing requests.
- `AuthGuard` is provided in root and enforces both authentication and role authorization.

**Forms & Validation (important details)**

- The app uses template-driven forms (`FormsModule`) in the login and signup pages.
- Email validation for customer signup:
  - The signup template uses an `<input type="email" ... />` for the email field which provides browser-level format validation and mobile/desktop optimized keyboards.
  - The component `onSubmit()` enforces that `this.form.email` is present when `selectedRole === 'CUSTOMER'`:

```ts
if (this.selectedRole === 'CUSTOMER' && !this.form.email) {
  this.errorMsg = 'Email is required for customers.';
  return;
}
```

  - Password length is checked in the component: `this.form.password.length < 6` results in an error message.
  - Contact number is bound to a numeric input (`type="number"`) but no further client-side mask/regex is applied; if needed, add pattern validation or a custom input component.

**State & storage**

- Minimal client-side state is stored in `localStorage` (token, role, status, userId, username). There is no Redux/NGRX; small apps like this keep local state in services + localStorage.

**Error handling & user feedback**

- Services propagate HTTP errors to subscribing components. Components check `err.status` to display messages (`401/403` → invalid credentials, `0` → cannot connect to server, else show server-provided message or a generic fallback).
- There's a `ToastComponent` and `ToastService` used to show transient notifications.

**Running the app (dev)**

- Start the frontend dev server (from project root):

```powershell
npm install
ng serve
```

- Backend expectations:
  - Authentication endpoints under `http://localhost:8000/auth`:
    - `POST /auth/login` returns `{ token, role, status }` (token is a JWT)
    - `POST /auth/signup` accepts `SignupRequest` fields and returns a text response
  - All protected endpoints require `Authorization: Bearer <token>` header.

**Where to change validation or behavior**

- Client-side validation lives in `src/app/pages/signup/signup.component.ts` and the template `signup.component.html`.
  - To add stronger email validation (e.g., regex), add a check in `onSubmit()` or switch to reactive forms for richer validators.
  - For password rules, update the length check or add complexity rules inside `onSubmit()`.
- Token storage and keys are in `src/app/services/auth.service.ts` — change keys and decode logic here if your backend changes the token payload.
- To change how authenticated requests are decorated, edit `src/app/interceptors/auth.interceptor.ts`.

**Next steps & recommendations**

- Add server-side validation and do not rely solely on client-side checks.
- Consider switching to Reactive Forms (`ReactiveFormsModule`) for more advanced validation logic and better testability.
- Add unit tests for guards, interceptor behavior, and services to prevent regressions.
- Link this document from the main `README.md` for developer onboarding.

---

File location: `FRONTEND_WORKFLOW.md` (project root)

If you'd like, I can:
- add a short link from `README.md` to this workflow file;
- convert the email validation to a reactive form example and implement a stricter regex check;
- or add unit tests for `AuthGuard` and `AuthInterceptor`.

---

Document prepared by the development assistant to reflect the current repository state (May 2026).
