/**
 * Appointment Management Module
 */

let appointments = [];
let currentEditingAppointmentId = null;

/**
 * Load appointments data
 */
async function loadAppointmentsData() {
    try {
        // Ensure patients and doctors are loaded
        if (patients.length === 0) {
            const patientsData = await fetchAPI('/patients');
            patients = patientsData.data;
        }
        if (doctors.length === 0) {
            const doctorsData = await fetchAPI('/doctors');
            doctors = doctorsData.data;
        }

        // Load appointments
        const data = await fetchAPI('/appointments');
        appointments = data.data;

        // Populate patient and doctor selects
        populatePatientSelect();
        populateDoctorSelect();

        displayAppointments(appointments);
    } catch (error) {
        console.error('Error loading appointments:', error);
    }
}

/**
 * Display appointments in table
 */
function displayAppointments(appointmentsToDisplay) {
    const tbody = document.getElementById('appointments-tbody');
    tbody.innerHTML = '';

    appointmentsToDisplay.forEach(appointment => {
        const patient = patients.find(p => p._id === appointment.patient_id.toString());
        const doctor = doctors.find(d => d._id === appointment.doctor_id.toString());

        const row = document.createElement('tr');

        const statusCell = document.createElement('td');
        statusCell.appendChild(createStatusBadge(appointment.status));

        row.innerHTML = `
            <td>${patient?.name || 'Unknown'}</td>
            <td>${doctor?.name || 'Unknown'}</td>
            <td>${formatDate(appointment.date)}</td>
            <td>${formatTime(appointment.time)}</td>
        `;

        row.appendChild(statusCell);

        const actionsCell = document.createElement('td');
        actionsCell.appendChild(
            createActionButtons(
                appointment._id,
                'appointment',
                editAppointment,
                deleteAppointment
            )
        );
        row.appendChild(actionsCell);

        tbody.appendChild(row);
    });
}

/**
 * Populate patient select
 */
function populatePatientSelect() {
    const select = document.getElementById('appointment-patient');
    select.innerHTML = '<option value="">Select Patient</option>';

    patients.forEach(patient => {
        const option = document.createElement('option');
        option.value = patient._id;
        option.textContent = patient.name;
        select.appendChild(option);
    });
}

/**
 * Filter appointments
 */
function filterAppointments() {
    const status = document.getElementById('appointment-status-filter').value;
    const date = document.getElementById('appointment-date-filter').value;

    let filtered = appointments;

    if (status) {
        filtered = filtered.filter(a => a.status === status);
    }

    if (date) {
        filtered = filtered.filter(a => {
            const appointmentDate = new Date(a.date).toISOString().split('T')[0];
            return appointmentDate === date;
        });
    }

    displayAppointments(filtered);
}

/**
 * Open add appointment modal
 */
function openAddAppointmentModal() {
    currentEditingAppointmentId = null;
    document.getElementById('appointment-modal-title').textContent = 'Book Appointment';
    document.getElementById('appointment-form').reset();
    document.getElementById('appointment-status').value = 'Pending';
    document.getElementById('appointment-modal').classList.add('show');
    document.getElementById('appointment-modal').classList.remove('hidden');
}

/**
 * Close appointment modal
 */
function closeAppointmentModal() {
    document.getElementById('appointment-modal').classList.remove('show');
    document.getElementById('appointment-modal').classList.add('hidden');
    currentEditingAppointmentId = null;
}

/**
 * Edit appointment
 */
function editAppointment(id) {
    const appointment = appointments.find(a => a._id === id);
    if (!appointment) return;

    currentEditingAppointmentId = id;
    document.getElementById('appointment-modal-title').textContent = 'Edit Appointment';
    document.getElementById('appointment-patient').value = appointment.patient_id;
    document.getElementById('appointment-doctor').value = appointment.doctor_id;

    // Format date for input
    const appointmentDate = new Date(appointment.date).toISOString().split('T')[0];
    document.getElementById('appointment-date').value = appointmentDate;
    document.getElementById('appointment-time').value = appointment.time;
    document.getElementById('appointment-status').value = appointment.status;
    document.getElementById('appointment-notes').value = appointment.notes || '';

    document.getElementById('appointment-modal').classList.add('show');
    document.getElementById('appointment-modal').classList.remove('hidden');
}

/**
 * Save appointment
 */
async function saveAppointment(e) {
    e.preventDefault();

    const appointmentData = {
        patient_id: document.getElementById('appointment-patient').value,
        doctor_id: document.getElementById('appointment-doctor').value,
        date: document.getElementById('appointment-date').value,
        time: document.getElementById('appointment-time').value,
        status: document.getElementById('appointment-status').value,
        notes: document.getElementById('appointment-notes').value,
    };

    try {
        if (currentEditingAppointmentId) {
            // Update
            await fetchAPI(`/appointments/${currentEditingAppointmentId}`, {
                method: 'PUT',
                body: JSON.stringify(appointmentData),
            });
            showAlert('Appointment updated successfully', 'success');
        } else {
            // Create
            await fetchAPI('/appointments', {
                method: 'POST',
                body: JSON.stringify(appointmentData),
            });
            showAlert('Appointment booked successfully', 'success');
        }

        closeAppointmentModal();
        loadAppointmentsData();
    } catch (error) {
        console.error('Error saving appointment:', error);
    }
}

/**
 * Delete appointment
 */
async function deleteAppointment(id) {
    try {
        await fetchAPI(`/appointments/${id}`, {
            method: 'DELETE',
        });
        showAlert('Appointment deleted successfully', 'success');
        loadAppointmentsData();
    } catch (error) {
        console.error('Error deleting appointment:', error);
    }
}

/**
 * Setup appointment event listeners
 */
function setupAppointmentListeners() {
    document.getElementById('btn-add-appointment').addEventListener('click', openAddAppointmentModal);
    document.getElementById('appointment-form').addEventListener('submit', saveAppointment);
    document.getElementById('appointment-status-filter').addEventListener('change', filterAppointments);
    document.getElementById('appointment-date-filter').addEventListener('change', filterAppointments);
}

// Wait for DOM
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupAppointmentListeners);
} else {
    setupAppointmentListeners();
}

console.log('✓ Appointment module loaded');
