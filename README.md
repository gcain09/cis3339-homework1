# CIS 3339 Homework 1: Student Management System (Vue 3 + Express + MongoDB)

A full-stack student, course, and enrollment manager. The frontend is built with Vue 3 (Composition API, Vue Router, Pinia). The backend is an Express REST API that stores data in MongoDB with Mongoose.

## Required software

- Node.js 18 or later, with npm
- MongoDB Community Edition, running locally on `127.0.0.1:27017`
- A modern web browser

## Environment variables

The real `.env` file is committed to this repository. It contains only local, non-secret settings:

| Variable      | Example value                                      | Purpose                         |
|---------------|----------------------------------------------------|---------------------------------|
| `PORT`        | `3000`                                             | Port for the Express server      |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/cis3339_homework1`      | Local MongoDB connection string  |

## Start MongoDB

Start MongoDB Community Edition with its default settings. The application creates the `cis3339_homework1` database, its collections, and its indexes automatically the first time it runs. No manual database setup is needed.

- macOS (Homebrew): `brew services start mongodb-community`
- Windows: start the `MongoDB` service, or run `mongod` from the install directory
- Linux (systemd): `sudo systemctl start mongod`

## Install, build, and run

From the project root:

```bash
npm install          # installs the backend and frontend dependencies (via postinstall)
npm run build        # compiles the Vue frontend into frontend/dist
npm start            # starts the Express server, which serves the built app
```

Then open **http://localhost:3000** in your browser.

To run the frontend with hot reload during development, start the backend with `npm start` and, in a second terminal, run `npm run dev --prefix frontend`. Then open http://localhost:5173. Vite forwards `/api` requests to the backend.

## Features

- **Students:** add a student (name, student ID, phone, ZIP), search by name or student ID, view the list, and delete a student. Duplicate student IDs are rejected.
- **Courses:** add a course (course ID, name), list courses, and delete a course. Duplicate course IDs are rejected.
- **Enrollments:** enroll an existing student in an existing course. Duplicate enrollments are rejected. Select a course to see its roster.
- **Data integrity:** deleting a student or a course also deletes that record's enrollments.

## REST API

All endpoints are under `/api`.

| Method | Path                         | Description                                                  |
|--------|------------------------------|--------------------------------------------------------------|
| GET    | `/api/students?search=term`  | List students, optionally filtered by name or student ID     |
| POST   | `/api/students`              | Add a student `{ name, studentId, phone, zip }`              |
| DELETE | `/api/students/:id`          | Delete a student and that student's enrollments              |
| GET    | `/api/courses`               | List courses                                                 |
| POST   | `/api/courses`               | Add a course `{ courseId, name }`                            |
| DELETE | `/api/courses/:id`           | Delete a course and that course's enrollments                |
| GET    | `/api/enrollments?course=id` | List enrollments, optionally for one course (student populated) |
| POST   | `/api/enrollments`           | Enroll a student `{ student, course }` using their `_id` values |

Errors return JSON in the form `{ "error": "message" }` with an appropriate status: 400 for validation or bad input, 404 when a record is not found, 409 for duplicates, and 500 for unexpected server errors.

## Project structure

```
.env                 # committed local MongoDB configuration
package.json         # root scripts: postinstall, build, start
backend/
  server.js          # Express app, MongoDB connection, static serving, error handling
  routes.js          # REST API routes
  models.js          # Mongoose schemas: Student, Course, Enrollment
frontend/
  vite.config.js
  src/
    main.js, App.vue
    router/          # Vue Router routes
    stores/          # Pinia stores: students, courses, enrollments, notifications
    views/           # StudentsView, CoursesView, EnrollmentsView
    components/      # forms, tables, navigation, alert banner
    utils/           # API client and validation helpers
    assets/main.css  # responsive styling
```

## Troubleshooting

- **"Failed to start the server" with ECONNREFUSED:** MongoDB is not running. Start it, then run `npm start` again.
- **Blank page or "frontend has not been built":** run `npm run build`, then restart the server.
- **Refreshing a page like /courses returns 404:** make sure you open the app through the Express server at http://localhost:3000, not through the old HTML files.
