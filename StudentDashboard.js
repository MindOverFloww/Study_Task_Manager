// ===== Global State =====
let currentUser = null;
let currentTheme = localStorage.getItem('theme') || 'dark';
let subjects = [];
let currentSubject = null;

// ===== Initialize Dashboard =====
document.addEventListener('DOMContentLoaded', async () => {
    // Set initial theme
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeButtons();

    // Check authentication
    await checkAuth();

    // Initialize event listeners
    initializeEventListeners();

    // Load initial data
    await loadAllData();
});

// ===== Load All Data =====
async function loadAllData() {
    await Promise.all([
        loadAssignments(),
        loadLabRecords(),
        loadUpdates(),
        loadSubjects(),
        loadQuestions()
    ]);
}

// ===== Authentication =====
async function checkAuth() {
    try {
        const response = await fetch('/api/user');
        const data = await response.json();

        if (data.success && data.user) {
            currentUser = data.user;
            updateUserProfile();
        } else {
            // Redirect to login if not authenticated
            window.location.href = '/StudentLogin.html';
        }
    } catch (error) {
        console.error('Auth check failed:', error);
        window.location.href = '/StudentLogin.html';
    }
}

function updateUserProfile() {
    if (currentUser) {
        const userName = document.getElementById('userName');
        const userRole = document.getElementById('userRole');

        if (userName) {
            userName.textContent = currentUser.username || currentUser.name || 'Student';
        }
        if (userRole) {
            userRole.textContent = `Roll No: ${currentUser.rollno || 'N/A'}`;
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

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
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
            'subjects': 'Subjects',
            'updates': 'Updates',
            'questions': 'Important Questions',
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

// ===== Load Assignments =====
async function loadAssignments() {
    try {
        const response = await fetch('/api/assignments');
        const data = await response.json();

        const grid = document.getElementById('assignmentsGrid');
        if (!grid) return;

        if (data.success && data.assignments && data.assignments.length > 0) {
            grid.innerHTML = data.assignments.map(assignment => `
                <div class="assignment-card">
                    <div class="assignment-header">
                        <div>
                            <h3 class="assignment-title">${escapeHtml(assignment.title)}</h3>
                        </div>
                        <span class="assignment-badge ${assignment.status || 'pending'}">
                            ${assignment.status || 'Pending'}
                        </span>
                    </div>
                    <p class="assignment-description">${escapeHtml(assignment.description)}</p>
                    <div class="assignment-footer">
                        <span class="assignment-date">
                            Due: ${formatDate(assignment.dueDate)}
                        </span>
                        ${assignment.filePath ? `
                            <a href="/api/files/assignments/${assignment.filePath}" class="download-btn" download>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                    <polyline points="7 10 12 15 17 10"></polyline>
                                    <line x1="12" y1="15" x2="12" y2="3"></line>
                                </svg>
                                Download
                            </a>
                        ` : ''}
                        <button class="btn-primary" onclick="openSubmissionModal('assignment', ${assignment.id}, '${escapeHtml(assignment.title)}')" style="margin-left:auto; padding: 0.5rem 1rem; font-size: 0.875rem;">
                            Submit
                        </button>
                    </div>
                </div>
            `).join('');
        } else {
            grid.innerHTML = `
                <div class="empty-state">
                    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                    </svg>
                    <h3>No Assignments Yet</h3>
                    <p>Your assignments will appear here when teachers post them.</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading assignments:', error);
    }
}

// ===== Load Lab Records =====
async function loadLabRecords() {
    try {
        const response = await fetch('/api/labrecords');
        const data = await response.json();

        const grid = document.getElementById('labrecordsGrid');
        if (!grid) return;

        if (data.success && data.labrecords && data.labrecords.length > 0) {
            grid.innerHTML = data.labrecords.map(record => `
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
                    ${record.filePath ? `
                        <a href="/api/files/labrecords/${record.filePath}" class="download-btn" download style="margin-top:1rem; display:inline-flex; align-items:center; gap:0.5rem; text-decoration:none; color:var(--primary-color);">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                <polyline points="7 10 12 15 17 10"></polyline>
                                <line x1="12" y1="15" x2="12" y2="3"></line>
                            </svg>
                            Download Record
                        </a>
                    ` : ''}
                    <button class="btn-primary" onclick="openSubmissionModal('labrecord', ${record.id}, '${escapeHtml(record.title)}')" style="margin-top:1rem; width:100%;">
                        Submit Record
                    </button>
                </div>
            `).join('');
        } else {
            grid.innerHTML = `
                <div class="empty-state">
                    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                    </svg>
                    <h3>No Lab Records Yet</h3>
                    <p>Your lab records will appear here.</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading lab records:', error);
    }
}

// ===== Load Updates =====
async function loadUpdates() {
    try {
        const response = await fetch('/api/updates');
        const data = await response.json();

        const list = document.getElementById('updatesList');
        if (!list) return;

        if (data.success && data.updates && data.updates.length > 0) {
            list.innerHTML = data.updates.map(update => `
                <div class="update-card">
                    <div class="update-header">
                        <div class="update-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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
                </div>
            `).join('');
        } else {
            list.innerHTML = `
                <div class="empty-state">
                    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    <h3>No Updates Yet</h3>
                    <p>Important announcements will appear here.</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading updates:', error);
    }
}

// ===== Load Important Questions =====
async function loadQuestions() {
    try {
        const response = await fetch('/api/questions');
        const data = await response.json();

        const list = document.getElementById('questionsList');
        if (!list) return;

        if (data.success && data.questions && data.questions.length > 0) {
            list.innerHTML = data.questions.map(question => `
                <div class="update-card">
                    <div class="update-header">
                        <div class="update-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="12" cy="12" r="10"></circle>
                                <line x1="12" y1="16" x2="12" y2="12"></line>
                                <line x1="12" y1="8" x2="12.01" y2="8"></line>
                            </svg>
                        </div>
                        <div>
                            <h3 class="update-title">${escapeHtml(question.subject)}</h3>
                            <p class="update-date">${escapeHtml(question.topic)}</p>
                        </div>
                    </div>
                    <p class="update-content">${escapeHtml(question.question)}</p>
                </div>
            `).join('');
        } else {
            list.innerHTML = `
                <div class="empty-state">
                    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="16" x2="12" y2="12"></line>
                        <line x1="12" y1="8" x2="12.01" y2="8"></line>
                    </svg>
                    <h3>No Questions Yet</h3>
                    <p>Important questions will appear here.</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading questions:', error);
    }
}

// ===== Password Change =====
async function handlePasswordChange(e) {
    e.preventDefault();

    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const messageDiv = document.getElementById('passwordMessage');

    // Validation
    if (newPassword !== confirmPassword) {
        showMessage(messageDiv, 'New passwords do not match', 'error');
        return;
    }

    if (newPassword.length < 6) {
        showMessage(messageDiv, 'Password must be at least 6 characters', 'error');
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
            showMessage(messageDiv, 'Password changed successfully!', 'success');
            document.getElementById('passwordForm').reset();
        } else {
            showMessage(messageDiv, data.message || 'Failed to change password', 'error');
        }
    } catch (error) {
        console.error('Error changing password:', error);
        showMessage(messageDiv, 'An error occurred. Please try again.', 'error');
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
        } else {
            alert('Logout failed. Please try again.');
        }
    } catch (error) {
        console.error('Error logging out:', error);
        // Redirect anyway
        window.location.href = '/Home.html';
    }
}

// ===== Utility Functions =====
function showMessage(element, message, type) {
    if (!element) return;

    element.textContent = message;
    element.className = `message ${type}`;

    setTimeout(() => {
        element.className = 'message';
    }, 5000);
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

// ===== Handle window resize =====
window.addEventListener('resize', () => {
    const sidebar = document.getElementById('sidebar');
    if (window.innerWidth > 1024) {
        sidebar.classList.remove('active');
    }
});
// Subjects JavaScript Extension for StudentDashboard.js
// Add this to the end of Student Dashboard.js

// ===== Subjects Functionality =====
async function loadSubjects() {
    try {
        const response = await fetch('/api/subjects');
        const data = await response.json();

        if (data.success && data.subjects) {
            subjects = data.subjects;
            renderSubjects();
        }
    } catch (error) {
        console.error('Error loading subjects:', error);
    }
}

function renderSubjects() {
    const grid = document.getElementById('subjectsGrid');
    if (!grid) return;

    if (subjects.length > 0) {
        grid.innerHTML = subjects.map(subject => `
            <div class="subject-card" onclick="openSubjectDetail(${subject.id})">
                <div class="subject-icon">
                    ${getSubjectIcon(subject.icon)}
                </div>
                <h3 class="subject-name">${escapeHtml(subject.name)}</h3>
                <p class="subject-code">${escapeHtml(subject.code)}</p>
                <p class="subject-description">${escapeHtml(subject.description)}</p>
            </div>
        `).join('');
    }
}

function getSubjectIcon(iconName) {
    const icons = {
        calculator: '🧮',
        atom: '⚛️',
        flask: '⚗️',
        code: '💻',
        book: '📚',
        microscope: '🔬'
    };
    return icons[iconName] || '📖';
}

async function openSubjectDetail(subjectId) {
    currentSubject = subjects.find(s => s.id === subjectId);
    if (!currentSubject) return;

    document.getElementById('subjectModalTitle').textContent = currentSubject.name;
    document.getElementById('subjectModal').classList.add('active');

    // Load subject-specific data
    await loadSubjectAssignments(subjectId);
    await loadSubjectLabRecords(subjectId);
    await loadSubjectUpdates(subjectId);
}

async function loadSubjectAssignments(subjectId) {
    try {
        const response = await fetch(`/api/subjects/${subjectId}/assignments`);
        const data = await response.json();

        const container = document.getElementById('subjectAssignments');
        if (data.success && data.assignments && data.assignments.length > 0) {
            container.innerHTML = data.assignments.map(assignment => `
                <div class="assignment-card" style="margin-bottom: 1rem;">
                    <div class="assignment-header">
                        <h3 class="assignment-title">${escapeHtml(assignment.title)}</h3>
                    </div>
                    <p class="assignment-description">${escapeHtml(assignment.description)}</p>
                    <div class="assignment-footer">
                        <span class="assignment-date">Due: ${formatDate(assignment.dueDate)}</span>
                        ${assignment.fileName ? `
                            <a href="/api/files/assignments/${assignment.filePath}" class="download-btn" download>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                    <polyline points="7 10 12 15 17 10"></polyline>
                                    <line x1="12" y1="15" x2="12" y2="3"></line>
                                </svg>
                                Download
                            </a>
                        ` : ''}
                    </div>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<div class="empty-state" style="padding:2rem;"><p>No assignments for this subject</p></div>';
        }
    } catch (error) {
        console.error('Error loading subject assignments:', error);
    }
}

async function loadSubjectLabRecords(subjectId) {
    try {
        const response = await fetch(`/api/subjects/${subjectId}/labrecords`);
        const data = await response.json();

        const container = document.getElementById('subjectLabRecords');
        if (data.success && data.labrecords && data.labrecords.length > 0) {
            container.innerHTML = data.labrecords.map(record => `
                <div class="labrecord-card" style="margin-bottom: 1rem;">
                    <h3 class="labrecord-title">${escapeHtml(record.title)}</h3>
                    <p class="labrecord-info"><strong>Experiment:</strong> ${escapeHtml(record.experiment)}</p>
                    <p class="labrecord-info"><strong>Date:</strong> ${formatDate(record.date)}</p>
                    <p class="labrecord-info"><strong>Status:</strong> ${escapeHtml(record.status)}</p>
                    ${record.fileName ? `
                        <a href="/api/files/labrecords/${record.filePath}" class="download-btn" download style="margin-top:1rem;">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                <polyline points="7 10 12 15 17 10"></polyline>
                                <line x1="12" y1="15" x2="12" y2="3"></line>
                            </svg>
                            Download
                        </a>
                    ` : ''}
                </div>
            `).join('');
        } else {
            container.innerHTML = '<div class="empty-state" style="padding:2rem;"><p>No lab records for this subject</p></div>';
        }
    } catch (error) {
        console.error('Error loading subject lab records:', error);
    }
}

async function loadSubjectUpdates(subjectId) {
    try {
        const response = await fetch(`/api/subjects/${subjectId}/updates`);
        const data = await response.json();

        const container = document.getElementById('subjectUpdates');
        if (data.success && data.updates && data.updates.length > 0) {
            container.innerHTML = data.updates.map(update => `
                <div class="update-card" style="margin-bottom: 1rem;">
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
                </div>
            `).join('');
        } else {
            container.innerHTML = '<div class="empty-state" style="padding:2rem;"><p>No updates for this subject</p></div>';
        }
    } catch (error) {
        console.error('Error loading subject updates:', error);
    }
}

// Tab switching in subject detail modal
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('tab-btn')) {
        const tabName = e.target.dataset.tab;

        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        document.getElementById(`tab-${tabName}`).classList.add('active');
    }
});

// Close subject modal
document.getElementById('closeSubjectModal')?.addEventListener('click', () => {
    document.getElementById('subjectModal').classList.remove('active');
});

// Open submission modal
function openSubmissionModal() {
    const modal = document.getElementById('submissionModal');
    const subjectSelect = document.getElementById('submissionSubject');

    // Populate subjects dropdown
    subjectSelect.innerHTML = '<option value="">Select subject...</option>' +
        subjects.map(s => `<option value="${s.id}">${s.name}</option>`).join('');

    modal.classList.add('active');
}

// Update switchSection to show/hide submit button
const originalSwitchSection = switchSection;
switchSection = function (sectionName) {
    originalSwitchSection(sectionName);

    const existingBtn = document.getElementById('submitAssignmentFloatingBtn');
    if (sectionName === 'subjects' && !existingBtn) {
        const btn = document.createElement('button');
        btn.id = 'submitAssignmentFloatingBtn';
        btn.className = 'submit-assignment-btn';
        btn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            Submit Assignment
        `;
        btn.onclick = openSubmissionModal;
        document.body.appendChild(btn);
    } else if (sectionName !== 'subjects' && existingBtn) {
        existingBtn.remove();
    }
};

// Subject change in submission form
document.getElementById('submissionSubject')?.addEventListener('change', async (e) => {
    const subjectId = parseInt(e.target.value);
    const assignmentSelect = document.getElementById('submissionAssignment');

    if (!subjectId) {
        assignmentSelect.innerHTML = '<option value="">Select assignment...</option>';
        return;
    }

    try {
        const response = await fetch(`/api/subjects/${subjectId}/assignments`);
        const data = await response.json();

        if (data.success && data.assignments) {
            assignmentSelect.innerHTML = '<option value="">Select assignment...</option>' +
                data.assignments.map(a => `<option value="${a.id}">${a.title}</option>`).join('');
        }
    } catch (error) {
        console.error('Error loading assignments:', error);
    }
});

// File upload handling
const fileInput = document.getElementById('submissionFile');
const fileUploadArea = document.getElementById('fileUploadArea');
const fileSelected = document.getElementById('fileSelected');
const fileName = document.getElementById('fileName');
const removeFileBtn = document.getElementById('removeFile');

fileInput?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        fileName.textContent = file.name;
        fileUploadArea.style.display = 'none';
        fileSelected.style.display = 'flex';
    }
});

removeFileBtn?.addEventListener('click', () => {
    fileInput.value = '';
    fileUploadArea.style.display = 'block';
    fileSelected.style.display = 'none';
});

// Submit assignment form
document.getElementById('submissionForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const messageDiv = document.getElementById('submissionMessage');

    try {
        const response = await fetch('/api/submissions', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            showMessage(messageDiv, 'Assignment submitted successfully!', 'success');
            setTimeout(() => {
                document.getElementById('submissionModal').classList.remove('active');
                e.target.reset();
                fileUploadArea.style.display = 'block';
                fileSelected.style.display = 'none';
            }, 2000);
        } else {
            showMessage(messageDiv, data.message || 'Failed to submit assignment', 'error');
        }
    } catch (error) {
        console.error('Error submitting assignment:', error);
        showMessage(messageDiv, 'An error occurred. Please try again.', 'error');
    }
});

// Close submission modal
document.getElementById('closeSubmissionModal')?.addEventListener('click', () => {
    document.getElementById('submissionModal').classList.remove('active');
});

document.getElementById('cancelSubmission')?.addEventListener('click', () => {
    document.getElementById('submissionModal').classList.remove('active');
});
