# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ServiComboWeb is a React + TypeScript web application for a service marketplace platform. It connects service requesters (solicitantes) with service providers (proveedores de servicio) and supply providers (proveedores de insumos). The platform allows users to post service requests, receive quotes, compare offers, and manage supplies.

## Development Commands

### Essential Commands
- `npm i` - Install dependencies
- `npm run dev` - Start development server (runs on port 3000, auto-opens browser)
- `npm run build` - Build for production (outputs to `build/` directory)

### Development Server
The dev server runs on `http://localhost:3000` via Vite with hot module replacement (HMR) enabled.

## Architecture

### Tech Stack
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with SWC for fast compilation
- **Routing**: React Router DOM v6
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Radix UI primitives + custom shadcn/ui components
- **State Management**: React Context (AuthContext)
- **Icons**: Lucide React
- **Data**: Mock data (no backend integration yet)

### Application Structure

#### Core Application Flow
1. **Entry Point**: `src/main.tsx` → renders `<App />`
2. **App Component** (`src/App.tsx`): Sets up BrowserRouter, AuthProvider, and route definitions
3. **Authentication**: Context-based with mock users stored in localStorage
4. **Protected Routes**: All routes except `/login` require authentication

#### Directory Structure
```
src/
├── components/
│   ├── design-system/    # Custom reusable components (Button, Card, Input, etc.)
│   ├── ui/               # shadcn/ui components built on Radix UI
│   ├── layout/           # Layout components (Navbar)
│   └── *.tsx             # Feature-specific components (ServiceCard, QuoteCard, etc.)
├── context/              # React Context providers
│   └── AuthContext.tsx   # Authentication state management
├── pages/                # Route-level page components
├── types/                # TypeScript type definitions
├── data/                 # Mock data for development
└── styles/               # Global CSS
```

#### User Roles & Permissions
The application supports three user roles defined in `src/types/index.ts`:
- `solicitante` - Service requesters who post service needs
- `proveedor_servicio` - Service providers who submit quotes
- `proveedor_insumos` - Supply providers who offer materials/supplies

Each role sees different dashboard metrics and has access to different features.

#### Route Structure
- `/login` - Public login page
- `/` - Dashboard (role-specific metrics and quick actions)
- `/servicios` - List of services
- `/servicios/nuevo` - Create new service request
- `/servicios/:id` - Service detail view
- `/servicios/:id/cotizar` - Create quote for a service
- `/servicios/:id/comparar` - Compare quotes for a service
- `/insumos` - Supplies/materials catalog

### Data Model

Key entities are defined in `src/types/index.ts`:
- **User**: Represents users with roles, ratings, contact info
- **Service**: Service requests with status workflow (publicado → en_evaluacion → asignado → completado)
- **Quote**: Price quotes from service providers
- **Insumo**: Individual supply items
- **InsumoPack**: Bundled supplies for a service
- **ServiceInsumo**: Supplies required for a service

Mock data is centralized in `src/data/mockData.ts`.

### Component System

#### Design System Components (`src/components/design-system/`)
Custom-built components with consistent styling:
- Button, Card, Input, Select, Textarea, Badge
- EmptyState, LoadingSpinner

These are the primary components to use for feature development.

#### UI Components (`src/components/ui/`)
shadcn/ui components built on Radix UI primitives. These provide accessible, unstyled base components.

**Utility Function**: `cn()` in `src/components/ui/utils.ts` - Merges Tailwind classes using clsx and tailwind-merge. Use this for conditional styling.

### Styling Approach
- Tailwind CSS for all styling
- Custom global styles in `src/index.css` and `src/styles/globals.css`
- Use `cn()` utility for conditional class merging
- Toast notifications via Sonner (configured in App.tsx)

### Vite Configuration Notes
- Path alias: `@` maps to `./src` directory
- Extensive package version aliases for compatibility
- SWC plugin for fast React compilation
- Build target: ESNext

### Authentication Flow
1. User logs in with email (no password - mock auth)
2. User data fetched from `mockUsers` array
3. User object stored in AuthContext state and localStorage
4. `isAuthenticated` computed from user state
5. Protected routes check authentication and redirect to `/login` if needed

### Mock Data Usage
All data is currently mocked in `src/data/mockData.ts`. When implementing features:
- Import relevant mock arrays (mockServices, mockQuotes, mockUsers, etc.)
- Filter/transform data based on current user context
- Use TypeScript types from `src/types/index.ts` for type safety

## Business Logic & Workflows

### Service Status Workflow
Services follow a strict state machine:
```
PUBLICADO → EN_EVALUACION → ASIGNADO → COMPLETADO
         ↓
      CANCELADO (from any state)
```

**Status Transitions**:
- `publicado` - Initial state when service is created by solicitante
- `en_evaluacion` - Automatically set when first quote is received
- `asignado` - When solicitante selects a winning quote
- `completado` - When solicitante marks service as finished
- `cancelado` - Service cancelled at any point

**Business Rules**:
- New quotes can only be submitted when service status is `publicado` or `en_evaluacion`
- Quotes can only be edited/deleted by their provider when service is `publicado` or `en_evaluacion`
- Only solicitantes can change service status
- Only solicitantes can select winning quotes (only on their own services)
- Once a quote is selected (status → `asignado`), no new quotes can be submitted

### Permission Matrix

| Action | Solicitante | Proveedor Servicio | Proveedor Insumos |
|--------|-------------|-------------------|-------------------|
| Publish service | ✅ | ❌ | ❌ |
| View all services | ✅ | ✅ | ✅ |
| Submit quote | ❌ | ✅ | ❌ |
| Edit own quote* | ❌ | ✅ | ❌ |
| Delete own quote* | ❌ | ✅ | ❌ |
| Select winning quote** | ✅ | ❌ | ❌ |
| Publish insumo | ❌ | ❌ | ✅ |
| Create insumo pack | ❌ | ❌ | ✅ |
| Change service status** | ✅ | ❌ | ❌ |

*Only when service is in `publicado` or `en_evaluacion` status
**Only on own services

### Key User Flows

#### Flow 1: Publish Service (Solicitante)
1. Login as SOLICITANTE
2. Navigate to `/servicios/nuevo`
3. Fill form with:
   - Title, description
   - Address, city
   - Preferred date (must be future date)
   - Category (jardineria, piscinas, limpieza, otros)
   - **Required supplies list** (name, quantity, unit) - at least 1 required
4. Submit → Service created with status `publicado`
5. Redirect to service detail page

#### Flow 2: Submit Quote (Proveedor Servicio)
1. Login as PROVEEDOR_SERVICIO
2. View available services at `/servicios`
3. Filter by category, location, date
4. Open service detail
5. Click "Enviar Cotización"
6. Fill quote form:
   - Total price (must be > 0)
   - Deadline in days (must be > 0)
   - Details/notes (optional)
7. Submit → Quote created, service status changes to `en_evaluacion`

#### Flow 3: Offer Supply Pack (Proveedor Insumos)
1. Login as PROVEEDOR_INSUMOS
2. View service demand (services with required supplies)
3. Select a service
4. Create supply pack:
   - Select supplies from catalog
   - Set quantities
   - System auto-calculates total price
5. Submit → Pack offer visible to solicitante

#### Flow 4: Compare & Select Quote (Solicitante)
1. Login as SOLICITANTE
2. Navigate to own service
3. View "Comparador" section
4. Table displays quotes with:
   - Provider name & rating
   - Price, deadline
   - Details
5. Sort options:
   - Lowest price
   - Shortest deadline
   - Highest rating
6. Click "Seleccionar" on chosen quote
7. Confirm → Service status changes to `asignado`
8. No more quotes can be submitted

## Form Validations

### ServiceForm (New Service)
- Title: required, min 5 characters
- Description: required, min 20 characters
- Address: required
- City: required
- Preferred date: required, cannot be past date
- Category: required
- Required supplies: at least 1 item
  - Name: required
  - Quantity: must be > 0
  - Unit: required

### QuoteForm (New Quote)
- Price: required, must be > 0
- Deadline (days): required, must be > 0
- Details: optional but recommended

### SupplyForm (New Insumo)
- Name: required
- Category: required
- Unit: required (lts, kg, unidad, etc.)
- Unit price: required, must be > 0
- Stock: required, must be >= 0

### PackForm (Supply Pack)
- At least 1 supply item required
- All quantities must be > 0
- Stock must be sufficient for each item

## Development Guidelines

### When Adding New Features
- Use design-system components from `src/components/design-system/` for consistency
- Follow the existing page structure pattern (see `src/pages/Dashboard.tsx` as reference)
- Import and use appropriate types from `src/types/index.ts`
- Filter mock data based on user role using `useAuth()` hook
- Use `useNavigate()` from react-router-dom for navigation
- Always check user permissions before allowing actions
- Validate status transitions according to the workflow rules
- Use Toast notifications (via Sonner) for user feedback on actions

### Component Patterns
- Functional components with TypeScript
- Use `useAuth()` hook to access current user and authentication state
- Use lucide-react for icons
- Use the `cn()` utility for conditional Tailwind classes
- Implement loading states for async operations
- Show empty states with `EmptyState` component when no data
- Disable buttons during form submission

### UX Requirements
- Toast notifications for all CRUD operations:
  - `toast.success()` for successful operations
  - `toast.error()` for errors
  - `toast.info()` for informational messages
- Empty states with helpful CTAs
- Loading spinners during async operations
- Disabled states for buttons during processing
- Clear validation error messages

### File Naming
- React components: PascalCase with `.tsx` extension
- Utilities/helpers: camelCase with `.ts` extension
- Types: Defined in `src/types/index.ts`

### Constants & Configuration
Service categories: `jardineria`, `piscinas`, `limpieza`, `otros`
Cities and other constants should be added to `src/data/mockData.ts` or a new constants file.
