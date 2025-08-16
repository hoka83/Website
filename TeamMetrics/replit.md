# ServiceBooking App

## Overview

ServiceBooking is a full-stack service marketplace application connecting clients with local technicians. The platform enables service requests, technician matching, job management, and customer ratings through an intuitive interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Framework**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Build Tool**: Vite for development and production builds
- **Charts**: Recharts for data visualization components

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints following conventional patterns
- **Data Storage**: In-memory storage with interface for future database integration
- **Development Server**: Integrated Vite development server with hot module replacement

### Key Components

#### Database Schema (PostgreSQL)
- **Users**: Authentication and role-based access (Client/Technician)
- **Services**: Available service categories with base pricing
- **Service Requests**: Job bookings with status tracking
- **Ratings**: Customer feedback system (1-5 stars)
- **Technician Services**: Service availability mapping

The schema uses PostgreSQL with Drizzle ORM and includes automatic seeding with sample data.

#### API Endpoints
- `POST /api/auth/login` - User authentication
- `POST /api/auth/register` - User registration
- `GET /api/users/me` - Get current user profile
- `GET /api/services` - Get available services
- `GET /api/service-requests` - Get user service requests
- `POST /api/service-requests` - Create new service request
- `PATCH /api/service-requests/:id` - Update request status
- `GET /api/technicians` - Get available technicians
- `POST /api/ratings` - Submit service rating

#### Frontend Components
- **Authentication**: Login and registration forms with role selection
- **Client Dashboard**: Service booking and request management
- **Technician Dashboard**: Job listings and acceptance interface
- **Rating System**: Star rating with optional comments
- **User Profile**: Basic profile information display

## Data Flow

1. **Client Requests**: React components use TanStack Query to make API requests
2. **API Processing**: Express server handles requests and validates data using Zod schemas
3. **Data Storage**: Currently uses in-memory storage, designed for easy database integration
4. **Response Handling**: API responses are cached and managed by React Query
5. **UI Updates**: Components re-render automatically when data changes

## External Dependencies

### Frontend Dependencies
- **UI Components**: Extensive Radix UI component library for accessibility
- **Styling**: Tailwind CSS with class-variance-authority for component variants
- **Charts**: Recharts for responsive data visualization
- **Forms**: React Hook Form with Hookform resolvers for validation
- **Date Handling**: date-fns for date formatting and manipulation

### Backend Dependencies
- **Database**: Drizzle ORM configured for PostgreSQL with Neon Database serverless
- **Validation**: Zod for runtime type checking and data validation
- **Session Management**: connect-pg-simple for PostgreSQL session storage (prepared)

## Deployment Strategy

### Development
- **Dev Server**: `npm run dev` starts both frontend and backend with hot reload
- **Type Checking**: `npm run check` validates TypeScript across the entire codebase
- **Database**: `npm run db:push` applies schema changes using Drizzle Kit

### Production
- **Build Process**: `npm run build` creates optimized frontend bundle and compiles backend
- **Frontend**: Vite builds optimized React application with code splitting
- **Backend**: esbuild compiles TypeScript server code for Node.js production
- **Static Assets**: Frontend builds to `dist/public` for serving by Express
- **Environment**: Requires `DATABASE_URL` environment variable for PostgreSQL connection

### Architecture Decisions

1. **Monorepo Structure**: Single repository with shared schema between frontend and backend for type safety
2. **Memory Storage**: Current implementation uses in-memory storage for development, with interface designed for easy PostgreSQL integration
3. **Type Safety**: Shared TypeScript types and Zod schemas ensure consistency across the stack
4. **Component Library**: shadcn/ui provides consistent, accessible UI components with Tailwind CSS
5. **Server-Side Rendering**: Vite handles frontend development with Express serving production builds
6. **Database Preparation**: Drizzle ORM configuration ready for PostgreSQL deployment with minimal changes

The application is structured for easy scaling and database integration, with clear separation of concerns between frontend presentation, backend API logic, and data persistence layers.