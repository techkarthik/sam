# MarketingExp - Marketing Expense & Attendance Management System

**Company:** SAKSCODE IT Solutions Private Limited

## 🚀 Quick Start

### Backend Setup
```bash
cd backend
npm install
node server.js
```
Backend will run on: **http://localhost:5000**

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend will run on: **http://localhost:5173** (or next available port)

## 👥 Demo Credentials

### Admin Access
- **Username:** `admin`
- **Password:** `admin123`

### Employee Access
- **Username:** `john.doe`
- **Password:** `emp123`

**OR**

- **Username:** `jane.smith`
- **Password:** `emp123`

## 📋 Features

### For Employees:
✅ **Attendance Tracking**
- One-tap Check-In/Check-Out
- GPS location capture
- Daily attendance history
- Total hours calculation

✅ **Expense Management**
- Submit expenses (Petrol, Food, Transport, Accommodation, Other)
- Upload receipt images (JPEG, PNG, PDF - max 5MB)
- Track expense status (Pending/Approved/Rejected)
- View expense history
- Real-time summary dashboard

### For Admins:
✅ **Expense Approval Workflow**
- View all pending expenses
- Approve or Reject with comments
- View receipt images
- Filter by status, date, employee

✅ **User Management**
- View all system users
- Manage user status (Active/Inactive)
- View user details (department, email, phone)

✅ **Reports & Analytics**
- Total expenses overview
- Pending/Approved/Rejected counts
- Employee-wise expense reports
- Category-wise breakdowns
- Attendance summaries

## 🗄️ Database

The application uses **SQLite3** with the following tables:
- `users` - User accounts with roles
- `expenses` - Expense records with approval workflow
- `attendance` - Check-in/out records with GPS
- `activity_logs` - Audit trail

Database file: `backend/marketingexp.db`

## 📁 Project Structure

```
marketingexp/
├── backend/
│   ├── server.js           # Express server
│   ├── database.js         # SQLite setup & seed data
│   ├── routes/
│   │   ├── auth.js         # Login & authentication
│   │   ├── users.js        # User management
│   │   ├── expenses.js     # Expense CRUD & approval
│   │   ├── attendance.js   # Check-in/out
│   │   └── reports.js      # Analytics & reports
│   ├── uploads/            # Receipt images
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── EmployeeDashboard.jsx
    │   │   └── AdminDashboard.jsx
    │   ├── components/
    │   │   └── CompanyLogo.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── utils/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    └── package.json
```

## 🔐 Security Features

- Password hashing with **bcryptjs**
- JWT token authentication
- Role-based access control (Admin/Employee)
- Activity logging for audit trails
- Protected API routes
- File upload validation

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id/status` - Update user status

### Expenses
- `GET /api/expenses` - Get expenses (filtered by role)
- `GET /api/expenses/:id` - Get expense by ID
- `POST /api/expenses` - Create new expense (with file upload)
- `PATCH /api/expenses/:id/status` - Approve/Reject (Admin only)
- `DELETE /api/expenses/:id` - Delete expense

### Attendance
- `GET /api/attendance` - Get attendance records
- `GET /api/attendance/today` - Get today's status
- `POST /api/attendance/checkin` - Check in
- `POST /api/attendance/checkout` - Check out

### Reports
- `GET /api/reports/expenses/summary` - Expense summary
- `GET /api/reports/expenses/by-category` - Category breakdown
- `GET /api/reports/attendance/summary` - Attendance summary
- `GET /api/reports/employees/expenses` - Employee-wise report (Admin)

## 📱 Mobile Support

The application is fully responsive and works on:
- Desktop browsers
- Tablets
- Mobile devices (iOS & Android)

## 🛠️ Technologies Used

### Backend
- Node.js
- Express.js
- SQLite3
- JWT (jsonwebtoken)
- bcryptjs
- Multer (file uploads)
- CORS

### Frontend
- React 18
- Vite
- React Router DOM
- Axios
- Lucide React (icons)

## 📝 Notes

- All expenses default to "Pending" status
- Only admins can approve/reject expenses
- Employees can only view their own data
- Admins can view all data across the system
- Receipt images are stored in `backend/uploads/`
- GPS coordinates are captured during check-in/out

## 🎨 Branding

**Company:** SAKSCODE IT Solutions Private Limited
**Colors:**
- Primary Orange: #FF6B35
- Primary Blue: #004E89
- Dark: #1A1A2E

## 📞 Support

For issues or questions, contact your system administrator.

---

**Built with ❤️ for SAKSCODE IT Solutions Private Limited**
