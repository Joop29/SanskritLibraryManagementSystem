# Sanskrit Library Management System (Samskrita Bharati)

A full-stack library management system for Samskrita Bharati, giving elementary students across the
Greater Toronto Area access to Sanskrit reading materials. Students browse and borrow books, schedule
pickups and returns, and track their orders, while admins manage the catalogue, pickup times and users.

> **Team project.** This is a cleaned copy of the original team repository,
> [HridayJuneja1/SamskritaBharati2](https://github.com/HridayJuneja1/SamskritaBharati2).
> Installed packages (`node_modules`), build output, uploaded files and environment secrets have been
> left out; see [Setup](#setup) to run it with your own configuration.

## Features

**Students / users**
- Sign up with email verification, log in, reset or change password, delete account
- Browse, search and sort the book catalogue; view book details
- Cart and checkout to borrow books
- Schedule pickup times and book returns; report lost orders
- Track current, past and cancelled orders
- Multilingual interface (i18next)

**Admins**
- Dashboard of registered users and orders
- Add books (with cover image upload) and manage pickup times
- Handle pickups, returns, books on order and completed or cancelled orders

## Tech stack

- **Frontend:** React 18, React Router, Material UI, i18next, Axios
- **Backend:** Node.js, Express, JWT auth, Passport, Multer (uploads), Nodemailer, Socket.IO
- **Database:** MongoDB with Mongoose
- **Testing:** Jest and React Testing Library (component tests for every screen)

## Project structure

```
server.js          Express server and API routes (/api/...)
routes/            API endpoints: books, cart, checkout, orders, pickup, users, admin, contact
models/            Mongoose models: Book, Cart, PendingOrder, PickupTime, User
middlewares/       JWT authentication
src/components/    React screens and their tests (__tests__/)
src/config/        i18n setup
```

## Setup

1. Install [Node.js](https://nodejs.org/) and run `npm install`.
2. Copy `.env.example` to `.env` and fill in your own MongoDB connection string, email account and JWT secret.
3. Run `npm start` to start the API server and the React app together.
4. Run `npm test` to run the test suite.

## Team

| Member | GitHub |
| --- | --- |
| Hriday Juneja | [@HridayJuneja1](https://github.com/HridayJuneja1) |
| Jeff Su | [@Joop29](https://github.com/Joop29) |

<!-- TODO: add any other teammates here. -->

## My contributions (Jeff Su)

<!-- TODO: describe what you built, e.g. screens, API routes, database models, tests. -->
- _To be added_
