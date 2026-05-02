const hostname = window.location.hostname || 'localhost';
const API_URL = `http://${hostname}:3000/api`;

// Utility functions
const showError = (message, elementId = 'errorMsg') => {
    const el = document.getElementById(elementId);
    if (el) {
        el.textContent = message;
        el.style.display = 'block';
        setTimeout(() => el.style.display = 'none', 5000);
    } else {
        alert(message);
    }
};

const showSuccess = (message, elementId = 'successMsg') => {
    const el = document.getElementById(elementId);
    if (el) {
        el.textContent = message;
        el.style.display = 'block';
        setTimeout(() => el.style.display = 'none', 5000);
    }
};

const fetchAPI = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Something went wrong');
        }

        return data;
    } catch (error) {
        throw error;
    }
};

const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
};

const checkAuthAndRedirect = (requireAuth = false) => {
    const token = localStorage.getItem('token');
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    if (requireAuth && !token) {
        window.location.href = 'login.html';
    } else if (!requireAuth && token && (currentPage === 'login.html' || currentPage === 'index.html' || currentPage === '')) {
        window.location.href = 'dashboard.html';
    }
};
