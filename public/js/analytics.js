/**
 * Analytics Module
 */

let analyticsCharts = {
    monthlyTrend: null,
    peakHours: null,
};

/**
 * Load analytics data
 */
async function loadAnalyticsData() {
    try {
        const dashboardData = await fetchAPI('/analytics/dashboard');
        const trendData = await fetchAPI('/analytics/appointments-trend');
        const peakHoursData = await fetchAPI('/analytics/peak-hours');

        displayDoctorOpdLoad(dashboardData.data.doctor_opd_load);
        displayDepartmentPerformance(dashboardData.data.department_appointments);
        initializeMonthlyTrendChart(trendData.data);
        initializePeakHoursChart(peakHoursData.data);
        generateSmartInsights(dashboardData.data.summary);

    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

/**
 * Display doctor OPD load
 */
function displayDoctorOpdLoad(doctorOpdLoad) {
    const container = document.getElementById('doctor-opd-list');
    container.innerHTML = '';

    if (doctorOpdLoad.length === 0) {
        container.innerHTML = '<p>No data available</p>';
        return;
    }

    doctorOpdLoad.sort((a, b) => b.count - a.count).slice(0, 10).forEach(item => {
        const doctor = doctors.find(d => d._id === item._id.toString());
        if (doctor) {
            const div = document.createElement('div');
            div.className = 'list-item';
            div.innerHTML = `
                <span>${doctor.name}</span>
                <span class="list-item-value">${item.count} patients</span>
            `;
            container.appendChild(div);
        }
    });
}

/**
 * Display department performance
 */
function displayDepartmentPerformance(departmentAppointments) {
    const container = document.getElementById('department-perf-list');
    container.innerHTML = '';

    if (departmentAppointments.length === 0) {
        container.innerHTML = '<p>No data available</p>';
        return;
    }

    departmentAppointments.sort((a, b) => b.count - a.count).forEach(item => {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.innerHTML = `
            <span>${item._id || 'Unknown'}</span>
            <span class="list-item-value">${item.count} appointments</span>
        `;
        container.appendChild(div);
    });
}

/**
 * Initialize monthly trend chart
 */
function initializeMonthlyTrendChart(trendData) {
    const ctx = document.getElementById('monthly-trend-chart').getContext('2d');

    if (analyticsCharts.monthlyTrend) {
        analyticsCharts.monthlyTrend.destroy();
    }

    analyticsCharts.monthlyTrend = new Chart(ctx, {
        type: 'line',
        data: {
            labels: trendData.map(item => item._id),
            datasets: [{
                label: 'Monthly Appointments',
                data: trendData.map(item => item.count),
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#10b981',
                pointBorderColor: '#059669',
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
}

/**
 * Initialize peak hours chart
 */
function initializePeakHoursChart(peakHoursData) {
    const ctx = document.getElementById('peak-hours-chart').getContext('2d');

    if (analyticsCharts.peakHours) {
        analyticsCharts.peakHours.destroy();
    }

    // Sort by count descending and take top 10
    const topPeakHours = peakHoursData.sort((a, b) => b.count - a.count).slice(0, 10);

    analyticsCharts.peakHours = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topPeakHours.map(item => formatTime(item._id)),
            datasets: [{
                label: 'Appointments Count',
                data: topPeakHours.map(item => item.count),
                backgroundColor: 'rgba(139, 92, 246, 0.7)',
                borderColor: '#8b5cf6',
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
}

/**
 * Generate smart insights
 */
function generateSmartInsights(summary) {
    const container = document.getElementById('insights-container');
    container.innerHTML = '';

    // Create insight items
    const insights = [];

    // Alert 1: Doctor OPD limit check
    if (summary.pending_appointments > 20) {
        insights.push({
            type: 'warning',
            text: `⚠️ High pending appointments: ${summary.pending_appointments} appointments waiting. Consider scheduling more doctors.`,
        });
    }

    // Alert 2: Peak hours
    if (summary.total_appointments_today > 50) {
        insights.push({
            type: 'warning',
            text: `📊 Peak hour detected today with ${summary.total_appointments_today} appointments. Staffing recommended.`,
        });
    }

    // Alert 3: Active doctors
    if (summary.total_appointments_today > summary.active_doctors * 20) {
        insights.push({
            type: 'danger',
            text: `🚨 Alert: High patient load vs available doctors. Current ratio is critical.`,
        });
    }

    // Positive insight
    if (summary.pending_appointments < 5) {
        insights.push({
            type: 'success',
            text: `✓ Good news! All appointments are being processed. Very few pending requests.`,
        });
    }

    // Add insights to DOM
    if (insights.length === 0) {
        const insight = document.createElement('div');
        insight.className = 'insight-item';
        insight.textContent = '✓ All systems running smoothly. No alerts at this time.';
        container.appendChild(insight);
    } else {
        insights.forEach(insight => {
            const div = document.createElement('div');
            div.className = `insight-item ${insight.type === 'success' ? '' : insight.type}`;
            div.textContent = insight.text;
            container.appendChild(div);
        });
    }
}

console.log('✓ Analytics module loaded');
