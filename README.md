# AutoCare Service Center Management System

## 1. Project Overview

AutoCare is a web-based management system designed to help car service centers manage customers, appointments, repair tracking, service prices, and maintenance reminders.

## 2. Main Features

- Dashboard with system statistics.
- Customer Management (Add, View, Edit, Delete).
- Appointment Management (Add, View, Edit, Delete).
- Repair Tracking and Status Management.
- Service Price Management.
- AI Assistant for customer questions and appointment support.
- Maintenance Reminders.

## 3. Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- MySQL

## 4. Project Structure

- Frontend: HTML, CSS, and JavaScript files.
- Backend: Node.js and Express API.
- Database: MySQL.

## 5. Installation and Setup

### Requirements
- Node.js
- MySQL Server
- Visual Studio Code
- Live Server extension

### Database Setup
1. Open MySQL Workbench.
2. Import and execute the `autocare.sql` file.
3. Make sure the database `autocare_db` is created.

### Backend Setup
1. Open the project folder.
2. Open a terminal inside the `backend` folder.
3. Install dependencies:

   `npm install`

4. Create a `.env` file inside the backend folder using your local database credentials.
5. Make sure the required `public_key.pem` file is available locally inside the backend folder.
6. Start the backend:

   `node server.js`

### Frontend Setup
1. Open the main project folder in Visual Studio Code.
2. Start the website using Live Server.
3. Open the website in your browser.

## 6. Application URLs

Backend: `http://localhost:3000`

Frontend: `http://127.0.0.1:8080`

## 7. Database

The system uses MySQL to store:
- Customers
- Appointments
- Repairs
- Services and Prices

## 8. Security

- Database credentials are stored in a local `.env` file.
- Sensitive configuration files are excluded using `.gitignore`.
- SQL queries use parameterized statements.

## 9. Developer

AutoCare Project