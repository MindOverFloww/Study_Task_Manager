document.getElementById('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const rollno = document.getElementById('rollno').value;
    const password = document.getElementById('password').value;
    const messageDiv = document.getElementById('message');

    messageDiv.textContent = 'Logging in...';
    messageDiv.className = 'message';

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, rollno, password })
        });

        const data = await response.json();

        if (response.ok) {
            messageDiv.textContent = 'Login successful! Redirecting...';
            messageDiv.className = 'message success';
            // Redirect to dashboard after a short delay
            setTimeout(() => {
                window.location.href = '/StudentDashboard.html';
            }, 1000);
        } else {
            messageDiv.textContent = data.message || 'Login failed. Please check your credentials.';
            messageDiv.className = 'message error';
        }
    } catch (error) {
        console.error('Error:', error);
        messageDiv.textContent = 'An error occurred. Please try again later.';
        messageDiv.className = 'message error';
    }
});

// Toggle Password Visibility
const togglePassword = document.querySelector('#togglePassword');
const password = document.querySelector('#password');

if (togglePassword && password) {
    togglePassword.addEventListener('click', function () {
        const type = password.getAttribute('type') === 'password' ? 'text' : 'password';
        password.setAttribute('type', type);

        // Toggle eye icon style
        this.style.color = type === 'text' ? '#6366f1' : '#94a3b8';
    });
}
