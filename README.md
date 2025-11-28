# 🎓 Student & Teacher Portal - Complete Documentation

A comprehensive web-based portal for managing student assignments, lab records, and announcements, featuring a modern glassmorphism UI and dual dashboards for Students and Teachers.

## 🚀 Project Overview

This project provides a complete solution for academic management:
*   **Students** can view assignments, track lab records, read updates, and **submit their work** (PDFs).
*   **Teachers** can manage all content, view student submissions, download reports, and register new students.
*   **Secure Authentication** for both roles with session management.
*   **Responsive Design** that works seamlessly on desktop and mobile.

---

## ✨ Key Features

### 👨‍🎓 Student Features
*   **Dashboard**: At-a-glance view of pending tasks and updates.
*   **Assignments**: View details and **submit assignments** (PDF upload).
*   **Lab Records**: Track experiment status and **submit records**.
*   **Important Questions**: Access exam preparation materials.
*   **Updates**: Real-time announcements from teachers.
*   **Settings**: Dark/Light theme toggle and password management.

### 👩‍🏫 Teacher Features
*   **Content Management**: Create, Edit, and Delete Assignments, Lab Records, and Updates.
*   **Question Bank**: Manage "Important Questions" for students.
*   **Reports & Submissions**: **View and download** student submissions with detailed statistics.
*   **Student Registration**: Register new students directly from the dashboard.
*   **Real-time Sync**: Changes are immediately visible to students.

---

## 🛠️ Technology Stack

*   **Frontend**: HTML5, CSS3 (Variables, Flexbox/Grid), JavaScript (ES6+).
*   **Backend**: Node.js, Express.js.
*   **Storage**: JSON-based flat file database (NoSQL-like structure).
*   **Styling**: Custom CSS with Glassmorphism design system.

---

## 🚀 Installation & Setup

### Prerequisites
*   Node.js installed on your system.

### Quick Start
1.  **Open Terminal** in the project directory.
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Start the Server**:
    ```bash
    npm start
    ```
4.  **Access the Application**:
    Open your browser and go to: **[http://localhost:8080](http://localhost:8080)**

---

## 🔐 Login Credentials

| Role | Username / Email | Password |
| :--- | :--- | :--- |
| **Student** | `admin` (Username) | `admin` |
| **Teacher** | `101` (Email/ID) | `admin` |

> **Note**: You can find more credentials in `Student.txt` and `Teacher.txt`.

---

## 📖 User Guide

### 👨‍🎓 For Students

1.  **Login**: Use your Username and Password.
2.  **View Assignments**: Click on "Assignments" in the sidebar.
    *   **Submit Work**: Click the **"Submit"** button on an assignment card to upload your PDF.
    *   **Download**: If a resource file is attached, click "Download" to save it.
3.  **Lab Records**: Similar to assignments, you can view details and submit your lab record files.
4.  **Important Questions**: Check this section for study materials.
5.  **Settings**:
    *   **Theme**: Switch between Dark and Light modes.
    *   **Password**: Change your login password securely.

### 👩‍🏫 For Teachers

1.  **Login**: Use your Name and Email/ID.
2.  **Manage Content**:
    *   **Assignments/Lab Records**: Click "Add" to create new tasks. Use "Edit" or "Delete" to manage existing ones.
    *   **Updates**: Post announcements that appear instantly on student dashboards.
3.  **Reports & Submissions**:
    *   Go to the **"Reports"** section.
    *   View a summary of total submissions.
    *   **Download**: Click the "Download" button next to any student submission to view their file.
4.  **Student Registration**:
    *   Go to **"Student Registration"** to add new students to the system.
5.  **Important Questions**: Add questions to help students prepare for exams.

---

## 📁 Project Structure

```
project/
├── server.js                 # Main backend server (Express)
├── package.json              # Dependencies
├── data/                     # Data storage
│   ├── assignments.json
│   ├── labrecords.json
│   ├── submissions.json      # Student submissions metadata
│   └── ...
├── public/                   # Frontend files
│   ├── StudentDashboard.html
│   ├── TeacherDashboard.html
│   ├── css/                  # Stylesheets
│   └── js/                   # Client-side logic
└── uploads/                  # Stored submission files
```

---

## 🔌 API Endpoints (Overview)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/login` | Student login |
| `POST` | `/api/teacher-login` | Teacher login |
| `GET` | `/api/assignments` | Get all assignments |
| `POST` | `/api/submissions` | **Submit assignment/lab record** |
| `GET` | `/api/teacher/submissions` | **Get all submissions (Teacher)** |
| `POST` | `/api/teacher/register` | Register new student |

---

## ❓ Troubleshooting

*   **Server won't start?** Check if port `8080` is free.
*   **Changes not showing?** Refresh the page. The frontend fetches fresh data on load.
*   **Upload failed?** Ensure the file is a **PDF** and under **5MB**.

---

**Enjoy using the Student & Teacher Portal!** 🎓
