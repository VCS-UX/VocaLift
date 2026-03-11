# VocaLift - Next-Generation Vocal Training App

## Overview

VocaLift is a revolutionary vocal training application that combines Nick Cooper's proprietary "Elevator Theory" with synesthetic visual feedback to create an immersive vocal learning experience. The app features real-time audio analysis, visual feedback systems, video comparison capabilities, and a comprehensive course structure organized around vocal registers represented as "floors" in an elevator metaphor.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Build Tool**: Vite with custom configuration for client-side bundling
- **UI Library**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with custom theming for dark mode and neon brand colors
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management
- **Audio Processing**: Web Audio API with custom hooks for real-time analysis

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful API with structured route handling
- **Error Handling**: Centralized error middleware with status code management
- **Development**: Hot reloading with Vite integration in development mode

## Key Components

### Audio Analysis Engine
- **Real-time Processing**: Custom `useAudioAnalysis` hook leveraging Web Audio API
- **Pitch Detection**: Autocorrelation-based fundamental frequency detection
- **Spectral Analysis**: FFT-based timbre and brightness analysis
- **Synesthetic Visualization**: Custom `SynestheticEngine` class for real-time visual feedback
- **Nick Cooper Integration**: Full implementation of vocal weight, resonance location, and color-frequency mapping
- **Anatomical Visualization**: Interactive body map showing exact resonance placement for each register

### Elevator Theory System
- **Floor Metaphor**: Five vocal registers represented as elevator floors
- **Progress Tracking**: Individual floor progress with exercises and completion tracking
- **Visual Feedback**: Interactive elevator UI with floor selection and progress indicators

### Course Management
- **Modular Structure**: Courses organized by difficulty level and floor requirements
- **Content Delivery**: Video lessons with integrated exercise data
- **Progress Tracking**: Per-course and per-lesson completion tracking

### Social Features
- **Achievement System**: Unlockable achievements with visual representations
- **Leaderboards**: Community comparison with scoring and ranking
- **Social Sharing**: Export capabilities for Instagram and TikTok

## Data Flow

### Audio Processing Pipeline
1. **Microphone Input**: Real-time audio capture via getUserMedia
2. **Analysis**: Pitch detection, spectral analysis, and stability calculation
3. **Visualization**: Synesthetic particle system and color mapping
4. **Storage**: Session data persisted with performance metrics

### User Progress Flow
1. **Floor Assessment**: User starts at Floor 1 (Vocal Fry)
2. **Exercise Completion**: Users complete exercises within each floor
3. **Progress Tracking**: Completion percentage and accuracy scoring
4. **Floor Advancement**: Unlock higher floors based on performance
5. **Achievement Unlocking**: Milestone-based achievement system

### Course Interaction
1. **Course Discovery**: Browse available courses filtered by floor access
2. **Lesson Consumption**: Video content with interactive exercises
3. **Progress Persistence**: Track completion and performance metrics
4. **Social Sharing**: Export progress and achievements

## External Dependencies

### Core Dependencies
- **Database**: PostgreSQL via @neondatabase/serverless for cloud deployment
- **ORM**: Drizzle ORM for type-safe database operations
- **Audio Processing**: Web Audio API (browser native)
- **UI Components**: Radix UI primitives for accessible components
- **State Management**: TanStack Query for server state synchronization

### Development Tools
- **Build System**: Vite for fast development and optimized production builds
- **Type Checking**: TypeScript with strict configuration
- **Styling**: Tailwind CSS with PostCSS processing
- **Code Quality**: ESLint and Prettier configurations

### Third-Party Integrations
- **Video Hosting**: Full Vimeo integration with embedded player and admin course management
- **Social Media**: Instagram and TikTok sharing capabilities
- **Analytics**: Session tracking and performance metrics
- **Authentication**: Prepared for user authentication system

## Deployment Strategy

### Build Process
- **Client Build**: Vite builds optimized React application to `dist/public`
- **Server Build**: ESBuild compiles TypeScript server to `dist/index.js`
- **Database**: Drizzle migrations handle schema updates

### Production Configuration
- **Environment Variables**: DATABASE_URL for PostgreSQL connection
- **Static Serving**: Express serves built client application
- **API Routes**: RESTful endpoints under `/api` prefix
- **Error Handling**: Production-ready error responses

### Development Environment
- **Hot Reloading**: Vite dev server with Express API proxy
- **Database**: Local PostgreSQL or cloud instance via connection string
- **Real-time Features**: WebSocket support prepared for future enhancements

The application architecture supports both development and production environments with a focus on real-time audio processing, visual feedback, and social engagement while maintaining a clean separation between client and server concerns.

## Recent Updates

### Dashboard Unification (January 21, 2025)
- **Merged Dashboard**: Combined progress tracking and analytics into one unified dashboard page
- **Three Main Tabs**: 
  - Progress Tab: Elevator progress visualization, recent sessions, and floor advancement tracking
  - Analytics Tab: Vocal range evolution, pitch stability heatmap, and performance statistics
  - Achievements Tab: Achievement grid display with unlock status and category breakdown
- **Quick Stats Cards**: Added top-level metrics for current floor, practice streak, total score, and practice time
- **Consistent Styling**: Applied 6-color palette throughout with glassmorphism effects

### Admin System Enhancement (January 21, 2025)
- **Complete Admin Features**: Full moderation tools, user management, content reporting system
- **Report Management**: Users can report posts/comments with reason and description
- **Moderation Logs**: Track all admin actions with timestamps and reasons
- **User Role System**: Promote/demote users to moderator roles
- **Announcement System**: Create and manage system-wide announcements

### Vimeo Course Integration (Complete)
- **Admin Dashboard**: Complete course and lesson management interface with Vimeo URL support
- **VimeoPlayer Component**: Full-featured video player with event handling and API integration
- **Course Management**: Enhanced courses page with expandable lesson lists and direct video navigation
- **Lesson Viewer**: Dedicated lesson page with video playback, progress tracking, and course navigation
- **Voice Analysis Enhancement**: Advanced human voice filtering with background noise suppression and vocal range validation (85-1000Hz)

### Award-Level UX/UI Redesign (March 2026)
- **Design Philosophy**: Guided by principles from Norman, Nielsen, Wroblewski, Rynzhuk, Kuznetsov, Cuberto, IDEO, Wozniak, Tesla, and chakra frequency theory
- **WCAG AAA Compliance**: Full compliance across all pages
  - All body text meets 7:1 contrast ratio on dark backgrounds
  - All large text/interactive elements meet 4.5:1 minimum
  - Muted/secondary text: #9CA3AF (7.4:1 on #0A0A0F)
  - Primary text: #E8EAED (16:1+ on #0A0A0F)
  - Focus-visible: 3px cyan ring with 2px offset on all interactive elements
  - `prefers-reduced-motion`: All animations disabled for motion-sensitive users
  - `prefers-contrast: more`: Enhanced borders and brighter secondary text
  - `forced-colors: active`: Proper support for Windows high contrast mode
  - Semantic HTML: `<main>`, `<nav>`, `<section>`, `<article>` throughout
  - ARIA roles: `role="tablist/tab/tabpanel"`, `aria-selected`, `aria-current="page"`, `aria-label` on all interactive elements
  - Progress bars: `role="progressbar"` with `aria-valuenow/min/max`
  - Live regions: `aria-live="polite"` for real-time updates
  - Decorative elements: `aria-hidden="true"`
- **Apple iOS 18 / visionOS Aesthetic**:
  - Specular highlight pattern: brighter `border-top-color` on all glass surfaces
  - Continuous corner radius (squircle): 22px base, 28px for navigation pill
  - Spring easing: `cubic-bezier(0.22, 1, 0.36, 1)` for all transitions
  - Material tinting with `saturate(180%) blur()` on glass surfaces
  - Typography: Inter with Apple HIG-inspired type scale (clamp-based responsive sizing)
- **Deep-Black Color System**:
  - Surface 0: #0A0A0F (near-black with subtle blue undertone) - base background
  - Surface 1: #111118 - primary card/component backgrounds
  - Surface 2: #181822 - elevated elements
  - Surface 3: #1E1E2A - highlighted/active elements
  - Surface 4: #262636 - highest elevation
  - #8BF9F5 (Cyan) - Primary brand accent
  - #EF476F (Pink) - Secondary accent
  - #FFA266 (Orange) - Warm accent
  - #E8EAED - Primary text color
  - #9CA3AF - Secondary/muted text (WCAG AAA compliant)
- **Frequency-Mapped Floor Colors** (Chakra-inspired):
  - Floor 1 (Vocal Fry): #FF4444 (Red - Root)
  - Floor 2 (Chest Voice): #FF8B3D (Orange - Sacral)
  - Floor 3 (Mixed Voice): #FFD700 (Gold - Solar Plexus)
  - Floor 4 (Head Voice): #4ECDC4 (Teal - Heart/Throat)
  - Floor 5 (Whistle): #A855F7 (Violet - Crown)
- **Vocal Anatomy**: SVG-based anatomically realistic torso with head/neck/chest, anatomical landmarks (vocal folds, larynx, pharynx, nasal cavity, sinuses, cranium), register zone highlighting with glow effects, pitch frequency indicator
- **Typography**: Inter font family with tight tracking, 800-weight display headings
- **Glassmorphism**: Refined `.glass`, `.glass-subtle`, `.glass-strong` with specular top-edge highlights
- **Premium Animations**: Spring curves, float, breathe, shimmer, pulse-ring, scale-in, slide-up (all disabled under prefers-reduced-motion)
- **Navigation**: Floating pill-shaped bottom bar with specular top highlight, haptic press feedback, breathing logo glow, PRO badge link to pricing
- **Component System**: card-elevated, card-premium, card-glow, stat-card with colored accent bars, glow utilities, gradient text utilities
- **Global Ambient System**: App.tsx wraps all routes with floating gradient mesh + 3 animated ambient orbs (cyan, purple, pink) visible on every page
- **Section Dividers**: Gradient cyan horizontal lines between sections
- **Title Glow**: All page titles have drop-shadow glow effect for depth
- **All Pages Redesigned**: Home, Dashboard, Courses, Community, Group, Pricing - all using new design system with full WCAG AAA compliance

### Discord Integration (January 22, 2025 - Merged with Community)
- **OAuth Integration**: Complete Discord authentication system with connection management
- **Database Schema**: Added three tables for Discord integration:
  - discord_connections: Stores user Discord account connections with OAuth tokens
  - discord_servers: Manages available Discord servers for sharing
  - discord_share_settings: User preferences for what content to share
- **Share Settings**: Granular control over sharing achievements, floor progress, and practice sessions
- **Integration Location**: Discord settings now integrated as a tab within the Community page
- **API Endpoints**: Full REST API support for Discord operations including connection management and settings
- **Visual Design**: Discord-themed UI with proper branding colors (#7289DA) integrated with VocaLift palette
- **Webhook Integration**: Added DiscordIntegration service class with rich embed formatting
- **Community Bridge**: Automatic Discord notifications for:
  - New posts in groups
  - Comments on posts
  - Challenge participations
  - Practice session completions
- **Test Integration**: Multiple test buttons to verify Discord sharing before enabling auto-share
- **Rich Embeds**: Discord shares use branded embeds with VocaLift colors and structured formatting

### Community Enhancement (January 22, 2025)
- **Discord Integration**: Merged Discord functionality into Community page as a fifth tab
- **Group Pages**: Groups now have dedicated detail pages accessible at `/group/:id`
- **Database Cleanup**: Removed duplicate groups, maintaining only 6 unique groups
- **Navigation**: Streamlined navigation by consolidating Discord into Community section