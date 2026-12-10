# Student Assignment & Performance Tracker

A full-stack web application where **admins** manage students, teachers and classes, **teachers** create and grade assignments, and **students** view assignments, submit answers and see their marks and feedback.

Built with the Next.js App Router. The backend is made of Next.js Route Handlers (no separate Express server), and data is stored in MongoDB through Mongoose.

## Features

**Admin**
- Login and dashboard with statistics (students, teachers, classes, assignments, submissions, inactive accounts)
- Add, view, update and delete students and teachers
- Activate or deactivate user accounts (deactivated users are logged out of every API immediately)
- Manage classes (class, section, academic year, class teacher)
- Search and filter users by name/email, class and status

**Teacher**
- Dashboard with own assignments, open assignments, submissions and work waiting to be graded
- Create, view, edit and delete assignments (class, subject, deadline, total marks, resubmission on/off)
- View student submissions per assignment or all together, filter by status
- Evaluate submissions: assign marks (never above total marks) and give feedback

**Student**
- Registration (students pick their class) and login
- Dashboard with to-do list, submitted count and average score
- View assignments for their own class only, with deadlines and status (to do, submitted, late, graded, missed)
- Submit answers (late submissions are allowed but marked "late"), resubmit until graded if the teacher allows it
- View marks, teacher feedback and full submission history

## Technologies used

| Technology | Purpose |
| --- | --- |
| Next.js 16 (App Router) | Full-stack framework, pages and API Route Handlers |
| React 19 | Frontend UI |
| TypeScript | Programming language |
| Tailwind CSS 4 | Styling and responsive layout |
| MongoDB + Mongoose 9 | Database and ODM |
| React Hook Form | Form state management |
| Zod | Validation, shared by forms and APIs |
| bcryptjs | Password hashing |
| jose | JWT login tokens stored in an httpOnly cookie |
| Fetch API | Frontend to backend communication |

## Project structure

```
app/
  login/  register/                  Public pages
  admin/  teacher/  student/         Role pages (each layout.tsx blocks other roles)
  api/
    auth/login  auth/register  auth/logout
    users/  users/[id]
    classes/  classes/[id]
    assignments/  assignments/[id]
    submissions/  submissions/[id]
    stats/
components/                          Reusable UI (Navbar, Sidebar, DashboardCard, AssignmentForm, UserForm, ...)
lib/
  mongodb.ts                         Cached database connection
  auth.ts                            JWT cookie helpers and page protection
  api.ts                             Error handling, auth/role checks, ObjectId validation
  validations.ts                     Zod schemas used by both forms and APIs
  access.ts  cascade.ts  checks.ts   Access rules and related-record cleanup
models/                              User, Class, Assignment, Submission (Mongoose)
scripts/seed.ts                      Demo data
types/index.ts                       Shared TypeScript types
```

## Installation

You need **Node.js 20 or newer** and **MongoDB** (installed locally, or a free MongoDB Atlas cluster).

```bash
git clone <your-repo-url>
cd <repo-folder>
npm install
```

## Environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local      # on Windows: copy .env.example .env.local
```

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (without the database name) |
| `JWT_SECRET` | Any long random string used to sign login tokens |

`.env.local` is in `.gitignore`. Never commit real passwords or secrets.

## MongoDB connection

The app always uses the database **`student_assignment_tracker`** (set in `lib/mongodb.ts`), with the collections `users`, `classes`, `assignments` and `submissions`.

- **Local MongoDB:** start the MongoDB service, then use `MONGODB_URI=mongodb://127.0.0.1:27017`
- **MongoDB Atlas:** create a cluster, add a database user, allow your IP under *Network Access*, then use the connection string from *Connect → Drivers*, e.g. `MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net`

## Running the project

```bash
npm run seed     # optional: loads demo data (DELETES existing data in the 4 collections first)
npm run dev      # starts the app at http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

Demo logins created by the seed script:

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@school.com | admin123 |
| Teacher | priya@school.com | teacher123 |
| Teacher | rahul@school.com | teacher123 |
| Student | aman@school.com | student123 |
| Student | sneha@school.com | student123 |

## API endpoints

All endpoints return JSON. Errors look like `{ "error": "message" }` with a matching status code (400 invalid input or ObjectId, 401 not logged in, 403 wrong role or not your record, 404 not found, 409 duplicate/conflict, 500 server error).

### Authentication

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a student `{ name, email, password, className }` |
| POST | `/api/auth/login` | Public | Log in `{ email, password }`, sets the `token` cookie |
| POST | `/api/auth/logout` | Anyone | Clears the login cookie |

### Users

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/users?role=&q=&className=&status=` | Admin, Teacher (students only) | List users with search and filters |
| POST | `/api/users` | Admin | Create a user `{ name, email, password, role, className, isActive }` |
| GET | `/api/users/[id]` | Admin, self, teacher (for students) | Get one user |
| PUT | `/api/users/[id]` | Admin (all fields), self (name, password) | Update a user, e.g. `{ isActive: false }` |
| DELETE | `/api/users/[id]` | Admin | Delete a user and their related records |

### Classes

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/classes` | Public | List classes with student counts |
| POST | `/api/classes` | Admin | Create `{ className, section, academicYear, classTeacherId }` |
| PUT | `/api/classes/[id]` | Admin | Update (renaming moves its students and assignments) |
| DELETE | `/api/classes/[id]` | Admin | Delete (refused while students or assignments use it) |

### Assignments

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/assignments?q=&subject=&className=` | All roles | Admin: all, teacher: own, student: own class (with their submission status) |
| POST | `/api/assignments` | Teacher | Create `{ title, description, subject, className, dueDate, totalMarks, allowResubmission }` |
| GET | `/api/assignments/[id]` | Owner teacher, admin, students of that class | Get one assignment |
| PUT | `/api/assignments/[id]` | Owner teacher, admin | Update an assignment |
| DELETE | `/api/assignments/[id]` | Owner teacher, admin | Delete an assignment and its submissions |

### Submissions

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/submissions?assignmentId=&status=` | All roles | Student: own, teacher: for own assignments, admin: all |
| POST | `/api/submissions` | Student | Submit `{ assignmentId, answer }` (resubmits if allowed) |
| GET | `/api/submissions/[id]` | Owner student, assignment's teacher, admin | Get one submission |
| PUT | `/api/submissions/[id]` | Teacher: grade `{ marksObtained, teacherFeedback }`; student: edit `{ answer }` | Update or grade |
| DELETE | `/api/submissions/[id]` | Teacher/admin, or the student while ungraded | Delete a submission |

### Stats

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/stats` | All roles | Dashboard numbers for the logged-in user's role |

## Database rules that are enforced

- Email is unique (unique index + check before insert)
- Passwords are stored as bcrypt hashes and are never returned by the API
- Assignments and submissions reference users and assignments by `ObjectId`
- Every `[id]` route validates the ObjectId before querying
- Students can only read their own submissions and their own class's assignments
- Marks obtained can never exceed the assignment's total marks, and total marks can't be lowered below an existing mark
- One submission per student per assignment (unique index); resubmission only when the teacher allows it and the work is not graded yet
- Deleting a student deletes their submissions; deleting a teacher deletes their assignments and those submissions; deleting an assignment deletes its submissions; a class in use cannot be deleted

## Screenshots

Screenshots of the main pages are in the [`screenshots/`](screenshots) folder.

| Login | Admin dashboard |
| --- | --- |
| ![Login](screenshots/login.png) | ![Admin dashboard](screenshots/admin-dashboard.png) |
| **Teacher: evaluate submission** | **Student: assignments** |
| ![Evaluate](screenshots/teacher-evaluate.png) | ![Student assignments](screenshots/student-assignments.png) |

## Database screenshots

MongoDB Atlas, database `student_assignment_tracker`.

| Screenshot | What it shows |
| --- | --- |
| ![Collections](screenshots/mongodb/collections.png) | The database with its four collections: `assignments`, `classes`, `submissions`, `users` |
| ![Users](screenshots/mongodb/users.png) | `users` collection: passwords are stored as bcrypt hashes |
| ![Submissions](screenshots/mongodb/submissions.png) | `submissions` collection: `assignmentId` and `studentId` are ObjectId references |
| ![Classes](screenshots/mongodb/classes.png) | `classes` collection: `classTeacherId` is an ObjectId reference to a teacher |
| ![Assignments](screenshots/mongodb/assignments.png) | `assignments` collection: `teacherId` reference, `dueDate` and `totalMarks` |

## API testing (Thunder Client)

Each request was sent from Thunder Client in VS Code to `http://localhost:3000`.

| # | Request | Expected result |
| --- | --- | --- |
| 1 | `POST /api/auth/login` with the admin email and password | `200 OK`, logged in |
| 2 | `POST /api/auth/login` with a wrong password | `401 Unauthorized` |
| 3 | `GET /api/users?role=student` (as admin) | `200 OK`, list of students |
| 4 | `POST /api/users` (as admin) to add a student | `201 Created` |
| 5 | `POST /api/auth/register` for a new student | `201 Created` |
| 6 | `POST /api/assignments` as admin (only teachers may create) | `403 Forbidden` |
| 7 | `POST /api/assignments` as a teacher | `201 Created` |
| 8 | `GET /api/assignments` | `200 OK`, list of assignments |
| 9 | `POST /api/submissions` as a student | `201 Created` |
| 10 | `PUT /api/submissions/[id]` with marks above the total | `400 Bad Request` |
| 11 | `PUT /api/submissions/[id]` with valid marks and feedback | `200 OK`, graded |

**1. Login** (`POST /api/auth/login`, expected `200 OK`)
![Login](screenshots/api/01-login.png)

**2. Login with wrong password** (`POST /api/auth/login`, expected `401 Unauthorized`)
![Login 401](screenshots/api/02-login-401.png)

**3. Get students** (`GET /api/users?role=student`, expected `200 OK`)
![Get users](screenshots/api/03-get-users.png)

**4. Add a user** (`POST /api/users`, expected `201 Created`)
![Add user](screenshots/api/04-add-user.png)

**5. Register** (`POST /api/auth/register`, expected `201 Created`)
![Register](screenshots/api/05-register.png)

**6. Create assignment as admin** (`POST /api/assignments`, expected `403 Forbidden`)
![Create assignment 403](screenshots/api/06-create-assignment-403.png)

**7. Create assignment as teacher** (`POST /api/assignments`, expected `201 Created`)
![Create assignment](screenshots/api/07-create-assignment.png)

**8. Get assignments** (`GET /api/assignments`, expected `200 OK`)
![Get assignments](screenshots/api/08-get-assignments.png)

**9. Submit an answer** (`POST /api/submissions`, expected `201 Created`)
![Submit](screenshots/api/09-submit.png)

**10. Grade with too many marks** (`PUT /api/submissions/[id]`, expected `400 Bad Request`)
![Grade 400](screenshots/api/10-grade-400.png)

**11. Grade a submission** (`PUT /api/submissions/[id]`, expected `200 OK`)
![Grade](screenshots/api/11-grade.png)
