# GU Library Frontend Documentation

## Overview

This project is the frontend for **LibraryOS**, the Geeta University Central Library web application. It is built with **React 19**, **Vite**, **Redux Toolkit**, **React Router**, **React Hook Form**, **Axios**, and **Tailwind CSS 4**.

The app supports three main user roles:

1. **Student** - browse the catalogue, reserve books, and track personal borrowing history.
2. **Librarian** - manage circulation, approve reservations, issue and return books, and upload e-resources.
3. **Admin** - view higher-level reports, manage users, and access library-wide circulation data.

## Main Pages

### 1. Landing Page

**Route:** `/`

The landing page is the public entry point for the project. It is designed for users who are not signed in yet.

What it does:

- Shows the LibraryOS brand and university identity.
- Displays a hero section with search-oriented messaging.
- Fetches books and e-resources from the backend to show live content.
- Lets visitors browse subjects, featured books, and digital resources.
- Provides quick links to login and sign up.

Key behavior:

- Searches are based on title, author, subject, and ISBN.
- Subject filters are built from live catalogue data.
- Featured books are derived from the current book list.

### 2. Login Page

**Route:** `/login`

This page authenticates an existing user.

What it does:

- Accepts email and password.
- Submits credentials to the backend login endpoint.
- Stores the returned user session in local storage.
- Redirects authenticated users to the dashboard.
- Includes a guest path that takes the user to the catalogue.

### 3. Signup Page

**Route:** `/signup`

This page creates a new student account.

What it does:

- Collects full name, email, and password.
- Sends the registration request to the backend.
- Saves the session after successful registration.
- Redirects the new user to the dashboard.

### 4. Forgot Password Page

**Route:** `/forgot-password`

This route exists in the app routing table for password recovery. It is part of the authentication flow and is intended for account recovery support.

### 5. Dashboard Page

**Route:** `/dashboard`

This is the main authenticated home screen.

What it does:

- Loads a role-specific dashboard based on the logged-in user role.
- Shows student, librarian, or admin information depending on access level.
- Serves as the landing area after login.

### 6. Catalogue Page

**Route:** `/catalogue`

This is the book discovery page for signed-in users.

What it does:

- Fetches the book catalogue from the backend.
- Supports search by title, author, ISBN, or subject.
- Lets users filter books by subject and availability.
- Opens detailed book information in a modal.
- Allows students to reserve available books.

### 7. E-Resources Page

**Route:** `/resources`

This page lists digital learning content such as e-books, notes, journals, and question papers.

What it does:

- Loads e-resources from the backend.
- Lets users open and read PDFs inside the app.
- Allows librarians and admins to upload new PDF resources.
- Provides a reader overlay for in-browser viewing.

### 8. My Library Page

**Route:** `/my-library`

This page shows a student’s personal account activity.

What it does:

- Displays currently borrowed books.
- Shows returned book history.
- Lists pending and completed reservations.
- Shows fine history and outstanding amounts.
- Allows reservation cancellation where permitted.

### 9. Staff Desk Page

**Route:** `/staff`

This is the librarian operations workspace.

What it does:

- Shows library summary statistics.
- Handles book issuance.
- Handles book returns.
- Displays circulation records.
- Manages reservations and fine records.
- Provides access to book editing tools.

### 10. Admin Dashboard Page

**Route:** `/admin`

This page provides a management overview for administrators.

What it does:

- Shows summary statistics for books, members, issues, reservations, and fines.
- Displays the most borrowed books.
- Provides quick links to major admin tasks.
- Gives access to user creation and staff workflows.

### 11. Add User Page

**Routes:** `/admin/users/new` and `/staff/users/new`

This page is used to create new users.

What it does:

- Lets admins create student, librarian, or admin accounts.
- Lets librarians create student accounts.
- Submits user registration to the backend.
- Shows a confirmation message after successful creation.

## How The Project Works

### 1. App Startup

The application starts from `src/main.jsx`, which renders the root app inside the provider setup.

The provider layer does three important things:

- Wraps the app in the Redux store.
- Enables React Router.
- Checks whether an auth session already exists in local storage.

If a saved token exists, the app tries to refresh the user profile before rendering protected routes.

### 2. Authentication Flow

Authentication is managed by the `authSlice` in Redux.

Working sequence:

1. The user logs in or signs up.
2. The backend returns a user object and access token.
3. The app stores the session in local storage.
4. Redux keeps the user available across pages.
5. On reload, the app restores the session and calls the profile endpoint.

This means the user stays signed in until they explicitly log out or the session becomes invalid.

### 3. Route Protection

The app uses route guards to protect authenticated pages.

Behavior:

- Public routes such as landing, login, signup, and forgot-password are accessible without authentication.
- Protected routes require a signed-in user.
- Role-based routes restrict access to staff and admin areas.

If a user is not authenticated, they are redirected to the login page.
If a user lacks the required role, they are redirected back to the dashboard.

### 4. Layout Structure

Authenticated pages are rendered inside a dashboard shell.

The shell provides:

- A sidebar with role-aware navigation.
- A top bar with search, notifications, and profile actions.
- A consistent content area for the current page.
- A sign-out action that clears the session and returns the user to login.

### 5. Data Flow

The frontend uses a shared Axios client in `src/services/api.js`.

Key behavior:

- The client points to the backend API base URL.
- Every request automatically includes the bearer token when available.
- API responses are normalized through a small `unwrap` helper.

The app fetches live data for books, resources, issues, reservations, fines, and reports from the backend.

### 6. Role-Based Experience

The interface changes depending on the signed-in role.

- **Student** users see the student dashboard, catalogue, resources, and their own library history.
- **Librarian** users see staff operations like issuing books, returning books, approving reservations, and managing fines.
- **Admin** users see library summary analytics and broader user management tools.

## Backend-Driven Features

The frontend is not static. It depends on backend endpoints for live operations such as:

- Login and registration.
- Current user profile refresh.
- Book catalogue fetching.
- Reservation creation and cancellation.
- Issue and return workflows.
- Fine creation and payment recording.
- Resource upload and PDF delivery.
- Summary and top-book reports.

## User Journey Examples

### Student Journey

1. Open the landing page.
2. Register or log in.
3. Browse the dashboard and catalogue.
4. Search for a book and reserve it.
5. Visit My Library to review loans, reservations, and fines.

### Librarian Journey

1. Log in with a staff account.
2. Open the Staff Desk.
3. Issue or return a book.
4. Approve a reservation when a student is ready for pickup.
5. Upload e-resources for students.

### Admin Journey

1. Log in with an admin account.
2. Open the admin dashboard.
3. Review circulation and fine summaries.
4. Create new library users.
5. Move to staff tools when circulation management is required.

## Project Structure Summary

- `src/app` - app bootstrap, providers, and route wiring.
- `src/features/auth` - login, signup, forgot password, and auth state.
- `src/features/public` - public landing page.
- `src/features/catalogue` - book search, filters, and reservation flow.
- `src/features/resources` - e-resource listing, upload, and PDF reading.
- `src/features/library` - student account area and data slices.
- `src/features/staff` - librarian operations, circulation, and book editing.
- `src/features/admin` - admin dashboard and user management.
- `src/routes` - protection and role-based route checks.
- `src/services` - Axios API client and backend integration helpers.

## Build And Run

Available scripts from `package.json`:

- `npm install` - install dependencies.
- `npm run dev` - start the Vite development server.
- `npm run build` - create a production build.
- `npm run preview` - preview the production build locally.
- `npm run lint` - run ESLint checks.

## Notes

- The app uses local storage to persist the current session.
- Protected pages depend on the auth check finishing before rendering.
- Several views are lazy-loaded to keep the initial bundle smaller.
- The backend URL is currently configured to the deployed API service.
