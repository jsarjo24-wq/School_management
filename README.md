# School Management System

A full-stack MERN web application for managing students, classes and staff accounts in a school.

**Live app:** (add the Netlify URL)
**Live API:** (add the Render URL)/api

## Features
- Register and login with JWT, passwords hashed with bcrypt
- Two roles: **admin** (full access) and **teacher** (read-only on students and classes)
- Full CRUD for Students, Classes and Users
- Search, filters and pagination on every list
- Dashboard with totals and a class overview
- Form validation, loading indicators and alert messages
- Responsive design with Bootstrap

## Tech stack
React (Vite), React Router, Axios, Bootstrap — Node.js, Express, Mongoose — MongoDB Atlas.
Frontend hosted on Netlify, backend on Render.

## Run locally
```bash
# Backend
cd backend
npm install
cp .env.example .env     # fill in MONGO_URI, JWT_SECRET, ADMIN_PASSWORD
npm run seed:admin
npm run dev

# Frontend (new terminal)
cd frontend
npm install
# create frontend/.env with: VITE_API_URL=http://localhost:5001/api
npm run dev
```

## Team
Sarjo Jallow and Isatou Jobarteh — Internet and Web Programming II, University of The Gambia.
