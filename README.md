# Design and Implementation of a Facial Recognition System Using Deep Learning

## Abstract

This project is a web-based biometric identity verification system that uses deep learning to detect faces, extract 128-dimensional facial embeddings, and match identities using Euclidean distance. It combines a React and Tailwind CSS frontend, a Node.js and Express backend, Supabase for database and private image storage, and face-api.js for pretrained facial recognition models.

## Tech Stack

- React.js, Vite, Tailwind CSS
- Node.js, Express, Multer, Morgan
- Supabase Postgres and Storage
- face-api.js with node-canvas
- Jest and Supertest
- Render deployment

## Local Setup

1. Install dependencies:

```bash
cd client && npm install
cd ../server && npm install
```

2. Create `server/.env`:

```bash
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
PORT=5000
NODE_ENV=development
MATCH_THRESHOLD=0.5
```

3. Create `client/.env`:

```bash
VITE_API_BASE_URL=http://localhost:5000
```

4. Download face-api.js model files:

```bash
cd server
npm run download-models
```

5. Run both applications:

```bash
cd server && npm run dev
cd client && npm run dev
```

## Supabase Setup

Run `supabase/schema.sql` in the Supabase SQL editor, then create a private Storage bucket named `face-images`.

## Documentation

- [Architecture](ARCHITECTURE.md)
- [System Design](docs/SYSTEM_DESIGN.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [User Manual](docs/USER_MANUAL.md)
- [Testing](docs/TESTING.md)
- [Deployment](DEPLOYMENT.md)
