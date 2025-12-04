# Backend Setup

## Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

```env
PORT=8000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
GEMINI_API_KEY=your-gemini-api-key-here
NODE_ENV=development
```

**Important:** 
- Replace `JWT_SECRET` with a strong random string (use a password generator)
- Replace `GEMINI_API_KEY` with your actual Google Gemini API key
- Never commit the `.env` file to version control

## Installation

```bash
npm install
```

## Running

Development mode (with hot reload):
```bash
npm run dev
```

Production mode:
```bash
npm run build
npm start
```

The server will run on `http://localhost:8000` (or the PORT specified in .env)

