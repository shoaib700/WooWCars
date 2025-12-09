# London Transfer Network

## Overview

London Transfer Network is a premium airport transfer and UK tour booking platform. The application allows customers to book transportation services to/from major London airports (Heathrow, Gatwick, Stansted, Luton, London City) and arrange long-distance UK tours. It features a multi-step booking widget, vehicle selection, real-time pricing with multi-currency support, and an admin dashboard for managing bookings and drivers.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS v4 with shadcn/ui component library (New York style)
- **Forms**: React Hook Form with Zod validation
- **Animations**: Framer Motion
- **Internationalization**: i18next with browser language detection
- **Maps**: Leaflet with React-Leaflet for location picking

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **Database ORM**: Drizzle ORM with PostgreSQL
- **API Pattern**: RESTful endpoints under `/api/*`
- **Build Tool**: esbuild for server, Vite for client

### Data Storage
- **Database**: PostgreSQL (configured via DATABASE_URL environment variable)
- **Schema Location**: `shared/schema.ts` using Drizzle ORM definitions
- **Tables**: users, drivers, bookings, contactMessages
- **Migrations**: Drizzle Kit with `db:push` command

### Key Design Patterns
- **Shared Schema**: Database schemas and Zod validation schemas are co-located in `shared/schema.ts` for type safety across client and server
- **Path Aliases**: `@/` for client source, `@shared/` for shared code, `@assets/` for attached assets
- **Component Structure**: shadcn/ui components in `client/src/components/ui/`, custom components alongside pages

### Application Features
- Multi-step booking wizard with vehicle selection
- Address autocomplete using OpenStreetMap Nominatim API
- Map-based location picker
- Multi-currency pricing (35+ currencies with conversion rates)
- Multi-language support (English, Arabic, Chinese, Spanish, French, German, Japanese, Russian)
- Admin dashboard for booking and driver management
- SEO optimization with dynamic meta tags

## External Dependencies

### APIs and Services
- **OpenStreetMap Nominatim**: Address geocoding and autocomplete (no API key required)
- **Leaflet/OpenStreetMap**: Interactive maps for location selection

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### Third-Party Libraries
- **React Day Picker**: Calendar component for date selection
- **Embla Carousel**: Touch-friendly carousels
- **Recharts**: Charts for admin dashboard (if used)
- **Vaul**: Drawer component for mobile interactions

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Development tooling
- **connect-pg-simple**: PostgreSQL session store (available but session auth not fully implemented)