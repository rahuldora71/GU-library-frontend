# GU Library Backend API Documentation

This document explains every available API route, the request method, access level, input format, required fields, validation conditions, and expected response shape.

Base URL for local Postman testing:

```txt
http://localhost:5000
```

The backend supports both route prefixes:

```txt
/api
/api/v1
```

Examples in this document use `/api`.

## Common Rules

### Response Format

Successful responses usually follow this shape:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Success message",
  "data": {},
  "meta": {},
  "timestamp": "2026-07-14T00:00:00.000Z"
}
```

Error responses usually follow this shape:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Error message",
  "errors": []
}
```

### Authentication

Protected routes need a JWT access token:

```txt
Authorization: Bearer <accessToken>
```

In Postman, set:

```txt
Authorization Type: Bearer Token
Token: {{accessToken}}
```

### Roles

Valid roles:

```txt
ADMIN
LIBRARIAN
STUDENT
```

### Postman Environment Variables

Create these variables in Postman:

```txt
baseUrl = http://localhost:5000
accessToken =
adminToken =
librarianToken =
studentToken =
refreshToken =
userId =
memberId =
bookId =
issueId =
reservationId =
fineId =
resourceId =
```

### Backend Environment Variables

Set these in `.env`:

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173

MONGO_URI=mongodb://127.0.0.1:27017/gu-library

JWT_ACCESS_SECRET=your_access_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRES_IN=7d

BCRYPT_SALT_ROUNDS=10

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

MAX_FILE_SIZE=10485760
MAX_BOOKS_PER_MEMBER=5
LOAN_PERIOD_DAYS=14
FINE_RATE_PER_DAY=5

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Cloudinary variables are required only when uploading files such as book covers or e-resources.

### ID Rule

Most route params use the custom UUID fields returned by the API, not MongoDB `_id`.

Examples:

```txt
User: userId
Book: bookId
Issue: issueId
Reservation: reservationId
Fine: fineId
E-Resource: resourceId
```

## Public APIs

These APIs do not need JWT authentication.

### Health Check

```txt
GET /
```

Use: Check whether the API server is running.

Output:

```json
{
  "success": true,
  "message": "GU Library Management System API",
  "version": "1.0.0"
}
```

### Register

```txt
POST /api/auth/register
Content-Type: application/json
```

Use: Create a new user account.

Input:

```json
{
  "fullName": "Admin User",
  "email": "admin@test.com",
  "password": "Admin@123",
  "role": "ADMIN",
  "membershipId": "STU001",
  "employeeId": "EMP001",
  "phone": "9999999999"
}
```

Validation:

- `fullName`: required, 3 to 100 characters.
- `email`: required, valid email.
- `password`: required, 8 to 30 characters, must include uppercase, lowercase, number, and special character.
- `role`: optional, one of `ADMIN`, `LIBRARIAN`, `STUDENT`.
- `membershipId`: optional, mostly for students.
- `employeeId`: optional, mostly for librarians/admins.
- `phone`: optional.

Output:

```json
{
  "success": true,
  "message": "User registered successfully.",
  "data": {
    "user": {},
    "accessToken": "jwt_access_token"
  }
}
```

Also sets a `refreshToken` cookie.

### Login

```txt
POST /api/auth/login
Content-Type: application/json
```

Use: Login and receive JWT access token.

Input:

```json
{
  "email": "admin@test.com",
  "password": "Admin@123"
}
```

Validation:

- `email`: required, valid email.
- `password`: required.
- User account must be active.

Output:

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": {
      "userId": "uuid",
      "email": "admin@test.com",
      "role": "ADMIN"
    },
    "accessToken": "jwt_access_token"
  }
}
```

Postman test script to save token:

```js
const json = pm.response.json();
if (json.data && json.data.accessToken) {
  pm.environment.set("accessToken", json.data.accessToken);
}
if (json.data && json.data.user && json.data.user.userId) {
  pm.environment.set("userId", json.data.user.userId);
}
```

### Refresh Access Token

```txt
POST /api/auth/refresh-token
Content-Type: application/json
```

Use: Generate a new access token using refresh token.

Input option 1: send refresh token cookie automatically from Postman.

Input option 2:

```json
{
  "refreshToken": "refresh_token_value"
}
```

Output:

```json
{
  "success": true,
  "message": "Access token generated successfully.",
  "data": {
    "accessToken": "new_jwt_access_token"
  }
}
```

### Get All Books

```txt
GET /api/books
```

Use: Public book catalog listing.

Optional query params:

```txt
subject=Software Engineering
author=Martin
status=AVAILABLE
sort=newest
page=1
limit=50
```

Sort values supported by service:

```txt
newest
title
availability
```

Output:

```json
{
  "success": true,
  "message": "Books fetched successfully.",
  "data": []
}
```

### Search Books

```txt
GET /api/books/search?keyword=clean code
```

Use: Search books by title, author, subject, or publisher text index.

Input:

- `keyword`: optional query string.

Output: Array of books.

### Get Book By ID

```txt
GET /api/books/:bookId
```

Use: Get single book details.

Input:

- `bookId`: custom book UUID.

Output: Book object.

### Get Book Recommendations

```txt
GET /api/books/recommendations/:memberId
```

Use: Recommend books based on member reading history. If no history exists, returns latest available books.

Input:

- `memberId`: custom user UUID.

Output: Array of books.

### Get All E-Resources

```txt
GET /api/resources
```

Use: Public e-resource listing.

Output: Array of active resources.

### Search E-Resources

```txt
GET /api/resources/search?keyword=notes
```

Use: Search e-resources.

Input:

- `keyword`: optional query string.

Output: Array of resources.

### Get E-Resource By ID

```txt
GET /api/resources/:resourceId
```

Use: Get one e-resource.

Input:

- `resourceId`: custom resource UUID.

Output: Resource object.

### Download E-Resource

```txt
GET /api/resources/:resourceId/download
```

Use: Increase download count and return resource data including file URL.

Input:

- `resourceId`: custom resource UUID.

Output: Resource object.

## Authenticated APIs

These APIs need:

```txt
Authorization: Bearer {{accessToken}}
```

### Logout

```txt
POST /api/auth/logout
```

Use: Logout current user and remove refresh token.

Input: No body.

Output:

```json
{
  "success": true,
  "message": "Logout successful."
}
```

### Get Current User

```txt
GET /api/auth/me
```

Use: Get logged-in user details.

Input: Bearer token only.

Output: User object.

### Change Password

```txt
PATCH /api/auth/change-password
Content-Type: application/json
```

Input:

```json
{
  "currentPassword": "Admin@123",
  "newPassword": "Admin@1234"
}
```

Validation:

- `currentPassword`: required.
- `newPassword`: required, 8 to 30 characters, uppercase, lowercase, number, special character.

Output:

```json
{
  "success": true,
  "message": "Password changed successfully."
}
```

### Get Profile

```txt
GET /api/users/profile
```

Access: `ADMIN`, `LIBRARIAN`, `STUDENT`.

Input: Bearer token only.

Output: Current user's profile.

### Update Profile

```txt
PATCH /api/users/profile
Content-Type: application/json
```

Access: `ADMIN`, `LIBRARIAN`, `STUDENT`.

Input:

```json
{
  "fullName": "Rahul Sharma",
  "phone": "9999999999",
  "avatar": "https://example.com/avatar.png"
}
```

Output: Updated user object.

## Book APIs - Admin/Librarian

### Create Book

```txt
POST /api/books
Content-Type: multipart/form-data
Access: ADMIN, LIBRARIAN
```

Use: Add a book to the catalog.

Postman body type: `form-data`.

Input fields:

```txt
title             Text, required
author            Text, required
isbn              Text, required
subject           Text, required
edition           Text, required
publisher         Text, required
language          Text, optional, default English
description       Text, optional
shelfLocation     Text, optional
totalCopies       Text/Number, required, positive integer
availableCopies   Text/Number, optional, non-negative integer
price             Text/Number, optional, non-negative number
coverImage        File, optional
```

Validation:

- `title`: minimum 2, maximum 200 characters.
- `author`: minimum 2, maximum 100 characters.
- `isbn`: minimum 10, maximum 20 characters, must be unique.
- `subject`: minimum 2, maximum 100 characters.
- `edition`: required.
- `publisher`: minimum 2 characters.
- `totalCopies`: required and greater than 0.
- `availableCopies`: cannot be less than 0.
- If `availableCopies` is not sent, backend sets it to `totalCopies`.
- If `coverImage` is sent, Cloudinary env vars must be configured.

Example form-data:

```txt
title = Clean Code
author = Robert C. Martin
isbn = 9780132350884
subject = Software Engineering
edition = 1st Edition
publisher = Prentice Hall
totalCopies = 10
availableCopies = 10
price = 799
shelfLocation = A-02-Rack-05
description = A handbook of agile software craftsmanship.
coverImage = file
```

Output: Created book object.

### Update Book

```txt
PATCH /api/books/:bookId
Content-Type: multipart/form-data
Access: ADMIN, LIBRARIAN
```

Use: Update book fields.

Input:

- Same fields as create book.
- All fields are optional.
- Optional `coverImage` file can replace previous cover.

Output: Updated book object.

### Increase Book Copies

```txt
PATCH /api/books/:bookId/increase
Content-Type: application/json
Access: ADMIN, LIBRARIAN
```

Input:

```json
{
  "quantity": 2
}
```

Conditions:

- `quantity` defaults to 1 if not sent.
- Increases both `totalCopies` and `availableCopies`.

Output: Updated book object.

### Decrease Book Copies

```txt
PATCH /api/books/:bookId/decrease
Content-Type: application/json
Access: ADMIN, LIBRARIAN
```

Input:

```json
{
  "quantity": 1
}
```

Conditions:

- `quantity` defaults to 1 if not sent.
- Fails if available copies are less than quantity.
- Decreases both `totalCopies` and `availableCopies`.

Output: Updated book object.

### Delete Book

```txt
DELETE /api/books/:bookId
Access: ADMIN
```

Use: Delete a book.

Input:

- `bookId`: custom book UUID.

Output:

```json
{
  "success": true,
  "message": "Book deleted successfully."
}
```

## User APIs - Admin/Librarian

### Get All Users

```txt
GET /api/users
Access: ADMIN
```

Output: Array of users.

### Get User By ID

```txt
GET /api/users/:userId
Access: ADMIN, LIBRARIAN
```

Input:

- `userId`: custom user UUID.

Output: User object.

### Update User Status

```txt
PATCH /api/users/:userId/status
Content-Type: application/json
Access: ADMIN
```

Input:

```json
{
  "isActive": false
}
```

Use:

- `true`: activate account.
- `false`: deactivate account.

Output: Updated user object.

### Delete User

```txt
DELETE /api/users/:userId
Access: ADMIN
```

Output: Success message.

## Issue APIs

### Issue Book

```txt
POST /api/issues
Content-Type: application/json
Access: ADMIN, LIBRARIAN
```

Use: Librarian/admin issues a book to a member.

Input:

```json
{
  "memberId": "user_uuid",
  "bookId": "book_uuid"
}
```

Validation and conditions:

- `memberId`: required UUID.
- `bookId`: required UUID.
- Member must exist.
- Book must exist.
- Book must have `availableCopies > 0`.
- Member must not already have the same book actively issued.
- Member active issues must be less than `MAX_BOOKS_PER_MEMBER`.
- Due date is calculated using `LOAN_PERIOD_DAYS`.
- Book `availableCopies` decreases by 1.

Output: Created issue object.

### Return Book

```txt
PATCH /api/issues/:issueId/return
Content-Type: application/json
Access: ADMIN, LIBRARIAN
```

Input:

```json
{
  "condition": "GOOD",
  "remarks": "Returned at front desk"
}
```

Validation:

- `condition`: required, one of `GOOD`, `DAMAGED`, `LOST`.
- `remarks`: optional, maximum 500 characters.

Conditions:

- Issue must exist.
- Issue must not already be returned.
- If overdue, fine amount is calculated using `FINE_RATE_PER_DAY`.
- Book `availableCopies` increases by 1.
- A fine record is created if overdue.

Output: Updated issue object.

### Get All Issues

```txt
GET /api/issues
Access: ADMIN, LIBRARIAN
```

Output: Array of issues.

### Get Overdue Issues

```txt
GET /api/issues/overdue
Access: ADMIN, LIBRARIAN
```

Output: Array of overdue issues.

### Get Member Issue History

```txt
GET /api/issues/member/:memberId
Access: ADMIN, LIBRARIAN, STUDENT
```

Input:

- `memberId`: custom user UUID.

Output: Array of member issue records.

### Get Issue By ID

```txt
GET /api/issues/:issueId
Access: ADMIN, LIBRARIAN
```

Input:

- `issueId`: custom issue UUID.

Output: Issue object.

## Reservation APIs

### Create Reservation

```txt
POST /api/reservations
Content-Type: application/json
Access: STUDENT
```

Input:

```json
{
  "memberId": "user_uuid",
  "bookId": "book_uuid"
}
```

Validation:

- `memberId`: required UUID.
- `bookId`: required UUID.
- Member must exist.
- Book must exist.
- Same member cannot have an active reservation for the same book.

Output: Created reservation object.

### Create Reservation By Book ID

```txt
POST /api/reservations/:bookId
Access: STUDENT
```

Input:

- `bookId`: custom book UUID in route.
- Uses logged-in user's `userId` as member ID.
- No body required.

Output: Created reservation object.

### Get All Reservations

```txt
GET /api/reservations
Access: ADMIN, LIBRARIAN
```

Output: Array of reservations.

### Get Pending Reservations

```txt
GET /api/reservations/pending
Access: ADMIN, LIBRARIAN
```

Output: Array of pending reservations.

### Get Expired Reservations

```txt
GET /api/reservations/expired
Access: ADMIN, LIBRARIAN
```

Output: Array of expired reservations.

### Get Member Reservations

```txt
GET /api/reservations/member/:memberId
Access: ADMIN, LIBRARIAN, STUDENT
```

Output: Array of reservations for one member.

### Get Reservation By ID

```txt
GET /api/reservations/:reservationId
Access: ADMIN, LIBRARIAN, STUDENT
```

Output: Reservation object.

### Update Reservation Status

```txt
PATCH /api/reservations/:reservationId/status
Content-Type: application/json
Access: ADMIN, LIBRARIAN
```

Input:

```json
{
  "status": "READY_FOR_PICKUP"
}
```

Valid statuses:

```txt
PENDING
READY_FOR_PICKUP
FULFILLED
CANCELLED
EXPIRED
```

Conditions:

- If status is `READY_FOR_PICKUP`, backend sets `notified`, `notifiedAt`, and `expiresAt`.
- If status is `FULFILLED`, backend clears `expiresAt`.

Output: Updated reservation object.

### Cancel Reservation

```txt
PATCH /api/reservations/:reservationId/cancel
Access: STUDENT
```

Use: Student cancels reservation.

Output: Updated reservation object with `CANCELLED` status.

### Delete Reservation

```txt
DELETE /api/reservations/:reservationId
Access: ADMIN
```

Output: Success message.

## Fine APIs

### Create Fine

```txt
POST /api/fines
Content-Type: application/json
Access: ADMIN, LIBRARIAN
```

Use: Create fine manually for an overdue issue.

Input:

```json
{
  "issueId": "issue_uuid"
}
```

Validation and conditions:

- `issueId`: required UUID.
- Issue must exist.
- Fine must not already exist for the issue.
- Book must not already be returned.
- Issue must be overdue.
- Amount is calculated using `FINE_RATE_PER_DAY`.

Output: Created fine object.

### Get All Fines

```txt
GET /api/fines
Access: ADMIN, LIBRARIAN
```

Output: Array of fines.

### Get Unpaid Fines

```txt
GET /api/fines/unpaid
Access: ADMIN, LIBRARIAN
```

Output: Array of unpaid fines.

### Get Paid Fines

```txt
GET /api/fines/paid
Access: ADMIN, LIBRARIAN
```

Output: Array of paid fines.

### Get Member Fines

```txt
GET /api/fines/member/:memberId
Access: ADMIN, LIBRARIAN, STUDENT
```

Output: Array of member fines.

### Get Fine By ID

```txt
GET /api/fines/:fineId
Access: ADMIN, LIBRARIAN
```

Output: Fine object.

### Pay Fine

```txt
PATCH /api/fines/:fineId/pay
Content-Type: application/json
Access: ADMIN, LIBRARIAN
```

Input:

```json
{
  "paymentMethod": "UPI",
  "transactionId": "TXN123456",
  "remarks": "Paid at library counter"
}
```

Validation:

- `paymentMethod`: required, one of `CASH`, `UPI`, `CARD`, `ONLINE`.
- `transactionId`: optional, maximum 100 characters.
- `remarks`: optional, maximum 500 characters.

Conditions:

- Fine must exist.
- Fine must not already be paid.

Output: Updated fine object.

### Delete Fine

```txt
DELETE /api/fines/:fineId
Access: ADMIN
```

Output: Success message.

## E-Resource APIs

### Create E-Resource

```txt
POST /api/resources
POST /api/resources/upload
POST /api/eresources/upload
Content-Type: multipart/form-data
Access: ADMIN, LIBRARIAN
```

Use: Upload PDF, notes, question papers, books, or other resources.

Postman body type: `form-data`.

Input fields:

```txt
title        Text, required
category     Text, required
description  Text, optional
visibility   Text, optional
tags         Text/Array, optional
file         File, required by model
```

Valid categories:

```txt
BOOK
NOTES
QUESTION_PAPER
SYLLABUS
ASSIGNMENT
MAGAZINE
JOURNAL
RESEARCH_PAPER
THESIS
OTHER
```

Valid visibility:

```txt
PUBLIC
PRIVATE
```

Validation:

- `title`: required, minimum 3, maximum 200 characters.
- `category`: required, must be valid category.
- `description`: optional, maximum 2000 characters.
- `visibility`: optional, `PUBLIC` or `PRIVATE`.
- `file`: required by database model.
- Cloudinary env vars must be configured when uploading file.

Output: Created resource object.

### Update E-Resource

```txt
PATCH /api/resources/:resourceId
Content-Type: multipart/form-data
Access: ADMIN, LIBRARIAN
```

Input:

- Same fields as create e-resource.
- All fields are optional.
- Optional `file` can replace previous file.

Output: Updated resource object.

### Delete E-Resource

```txt
DELETE /api/resources/:resourceId
Access: ADMIN
```

Output: Success message.

## Report APIs

### Top Borrowed Books

```txt
GET /api/reports/top-books
Access: ADMIN, LIBRARIAN
```

Optional query:

```txt
limit=10
```

Use: Get most borrowed books report.

Output: Array with book data and borrow count.

### Dashboard Summary

```txt
GET /api/reports/summary
Access: ADMIN, LIBRARIAN
```

Use: Get dashboard counts.

Output:

```json
{
  "success": true,
  "message": "Dashboard summary fetched successfully.",
  "data": {
    "totalBooks": 0,
    "availableCopies": 0,
    "totalMembers": 0,
    "activeIssues": 0,
    "pendingReservations": 0,
    "unpaidFineAmount": 0,
    "unpaidFineCount": 0
  }
}
```

## Recommended Postman Testing Order

1. Start backend with `npm run dev`.
2. Test `GET {{baseUrl}}/`.
3. Register admin user.
4. Login admin user and save `accessToken`.
5. Create librarian user if needed.
6. Create student user and save `memberId`.
7. Login admin/librarian.
8. Create a book.
9. Copy `bookId` from response.
10. Issue book to student.
11. Copy `issueId` from response.
12. Return book.
13. Create or check fines if overdue.
14. Upload e-resource after setting Cloudinary env vars.
15. Test reports.

## Common Postman Problems

### 401 Access Denied

Cause:

- Missing bearer token.
- Invalid token.
- Expired token.

Fix:

- Login again.
- Set `Authorization: Bearer {{accessToken}}`.

### 403 Forbidden

Cause:

- Logged-in user role is not allowed.

Fix:

- Use `ADMIN` or `LIBRARIAN` token for management APIs.
- Use `STUDENT` token for student reservation APIs.

### 400 Validation Failed

Cause:

- Required field missing.
- Wrong enum value.
- Password too weak.
- UUID is invalid.

Fix:

- Check request body and validation rules in this document.

### 503 Cloudinary Is Not Configured

Cause:

- You sent a file but Cloudinary env vars are missing.

Fix:

- Add Cloudinary variables to `.env`, restart backend, then retry.
- Or remove file field for book creation when only testing text data.

### 409 Already Exists

Cause:

- Duplicate email.
- Duplicate ISBN.
- Duplicate fine/reservation.

Fix:

- Use unique email, ISBN, or avoid repeating same action.
