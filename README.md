# SwiftParcel Frontend

React + Vite frontend for **SwiftParcel** (Task 1: Component Architecture, Routing & State; Task 2: API Consumption, Lazy Loading & Measured Performance).

## Tech Stack

- **React** (`^19.3.1`)
- **Vite** (`^8.4.0`)
- **React Router** (`react-router-dom` `^7.18.7`)
- **Oxlint** (`^1.94.0`)

## Environment Configuration

Create `frontend/.env` (see `frontend/.env.example`):

```env
VITE_API_URL=http://localhost:5000
```

## Project Structure

```text
frontend/
├── .env
├── .env.example
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── api/
    │   └── client.js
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
| `/` | `LoginPage` | Public | Authenticates via `POST /api/v1/auth/login` |
| `/book` | `BookParcelPage` | Protected | Requires `token`; submits via `POST /api/v1/parcels` |
| `/my-parcels` | `MyParcelsPage` | Protected | Requires `token`; fetches `GET /api/v1/parcels/my` |
| `/agent` | `AgentPanel` | Protected (`agent` role) | Lazy-loaded (`React.lazy` + `Suspense`); redirects non-`agent` users to `/my-parcels` |

## Key Features

### Task 1 — Component Architecture, Routing, and State
- **`AuthContext` (`src/context/AuthContext.jsx`)**: Holds `{ customer, token, role }` with `login()` and `logout()`, persisted to `localStorage`.
- **`ProtectedRoute` (`src/components/ProtectedRoute.jsx`)**: Redirects unauthenticated users (no `token`) to `/`, and redirects users without the required role (`agent`) to `/my-parcels`.
- **`NavBar` (`src/components/NavBar.jsx`)**: Client-side navigation via React Router `Link`.
- **`ParcelCard` (`src/components/ParcelCard.jsx`)**: Presentational card displaying `trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status` (color-mapped pill badge), `charge`, an `EXPRESS` tag for express parcels, and a `Cancel` button (only for `booked` parcels) invoking `onCancel(trackingId)`.

### Task 2 — API Consumption & Lazy Loading
- **API Client (`src/api/client.js`)**: Reads `import.meta.env.VITE_API_URL` and sends `Authorization: Bearer <token>` headers.
- **`MyParcelsPage` (`src/pages/MyParcelsPage.jsx`)**:
  - Fetches `GET /api/v1/parcels/my` inside `useEffect()` with `parcels`, `loading`, and `error` states (`loading` reset in `finally`).
  - Displays a loading indicator while fetching, `"Unable to load your parcels. Please try again."` on failure, and logs out + redirects to `/` on `401`.
  - Includes a client-side status filter dropdown (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`) derived at render time without re-fetching.
  - Wires `onCancel` to `PATCH /api/v1/parcels/:id/cancel` and updates the cancelled parcel in state directly from the response.
- **`BookParcelPage` (`src/pages/BookParcelPage.jsx`)**:
  - Controlled inputs for origin hub, destination city, weight (kg), and service type with live render-derived `Estimated charge: ₹...`.
  - Submits to `POST /api/v1/parcels` and displays the `trackingId` returned by the server.
- **`AgentPanel` (`src/pages/AgentPanel.jsx`)**:
  - Lazy-loaded in `App.jsx` via `React.lazy` + `Suspense` with fallback `"Loading agent tools…"`.
  - Displays the heading and a placeholder section for parcel status updates.

## Measured Performance (`npm run build`)

| Build Configuration | Main JS Bundle (`index-*.js`) | Lazy `AgentPanel` Chunk |
| --- | --- | --- |
| Before lazy loading (`AgentPanel` statically imported) | `268.14 kB` (`gzip: 85.04 kB`) | None (bundled in main JS) |
| After lazy loading (`React.lazy` for `AgentPanel`) | `269.45 kB` (`gzip: 85.61 kB`) | `0.57 kB` (`gzip: 0.31 kB`) |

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
