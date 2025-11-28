// ===== Global State =====
let currentUser = null;
let currentTheme = localStorage.getItem('theme') || 'dark';
let assignments = [];
let labrecords = [];
let updates = [];
let questions = [];

// ===== Initialize Dashboard =====
document.addEventListener('DOMContentLoaded', async () => {
    // Set initial theme
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeButtons();

    // Check authentication
    await checkAuth();

    // Initialize event listeners
    initializeEventListeners();

    // Lab Record File Upload
    const labRecordFile = document.getElementById('labRecordFile');
    const labRecordFileUploadArea = document.getElementById('labRecordFileUploadArea');
    const labRecordFileSelected = document.getElementById('labRecordFileSelected');
    const labRecordFileName = document.getElementById('labRecordFileName');
    const removeLabRecordFile = document.getElementById('removeLabRecordFile');

    if (labRecordFileUploadArea) {
        labRecordFileUploadArea.addEventListener('click', () => labRecordFile.click());
    }

    if (labRecordFile) {
        labRecordFile.addEventListener('change', function () {
            if (this.files && this.files[0]) {
                labRecordFileName.textContent = this.files[0].name;
                labRecordFileUploadArea.style.display = 'none';
                labRecordFileSelected.style.display = 'flex';
            }
        });
    }

    if (removeLabRecordFile) {
        removeLabRecordFile.addEventListener('click', () => {
            labRecordFile.value = '';
            labRecordFileUploadArea.style.display = 'flex';
            labRecordFileSelected.style.display = 'none';
        });
    }

    // Load initial data
    await loadAllData();
});

// ===== Authentication =====
async function checkAuth() {
    try {
        const response = await fetch('/api/user');
        const data = await response.json();

        if (data.success && data.user && data.user.type === 'teacher') {
            currentUser = data.user;
            updateUserProfile();
        } else {
            // Redirect to login if not authenticated or not a teacher
            window.location.href = '/TeacherLogin.html';
        }
    } catch (error) {
        console.error('Auth check failed:', error);
        window.location.href = '/TeacherLogin.html';
    }
}

function updateUserProfile() {
    if (currentUser) {
        const userName = document.getElementById('userName');
        const userRole = document.getElementById('userRole');

        if (userName) {
            userName.textContent = currentUser.name || 'Teacher';
        }
        if (userRole) {
            userRole.textContent = currentUser.email || 'Teacher';
        }
    }
}

// ===== Event Listeners =====
function initializeEventListeners() {
    // Navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.getAttribute('data-section');
            switchSection(section);
        });
    });

    // Mobile menu
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }

    // Sidebar toggle
    const sidebarToggle = document.getElementById('sidebarToggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }

    // Add buttons
    document.getElementById('addAssignmentBtn')?.addEventListener('click', () => openAssignmentModal());
    document.getElementById('addLabRecordBtn')?.addEventListener('click', () => openLabRecordModal());
    document.getElementById('addUpdateBtn')?.addEventListener('click', () => openUpdateModal());
    document.getElementById('addQuestionBtn')?.addEventListener('click', () => openQuestionModal());

    // Modal close buttons
    document.getElementById('closeAssignmentModal')?.addEventListener('click', closeAssignmentModal);
    document.getElementById('closeLabRecordModal')?.addEventListener('click', closeLabRecordModal);
    document.getElementById('closeUpdateModal')?.addEventListener('click', closeUpdateModal);
    document.getElementById('closeQuestionModal')?.addEventListener('click', closeQuestionModal);

    // Cancel buttons
    document.getElementById('cancelAssignment')?.addEventListener('click', closeAssignmentModal);
    document.getElementById('cancelLabRecord')?.addEventListener('click', closeLabRecordModal);
    document.getElementById('cancelUpdate')?.addEventListener('click', closeUpdateModal);
    document.getElementById('cancelQuestion')?.addEventListener('click', closeQuestionModal);

    // Form submissions
    document.getElementById('assignmentForm')?.addEventListener('submit', handleAssignmentSubmit);
    document.getElementById('labRecordForm')?.addEventListener('submit', handleLabRecordSubmit);
    document.getElementById('updateForm')?.addEventListener('submit', handleUpdateSubmit);
    document.getElementById('questionForm')?.addEventListener('submit', handleQuestionSubmit);
    document.getElementById('registrationForm')?.addEventListener('submit', handleRegistrationSubmit);

    // Logout
    document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);

    // Theme switcher
    const themeOptions = document.querySelectorAll('.theme-option');
    themeOptions.forEach(option => {
        option.addEventListener('click', () => {
            const theme = option.getAttribute('data-theme');
            setTheme(theme);
        });
    });

    // Password form
    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', handlePasswordChange);
    }

    // File upload handling for assignments
    const assignmentFileInput = document.getElementById('assignmentFile');
    const assignmentFileUploadArea = document.getElementById('assignmentFileUploadArea');
    const assignmentFileSelected = document.getElementById('assignmentFileSelected');
    const assignmentFileName = document.getElementById('assignmentFileName');
    const removeAssignmentFile = document.getElementById('removeAssignmentFile');

    if (assignmentFileInput && assignmentFileUploadArea) {
        // Click on upload area to trigger file input
        assignmentFileUploadArea.addEventListener('click', () => {
            assignmentFileInput.click();
        });

        // Handle file selection
        assignmentFileInput.addEventListener('change', function () {
            if (this.files && this.files[0]) {
                const file = this.files[0];

                // Check file size (5MBmax)
                if (file.size > 5 * 1024 * 1024) {
                    showNotification('File size must not exceed 5MB', 'error');
                    this.value = '';
                    return;
                }

                // Check file type
                if (file.type !== 'application/pdf') {
                    showNotification('Only PDF files are allowed', 'error');
                    this.value = '';
                    return;
                }

                // Display selected file
                assignmentFileName.textContent = file.name;
                assignmentFileUploadArea.style.display = 'none';
                assignmentFileSelected.style.display = 'flex';
            }
        });

        // Remove file button
        if (removeAssignmentFile) {
            removeAssignmentFile.addEventListener('click', function () {
                assignmentFileInput.value = '';
                assignmentFileUploadArea.style.display = 'flex';
                assignmentFileSelected.style.display = 'none';
            });
        }
    }

    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });
}

// ===== Section Navigation =====
function switchSection(sectionName) {
    // Update nav items
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        if (item.getAttribute('data-section') === sectionName) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Update content sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        if (section.id === `${sectionName}-section`) {
            section.classList.add('active');
        } else {
            section.classList.remove('active');
        }
    });

    // Update page title
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) {
        const titles = {
            'assignments': 'Assignments',
            'labrecords': 'Lab Records',
            'questions': 'Important Questions',
            'updates': 'Updates',
            'reports': 'Reports',
            'registration': 'Student Registration',
            'settings': 'Settings'
        };
        pageTitle.textContent = titles[sectionName] || sectionName;
    }

    // Close mobile menu
    const sidebar = document.getElementById('sidebar');
    if (window.innerWidth <= 1024) {
        sidebar.classList.remove('active');
    }
}

// ===== Load All Data =====
async function loadAllData() {
    await Promise.all([
        loadAssignments(),
        loadLabRecords(),
        loadUpdates(),
        loadQuestions(),
        loadReports()
    ]);
}

// ===== Load Reports =====
async function loadReports() {
    try {
        const response = await fetch('/api/teacher/submissions');
        const data = await response.json();

        if (data.success) {
            const submissions = data.submissions || [];
            renderReports(submissions);
            updateStats(submissions);
        }
    } catch (error) {
        console.error('Error loading reports:', error);
    }
}

function renderReports(submissions) {
    const tbody = document.getElementById('reportsTableBody');
    if (!tbody) return;

    if (submissions.length > 0) {
        tbody.innerHTML = submissions.map(sub => `
            <tr>
                <td>${escapeHtml(sub.studentUsername)}</td>
                <td>${escapeHtml(sub.studentRollNo)}</td>
                <td style="text-transform: capitalize;">${escapeHtml(sub.type)}</td>
                <td>${escapeHtml(sub.fileName)}</td>
                <td>${formatDate(sub.submittedAt)}</td>
                <td>
                    <a href="/api/submissions/${sub.id}/download" class="btn-download">Download</a>
                </td>
            </tr>
        `).join('');
    } else {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: var(--text-secondary);">
                    No submissions found.
                </td>
            </tr>
        `;
    }
}

function updateStats(submissions) {
    const totalAssignments = submissions.filter(s => s.type === 'assignment').length;
    const totalLabRecords = submissions.filter(s => s.type === 'labrecord').length;

    const assignCountEl = document.getElementById('totalAssignmentsCount');
    const labCountEl = document.getElementById('totalLabRecordsCount');

    if (assignCountEl) assignCountEl.textContent = totalAssignments;
    if (labCountEl) labCountEl.textContent = totalLabRecords;
}

// ===== Load Assignments =====
async function loadAssignments() {
    try {
        const response = await fetch('/api/teacher/assignments');
        const data = await response.json();

        if (data.success) {
            assignments = data.assignments || [];
            renderAssignments();
        }
    } catch (error) {
        console.error('Error loading assignments:', error);
    }
}

function renderAssignments() {
    const grid = document.getElementById('assignmentsGrid');
    if (!grid) return;

    if (assignments.length > 0) {
        grid.innerHTML = assignments.map(assignment => `
            <div class="assignment-card">
                <div class="assignment-header">
                    <div>
                        <h3 class="assignment-title">${escapeHtml(assignment.title)}</h3>
                    </div>
                    <span class="assignment-badge ${assignment.status || 'pending'}">
                        ${assignment.status || 'Active'}
                    </span>
                </div>
                <p class="assignment-description">${escapeHtml(assignment.description)}</p>
                <div class="assignment-footer">
                    <span class="assignment-date">
                        Due: ${formatDate(assignment.dueDate)}
                    </span>
                </div>
                <div class="card-actions">
                    <button class="btn-edit" onclick="editAssignment(${assignment.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteAssignment(${assignment.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } else {
        grid.innerHTML = `
            <div class="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                </svg>
                <h3>No Assignments Yet</h3>
                <p>Click "Add Assignment" to create your first assignment.</p>
            </div>
        `;
    }
}

// ===== Load Lab Records =====
async function loadLabRecords() {
    try {
        const response = await fetch('/api/teacher/labrecords');
        const data = await response.json();

        if (data.success) {
            labrecords = data.labrecords || [];
            renderLabRecords();
        }
    } catch (error) {
        console.error('Error loading lab records:', error);
    }
}

function renderLabRecords() {
    const grid = document.getElementById('labrecordsGrid');
    if (!grid) return;

    if (labrecords.length > 0) {
        grid.innerHTML = labrecords.map(record => `
            <div class="labrecord-card">
                <h3 class="labrecord-title">${escapeHtml(record.title)}</h3>
                <p class="labrecord-info">
                    <strong>Experiment:</strong> ${escapeHtml(record.experiment)}
                </p>
                <p class="labrecord-info">
                    <strong>Date:</strong> ${formatDate(record.date)}
                </p>
                <p class="labrecord-info">
                    <strong>Status:</strong> ${escapeHtml(record.status)}
                </p>
                <div class="card-actions">
                    <button class="btn-edit" onclick="editLabRecord(${record.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteLabRecord(${record.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } else {
        grid.innerHTML = `
            <div class="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                </svg>
                <h3>No Lab Records Yet</h3>
                <p>Click "Add Lab Record" to create your first lab record.</p>
            </div>
        `;
    }
}

// ===== Load Updates =====
async function loadUpdates() {
    try {
        const response = await fetch('/api/teacher/updates');
        const data = await response.json();

        if (data.success) {
            updates = data.updates || [];
            renderUpdates();
        }
    } catch (error) {
        console.error('Error loading updates:', error);
    }
}

function renderUpdates() {
    const list = document.getElementById('updatesList');
    if (!list) return;

    if (updates.length > 0) {
        list.innerHTML = updates.map(update => `
            <div class="update-card">
                <div class="update-header">
                    <div class="update-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                    </div>
                    <div>
                        <h3 class="update-title">${escapeHtml(update.title)}</h3>
                        <p class="update-date">${formatDate(update.date)}</p>
                    </div>
                </div>
                <p class="update-content">${escapeHtml(update.content)}</p>
                <div class="card-actions">
                    <button class="btn-delete" onclick="deleteUpdate(${update.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } else {
        list.innerHTML = `
            <div class="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <h3>No Updates Yet</h3>
                <p>Click "Add Update" to post your first update.</p>
            </div>
        `;
    }
}

// ===== Load Questions =====
async function loadQuestions() {
    try {
        const response = await fetch('/api/teacher/questions');
        const data = await response.json();

        if (data.success) {
            questions = data.questions || [];
            renderQuestions();
        }
    } catch (error) {
        console.error('Error loading questions:', error);
    }
}

function renderQuestions() {
    const list = document.getElementById('questionsList');
    if (!list) return;

    if (questions.length > 0) {
        list.innerHTML = questions.map(question => `
            <div class="question-card">
                <span class="question-subject">${escapeHtml(question.subject)}</span>
                <p class="question-text">${escapeHtml(question.question)}</p>
                <p class="question-topic">Topic: ${escapeHtml(question.topic)}</p>
                <div class="card-actions">
                    <button class="btn-delete" onclick="deleteQuestion(${question.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } else {
        list.innerHTML = `
            <div class="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
                <h3>No Questions Yet</h3>
                <p>Click "Add Question" to add your first important question.</p>
            </div>
        `;
    }
}

// ===== Modal Functions =====
function openAssignmentModal(assignmentId = null) {
    const modal = document.getElementById('assignmentModal');
    const form = document.getElementById('assignmentForm');
    form.reset();

    if (assignmentId) {
        const assignment = assignments.find(a => a.id === assignmentId);
        if (assignment) {
            document.getElementById('assignmentTitle').value = assignment.title;
            document.getElementById('assignmentDescription').value = assignment.description;
            document.getElementById('assignmentDueDate').value = assignment.dueDate;
            form.dataset.editId = assignmentId;
        }
    } else {
        delete form.dataset.editId;
    }

    modal.classList.add('active');
}

function closeAssignmentModal() {
    document.getElementById('assignmentModal').classList.remove('active');
}

function openLabRecordModal(recordId = null) {
    const modal = document.getElementById('labRecordModal');
    const form = document.getElementById('labRecordForm');
    form.reset();

    if (recordId) {
        const record = labrecords.find(r => r.id === recordId);
        if (record) {
            document.getElementById('labRecordTitle').value = record.title;
            document.getElementById('labRecordExperiment').value = record.experiment;
            document.getElementById('labRecordDate').value = record.date;
            document.getElementById('labRecordStatus').value = record.status;
            form.dataset.editId = recordId;
        }
    } else {
        delete form.dataset.editId;
    }

    modal.classList.add('active');
}

function closeLabRecordModal() {
    document.getElementById('labRecordModal').classList.remove('active');
}

function openUpdateModal() {
    const modal = document.getElementById('updateModal');
    document.getElementById('updateForm').reset();
    modal.classList.add('active');
}

function closeUpdateModal() {
    document.getElementById('updateModal').classList.remove('active');
}

function openQuestionModal() {
    const modal = document.getElementById('questionModal');
    document.getElementById('questionForm').reset();
    modal.classList.add('active');
}

function closeQuestionModal() {
    document.getElementById('questionModal').classList.remove('active');
}

// ===== Form Handlers =====
async function handleAssignmentSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const fileInput = document.getElementById('assignmentFile');
    const file = fileInput.files[0];

    // Validate file size (5MB = 5 * 1024 * 1024 bytes)
    if (file && file.size > 5 * 1024 * 1024) {
        showMessage('assignmentMessage', 'File size must not exceed 5MB', 'error');
        return;
    }

    // Validate file type
    if (file && file.type !== 'application/pdf') {
        showMessage('assignmentMessage', 'Only PDF files are allowed', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('title', document.getElementById('assignmentTitle').value);
    formData.append('description', document.getElementById('assignmentDescription').value);
    formData.append('dueDate', document.getElementById('assignmentDueDate').value);
    formData.append('status', 'pending');
    formData.append('subjectId', 1); // Default subject ID, you can modify this
    formData.append('uploadType', 'assignments');

    if (file) {
        formData.append('file', file);
    }

    const editId = form.dataset.editId;
    const url = editId ? `/api/teacher/assignments/${editId}` : '/api/teacher/assignments';
    const method = editId ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method,
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            closeAssignmentModal();
            await loadAssignments();
            showNotification('Assignment saved successfully!', 'success');
        } else {
            showMessage('assignmentMessage', data.message || 'Failed to save assignment', 'error');
        }
    } catch (error) {
        console.error('Error saving assignment:', error);
        showMessage('assignmentMessage', 'An error occurred', 'error');
    }
}

async function handleLabRecordSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const fileInput = document.getElementById('labRecordFile');
    const file = fileInput.files[0];

    // Validate file size
    if (file && file.size > 5 * 1024 * 1024) {
        showMessage('labRecordMessage', 'File size must not exceed 5MB', 'error');
        return;
    }

    // Validate file type
    if (file && file.type !== 'application/pdf') {
        showMessage('labRecordMessage', 'Only PDF files are allowed', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('title', document.getElementById('labRecordTitle').value);
    formData.append('experiment', document.getElementById('labRecordExperiment').value);
    formData.append('date', document.getElementById('labRecordDate').value);
    formData.append('status', document.getElementById('labRecordStatus').value);
    formData.append('uploadType', 'labrecords');

    if (file) {
        formData.append('file', file);
    }

    const editId = form.dataset.editId;
    const url = editId ? `/api/teacher/labrecords/${editId}` : '/api/teacher/labrecords';
    const method = editId ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method,
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            closeLabRecordModal();
            await loadLabRecords();
            showNotification('Lab record saved successfully!', 'success');
        } else {
            showMessage('labRecordMessage', data.message || 'Failed to save lab record', 'error');
        }
    } catch (error) {
        console.error('Error saving lab record:', error);
        showMessage('labRecordMessage', 'An error occurred', 'error');
    }
}

async function handleUpdateSubmit(e) {
    e.preventDefault();

    const formData = {
        title: document.getElementById('updateTitle').value,
        content: document.getElementById('updateContent').value,
        date: new Date().toISOString().split('T')[0]
    };

    try {
        const response = await fetch('/api/teacher/updates', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (data.success) {
            closeUpdateModal();
            await loadUpdates();
            showNotification('Update posted successfully!', 'success');
        } else {
            showMessage('updateMessage', data.message || 'Failed to post update', 'error');
        }
    } catch (error) {
        console.error('Error posting update:', error);
        showMessage('updateMessage', 'An error occurred', 'error');
    }
}

async function handleQuestionSubmit(e) {
    e.preventDefault();

    const formData = {
        subject: document.getElementById('questionSubject').value,
        question: document.getElementById('questionText').value,
        topic: document.getElementById('questionTopic').value
    };

    try {
        const response = await fetch('/api/teacher/questions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (data.success) {
            closeQuestionModal();
            await loadQuestions();
            showNotification('Question added successfully!', 'success');
        } else {
            showMessage('questionMessage', data.message || 'Failed to add question', 'error');
        }
    } catch (error) {
        console.error('Error adding question:', error);
        showMessage('questionMessage', 'An error occurred', 'error');
    }
}

async function handleRegistrationSubmit(e) {
    e.preventDefault();

    const name = document.getElementById('regName').value.trim();
    const rollno = document.getElementById('regRollNo').value.trim();
    const password = document.getElementById('regPassword').value;

    // Validation
    if (!name || !rollno || !password) {
        showMessage('registrationMessage', 'All fields are required', 'error');
        return;
    }

    if (name.length < 2) {
        showMessage('registrationMessage', 'Name must be at least 2 characters long', 'error');
        return;
    }

    if (rollno.length < 3) {
        showMessage('registrationMessage', 'Roll number must be at least 3 characters long', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage('registrationMessage', 'Password must be at least 6 characters long', 'error');
        return;
    }

    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, rollno, password })
        });

        const data = await response.json();

        if (data.success) {
            document.getElementById('registrationForm').reset();
            showNotification('Student registered successfully!', 'success');
        } else {
            showMessage('registrationMessage', data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showMessage('registrationMessage', 'An error occurred. Please try again.', 'error');
    }
}

// ===== Edit/Delete Functions =====
function editAssignment(id) {
    openAssignmentModal(id);
}

async function deleteAssignment(id) {
    if (!confirm('Are you sure you want to delete this assignment?')) return;

    try {
        const response = await fetch(`/api/teacher/assignments/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            await loadAssignments();
            showNotification('Assignment deleted successfully!', 'success');
        }
    } catch (error) {
        console.error('Error deleting assignment:', error);
    }
}

function editLabRecord(id) {
    openLabRecordModal(id);
}

async function deleteLabRecord(id) {
    if (!confirm('Are you sure you want to delete this lab record?')) return;

    try {
        const response = await fetch(`/api/teacher/labrecords/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            await loadLabRecords();
            showNotification('Lab record deleted successfully!', 'success');
        }
    } catch (error) {
        console.error('Error deleting lab record:', error);
    }
}

async function deleteUpdate(id) {
    if (!confirm('Are you sure you want to delete this update?')) return;

    try {
        const response = await fetch(`/api/teacher/updates/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            await loadUpdates();
            showNotification('Update deleted successfully!', 'success');
        }
    } catch (error) {
        console.error('Error deleting update:', error);
    }
}

async function deleteQuestion(id) {
    if (!confirm('Are you sure you want to delete this question?')) return;

    try {
        const response = await fetch(`/api/teacher/questions/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            await loadQuestions();
            showNotification('Question deleted successfully!', 'success');
        }
    } catch (error) {
        console.error('Error deleting question:', error);
    }
}

// ===== Logout =====
async function handleLogout() {
    try {
        const response = await fetch('/api/logout', {
            method: 'POST'
        });

        const data = await response.json();

        if (data.success) {
            window.location.href = '/Home.html';
        }
    } catch (error) {
        console.error('Error logging out:', error);
        window.location.href = '/Home.html';
    }
}

// ===== Utility Functions =====
function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    if (!element) return;

    element.textContent = message;
    element.className = `message ${type}`;

    setTimeout(() => {
        element.className = 'message';
    }, 5000);
}

function showNotification(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    // Icon based on type
    let icon = '';
    if (type === 'success') {
        icon = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    } else if (type === 'error') {
        icon = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
    } else {
        icon = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
    }

    toast.innerHTML = `${icon}<span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// ===== Theme Management =====
function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    updateThemeButtons();
}

function updateThemeButtons() {
    const themeOptions = document.querySelectorAll('.theme-option');
    themeOptions.forEach(option => {
        if (option.getAttribute('data-theme') === currentTheme) {
            option.classList.add('active');
        } else {
            option.classList.remove('active');
        }
    });
}

// ===== Password Change =====
async function handlePasswordChange(e) {
    e.preventDefault();

    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validation
    if (newPassword !== confirmPassword) {
        showNotification('New passwords do not match', 'error');
        return;
    }

    if (newPassword.length < 5) {
        showNotification('Password must be at least 5 characters', 'error');
        return;
    }

    try {
        const response = await fetch('/api/change-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                currentPassword,
                newPassword
            })
        });

        const data = await response.json();

        if (data.success) {
            showNotification('Password changed successfully!', 'success');
            document.getElementById('passwordForm').reset();
        } else {
            showNotification(data.message || 'Failed to change password', 'error');
        }
    } catch (error) {
        console.error('Error changing password:', error);
        showNotification('An error occurred. Please try again.', 'error');
    }
}

// ===== Handle window resize =====
window.addEventListener('resize', () => {
    const sidebar = document.getElementById('sidebar');
    if (window.innerWidth > 1024) {
        sidebar.classList.remove('active');
    }
});
