# SwiftParcel Frontend

React + Vite frontend for **SwiftParcel** (Task 1: React Component Architecture, Routing, and State).

## Tech Stack

- **React** (`^19.3.1`)
- **Vite** (`^8.4.0`)
- **React Router** (`react-router-dom` `^7.18.7`)
- **Oxlint** (`^1.94.0`)

## Project Structure

```text
frontend/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── context/
    │   └── AuthContext.jsx
    ├── components/
    │   ├── NavBar.jsx
    │   ├── ParcelCard.jsx
    │   └── ProtectedRoute.jsx
    └── pages/
        ├── LoginPage.jsx
        ├── BookParcelPage.jsx
        ├── MyParcelsPage.jsx
        └── AgentPanel.jsx
```

## Routes

| Route | Component | Access | Notes |
| --- | --- | --- | --- |
| `/` | `LoginPage` | Public | Temporary Task 1 local login with role selector (`customer` / `agent`) |
| `/book` | `BookParcelPage` | Protected | Requires `token` |
| `/my-parcels` | `MyParcelsPage` | Protected | Requires `token` |
| `/agent` | `AgentPanel` | Protected (`agent` role) | Lazy-loaded with `React.lazy` and `Suspense` |

## Key Features (Task 1)

- **Authentication Context (`src/context/AuthContext.jsx`)**: Holds `{ customer, token, role }` along with `login(customerData, authToken)` and `logout()`, exposed via `AuthProvider` and `useAuth()`.
- **Route Protection (`src/components/ProtectedRoute.jsx`)**: Redirects unauthenticated users (no `token`) to `/` and checks `requiredRole` when specified.
- **Navigation (`src/components/NavBar.jsx`)**: Uses React Router `Link` for client-side navigation without full-page reloads.
- **Presentational `ParcelCard` (`src/components/ParcelCard.jsx`)**:
  - Accepts `trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, `charge`, and `onCancel`.
  - Renders `status` as a colored pill badge using `STATUS_COLORS` (`booked` = blue, `in-transit` = orange, `out-for-delivery` = purple, `delivered` = green, `cancelled` = grey).
  - Displays an `EXPRESS` badge only when `serviceType === "express"`.
  - Displays a `Cancel` button only when `status === "booked"`, invoking `onCancel(trackingId)` on click.
- **Parcel Booking (`src/pages/BookParcelPage.jsx`)**:
  - Controlled `useState` inputs for origin hub, destination city, weight (kg), and service type (`standard` / `express`).
  - Derives the live `Estimated charge: ₹...` directly during render (`50 + 20 * weight`, multiplied by `1.5` and rounded for `express`) without storing it in separate state.
- **My Parcels (`src/pages/MyParcelsPage.jsx`)**: Renders a grid of `ParcelCard` items using initial sample data and handles parcel cancellation in local state.

## Getting Started

Run commands from the `frontend` directory:

```bash
npm install
npm run dev
```

## Available Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Build the production bundle into `dist/`
- `npm run lint` — Run `oxlint`
- `npm run preview` — Preview the production build locally
