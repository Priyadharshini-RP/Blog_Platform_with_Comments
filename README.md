# Thiranex Task 4 – Blog Platform with Comments

A beginner-friendly full-stack blog platform built with:
- React + Vite (frontend)
- Node.js + Express (backend)
- MySQL (database)
- JWT authentication and bcrypt password hashing

## Features
- Register and log in
- View all published blog posts
- Create, edit, and delete your own posts
- Add and delete your own comments
- Responsive layout
- REST API and MySQL database integration

## 1. Requirements
Install Node.js (LTS), MySQL Server / MySQL Workbench, and VS Code.

## 2. Create the database
1. Open MySQL Workbench and connect to your local MySQL server.
2. Open `database/blog_platform.sql`.
3. Execute the complete SQL script.
4. The script creates the `blog_platform` database and its tables.

## 3. Configure the backend
1. Open a terminal in the `backend` folder.
2. Run:
   ```bash
   npm install
   ```
3. Copy `.env.example` to a new file named `.env`.
4. Update the MySQL username/password if your local MySQL settings are different.
5. Set a long random value for `JWT_SECRET`.
6. Start the backend:
   ```bash
   npm run dev
   ```
The API runs at `http://localhost:5000`.

## 4. Start the frontend
1. Open a second terminal in the `frontend` folder.
2. Run:
   ```bash
   npm install
   npm run dev
   ```
3. Open the local URL printed by Vite (normally `http://localhost:5173`).

## 5. Test the project
1. Register a new account.
2. Log in.
3. Create a blog post.
4. Open the post and add a comment.
5. Edit or delete your own post/comment.
6. Register another account in a different browser session to test comments from another user.

## API endpoints
| Method | Endpoint | Purpose | Login required |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | No |
| POST | `/api/auth/login` | Log in | No |
| GET | `/api/posts` | Get all posts | No |
| GET | `/api/posts/:id` | Get one post and comments | No |
| POST | `/api/posts` | Create post | Yes |
| PUT | `/api/posts/:id` | Update own post | Yes |
| DELETE | `/api/posts/:id` | Delete own post | Yes |
| POST | `/api/posts/:id/comments` | Add comment | Yes |
| DELETE | `/api/comments/:id` | Delete own comment | Yes |

## Important notes
- This is a learning/demo project. Do not use real personal information.
- Passwords are hashed before they are stored.
- Never share your `.env` file or publish real database credentials.
- The project does not include real payment processing or external services.
- Before submitting, run and test both frontend and backend on your computer.
