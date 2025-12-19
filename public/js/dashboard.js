/**
 * Dashboard Module
 * Handles dashboard functionality and charts
 */

let dashboardCharts = {
    dailyTrend: null,
    department: null,
    status: null,
};

/**
 * Load dashboard data
 */
async function loadDashboardData() {
    try {
        const data = await fetchAPI('/analytics/dashboard');
        const summary = data.data.summary;

        // Update summary cards
        document.getElementById('total-patients-today').textContent = summary.total_patients_today;
        document.getElementById('total-appointments-today').textContent = summary.total_appointments_today;
        document.getElementById('active-doctors').textContent = summary.active_doctors;
        document.getElementById('pending-appointments').textContent = summary.pending_appointments;

        // Initialize/update charts
        initializeDashboardCharts(data.data);

    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

/**
 * Initialize dashboard charts
 */
function initializeDashboardCharts(data) {
    // Daily Trend Chart
    const dailyCtx = document.getElementById('daily-trend-chart').getContext('2d');
    const dailyData = data.daily_trend;

    if (dashboardCharts.dailyTrend) {
        dashboardCharts.dailyTrend.destroy();
    }

    dashboardCharts.dailyTrend = new Chart(dailyCtx, {
        type: 'line',
        data: {
            labels: dailyData.map(item => item._id),
            datasets: [{
                label: 'Daily OPD Count',
                data: dailyData.map(item => item.count),
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#3b82f6',
                pointBorderColor: '#1e40af',
                pointBorderWidth: 2,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: '#f1f5f9' },
                },
            },
            scales: {
                y: {
                    ticks: { color: '#cbd5e1' },
                    grid: { color: 'rgba(100, 116, 139, 0.2)' },
                },
                x: {
                    ticks: { color: '#cbd5e1' },
                    grid: { color: 'rgba(100, 116, 139, 0.2)' },
                },
            },
        },
    });

    // Department Chart
    const deptCtx = document.getElementById('department-chart').getContext('2d');
    const deptData = data.department_appointments;

    if (dashboardCharts.department) {
        dashboardCharts.department.destroy();
    }

    dashboardCharts.department = new Chart(deptCtx, {
        type: 'bar',
        data: {
            labels: deptData.map(item => item._id || 'Unknown'),
            datasets: [{
                label: 'Appointments',
                data: deptData.map(item => item.count),
                backgroundColor: [
                    'rgba(59, 130, 246, 0.7)',
                    'rgba(16, 185, 129, 0.7)',
                    'rgba(245, 158, 11, 0.7)',
                    'rgba(239, 68, 68, 0.7)',
                    'rgba(139, 92, 246, 0.7)',
                    'rgba(59, 130, 246, 0.7)',
                ],
                borderColor: [
                    '#3b82f6',
                    '#10b981',
                    '#f59e0b',
                    '#ef4444',
                    '#8b5cf6',
                    '#3b82f6',
                ],
                borderWidth: 1,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: '#f1f5f9' },
                },
            },
            scales: {
                y: {
                    ticks: { color: '#cbd5e1' },
                    grid: { color: 'rgba(100, 116, 139, 0.2)' },
                },
                x: {
                    ticks: { color: '#cbd5e1' },
                    grid: { color: 'rgba(100, 116, 139, 0.2)' },
                },
            },
        },
    });

    // Status Distribution Chart
    const statusCtx = document.getElementById('status-chart').getContext('2d');
    const statusData = data.status_distribution;

    if (dashboardCharts.status) {
        dashboardCharts.status.destroy();
    }

    dashboardCharts.status = new Chart(statusCtx, {
        type: 'doughnut',
        data: {
            labels: statusData.map(item => item._id),
            datasets: [{
                data: statusData.map(item => item.count),
                backgroundColor: [
                    'rgba(245, 158, 11, 0.7)',    // Pending
                    'rgba(16, 185, 129, 0.7)',    // Completed
                    'rgba(239, 68, 68, 0.7)',     // Cancelled
                    'rgba(107, 114, 128, 0.7)',   // No-show
                ],
                borderColor: [
                    '#f59e0b',
                    '#10b981',
                    '#ef4444',
                    '#6b7280',
                ],
                borderWidth: 2,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: '#f1f5f9' },
                    position: 'bottom',
                },
            },
        },
    });
}

console.log('✓ Dashboard module loaded');
