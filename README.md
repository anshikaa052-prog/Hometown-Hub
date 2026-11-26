# Hometown Hub – Digital Community Platform

Hometown Hub is a MERN stack-based digital community platform that connects people from different cities and hometowns. It allows users to join communities, share posts, interact with members, participate in events, and communicate in real time.

## 🌐 Live Demo

- **Frontend:** [Hometown Hub](https://hometown-hub-one.vercel.app)
- **Backend:** [Backend API](https://hometown-hub-backend-lktf.onrender.com)
- **GitHub Repository:** [Hometown Hub Repository](https://github.com/anshikaa052-prog/Hometown-Hub)

## 🚀 Features

### User Features

- User registration and login
- Profile creation and management
- Join and explore communities
- Create and interact with community posts
- Like and comment on posts
- Participate in community events
- Event RSVP functionality
- Real-time notifications
- Real-time chat functionality

### Admin Features

- Admin dashboard with analytics
- Community approval and management
- User management and blocking
- Report management
- Category management
- Community moderation

### Moderator Features

- Manage community members
- Approve or reject join requests
- Pin important posts
- Manage community rules

## 🛠️ Tech Stack

**Frontend**
- React.js
- JavaScript
- CSS
- Axios
- React Router

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- Socket.io
- JWT Authentication

**Tools & Deployment**
- Git and GitHub
- Vercel
- Render
- Cloudinary

## 📸 Screenshots

### Login Page
![Login Page](screenshots/login.png)

### User Dashboard
![User Dashboard](screenshots/dashboard.png)

### Communities
![Communities](screenshots/communities.png)

### Events
![Events](screenshots/events.png)

### User Profile
![User Profile](screenshots/profile.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin.png)

## 📁 Project Structure

```text
Hometown-Hub/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── App.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── screenshots/
│   ├── login.png
│   ├── dashboard.png
│   ├── communities.png
│   ├── events.png
│   ├── profile.png
│   └── admin.png
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/anshikaa052-prog/Hometown-Hub.git
cd Hometown-Hub
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Add your Cloudinary credentials and other required environment variables used by the backend.

Start the backend:

```bash
npm start
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the client folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

## 🎯 Project Objective

The main objective of Hometown Hub is to build a digital space where people can connect with their hometown communities, share information, communicate with others, and stay updated about local events and activities.

## 👩‍💻 Developer

Developed independently as a full-stack web development project, covering frontend development, backend APIs, database integration, authentication, real-time functionality, and deployment.

**Hometown Hub – Connecting People, Building Communities.**