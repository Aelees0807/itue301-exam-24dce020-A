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

---

# SwiftParcel Backend (Tasks 3 & 4: Express REST API, Mongoose Schemas & Business Rules)

Node.js + Express + Mongoose REST API for **SwiftParcel** located in `backend/`.

## Backend Structure

```text
backend/
├── .env
├── .env.example
├── package.json
└── src/
    ├── server.js
    ├── app.js
    ├── seed.js
    ├── seedHubs.js
    ├── models/
    │   ├── Customer.js
    │   ├── Hub.js
    │   └── Parcel.js
    ├── middleware/
    │   ├── requestLogger.js
    │   ├── authGuard.js
    │   ├── authorize.js
    │   ├── validateParcel.js
    │   ├── notFound.js
    │   └── errorHandler.js
    └── routes/
        ├── authRoutes.js
        ├── hubRoutes.js
        └── parcelRoutes.js
```

## Mongoose Schemas & Business Rules (Task 4)

All three schemas use `{ timestamps: true }`:

- **`Customer`** (`src/models/Customer.js`): `name` (required), `email` (required, unique, lowercase), `password` (required, `select: false`), `phone` (String), `role` (`customer | agent | admin`, default `'customer'`).
- **`Hub`** (`src/models/Hub.js`): `name` (required), `city` (required), `pincode` (required, 6-digit `/^\d{6}$/`), `isOperational` (Boolean, default `true`).
- **`Parcel`** (`src/models/Parcel.js`): `trackingId` (required, unique), `customerId` (ref `Customer`, required), `originHubId` (ref `Hub`, required), `destinationCity` (required), `weightKg` (required, `min: 0.1`, `max: 30`), `serviceType` (`standard | express`, default `'standard'`), `charge` (`min: 0`), `status` (`booked | in-transit | out-for-delivery | delivered | cancelled`, default `'booked'`).
- **Compound Index**: `{ customerId: 1, createdAt: -1 }` on `Parcel`.
- **Booking & Transitions**:
  - `POST /api/v1/parcels` returns `400` if `originHubId` does not exist or `isOperational` is `false`, computes `charge` server-side (ignoring client-supplied `charge`), and generates a unique `trackingId` (`SP<timestamp><4-digits>`).
  - `PATCH /api/v1/parcels/:id/cancel` succeeds only when `status === "booked"` (else `400`).
  - `PATCH /api/v1/parcels/:id/status` enforces forward-only transitions along `FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']` (`newIndex === currentIndex + 1`; backward or skipped moves return `400`).
  - `GET /api/v1/parcels/my` filters by `req.user.id`, sorts newest first, and uses `.populate('originHubId', 'name city')`.
- **Database Error Mapping** (`src/middleware/errorHandler.js`): `ValidationError` → `400` with `errors` list, duplicate key (`11000`) → `409`, `CastError` (invalid `ObjectId`) → `400`.

## REST Endpoints

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a customer (`bcryptjs` hash; always sets `role: "customer"`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password and issue a 1h JWT containing `{ id, role }` |
| `GET` | `/api/v1/hubs` | Public | List all hubs |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle `isOperational` status |
| `POST` | `/api/v1/parcels` | Customer | Book a parcel (validated by `validateParcel` + operational hub check) |
| `GET` | `/api/v1/parcels/my` | Customer | List the logged-in customer's parcels (sorted newest first, hub populated) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner only | Cancel own booked parcel (`403` if not owner, `400` if not `booked`) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance parcel forward one step along `FLOW` (`400` on skip/backward) |

## Middleware Pipeline Order

`requestLogger` → `cors` → `express.json()` → route handlers → `notFound` (404) → `errorHandler` (global, no stack traces).

## Richardson Maturity Model (RMM)

This API reaches **Level 2** of the Richardson Maturity Model.
It uses distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`) paired with standard HTTP methods (`GET`, `POST`, `PATCH`) and semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), while stopping short of Level 3 because responses do not embed HATEOAS hypermedia control links.

## Running the Backend with MongoDB Compass

1. Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/swiftparcel`). You can inspect the `swiftparcel` database in **MongoDB Compass**.
2. Install dependencies, seed the 4 hubs (3 operational + 1 with `isOperational: false`), and start the backend from `backend/`:
   ```bash
   npm install
   npm run seed
   npm run dev
   ```
3. **Create an Agent Account (via MongoDB Compass)**:
   - Register a customer via `POST /api/v1/auth/register` (this creates a hashed password and sets `role: "customer"`).
   - Open MongoDB Compass → `swiftparcel` → `customers` collection, edit that document's `role` field from `"customer"` to `"agent"`, and click **Update**.
   - Log in via `POST /api/v1/auth/login` (or the frontend `/`) to receive an `agent` JWT.
