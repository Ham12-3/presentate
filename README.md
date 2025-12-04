# Presentate - AI Presentation Builder

An AI-powered presentation builder that uses Google Gemini to generate professional PowerPoint presentations from simple prompts.

## Features

- 🤖 **AI-Powered Content Generation** - Uses Google Gemini to create presentation outlines and content
- 🔐 **User Authentication** - Secure registration and login system
- 📊 **PowerPoint Generation** - Automatically creates .pptx files with professional formatting
- 🎨 **Customizable** - Choose topic, number of slides, audience, and tone
- 💾 **Local Storage** - Presentations saved locally for easy access

## Tech Stack

### Backend
- **Node.js** with **TypeScript**
- **Express.js** - Web framework
- **Google Gemini AI** - Content generation
- **pptxgenjs** - PowerPoint file generation
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Frontend
- **Next.js 14** with **TypeScript**
- **React 18**
- **Tailwind CSS** - Styling
- **Axios** - API client

## Project Structure

```
presentate/
├── backend/                  # Node.js/Express API
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic (Gemini, PPTX)
│   │   ├── models/          # Data models
│   │   ├── middleware/      # Auth middleware
│   │   └── server.ts        # Entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/                 # Next.js app
│   ├── app/                 # Next.js app router
│   │   ├── page.tsx         # Home page
│   │   ├── login/           # Login/Signup
│   │   └── dashboard/       # Main dashboard
│   ├── lib/                 # Utilities
│   └── package.json
├── generated_presentations/  # Output directory for PPTX files
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- npm or yarn
- Google Gemini API key

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
PORT=8000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
GEMINI_API_KEY=your-gemini-api-key-here
NODE_ENV=development
```

Start the backend server:

```bash
npm run dev
```

The backend will run on `http://localhost:8000`

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

### 3. Create Output Directory

```bash
mkdir -p generated_presentations
```

## Usage

1. **Start the application:**
   - Backend: `cd backend && npm run dev`
   - Frontend: `cd frontend && npm run dev`

2. **Access the app:**
   - Open `http://localhost:3000` in your browser

3. **Create an account:**
   - Click "Get Started"
   - Register with email and password

4. **Generate a presentation:**
   - Fill in the form:
     - **Topic**: e.g., "AI in Healthcare"
     - **Number of Slides**: 3-50
     - **Target Audience**: e.g., "Business executives"
     - **Tone**: Professional, Casual, Friendly, Formal, or Simple
   - Click "Generate Presentation"
   - Wait for AI to create your presentation
   - Download the .pptx file

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Presentations

- `POST /api/presentations/generate` - Generate presentation (requires auth)

## How It Works

1. **User Input** - User provides topic, slides count, audience, and tone
2. **AI Outline Generation** - Gemini AI creates a structured outline
3. **Content Refinement** - Each slide is refined with speaker notes and image suggestions
4. **PowerPoint Creation** - pptxgenjs generates a professional .pptx file
5. **File Delivery** - User downloads the completed presentation

## Development

### Backend Development

```bash
cd backend
npm run dev  # Runs with hot reload using tsx watch
```

### Frontend Development

```bash
cd frontend
npm run dev  # Next.js dev server with hot reload
```

## Environment Variables

### Backend (.env)

- `PORT` - Server port (default: 8000)
- `JWT_SECRET` - Secret key for JWT tokens
- `GEMINI_API_KEY` - Your Google Gemini API key
- `NODE_ENV` - Environment (development/production)

## Future Enhancements

- [ ] Slide preview and editing before export
- [ ] Multiple presentation templates
- [ ] Image generation and insertion
- [ ] Document upload to convert to slides
- [ ] Presentation history and management
- [ ] Database integration (replace in-memory storage)
- [ ] Cloud storage for presentations

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
