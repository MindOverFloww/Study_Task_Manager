// ===================================
// INITIALIZATION
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    setupTheme();
    setupButtonListeners();
    setupAnimations();
    setupParallaxEffect();
    setupKeyboardNavigation();
    createParticles();
    console.log('StudyTask Home Page Initialized ✨');
}

// ===================================
// THEME HANDLING
// ===================================
function setupTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const html = document.documentElement;

    // Check for saved theme or default to dark
    const savedTheme = localStorage.getItem('theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);

            // Animate toggle button
            themeToggle.style.transform = 'scale(0.9)';
            setTimeout(() => {
                themeToggle.style.transform = 'scale(1)';
            }, 200);
        });
    }
}

// ===================================
// BUTTON EVENT LISTENERS
// ===================================
function setupButtonListeners() {
    const studentLoginBtn = document.getElementById('studentLoginBtn');
    const teacherLoginBtn = document.getElementById('teacherLoginBtn');

    if (studentLoginBtn) {
        studentLoginBtn.addEventListener('click', handleStudentLogin);
        studentLoginBtn.addEventListener('mouseenter', (e) => createRipple(e, 'student'));
    }

    if (teacherLoginBtn) {
        teacherLoginBtn.addEventListener('click', handleTeacherLogin);
        teacherLoginBtn.addEventListener('mouseenter', (e) => createRipple(e, 'teacher'));
    }
}

function handleStudentLogin(e) {
    if (e) e.preventDefault();
    console.log('Student Login clicked');

    // Add click animation
    const btn = document.getElementById('studentLoginBtn');
    animateButtonClick(btn);

    // Show notification
    showNotification('Redirecting to Student Login...', 'student');

    // Redirect after animation (you can change this URL)
    setTimeout(() => {
        window.location.href = 'StudentLogin.html';
        console.log('Redirect to: StudentLogin.html');
    }, 800);
}

function handleTeacherLogin(e) {
    if (e) e.preventDefault();
    console.log('Teacher Login clicked');

    // Add click animation
    const btn = document.getElementById('teacherLoginBtn');
    animateButtonClick(btn);

    // Show notification
    showNotification('Redirecting to Teacher Login...', 'teacher');

    // Redirect after animation (you can change this URL)
    setTimeout(() => {
        window.location.href = 'TeacherLogin.html';
        console.log('Redirect to: TeacherLogin.html');
    }, 800);
}

// ===================================
// ANIMATIONS
// ===================================
function setupAnimations() {
    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe feature items
    const featureItems = document.querySelectorAll('.feature-item');
    featureItems.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        item.style.transition = `all 0.6s ease ${index * 0.1}s`;
        observer.observe(item);
    });
}

function animateButtonClick(button) {
    button.style.transform = 'scale(0.95)';
    setTimeout(() => {
        button.style.transform = '';
    }, 200);
}

function createRipple(event, type) {
    const button = event.currentTarget;
    const ripple = document.createElement('span');

    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;

    ripple.style.width = ripple.style.height = `${diameter}px`;
    ripple.style.left = `${event.clientX - button.offsetLeft - radius}px`;
    ripple.style.top = `${event.clientY - button.offsetTop - radius}px`;
    ripple.classList.add('ripple');

    // Set color based on type
    const color = type === 'student'
        ? 'rgba(102, 126, 234, 0.4)'
        : 'rgba(245, 87, 108, 0.4)';

    ripple.style.cssText += `
        position: absolute;
        border-radius: 50%;
        background: ${color};
        transform: scale(0);
        animation: ripple-animation 0.6s ease-out;
        pointer-events: none;
    `;

    // Add ripple animation to CSS if not exists
    if (!document.querySelector('#ripple-style')) {
        const style = document.createElement('style');
        style.id = 'ripple-style';
        style.textContent = `
            @keyframes ripple-animation {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    const existingRipple = button.querySelector('.ripple');
    if (existingRipple) {
        existingRipple.remove();
    }

    button.appendChild(ripple);

    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// ===================================
// PARALLAX EFFECT
// ===================================
function setupParallaxEffect() {
    const illustration = document.getElementById('illustration');
    const logo = document.getElementById('logo');

    if (!illustration || !logo) return;

    document.addEventListener('mousemove', (e) => {
        const mouseX = e.clientX / window.innerWidth;
        const mouseY = e.clientY / window.innerHeight;

        // Parallax for illustration
        const moveX = (mouseX - 0.5) * 30;
        const moveY = (mouseY - 0.5) * 30;
        illustration.style.transform = `translate(${moveX}px, ${moveY}px)`;

        // Subtle parallax for logo
        const logoMoveX = (mouseX - 0.5) * 10;
        const logoMoveY = (mouseY - 0.5) * 10;
        logo.style.transform = `translate(${logoMoveX}px, ${logoMoveY}px)`;
    });
}

// ===================================
// PARTICLE EFFECTS
// ===================================
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    if (!particlesContainer) return;

    const particleCount = 30;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';

        // Random positioning
        const startX = Math.random() * 100;
        const startY = Math.random() * 100;
        const delay = Math.random() * 15;
        const duration = 15 + Math.random() * 10;

        particle.style.left = `${startX}%`;
        particle.style.top = `${startY}%`;
        particle.style.animationDelay = `${delay}s`;
        particle.style.animationDuration = `${duration}s`;

        // Random size variation
        const size = 2 + Math.random() * 4;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;

        particlesContainer.appendChild(particle);
    }
}

// ===================================
// NOTIFICATIONS
// ===================================
function showNotification(message, type) {
    // Remove existing notification if any
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;

    const gradient = type === 'student'
        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        : 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';

    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${gradient};
        color: white;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        font-weight: 500;
        z-index: 1000;
        animation: slideInRight 0.4s ease, slideOutRight 0.4s ease 2.6s;
        backdrop-filter: blur(10px);
    `;

    // Add animation styles if not exists
    if (!document.querySelector('#notification-style')) {
        const style = document.createElement('style');
        style.id = 'notification-style';
        style.textContent = `
            @keyframes slideInRight {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOutRight {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(400px);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// ===================================
// KEYBOARD NAVIGATION
// ===================================
function setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        // Press 'S' for Student Login
        if (e.key.toLowerCase() === 's' && !e.ctrlKey && !e.metaKey) {
            const studentBtn = document.getElementById('studentLoginBtn');
            if (studentBtn && document.activeElement.tagName !== 'INPUT') {
                studentBtn.click();
            }
        }

        // Press 'T' for Teacher Login
        if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey) {
            const teacherBtn = document.getElementById('teacherLoginBtn');
            if (teacherBtn && document.activeElement.tagName !== 'INPUT') {
                teacherBtn.click();
            }
        }
    });
}

// ===================================
// UTILITY FUNCTIONS
// ===================================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===================================
// PERFORMANCE MONITORING
// ===================================
window.addEventListener('load', () => {
    const loadTime = performance.now();
    console.log(`Page loaded in ${loadTime.toFixed(2)}ms`);
});

// ===================================
// ERROR HANDLING
// ===================================
window.addEventListener('error', (e) => {
    console.error('An error occurred:', e.error);
});

// ===================================
// EXPORT FOR TESTING
// ===================================
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        handleStudentLogin,
        handleTeacherLogin,
        showNotification
    };
}
