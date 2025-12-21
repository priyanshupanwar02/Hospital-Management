/**
 * Main Application Controller
 * Handles page navigation and global functions
 */

// Use relative API base so it works locally and on Render
const API_BASE = '/api';

// Store current page
let currentPage = 'dashboard';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Hospital OPD System Initialized');
    initializeApp();
    loadInitialData();
    setUpEventListeners();
});

/**
 * Initialize app
 */
function initializeApp() {
    // Set active page
    navigateTo('dashboard');
}

/**
 * Navigate to different pages
 */
function navigateTo(page) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
        p.classList.add('hidden');
    });

    // Show selected page
    const selectedPage = document.getElementById(`page-${page}`);
    if (selectedPage) {
        selectedPage.classList.add('active');
        selectedPage.classList.remove('hidden');
    }

    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[data-page="${page}"]`)?.classList.add('active');

    // Update page title
    const pageTitle = page.charAt(0).toUpperCase() + page.slice(1);
    document.getElementById('page-title').textContent = pageTitle;

    // Call page-specific load functions
    currentPage = page;

    switch(page) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'patients':
            loadPatientsData();
            break;
        case 'doctors':
            loadDoctorsData();
            break;
        case 'appointments':
            loadAppointmentsData();
            break;
        case 'analytics':
            loadAnalyticsData();
            break;
        case 'reports':
            // Reports don't need loading
            break;
    }
}

/**
 * Set up navigation event listeners
 */
function setUpEventListeners() {
    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            navigateTo(page);
        });
    });
}

/**
 * Load initial data
 */
async function loadInitialData() {
    try {
        // Check server health
        const response = await fetch(`${API_BASE}/health`);
        if (!response.ok) {
            showAlert('Server is not running. Please start the backend server.', 'error');
        }
    } catch (error) {
        showAlert('Cannot connect to server. Please check your internet connection or the Render deployment.', 'error');
    }
}

/**
 * Show alert message
 */
function showAlert(message, type = 'info', duration = 4000) {
    const container = document.getElementById('alerts-container');

    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    container.appendChild(alert);

    // Auto remove
    setTimeout(() => {
        alert.style.opacity = '0';
        setTimeout(() => alert.remove(), 300);
    }, duration);
}

/**
 * Format date
 */
function formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString('en-US');
}

/**
 * Format time
 */
function formatTime(time) {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const displayHours = h % 12 || 12;
    return `${displayHours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
}

/**
 * Format datetime
 */
function formatDateTime(dateStr, timeStr) {
    return `${formatDate(dateStr)} ${formatTime(timeStr)}`;
}

/**
 * Create action buttons
 */
function createActionButtons(id, type, editCallback, deleteCallback) {
    const div = document.createElement('div');
    div.style.display = 'flex';
    div.style.gap = '8px';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn-warning';
    editBtn.textContent = 'Edit';
    editBtn.style.padding = '6px 12px';
    editBtn.style.fontSize = '0.85em';
    editBtn.onclick = () => editCallback(id);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn-danger';
    deleteBtn.textContent = 'Delete';
    deleteBtn.style.padding = '6px 12px';
    deleteBtn.style.fontSize = '0.85em';
    deleteBtn.onclick = () => {
        if (confirm('Are you sure you want to delete this record?')) {
            deleteCallback(id);
        }
    };

    div.appendChild(editBtn);
    div.appendChild(deleteBtn);

    return div;
}

/**
 * Fetch data from API
 */
async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
            },
            ...options,
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || `HTTP Error: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        showAlert(error.message, 'error');
        throw error;
    }
}

/**
 * Export data to CSV
 */
function downloadCSV(filename, csvContent) {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    showAlert('File downloaded successfully', 'success');
}

/**
 * Export data to JSON
 */
function downloadJSON(filename, data) {
    const element = document.createElement('a');
    const jsonString = JSON.stringify(data, null, 2);
    element.setAttribute('href', 'data:text/json;charset=utf-8,' + encodeURIComponent(jsonString));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    showAlert('Backup downloaded successfully', 'success');
}

/**
 * Get status badge color
 */
function getStatusBadgeColor(status) {
    switch(status) {
        case 'Pending': return 'warning';
        case 'Completed': return 'success';
        case 'Cancelled': return 'danger';
        case 'No-show': return 'danger';
        default: return 'info';
    }
}

/**
 * Create status badge
 */
function createStatusBadge(status) {
    const span = document.createElement('span');
    span.textContent = status;
    span.style.padding = '4px 10px';
    span.style.borderRadius = '4px';
    span.style.fontSize = '0.85em';
    span.style.fontWeight = 'bold';

    const color = getStatusBadgeColor(status);
    switch(color) {
        case 'warning':
            span.style.background = 'rgba(245, 158, 11, 0.2)';
            span.style.color = '#fcd34d';
            break;
        case 'success':
            span.style.background = 'rgba(16, 185, 129, 0.2)';
            span.style.color = '#86efac';
            break;
        case 'danger':
            span.style.background = 'rgba(239, 68, 68, 0.2)';
            span.style.color = '#fca5a5';
            break;
        default:
            span.style.background = 'rgba(59, 130, 246, 0.2)';
            span.style.color = '#93c5fd';
    }

    return span;
}

console.log('✓ App loaded successfully');
