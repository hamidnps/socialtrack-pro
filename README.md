# SocialTrack Pro

A comprehensive web-based social media team management tool designed for granular oversight of team activities, task assignment, progress monitoring, and real-time analytics.

## 🚀 Features

- **User Authentication & Authorization**: JWT-based auth with Admin and Team Member roles
- **Task Management**: Create, assign, and track tasks (posts, videos, projects) with status tracking
- **Daily Progress Tracking**: Log daily activities with time tracking and progress notes
- **Real-time Updates**: WebSocket integration for live notifications and updates
- **Analytics Dashboard**: Interactive charts showing team performance and productivity metrics
- **Project Management**: Organize tasks into campaigns and projects
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Dark/Light Theme**: User-selectable theme preference

## 🛠 Technology Stack

### Backend
- **Node.js** with **Express.js** - API framework
- **MongoDB** with **Mongoose** - Database and ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Socket.io** - Real-time bidirectional communication
- **Nodemailer** - Email notifications

### Frontend
- **React.js** - UI framework
- **Tailwind CSS** - Utility-first styling
- **Chart.js** with **react-chartjs-2** - Data visualization
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Socket.io-client** - Real-time updates

## 📁 Project Structure

```
socialtrack-pro/
├── frontend/                 # React application
│   ├── public/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── contexts/        # React contexts
│   │   ├── App.js           # Main app component
│   │   └── index.js         # Entry point
│   ├── package.json
│   └── tailwind.config.js
├── backend/                 # Node.js API
│   ├── models/              # Database models
│   ├── routes/              # API routes
│   ├── middleware/          # Custom middleware
│   ├── server.js            # Entry point
│   ├── package.json
│   └── .env.example
├── README.md
└── package.json
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone or download the project files**

2. **Install dependencies**
   ```bash
   # Install root dependencies (for concurrent running)
   npm install

   # Install backend dependencies
   cd backend
   npm install

   # Install frontend dependencies
   cd ../frontend
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/socialtrack
   JWT_SECRET=your-super-secret-jwt-key-here
   CLIENT_URL=http://localhost:3000
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running locally, or update `MONGODB_URI` to use MongoDB Atlas.

5. **Run the application**
   
   From the root directory:
   ```bash
   npm run dev
   ```
   
   This will start both the backend server (port 5000) and frontend development server (port 3000).

   Or run separately:
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev

   # Terminal 2 - Frontend
   cd frontend
   npm start
   ```

## 🔐 Default Credentials

When you first run the application, you can register new accounts. Here are some demo credentials:

**Admin Account:**
- Email: admin@socialtrack.com
- Password: admin123
- Role: admin

**Team Member Account:**
- Email: user@socialtrack.com
- Password: user123
- Role: team_member

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Tasks
- `GET /api/tasks` - Get all tasks (with filtering)
- `GET /api/tasks/:id` - Get single task
- `POST /api/tasks` - Create new task (Admin only)
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task (Admin only)

### Daily Logs
- `GET /api/logs` - Get daily logs
- `POST /api/logs` - Create/update daily log
- `PUT /api/logs/:id` - Update daily log

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get single project
- `POST /api/projects` - Create new project (Admin only)
- `PUT /api/projects/:id` - Update project (Admin only)
- `DELETE /api/projects/:id` - Delete project (Admin only)

### Analytics
- `GET /api/analytics/progress` - Get progress analytics
- `GET /api/analytics/summary` - Get dashboard summary

## 🎨 Features Overview

### Dashboard
- Welcome message with user info
- Quick stats cards (Total Tasks, Completed, In Progress, Overdue)
- Task status distribution chart (Doughnut)
- Weekly progress chart (Line)
- Team performance table (Admin only)

### Tasks Management
- Filter tasks by status, type, and search
- Sortable task table
- Color-coded status badges
- Progress bars for each task
- Task creation and editing (Admin only)

### Daily Progress
- Interactive calendar view
- Daily activity logging
- Time tracking
- Progress notes
- Mood tracking

### Projects
- Project creation and management
- Task grouping by project
- Timeline tracking
- Team assignment

### Team Management (Admin Only)
- User management interface
- Role assignment
- Performance metrics
- Activity monitoring

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- Rate limiting
- CORS configuration
- Helmet.js for security headers

## 🌐 Real-time Features

- Live task updates via Socket.io
- Real-time notifications
- Status change alerts
- New task notifications
- User presence indicators

## 📱 Responsive Design

The application is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile phones

Features include:
- Collapsible sidebar navigation
- Mobile-optimized layouts
- Touch-friendly interactions
- Responsive charts and tables

## 🎨 Theming

- Dark theme (default)
- Light theme
- Theme persistence in localStorage
- Smooth theme transitions

## 🚀 Deployment

### Frontend Deployment (Vercel)
1. Connect your GitHub repository to Vercel
2. Set build command: `npm run build`
3. Set output directory: `build`
4. Add environment variable: `REACT_APP_API_URL`

### Backend Deployment (Heroku)
1. Create Heroku app
2. Set environment variables in Heroku dashboard
3. Deploy using Git: `git push heroku main`

### Database (MongoDB Atlas)
1. Create free cluster on MongoDB Atlas
2. Configure network access
3. Create database user
4. Update `MONGODB_URI` in environment variables

## 🔧 Customization

### Adding New Features
1. Create database model in `backend/models/`
2. Add routes in `backend/routes/`
3. Create React component in `frontend/src/components/`
4. Add navigation link in `Sidebar` component

### Styling
- Modify Tailwind configuration in `tailwind.config.js`
- Update theme colors and variables
- Add custom CSS classes in `index.css`

## 📝 License

This project is created for demonstration purposes. Feel free to modify and use as needed.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For questions or issues, please refer to the documentation or create an issue in the project repository.

---

**Built with ❤️ by the SocialTrack Pro Team**