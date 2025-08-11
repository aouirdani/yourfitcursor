# AI Fitness Coaching Platform

A comprehensive AI-powered fitness coaching platform with personalized workout plans, nutrition guidance, progress tracking, and intelligent coaching recommendations.

## 🚀 Features

- **AI-Powered Workout Planning** - Personalized workouts based on fitness level, goals, and equipment
- **Smart Nutrition Guidance** - AI-generated meal plans and dietary recommendations
- **Progress Tracking** - Comprehensive analytics and progress visualization
- **AI Coaching Assistant** - Intelligent chatbot for fitness guidance and motivation
- **Social Features** - Community engagement and workout sharing
- **Mobile-First Design** - Responsive PWA with offline capabilities

## 🛠 Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS + shadcn/ui
- React Router for navigation
- TanStack Query for API state management
- Zustand for global state
- React Hook Form with Zod validation
- Recharts for data visualization
- Framer Motion for animations

### Backend
- Node.js with TypeScript
- Express.js framework
- PostgreSQL with Supabase
- Prisma ORM
- JWT authentication
- OpenAI API integration
- Rate limiting and security middleware

### Database
- Supabase PostgreSQL
- Row Level Security (RLS)
- Real-time subscriptions
- File storage

## 📁 Project Structure

```
fitness-ai-platform/
├── frontend/          # React TypeScript app
├── backend/           # Express TypeScript API
├── database/          # Prisma schema and migrations
├── shared/            # Shared types and utilities
└── docs/              # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fitness-ai-platform
   ```

2. **Install dependencies**
   ```bash
   # Install backend dependencies
   cd backend
   npm install

   # Install frontend dependencies
   cd ../frontend
   npm install
   ```

3. **Environment Setup**
   ```bash
   # Backend (.env)
   cp backend/.env.example backend/.env
   
   # Frontend (.env)
   cp frontend/.env.example frontend/.env
   ```

4. **Database Setup**
   ```bash
   cd backend
   npx prisma generate
   npx prisma db push
   ```

5. **Start Development Servers**
   ```bash
   # Backend (Port 3001)
   cd backend
   npm run dev

   # Frontend (Port 3000)
   cd frontend
   npm run dev
   ```

## 🌐 Deployment

### Backend (Railway)
- Automatic deployments from GitHub
- Environment variables configured
- Database connection via Supabase

### Frontend (Netlify)
- Build command: `npm run build`
- Publish directory: `dist`
- Environment variables for API URLs

### Database (Supabase)
- PostgreSQL with RLS policies
- Real-time subscriptions
- File storage buckets

## 📚 API Documentation

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token

### Workouts
- `GET /api/workouts/generate` - AI-generated workout
- `GET /api/workouts/history` - User workout history
- `POST /api/workouts/log` - Log completed workout

### Nutrition
- `GET /api/nutrition/meal-plan` - Get AI meal plan
- `POST /api/nutrition/log` - Log food intake
- `GET /api/nutrition/history` - Nutrition history

### Progress
- `POST /api/progress/measurements` - Log body measurements
- `GET /api/progress/dashboard` - Progress dashboard data
- `POST /api/progress/photos` - Upload progress photos

### AI Assistant
- `POST /api/ai/chat` - Chat with AI coach
- `GET /api/ai/recommendations` - Get AI recommendations

## 🔒 Security

- JWT authentication with refresh tokens
- Rate limiting on all endpoints
- Input validation and sanitization
- CORS properly configured
- SQL injection prevention with Prisma
- File upload security
- Environment variables for sensitive data

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the GitHub repository.
