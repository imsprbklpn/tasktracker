# TaskTracker

TaskTracker is a final React project: a single-page task management application with authentication, protected pages, task CRUD, filtering, statistics, reminders, tests, and an AI assistant.

## Features

- User registration and login with demo two-factor verification.
- Protected routes for the main application pages.
- Task creation, editing, deleting, completion toggle, priorities, descriptions, dates, and tags.
- Filtering and sorting by status, priority, date, title, and tags.
- Dashboard statistics and upcoming task overview.
- Reminder notifications with optional sound.
- AI assistant integration through a small Express proxy.
- Mock REST API for task loading, creation, updating, and deletion.
- Unit tests for key components, hooks, and render-props/HOC patterns.

## Tech Stack

- React 19
- Vite
- React Router
- Context API
- Custom hooks
- Vitest
- React Testing Library
- Express proxy for AI requests
- EmailJS for demo verification emails

## Project Structure

```text
src/
  components/   Reusable UI components
  context/      Auth, tasks, filters, and notifications state
  hooks/        Custom hooks: useForm, useFetch, useFilter, useModal, useAI
  pages/        Route-level pages
  services/     External service integrations
  tests/        Unit and component tests
```

## Running Locally

Install dependencies:

```bash
npm install
```

Run the React app:

```bash
npm run dev
```

Run the AI proxy in a separate terminal:

```bash
node server.js
```

The client runs on `http://localhost:5173`, and the API server runs on `http://localhost:3001`.

Mock task API endpoints:

```text
GET    /api/tasks
POST   /api/tasks
PUT    /api/tasks/:id
PATCH  /api/tasks/:id
DELETE /api/tasks/:id
```

## Environment Variables

```env
OPENROUTER_API_KEY=your_openrouter_key
```

The AI assistant needs this key for requests through `server.js`.

## Quality Checks

Run tests:

```bash
npm test -- --run
```

Run lint:

```bash
npm run lint
```

Build production bundle:

```bash
npm run build
```

## Notes

Authentication and two-factor verification are implemented as a demo for a frontend course project. For a production application, passwords and verification codes must be handled on a secure backend.
