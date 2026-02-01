# Box Brain - AI-Powered Inventory Management

## Overview

Box Brain is a full-stack inventory management application that helps users catalog and find items in storage using AI-powered image recognition. Users can photograph items, and the AI automatically generates rich descriptions and tags. Natural language search helps users find items quickly (e.g., "where are my kids' winter gloves?").

The app organizes inventory hierarchically: Locations → Rooms → Containers → Items. Key features include member/people tagging, QR code generation for containers, and an AI-powered scanning system using OpenAI GPT-4o for image analysis.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, bundled with Vite
- **Routing**: Wouter (lightweight React router)
- **State Management**: Zustand with persistence middleware for local state, TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **UI Components**: Radix UI primitives wrapped by shadcn/ui for accessible, customizable components

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (compiled with tsx for development, esbuild for production)
- **API Design**: RESTful endpoints under `/api/*` prefix
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Validation**: Zod with drizzle-zod for type-safe schema validation

### Data Model
The hierarchical structure:
1. **Users** - Account holders
2. **Locations** - Physical addresses (e.g., "Home", "Storage Unit")
3. **Rooms** - Areas within locations (e.g., "Garage", "Basement")
4. **Containers** - Storage units within rooms (bins, boxes, shelves)
5. **Items** - Individual cataloged items with AI-generated metadata
6. **Members** - Household members for item ownership tagging

### AI Integration
- OpenAI GPT-4o for image analysis and automatic item categorization
- Generates item names, descriptions, categories, and tags from photos
- Supports natural language search queries

### Build System
- Development: Vite dev server with HMR for client, tsx watch for server
- Production: Vite builds client to `dist/public`, esbuild bundles server to `dist/index.cjs`
- Custom Vite plugins for Replit integration (error overlay, dev banner, cartographer)

## External Dependencies

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries with automatic migration support (`db:push` command)

### AI Services
- **OpenAI API**: GPT-4o model for image analysis and item recognition
- Requires `OPENAI_API_KEY` environment variable

### Third-Party Libraries
- **QRCode.js**: Generates QR codes for container labels
- **date-fns**: Date formatting and manipulation
- **uuid**: Unique identifier generation
- **react-hook-form**: Form state management with Zod resolver

### Development Tools
- **Replit Vite Plugins**: Runtime error modal, dev banner, cartographer for enhanced development experience
- **TypeScript**: Full type safety across client and server