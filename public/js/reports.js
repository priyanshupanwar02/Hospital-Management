/**
 * Reports Module
 * Handles data export and backup functionality
 */

/**
 * Export appointments as CSV
 */
async function exportAppointmentsCSV() {
    try {
        const data = await fetchAPI('/appointments');
        const appointmentsList = data.data;

        if (appointmentsList.length === 0) {
            showAlert('No appointments to export', 'warning');
            return;
        }

        let csv = 'Patient,Doctor,Date,Time,Status,Notes\n';

        appointmentsList.forEach(appointment => {
            const patient = patients.find(p => p._id === appointment.patient_id.toString());
            const doctor = doctors.find(d => d._id === appointment.doctor_id.toString());

            const patientName = patient?.name || 'Unknown';
            const doctorName = doctor?.name || 'Unknown';
            const date = formatDate(appointment.date);
            const time = formatTime(appointment.time);
            const status = appointment.status;
            const notes = (appointment.notes || '').replace(/"/g, '""');

            csv += `"${patientName}","${doctorName}","${date}","${time}","${status}","${notes}"\n`;
        });

        downloadCSV('appointments.csv', csv);
    } catch (error) {
        console.error('Error exporting appointments:', error);
    }
}

/**
 * Generate monthly OPD report
 */
async function generateMonthlyReport() {
    const monthInput = document.getElementById('report-month').value;

    if (!monthInput) {
        showAlert('Please select a month', 'warning');
        return;
    }

    try {
        const [year, month] = monthInput.split('-');

        // Get all appointments
        const data = await fetchAPI('/appointments');
        const appointmentsList = data.data;

        // Filter by month
        const monthAppointments = appointmentsList.filter(apt => {
            const aptDate = new Date(apt.date);
            return aptDate.getFullYear() === parseInt(year) &&
                   aptDate.getMonth() === parseInt(month) - 1;
        });

        // Generate report
        const monthName = new Date(year, month - 1).toLocaleString('default', { month: 'long', year: 'numeric' });
        let report = `HOSPITAL OPD MANAGEMENT SYSTEM\n`;
        report += `Monthly Report: ${monthName}\n`;
        report += `Generated: ${new Date().toLocaleString()}\n`;
        report += `${'='.repeat(60)}\n\n`;

        // Summary
        report += `SUMMARY\n`;
        report += `-`.repeat(60) + '\n';
        report += `Total Appointments: ${monthAppointments.length}\n`;

        const statusCounts = {};
        monthAppointments.forEach(apt => {
            statusCounts[apt.status] = (statusCounts[apt.status] || 0) + 1;
        });

        Object.keys(statusCounts).forEach(status => {
            report += `${status}: ${statusCounts[status]}\n`;
        });

        report += `\n`;

        // Department-wise breakdown
        report += `DEPARTMENT BREAKDOWN\n`;
        report += `-`.repeat(60) + '\n';

        const departmentCounts = {};
        monthAppointments.forEach(apt => {
            const doctor = doctors.find(d => d._id === apt.doctor_id.toString());
            if (doctor) {
                departmentCounts[doctor.department] = (departmentCounts[doctor.department] || 0) + 1;
            }
        });

        Object.keys(departmentCounts).sort().forEach(dept => {
            report += `${dept}: ${departmentCounts[dept]} appointments\n`;
        });

        report += `\n`;

        // Detailed list
        report += `DETAILED APPOINTMENT LIST\n`;
        report += `-`.repeat(60) + '\n';

        monthAppointments.sort((a, b) => new Date(a.date) - new Date(b.date)).forEach(apt => {
            const patient = patients.find(p => p._id === apt.patient_id.toString());
            const doctor = doctors.find(d => d._id === apt.doctor_id.toString());

            report += `Date: ${formatDate(apt.date)} | Time: ${formatTime(apt.time)}\n`;
            report += `Patient: ${patient?.name || 'Unknown'} | Doctor: ${doctor?.name || 'Unknown'}\n`;
            report += `Status: ${apt.status}\n`;
            if (apt.notes) {
                report += `Notes: ${apt.notes}\n`;
            }
            report += '\n';
        });

        // Download
        const filename = `OPD_Report_${monthInput}.txt`;
        downloadTXT(filename, report);

    } catch (error) {
        console.error('Error generating report:', error);
    }
}

/**
 * Download text file
 */
function downloadTXT(filename, content) {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    showAlert('Report downloaded successfully', 'success');
}

/**
 * Backup all data
 */
async function backupData() {
    try {
        // Get all data
        const patientsData = await fetchAPI('/patients');
        const doctorsData = await fetchAPI('/doctors');
        const appointmentsData = await fetchAPI('/appointments');

        const backup = {
            timestamp: new Date().toISOString(),
            patients: patientsData.data,
            doctors: doctorsData.data,
            appointments: appointmentsData.data,
        };

        const filename = `Hospital_Backup_${new Date().toISOString().split('T')[0]}.json`;
        downloadJSON(filename, backup);

    } catch (error) {
        console.error('Error backing up data:', error);
    }
}

/**
 * Restore data from backup
 */
async function restoreData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const backup = JSON.parse(e.target.result);

            if (!backup.patients || !backup.doctors || !backup.appointments) {
                showAlert('Invalid backup file format', 'error');
                return;
            }

            // Confirm restore
            if (!confirm('This will replace all current data. Are you sure?')) {
                return;
            }

            // Restore patients
            for (const patient of backup.patients) {
                try {
                    // Check if patient exists
                    await fetchAPI(`/patients/${patient._id}`);
                    // Update if exists
                    await fetchAPI(`/patients/${patient._id}`, {
                        method: 'PUT',
                        body: JSON.stringify(patient),
                    });
                } catch {
                    // Create if doesn't exist
                    await fetchAPI('/patients', {
                        method: 'POST',
                        body: JSON.stringify(patient),
                    });
                }
            }

            // Restore doctors
            for (const doctor of backup.doctors) {
                try {
                    await fetchAPI(`/doctors/${doctor._id}`);
                    await fetchAPI(`/doctors/${doctor._id}`, {
                        method: 'PUT',
                        body: JSON.stringify(doctor),
                    });
                } catch {
                    await fetchAPI('/doctors', {
                        method: 'POST',
                        body: JSON.stringify(doctor),
                    });
                }
            }

            // Restore appointments
            for (const appointment of backup.appointments) {
                try {
                    await fetchAPI(`/appointments/${appointment._id}`);
                    await fetchAPI(`/appointments/${appointment._id}`, {
                        method: 'PUT',
                        body: JSON.stringify(appointment),
                    });
                } catch {
                    await fetchAPI('/appointments', {
                        method: 'POST',
                        body: JSON.stringify(appointment),
                    });
                }
            }

            showAlert('Data restored successfully', 'success');
            loadPatientsData();
            loadDoctorsData();
            loadAppointmentsData();

        } catch (error) {
            showAlert('Error restoring data: ' + error.message, 'error');
        }
    };

    reader.readAsText(file);
    event.target.value = ''; // Reset input
}

console.log('✓ Reports module loaded');
