# Student & Teacher Portal - Complete System

## 🎓 System Overview

This is a complete **Student-Teacher Portal** with separate dashboards for students and teachers, built with **Node.js backend** and modern frontend technologies.

## 📦 What's Included

### 1. Student Dashboard
- **Login**: Username, Roll Number, Password
- **Features**:
  - View Assignments
  - View Lab Records
  - View Updates/Announcements
  - Settings (Theme Switcher, Password Change)
- **File**: `StudentDashboard.html`
- **Login Page**: http://localhost:8080/StudentLogin.html

### 2. Teacher Dashboard
- **Login**: Name, Email, Password
- **Features**:
  - **Assignments**: Create, Edit, Delete
  - **Lab Records**: Create, Edit, Delete
  - **Important Questions**: Add, Delete
  - **Updates**: Post, Delete
- **File**: `TeacherDashboard.html`
- **Login Page**: http://localhost:8080/TeacherLogin.html

## 🚀 Quick Start

### 1. Server is Already Running
The Node.js server is running on: **http://localhost:8080**

### 2. Test Credentials
   
#### Student Login
- **Username**: admin
- **Roll No**: 101
- **Password**: admin

#### Teacher Login
- **Name**: admin
- **Email/ID**: 101
- **Password**: admin

### 3. Access Dashboards

**Student**: http://localhost:8080/StudentLogin.html
**Teacher**: http://localhost:8080/TeacherLogin.html

## 🔄 How It Works

1. **Teacher Creates Content**:
   - Teacher logs in and creates assignments, lab records, questions, and updates
   - Content is saved to JSON files on the server

2. **Students View Content**:
   - Students log in and see all content created by teachers
   - Content is automatically synchronized

3. **Real-time Updates**:
   - Any changes made by teachers are immediately visible to students
   - No manual refresh needed

## 📁 Project Structure

```
project/
├── server.js                 # Node.js Express backend
├── package.json             # Dependencies
├── Student.txt              # Student credentials
├── Teacher.txt              # Teacher credentials
├── assignments.json         # Assignments data
├── labrecords.json          # Lab records data
├── updates.json             # Updates data
├── questions.json           # Questions data
├── StudentLogin.html        # Student login page
├── StudentDashboard.html    # Student dashboard
├── StudentDashboard.css     # Student dashboard styles
├── StudentDashboard.js      # Student dashboard logic
├── TeacherLogin.html        # Teacher login page
├── TeacherDashboard.html    # Teacher dashboard
├── TeacherDashboard.css     # Teacher dashboard styles
├── TeacherDashboard.js      # Teacher dashboard logic
├── README.md                # Student Dashboard docs
└── TEACHER_README.md        # Teacher Dashboard docs
```

## ✨ Key Features

### Student Dashboard
✅ View assignments with due dates
✅ Track lab records and experiments
✅ Read important announcements
✅ Dark/Light theme switcher
✅ Change password
✅ Responsive design

### Teacher Dashboard
✅ Full CRUD for assignments
✅ Full CRUD for lab records
✅ Add/Delete important questions
✅ Post/Delete updates
✅ Modern modal-based forms
✅ Real-time synchronization with students
✅ Responsive design

## 🎨 Themes

Both dashboards support:
- **Dark Theme** (default) - Modern dark mode with purple accents
- **Light Theme** - Clean light mode

Theme preference is saved automatically.

## 🔐 Security

- Session-based authentication
- Protected API endpoints
- Teacher-only routes for modifications
- Student read-only access

## 📊 Data Storage

All data is stored in JSON files:
- `assignments.json` - Assignments
- `labrecords.json` - Lab records
- `updates.json` - Updates/announcements
- `questions.json` - Important questions
- `Student.txt` - Student credentials
- `Teacher.txt` - Teacher credentials

## 🎯 Testing the System

### Test as Teacher:
1. Login at http://localhost:8080/TeacherLogin.html
2. Create some assignments, lab records, questions, and updates
3. Logout

### Test as Student:
1. Login at http://localhost:8080/StudentLogin.html
2. Verify you can see all content created by the teacher
3. Try changing theme and password

## 📝 Sample Data

The system comes with sample data:
- 3 sample assignments
- 3 sample lab records
- 3 sample updates

Teachers can add more or delete existing ones.

## 🚀 Server Management

### Start Server
```bash
npm start
```

### Stop Server
Press `Ctrl+C` in the terminal

### Restart Server
Stop and start again to load new changes

## 📖 Documentation

- **Student Dashboard**: See `README.md`
- **Teacher Dashboard**: See `TEACHER_README.md`

## 🎉 Success!

Your complete Student-Teacher Portal is ready to use!

**Server**: http://localhost:8080
**Student Login**: http://localhost:8080/StudentLogin.html
**Teacher Login**: http://localhost:8080/TeacherLogin.html

Enjoy! 🎓
