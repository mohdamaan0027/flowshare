# Realtime File Sharing Web App

## Project Overview
This is a full-stack file sharing app I built. It lets users upload files, keep track of them in a personal dashboard, and share them instantly with other users on the platform.

The main goal was to make sure files get delivered whether the other person is online or not. If they’re offline when you share something, the system saves it to their account so they can see it whenever they log back in.

I built this as a project to show how I can connect a frontend, backend, login system, databases, online storage, and live connections all in one app.

---

## AI Assistance Disclosure

### Project Ownership

FlowShare was my first full-stack web application. I planned the project, designed the application architecture, structured the database, implemented the backend and frontend, and developed all of the core functionality myself.

### How I Used AI

Since this was my first full-stack project, I used AI as a development assistant whenever I encountered problems beyond my experience. It helped me understand difficult concepts, debug issues, and write or refine some complex PostgreSQL queries.

I also used AI to generate many of the CSS files and UI styling for the application. I integrated those styles into the project, modified them where necessary, and used them to improve the overall user experience.

The application's architecture, database design, API routes, authentication flow, file-sharing logic, real-time communication with Socket.io, and overall implementation were planned and developed by me. AI was primarily used as a tool for learning, debugging, SQL assistance, and UI styling rather than for creating the application's core functionality.

---

## Repository Note

This repository contains a single initial commit because the project was originally developed before I learned to use Git and GitHub effectively. At the time, I managed the project locally without version control.

I later created this repository to document and showcase the completed project as part of my software portfolio. While the Git history does not reflect the development process, the application itself—including its architecture, implementation, and documentation—was built over the course of the project.

---

![banner image](assets/banner.png)
![home screenshot](assets/home.png)
![dashboard screenshot](assets/dashboard.png)
![upload screenshot](assets/upload.png)
![receiving screenshot](assets/receiving.png)
![private screenshot](assets/private.png)
![public screenshot](assets/public.png)
![fileshare screenshot](assets/fileshare.png)
![req screenshot](assets/req.png)

## Problem & Solution

### The Problem

Most file-sharing apps are either link-based or storage-based. They allow users to upload files, but they do not always feel direct or real time. In many cases, the receiver needs a link, email, or manual access. If the receiver is offline, the sharing experience can feel incomplete.

### The Solution

This app solves that problem by making file sharing user-to-user. Files can be uploaded, stored, managed, and shared directly with another registered user. If the receiver is online, they receive the file instantly through a real-time connection. If they are offline, the file is saved in their account and becomes available when they return.

### What Makes It Unique

Unlike a simple file uploader, this app behaves more like a real-time file delivery system. It supports live sharing, offline delivery, cloud storage, user dashboards, file privacy modes, and database-backed records. This makes it closer to a real product than a basic upload/download project.

## Main Features
* **User Login System:** Secure signup and login process.
* **File Management:** A main dashboard where you can upload and see your files.
* **Cloud Storage:** Files are stored online using Cloudinary.
* **Database Storage:** I used PostgreSQL to keep track of all the file details.
* **Direct Sharing:** You can share files directly with any other person on the app.
* **Smart Syncing:** Files appear instantly for active users, but we use the database to save them for offline users.
* **Mobile Friendly:** A modern design that works on phones, tablets, and computers.

---

## Tech Used
### Frontend
* React, TypeScript, Vite, CSS, Kinde Auth, Axious

### Backend
* Node.js, Express.js, Socket.io, PostgreSQL, Cloudinary, Multer, dotenv

---

## How it Works
1. **Login:** The user logs in through the secure page.
2. **Uploading:** You pick a file and upload it from your dashboard.
3. **Cloud Storage:** The backend sends that file data over to Cloudinary.
4. **Saving Information:** The file details are saved into the PostgreSQL database.
5. **Sharing:** You choose which user you want to send the file to.
6. **Instant Sending:** If the person is online, Socket.io sends it to them right away.
7. **Getting Files Later:** If they’re offline, the file stays in their dashboard via the database records for later.

---

## Setup
Follow these steps to run FlowShare locally.

```bash
git clone https://github.com/mohdamaan0027/flowshare.git
cd flowshare
```
### Create a .env file inside the backend folder
* FRONTEND_URL=http://localhost:5173
* BACKEND_PORT=3000

* CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
* CLOUDINARY_API_KEY=your_cloudinary_api_key
* CLOUDINARY_API_SECRET=your_cloudinary_api_secret

* DB_USER=postgres
* DB_PASSWORD=your_postgresql_password
* DB_HOST=localhost
* DB_PORT=5432
* DB_DATABASE=postgres

### Create a .env file inside the frontend folder
* VITE_KINDE_CLIENT_ID=your_kinde_client_id
* VITE_KINDE_DOMAIN=https://your_kinde_domain.kinde.com
* VITE_KINDE_REDIRECT_URI=http://localhost:5173/dashboard
* VITE_KINDE_LOGOUT_URI=http://localhost:5173/home

### Create a PostgreSQL database named flowshare and run this SQL

```bash
CREATE DATABASE flowshare;

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  socket TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE files (
  id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  data JSONB[] NOT NULL DEFAULT ARRAY[]::JSONB[],
  received JSONB[] NOT NULL DEFAULT ARRAY[]::JSONB[],
  name JSONB[] NOT NULL DEFAULT ARRAY[]::JSONB[],
  modes TEXT DEFAULT 'private',
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### Install backend dependencies
* cd backend
* npm install

### Install frontend dependencies
* cd frontend
* npm install

### Start the backend server
* cd ../backend
* node app.js

### Start the frontend server
* cd ../frontend
* npm run dev

## Author
Created by [Mohd Amaan](https://github.com/mohdamaan0027)