# Student Management Module

React frontend for managing student information, in a blue and white theme.

## Requirements
Node.js 18, 20 or 22 or newer, with npm. An internet connection for the first install.

## Run
    npm install
    npm run dev

Open the address shown in the terminal (usually http://localhost:5173).
For a production build, run `npm run build`; the output goes to `dist/`.

## Pages
| Page | What it does |
|---|---|
| Dashboard | Total, active and inactive counts, and students by department |
| Register | Add a new student |
| Student list | All records, filtered by department, program and status |
| Profile | Full details of one student (open with View) |
| Update | Edit a student (open with Edit) |
| Search | Find by name, roll number or PRN |

Deleting a student asks for confirmation.

## Validation
- All fields are required.
- Name: letters, spaces, dots, apostrophes and hyphens; at least 2 characters.
- Mobile numbers: 10 digits starting with 6 to 9.
- PRN: 8 to 16 digits.
- Roll number, PRN and email must be unique.
- Date of birth must be in the past; admission date must be after it.

## Structure
    src/StudentManagement.jsx   all pages and logic
    src/main.jsx                app entry point
    src/index.css               Tailwind setup

## Limitations
- The records are dummy data held in memory, so changes are lost on refresh.
- There is no backend, login, or page URLs.
- Uses Tailwind CSS 3; upgrading to version 4 needs style changes.
