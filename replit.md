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

### Color Palette Standardization (Updated)
- **6-Color System**: Successfully transitioned from the 4-color palette to the new 6-color system:
  - #3A3A3A (Dark gray) - Primary background color
  - #718F94 (Teal/gray) - Muted tones and secondary text
  - #8BF9F5 (Cyan) - Primary brand color for interactive elements
  - #EF476F (Pink/red) - Secondary accent for important actions  
  - #F3F6F6 (Light gray) - Primary text color
  - #FFA266 (Orange) - Tertiary accent color
- **Apple-Standard Implementation**:
  - Enhanced glassmorphism effects with saturate(180%) blur(24px)
  - Premium button styling with gradient backgrounds and hover effects
  - Sophisticated card components with subtle shadows and transitions
  - Text gradient effects for visual hierarchy
  - Gradient mesh backgrounds for depth
- **Complete Color Migration**: Updated all components from the previous 4-color system
- **Maintained Functionality**: All UI states remain clear with Apple-level polish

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
- **Post Creation Fix**: Fixed post creation in group pages by properly including userId in API requests
- **Group Description Preview**: Added line-clamp-2 to group descriptions for cleaner card layout
- **Video Thumbnails**: Added Vimeo video thumbnails to course lesson items for better visual experience
- **Post Editing**: Added edit functionality for posts in both Community and Group pages
  - Users can edit their own posts with an edit button
  - Community page uses a dialog for editing
  - Group page uses inline editing
  - Proper authorization ensures only post owners see edit option
- **Course Layout Fix**: Improved lesson item layout in courses page to prevent overflow
  - Added responsive design with flex-col on mobile
  - Increased padding and spacing between elements
  - Made video thumbnails responsive with proper sizing

### Live Vocal Analysis Integration (January 22, 2025)
- **Real-time Feedback**: Created LiveVocalAnalysis component that provides immediate visual and numerical feedback during lessons and exercises
- **Lesson Integration**: Added "Practice Mode" toggle in lesson viewer that activates vocal analysis synchronized with video playback
- **Exercise Page**: Built dedicated exercise page at `/exercise/:exerciseId` with guided vocal exercises and live scoring
- **Visual Feedback**: Real-time pitch tracking, stability indicator, volume meter, and target range visualization
- **Performance Metrics**: Tracks pitch accuracy, vocal stability, brightness, and resonance location
- **Scoring System**: Calculates performance scores based on pitch accuracy (70%) and stability (30%)
- **User Experience**: Non-intrusive sidebar placement in lessons, full-screen focus mode for exercises
- **Audio Processing**: Leverages existing useAudioAnalysis hook with enhanced voice filtering for accurate vocal tracking
- **Anatomical Visualization**: Integrated VocalAnatomy component showing real-time resonance locations in both lesson and exercise pages
- **Register Detection**: Automatic register identification based on pitch frequency (Chest, Chest-Mix, Mixed, Mix-Head, Head)
- **Synchronized Display**: Anatomical view updates in real-time with vocal analysis, showing exact placement of voice in the body
- **Lesson-Correlated Sessions**: Sessions table now includes lessonId field to track which lesson the practice data belongs to
- **Automatic Session Saving**: Practice sessions are automatically saved when user stops analysis, including duration, average pitch, stability, and register data
- **Compact Anatomical View**: Redesigned anatomical visualization to be more compact and positioned directly under the video for better user experience

### Playful Voice Register Transition Animations (January 22, 2025)
- **Interactive Anatomical Map**: Enhanced VocalAnatomy component with full interactivity including hover effects, click functionality, and animated tooltips
- **Smooth Register Transitions**: Implemented playful transition animations when switching between vocal registers with:
  - Wave propagation effects radiating from active zones
  - Expanding circle animations with easing curves
  - Particle burst effects with 12-point radial distribution
  - Staggered landmark animations with ripple effects
  - Sparkle particles around anatomical landmarks
  - Typewriter effect for landmark labels during transitions
- **Enhanced Visual Feedback**: Added breathing effects, pulsing animations, and glow intensities that respond to vocal analysis state
- **Frequency Indicator Animations**: Upgraded pitch display with trailing effects, animated particles, and enhanced glow during transitions
- **Transition Progress Tracking**: Real-time progress bar and status indicators showing transition state with motion animations
- **Performance Optimized**: 60fps transition animations with cubic easing and proper cleanup

### Mobile-Optimized Tabs Navigation (January 22, 2025)
- **Community Page Tabs**: Converted grid layout to horizontal scrollable tabs for mobile devices
- **Group Page Tabs**: Implemented flex layout with overflow scroll for better mobile UX
- **Dashboard Tabs**: Updated to use consistent mobile-friendly scrollable tabs
- **Touch-Friendly Design**: 
  - Removed text labels on mobile (icons only) to save space
  - Added custom scrollbar styling for better visual feedback
  - Implemented smooth scrolling with webkit optimization
  - Increased touch targets with proper padding
- **Responsive Behavior**: Tabs show full text on desktop, icons only on mobile screens
- **Visual Consistency**: Applied data-state active styling across all tab implementations