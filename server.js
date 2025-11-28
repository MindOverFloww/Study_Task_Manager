const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 8080;

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
    fs.mkdirSync(path.join(uploadsDir, 'assignments'));
    fs.mkdirSync(path.join(uploadsDir, 'labrecords'));
    fs.mkdirSync(path.join(uploadsDir, 'submissions'));
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const type = req.body.uploadType || 'submissions';
        const dest = path.join(uploadsDir, type);
        cb(null, dest);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: function (req, file, cb) {
        const allowedTypes = /pdf|docx|doc|jpg|jpeg|png|zip/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (extname && mimetype) {
            return cb(null, true);
        }
        cb(new Error('Invalid file type. Only PDF, DOCX, DOC, JPG, PNG, and ZIP files are allowed.'));
    }
});

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// Session configuration
app.use(session({
    secret: 'student-portal-secret-key-2025',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true if using HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Helper function to read student data
function loadStudentData() {
    try {
        const data = fs.readFileSync('Student.txt', 'utf8');
        const lines = data.trim().split('\n');
        return lines.map(line => {
            const [username, rollno, password] = line.trim().split(' ');
            return { username, rollno, password };
        }).filter(s => s.username && s.rollno && s.password);
    } catch (error) {
        console.error('Error loading student data:', error);
        return [];
    }
}

// Helper function to read teacher data
function loadTeacherData() {
    try {
        const data = fs.readFileSync('Teacher.txt', 'utf8');
        const lines = data.trim().split('\n');
        return lines.map(line => {
            const [name, email, password] = line.trim().split(' ');
            return { name, email, password };
        }).filter(t => t.name && t.email && t.password);
    } catch (error) {
        console.error('Error loading teacher data:', error);
        return [];
    }
}

// Helper function to load assignments
function loadAssignments() {
    try {
        if (fs.existsSync('assignments.json')) {
            const data = fs.readFileSync('assignments.json', 'utf8');
            return JSON.parse(data);
        }
        return [];
    } catch (error) {
        console.error('Error loading assignments:', error);
        return [];
    }
}

// Helper function to save assignments
function saveAssignments(assignments) {
    try {
        fs.writeFileSync('assignments.json', JSON.stringify(assignments, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving assignments:', error);
        return false;
    }
}

// Helper function to load lab records
function loadLabRecords() {
    try {
        if (fs.existsSync('labrecords.json')) {
            const data = fs.readFileSync('labrecords.json', 'utf8');
            return JSON.parse(data);
        }
        return [];
    } catch (error) {
        console.error('Error loading lab records:', error);
        return [];
    }
}

// Helper function to load updates
function loadUpdates() {
    try {
        if (fs.existsSync('updates.json')) {
            const data = fs.readFileSync('updates.json', 'utf8');
            return JSON.parse(data);
        }
        return [];
    } catch (error) {
        console.error('Error loading updates:', error);
        return [];
    }
}

// Helper function to load subjects
function loadSubjects() {
    try {
        if (fs.existsSync('subjects.json')) {
            const data = fs.readFileSync('subjects.json', 'utf8');
            return JSON.parse(data);
        }
        return [];
    } catch (error) {
        console.error('Error loading subjects:', error);
        return [];
    }
}

// Helper function to load submissions
function loadSubmissions() {
    try {
        if (fs.existsSync('submissions.json')) {
            const data = fs.readFileSync('submissions.json', 'utf8');
            return JSON.parse(data);
        }
        return [];
    } catch (error) {
        console.error('Error loading submissions:', error);
        return [];
    }
}

// Helper function to save submissions
function saveSubmissions(submissions) {
    try {
        fs.writeFileSync('submissions.json', JSON.stringify(submissions, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving submissions:', error);
        return false;
    }
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home.html'));
});

// Student Login API
app.post('/api/login', (req, res) => {
    const { username, rollno, password } = req.body;

    const students = loadStudentData();
    const student = students.find(s =>
        s.username === username &&
        s.rollno === rollno &&
        s.password === password
    );

    if (student) {
        // Store user session
        req.session.user = {
            username: student.username,
            rollno: student.rollno,
            type: 'student'
        };
        res.json({
            success: true,
            message: 'Login successful',
            user: {
                username: student.username,
                rollno: student.rollno
            }
        });
    } else {
        res.status(401).json({
            success: false,
            message: 'Invalid credentials'
        });
    }
});

// Teacher Login API
app.post('/api/teacher-login', (req, res) => {
    const { name, email, password } = req.body;

    const teachers = loadTeacherData();
    const teacher = teachers.find(t =>
        t.name === name &&
        t.email === email &&
        t.password === password
    );

    if (teacher) {
        req.session.user = {
            name: teacher.name,
            email: teacher.email,
            type: 'teacher'
        };
        res.json({
            success: true,
            message: 'Login successful',
            user: {
                name: teacher.name,
                email: teacher.email
            }
        });
    } else {
        res.status(401).json({
            success: false,
            message: 'Invalid credentials'
        });
    }
});

// Student Registration API
app.post('/api/register', (req, res) => {
    const { name, rollno, password } = req.body;

    // Validate input
    if (!name || !rollno || !password) {
        return res.status(400).json({
            success: false,
            message: 'All fields are required'
        });
    }

    if (name.length < 2) {
        return res.status(400).json({
            success: false,
            message: 'Name must be at least 2 characters long'
        });
    }

    if (rollno.length < 3) {
        return res.status(400).json({
            success: false,
            message: 'Roll number must be at least 3 characters long'
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            success: false,
            message: 'Password must be at least 6 characters long'
        });
    }

    // Check if roll number already exists
    const students = loadStudentData();
    const existingStudent = students.find(s => s.rollno === rollno);

    if (existingStudent) {
        return res.status(409).json({
            success: false,
            message: 'A student with this roll number already exists'
        });
    }

    // Add new student to the file
    try {
        const studentData = `${name} ${rollno} ${password}\n`;
        fs.appendFileSync('Student.txt', studentData);

        res.json({
            success: true,
            message: 'Registration successful'
        });
    } catch (error) {
        console.error('Error saving student data:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to register student'
        });
    }
});


// Get current user session
app.get('/api/user', (req, res) => {
    if (req.session.user) {
        res.json({
            success: true,
            user: req.session.user
        });
    } else {
        res.status(401).json({
            success: false,
            message: 'Not authenticated'
        });
    }
});

// Logout API
app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            res.status(500).json({
                success: false,
                message: 'Logout failed'
            });
        } else {
            res.json({
                success: true,
                message: 'Logged out successfully'
            });
        }
    });
});

// Get assignments
app.get('/api/assignments', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Not authenticated'
        });
    }

    const assignments = loadAssignments();
    res.json({
        success: true,
        assignments
    });
});

// Get lab records
app.get('/api/labrecords', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Not authenticated'
        });
    }

    const labrecords = loadLabRecords();
    res.json({
        success: true,
        labrecords
    });
});

// Get updates
app.get('/api/updates', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Not authenticated'
        });
    }

    const updates = loadUpdates();
    res.json({
        success: true,
        updates
    });
});

// Get questions
app.get('/api/questions', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Not authenticated'
        });
    }

    const questions = loadQuestions();
    res.json({
        success: true,
        questions
    });
});

// Change password
app.post('/api/change-password', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Not authenticated'
        });
    }

    const { currentPassword, newPassword } = req.body;
    const user = req.session.user;

    if (user.type === 'student') {
        const students = loadStudentData();
        const studentIndex = students.findIndex(s =>
            s.username === user.username &&
            s.rollno === user.rollno
        );

        if (studentIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        if (students[studentIndex].password !== currentPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Update password
        students[studentIndex].password = newPassword;

        // Save to file
        const data = students.map(s => `${s.username} ${s.rollno} ${s.password}`).join('\n') + '\n';
        fs.writeFileSync('Student.txt', data);

        res.json({
            success: true,
            message: 'Password changed successfully'
        });
    } else if (user.type === 'teacher') {
        const teachers = loadTeacherData();
        const teacherIndex = teachers.findIndex(t =>
            t.name === user.name &&
            t.email === user.email
        );

        if (teacherIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        if (teachers[teacherIndex].password !== currentPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Update password
        teachers[teacherIndex].password = newPassword;

        // Save to file
        const data = teachers.map(t => `${t.name} ${t.email} ${t.password}`).join('\n') + '\n';
        fs.writeFileSync('Teacher.txt', data);

        res.json({
            success: true,
            message: 'Password changed successfully'
        });
    } else {
        res.status(400).json({
            success: false,
            message: 'Invalid user type'
        });
    }
});

// ===== SUBJECTS API ENDPOINTS =====

// Get all subjects
app.get('/api/subjects', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const subjects = loadSubjects();
    res.json({ success: true, subjects });
});

// Get subject by ID
app.get('/api/subjects/:id', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const subjects = loadSubjects();
    const subject = subjects.find(s => s.id === parseInt(req.params.id));

    if (subject) {
        res.json({ success: true, subject });
    } else {
        res.status(404).json({ success: false, message: 'Subject not found' });
    }
});

// Get assignments for a specific subject
app.get('/api/subjects/:id/assignments', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const subjectId = parseInt(req.params.id);
    const assignments = loadAssignments().filter(a => a.subjectId === subjectId);

    res.json({ success: true, assignments });
});

// Get lab records for a specific subject
app.get('/api/subjects/:id/labrecords', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const subjectId = parseInt(req.params.id);
    const labrecords = loadLabRecords().filter(lr => lr.subjectId === subjectId);

    res.json({ success: true, labrecords });
});

// Get updates for a specific subject
app.get('/api/subjects/:id/updates', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const subjectId = parseInt(req.params.id);
    const updates = loadUpdates().filter(u => u.subjectId === subjectId);

    res.json({ success: true, updates });
});

// ===== SUBMISSION API ENDPOINTS =====

// Submit assignment
app.post('/api/submissions', upload.single('file'), (req, res) => {
    if (!req.session.user || req.session.user.type !== 'student') {
        return res.status(401).json({ success: false, message: 'Not authenticated as student' });
    }

    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const submissions = loadSubmissions();
    const newSubmission = {
        id: submissions.length > 0 ? Math.max(...submissions.map(s => s.id)) + 1 : 1,
        studentUsername: req.session.user.username,
        studentRollNo: req.session.user.rollno,
        subjectId: parseInt(req.body.subjectId),
        assignmentId: parseInt(req.body.assignmentId),
        type: req.body.type || 'assignment', // 'assignment' or 'labrecord'
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileSize: req.file.size,
        submittedAt: new Date().toISOString(),
        status: 'submitted'
    };

    submissions.push(newSubmission);

    if (saveSubmissions(submissions)) {
        res.json({ success: true, submission: newSubmission });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save submission' });
    }
});

// Get student's submissions
app.get('/api/submissions', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'student') {
        return res.status(401).json({ success: false, message: 'Not authenticated as student' });
    }

    const submissions = loadSubmissions().filter(s =>
        s.studentUsername === req.session.user.username &&
        s.studentRollNo === req.session.user.rollno
    );

    res.json({ success: true, submissions });
});

// Get all submissions (teacher view)
app.get('/api/teacher/submissions', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const submissions = loadSubmissions();
    res.json({ success: true, submissions });
});

// Download submission file
app.get('/api/submissions/:id/download', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const submissions = loadSubmissions();
    const submission = submissions.find(s => s.id === parseInt(req.params.id));

    if (!submission) {
        return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    // Check if student owns this submission or if user is a teacher
    if (req.session.user.type === 'student' &&
        (submission.studentUsername !== req.session.user.username ||
            submission.studentRollNo !== req.session.user.rollno)) {
        return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const filePath = submission.filePath;
    if (fs.existsSync(filePath)) {
        res.download(filePath, submission.fileName);
    } else {
        res.status(404).json({ success: false, message: 'File not found' });
    }
});

// Download assignment/lab record files
app.get('/api/files/:type/:filename', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const { type, filename } = req.params;
    const filePath = path.join(uploadsDir, type, filename);

    if (fs.existsSync(filePath)) {
        res.download(filePath);
    } else {
        res.status(404).json({ success: false, message: 'File not found' });
    }
});

// Helper functions for teacher data management
function loadQuestions() {
    try {
        if (fs.existsSync('questions.json')) {
            const data = fs.readFileSync('questions.json', 'utf8');
            return JSON.parse(data);
        }
        return [];
    } catch (error) {
        console.error('Error loading questions:', error);
        return [];
    }
}

function saveLabRecords(labrecords) {
    try {
        fs.writeFileSync('labrecords.json', JSON.stringify(labrecords, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving lab records:', error);
        return false;
    }
}

function saveUpdates(updates) {
    try {
        fs.writeFileSync('updates.json', JSON.stringify(updates, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving updates:', error);
        return false;
    }
}

function saveQuestions(questions) {
    try {
        fs.writeFileSync('questions.json', JSON.stringify(questions, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving questions:', error);
        return false;
    }
}

// ===== TEACHER API ENDPOINTS =====

// Get all assignments (teacher view)
app.get('/api/teacher/assignments', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const assignments = loadAssignments();
    res.json({ success: true, assignments });
});

// Create new assignment
app.post('/api/teacher/assignments', upload.single('file'), (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const assignments = loadAssignments();
    const newAssignment = {
        id: assignments.length > 0 ? Math.max(...assignments.map(a => a.id)) + 1 : 1,
        title: req.body.title,
        description: req.body.description,
        dueDate: req.body.dueDate,
        subjectId: parseInt(req.body.subjectId),
        status: req.body.status || 'pending',
        fileName: req.file ? req.file.originalname : null,
        filePath: req.file ? req.file.filename : null
    };

    assignments.push(newAssignment);

    if (saveAssignments(assignments)) {
        res.json({ success: true, assignment: newAssignment });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save assignment' });
    }
});

// Update assignment
app.put('/api/teacher/assignments/:id', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const assignments = loadAssignments();
    const index = assignments.findIndex(a => a.id === parseInt(req.params.id));

    if (index === -1) {
        return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    assignments[index] = { ...assignments[index], ...req.body, id: parseInt(req.params.id) };

    if (saveAssignments(assignments)) {
        res.json({ success: true, assignment: assignments[index] });
    } else {
        res.status(500).json({ success: false, message: 'Failed to update assignment' });
    }
});

// Delete assignment
app.delete('/api/teacher/assignments/:id', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const assignments = loadAssignments();
    const filtered = assignments.filter(a => a.id !== parseInt(req.params.id));

    if (saveAssignments(filtered)) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false, message: 'Failed to delete assignment' });
    }
});

// Get all lab records (teacher view)
app.get('/api/teacher/labrecords', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const labrecords = loadLabRecords();
    res.json({ success: true, labrecords });
});

// Create new lab record
app.post('/api/teacher/labrecords', upload.single('file'), (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const labrecords = loadLabRecords();
    const newRecord = {
        id: labrecords.length > 0 ? Math.max(...labrecords.map(r => r.id)) + 1 : 1,
        title: req.body.title,
        experiment: req.body.experiment,
        date: req.body.date,
        status: req.body.status,
        subjectId: parseInt(req.body.subjectId),
        fileName: req.file ? req.file.originalname : null,
        filePath: req.file ? req.file.filename : null
    };

    labrecords.push(newRecord);

    if (saveLabRecords(labrecords)) {
        res.json({ success: true, labrecord: newRecord });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save lab record' });
    }
});

// Update lab record
app.put('/api/teacher/labrecords/:id', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const labrecords = loadLabRecords();
    const index = labrecords.findIndex(r => r.id === parseInt(req.params.id));

    if (index === -1) {
        return res.status(404).json({ success: false, message: 'Lab record not found' });
    }

    labrecords[index] = { ...labrecords[index], ...req.body, id: parseInt(req.params.id) };

    if (saveLabRecords(labrecords)) {
        res.json({ success: true, labrecord: labrecords[index] });
    } else {
        res.status(500).json({ success: false, message: 'Failed to update lab record' });
    }
});

// Delete lab record
app.delete('/api/teacher/labrecords/:id', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const labrecords = loadLabRecords();
    const filtered = labrecords.filter(r => r.id !== parseInt(req.params.id));

    if (saveLabRecords(filtered)) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false, message: 'Failed to delete lab record' });
    }
});

// Get all updates (teacher view)
app.get('/api/teacher/updates', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const updates = loadUpdates();
    res.json({ success: true, updates });
});

// Create new update
app.post('/api/teacher/updates', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const updates = loadUpdates();
    const newUpdate = {
        id: updates.length > 0 ? Math.max(...updates.map(u => u.id)) + 1 : 1,
        title: req.body.title,
        content: req.body.content,
        date: req.body.date || new Date().toISOString().split('T')[0],
        subjectId: req.body.subjectId ? parseInt(req.body.subjectId) : null // Optional for updates
    };

    updates.push(newUpdate);

    if (saveUpdates(updates)) {
        res.json({ success: true, update: newUpdate });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save update' });
    }
});

// Delete update
app.delete('/api/teacher/updates/:id', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const updates = loadUpdates();
    const filtered = updates.filter(u => u.id !== parseInt(req.params.id));

    if (saveUpdates(filtered)) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false, message: 'Failed to delete update' });
    }
});

// Get all questions (teacher view)
app.get('/api/teacher/questions', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const questions = loadQuestions();
    res.json({ success: true, questions });
});

// Create new question
app.post('/api/teacher/questions', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const questions = loadQuestions();
    const newQuestion = {
        id: questions.length > 0 ? Math.max(...questions.map(q => q.id)) + 1 : 1,
        ...req.body
    };

    questions.push(newQuestion);

    if (saveQuestions(questions)) {
        res.json({ success: true, question: newQuestion });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save question' });
    }
});

// Delete question
app.delete('/api/teacher/questions/:id', (req, res) => {
    if (!req.session.user || req.session.user.type !== 'teacher') {
        return res.status(401).json({ success: false, message: 'Not authenticated as teacher' });
    }

    const questions = loadQuestions();
    const filtered = questions.filter(q => q.id !== parseInt(req.params.id));

    if (saveQuestions(filtered)) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false, message: 'Failed to delete question' });
    }
});


// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Loaded ${loadStudentData().length} students`);
    console.log(`Loaded ${loadTeacherData().length} teachers`);
});
