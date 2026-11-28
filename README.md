# 🍽️ DineMind AI
### Intelligent Restaurant Management & AI Food Recommendation System

DineMind AI is a smart restaurant management platform designed to simplify restaurant operations and enhance the customer dining experience through AI-powered food recommendations.

The platform provides dedicated dashboards for customers, staff, and administrators, allowing users to explore food menus, place orders, make table reservations, submit reviews, and manage restaurant operations.

## ✨ Key Features

### 👤 Customer Features
- Customer registration and login.
- Personalized customer dashboard.
- Browse available food items.
- Add food items to cart.
- Place and track food orders.
- View order history.
- Reserve restaurant tables.
- Submit food reviews and ratings.
- AI-powered food recommendations.

### 👨‍🍳 Staff Features
- Dedicated staff dashboard.
- View customer orders.
- Track order processing.
- Update order status.
- Manage the order workflow.

### 👨‍💼 Admin Features
- Dedicated admin dashboard.
- View restaurant statistics.
- Monitor registered users.
- Analyze restaurant performance.
- View business analytics and charts.
- Monitor orders and food performance.

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MySQL |
| API | REST APIs |
| Development Tools | VS Code, Thunder Client, Git, GitHub |

## 📁 Project Structure

```text
DineMind-AI/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── README.md
│
├── ml-model/
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/nandinirathlavath224/DineMind-AI.git
```

### 2. Navigate to the Project

```bash
cd DineMind-AI
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=dinemind_db
DB_PORT=3306
```

Configure your MySQL database and ensure the required tables are created.

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 4. Frontend Setup

Open another terminal:

```bash
cd DineMind-AI/frontend
npm install
npm start
```

Frontend runs at:

`http://localhost:3000`

## 🔗 Backend API Routes

| Module | API Endpoint |
|---|---|
| Food | `/api/foods` |
| Orders | `/api/orders` |
| Reservations | `/api/reservations` |
| Reviews | `/api/reviews` |
| Recommendations | `/api/recommendations` |
| Admin Statistics | `/api/admin/stats` |
| Admin Users | `/api/admin/users` |
| Admin Analytics | `/api/admin/analytics` |

## 🎯 Project Objective

The objective of DineMind AI is to modernize traditional restaurant management by integrating digital ordering, reservation management, customer feedback, business analytics, and intelligent food recommendations into a single platform.

## 🚀 Future Enhancements

- Online payment gateway integration.
- Advanced personalized recommendation algorithms.
- Real-time order notifications.
- Cloud deployment.
- Enhanced restaurant performance analytics.
## 📸 Application Screenshots

### 1. Login & Registration
![Login](screenshots/login.png)

### 2. Customer Dashboard
![Customer Dashboard](screenshots/customer-dashboard.png)

### 3. Food Menu & Cart
![Food Menu](screenshots/food-menu.png)

### 4. Staff Dashboard
![Staff Dashboard](screenshots/staff-dashboard.png)

### 5. Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

## 👩‍💻 Developer

**Nandini Rathlavath**

Computer Science and Engineering Student

GitHub: [nandinirathlavath224](https://github.com/nandinirathlavath224)

---

⭐ If you find this project interesting, consider giving this repository a star!