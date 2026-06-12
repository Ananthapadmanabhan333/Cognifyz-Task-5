# InternHub Registration Portal - Task 5

A complete RESTful API system and modern frontend dashboard for Cognifyz Technologies Full Stack Development Internship Task 5.

## Project Structure

```
Task5-InternHub/
├── backend/
│   ├── app.js                 # Entry point for Express application
│   ├── package.json           # Node.js dependencies
│   ├── routes/
│   │   └── studentRoutes.js   # API route definitions
│   ├── controllers/
│   │   └── studentController.js # API logic for CRUD and search operations
│   ├── models/
│   │   └── studentModel.js    # In-memory data store for students
│   └── middleware/
│       └── errorHandler.js    # Centralized error handling
├── frontend/
│   ├── index.html             # Landing page
│   ├── dashboard.html         # Main dashboard UI
│   ├── css/
│   │   └── style.css          # Custom styling
│   └── js/
│       ├── api.js             # Axios configuration and API calls
│       ├── dashboard.js       # Core logic for DOM and events
│       └── notifications.js   # Toast notifications utility
├── InternHub_API.postman_collection.json # API testing collection
└── README.md
```

## Features Implemented

### Backend
- **RESTful Architecture**: Clean separation of Routes, Controllers, and Models.
- **CRUD Operations**: Complete endpoints for creating, reading, updating, and deleting student records.
- **Search & Filtering API**: Endpoints support query parameters (`?search=...`, `?domain=...`, `?status=...`).
- **Error Handling**: Centralized middleware to handle invalid routes, validation failures, and server errors gracefully.

### Frontend
- **Modern UI**: Designed with Bootstrap 5, incorporating modern visual design elements like custom cards, badges, and responsive tables.
- **Dynamic Integration**: Communicates seamlessly with the backend using modern Axios async/await syntax.
- **Real-Time Search & Filtering**: Dashboard updates live as you type or change dropdowns.
- **Toast Notifications**: Interactive feedback on CRUD operations using Bootstrap Toasts.
- **Statistics Tracking**: Dashboard dynamically recalculates total students, active students, domains, and recent registrations based on API data.

## Getting Started

### Prerequisites
- Node.js installed on your machine.

### Running the Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   (Alternatively, use `npm run dev` to start with nodemon for live reloading).
4. The API will be available at `http://localhost:3000/api/students`.

### Running the Frontend

1. Simply open `frontend/index.html` in your favorite web browser. 
2. Ensure the backend is running so the dashboard can fetch and mutate data.

## Testing the API

A complete Postman collection is included in the root directory: `InternHub_API.postman_collection.json`. 
Import this file into Postman to test the full suite of API endpoints.

### API Endpoints

- `GET /api/students` : Fetch all students
- `GET /api/students?search=xyz&domain=Web Development` : Fetch with filters
- `GET /api/students/:id` : Fetch a single student
- `POST /api/students` : Create a student
- `PUT /api/students/:id` : Update a student
- `DELETE /api/students/:id` : Delete a student

Built by Ananthapadmanabhan 
