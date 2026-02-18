# 🚨 Incident Tracker

A modern, full-stack web application for managing production incidents with real-time filtering, searching, and pagination.

![Tech Stack](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)

---

## ✨ Features

### 🔍 **Advanced Filtering & Search**
- **Debounced search** (500ms) across title, service, owner, and summary
- **Multi-select filters** for severity (SEV1-SEV4) and status (OPEN/MITIGATED/RESOLVED)
- **Service filtering** with partial matching
- Real-time UI updates without page reload

### 📊 **Server-Side Pagination**
- Efficient data loading with configurable page size (default: 10 items)
- Navigate through hundreds of incidents smoothly
- Shows total count and page numbers with ellipsis

### 🔄 **Column Sorting**
- Click any column header to sort
- Toggle between ascending/descending order
- Visual indicators showing active sort column and direction
- Sortable fields: Title, Service, Severity, Status, Created Date

### ✏️ **Full CRUD Operations**
- **Create**: Form with validation for new incidents
- **Read**: Detailed view with all incident information
- **Update**: Inline editing with instant save

### 🎨 **Modern UI/UX**
- Dark theme with cyan/purple gradient accents
- Technical-industrial aesthetic with monospace fonts
- Animated grid background and ambient glows
- Responsive design for mobile, tablet, and desktop
- Loading states and error handling
- Color-coded severity and status badges

### 🔐 **Data Validation**
- Schema-level validation with Mongoose
- Client-side form validation
- Comprehensive error messages
- Required field enforcement

---

## 🏗️ Tech Stack

### Backend
- **Node.js** v18+ - JavaScript runtime
- **Express.js** v4 - Web framework
- **MongoDB** v6+ - NoSQL database
- **Mongoose** v8 - ODM (Object Data Modeling)
- **dotenv** - Environment configuration
- **cors** - Cross-Origin Resource Sharing

### Frontend
- **React** v18 - UI library
- **React Router** v6 - Client-side routing
- **Vite** v5 - Build tool and dev server
- **Vanilla CSS** - Styling with CSS custom properties

---

## 📁 Project Structure

```
incident-tracker/
│
├── backend/                        # Node.js + Express API
│   ├── .env.example               # Environment variables template
│   ├── .gitignore                 # Git ignore rules
│   ├── package.json               # Backend dependencies
│   ├── database.js                # Mongoose schema & connection
│   ├── server.js                  # Express routes & middleware
│   └── seed.js                    # Database seeding script (200 incidents)
│
└── frontend/                       # React + Vite app
    ├── .gitignore
    ├── package.json               # Frontend dependencies
    ├── vite.config.js             # Vite configuration + proxy
    ├── index.html                 # HTML entry point
    └── src/
        ├── main.jsx               # React root
        ├── App.jsx                # Router setup
        │
        ├── components/            # Reusable UI components
        │   ├── Badge.jsx          # Severity/Status pills
        │   ├── Spinner.jsx        # Loading indicator
        │   └── ErrorBanner.jsx    # Error display
        │
        ├── pages/                 # Route components
        │   ├── IncidentList.jsx   # Main list view
        │   ├── IncidentDetail.jsx # Detail + edit view
        │   └── CreateIncident.jsx # Creation form
        │
        └── styles/                # CSS modules
            ├── global.css         # Design tokens & reset
            ├── IncidentList.css
            ├── IncidentDetail.css
            └── CreateIncident.css
```

---

## 🚀 Getting Started

### **Prerequisites**

Make sure you have the following installed:

| Tool | Version | Download |
|------|---------|----------|
| **Node.js** | 18.x or higher | [nodejs.org](https://nodejs.org) |
| **npm** | 9.x or higher | (comes with Node.js) |
| **MongoDB** | 6.x or higher | [mongodb.com](https://www.mongodb.com/try/download/community) |

#### **MongoDB Options**

**Option A: Local MongoDB**
- Follow installation instructions for your OS at [MongoDB Installation](https://docs.mongodb.com/manual/installation/)

**Option B: MongoDB Atlas (Recommended)**
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a cluster (free tier available)
3. Get your connection string

---

### **Installation Steps**

#### **1️⃣ Clone or Extract the Project**

```bash
cd incident-tracker
```

#### **2️⃣ Backend Setup**

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
```

**Edit `backend/.env`:**

For **local MongoDB**:
```env
MONGO_URI=mongodb://localhost:27017/incident_tracker
PORT=3001
```

For **MongoDB Atlas**:
```env
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/incident_tracker?retryWrites=true&w=majority
PORT=3001
```

#### **3️⃣ Seed the Database**

```bash
npm run seed
```

Expected output:
```
✓ Cleared 0 existing incident(s).
✓ Seeded 200 incidents into MongoDB.
```

#### **4️⃣ Start the Backend Server**

```bash
npm start
# or for auto-reload during development:
npm run dev
```

Expected output:
```
MongoDB connected → mongodb://localhost:27017/incident_tracker
Server listening on http://localhost:3001
```

#### **5️⃣ Frontend Setup** (New Terminal)

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Expected output:
```
  VITE v5.0.0  ready in 500 ms

  ➜  Local:   http://localhost:3000/
```

#### **6️⃣ Open the Application**

Navigate to **http://localhost:3000** in your browser.

---



## 🔧 Development

### **Backend Development**

```bash
cd backend
npm run dev  # Auto-restart on file changes
```

### **Frontend Development**

```bash
cd frontend
npm run dev  # Hot module replacement enabled
```

### **Build for Production**

```bash
# Frontend
cd frontend
npm run build  # Output: dist/

# Backend (no build needed)
cd backend
npm start
```

---



## 🛣️ Roadmap

### **Planned Features**

- [ ] Authentication & Authorization (JWT, RBAC)
- [ ] Real-time updates with WebSockets
- [ ] Incident comments/timeline
- [ ] File attachments
- [ ] Toast notifications
- [ ] Export to CSV/PDF
- [ ] Docker containerization
- [ ] CI/CD pipeline
- [ ] Automated tests

---

## 📝 License

MIT License - feel free to use this project for learning or commercial purposes.

---

## 👨‍💻 Author

Built with ❤️ using MongoDB, Express, React, and Node.js (MERN Stack)

---

## 🙏 Acknowledgments

- **MongoDB** for the database
- **React** for the UI framework
- **Vite** for lightning-fast dev experience
- **Mongoose** for elegant MongoDB object modeling

---

**⭐ If you found this helpful, consider giving it a star!**
