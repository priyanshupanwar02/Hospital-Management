/**
 * Doctor Management Module
 */

let doctors = [];
let currentEditingDoctorId = null;

/**
 * Load doctors data
 */
async function loadDoctorsData() {
    try {
        const data = await fetchAPI('/doctors');
        doctors = data.data;
        displayDoctors(doctors);
        populateDoctorSelect();
    } catch (error) {
        console.error('Error loading doctors:', error);
    }
}

/**
 * Display doctors in table
 */
function displayDoctors(doctorsToDisplay) {
    const tbody = document.getElementById('doctors-tbody');
    tbody.innerHTML = '';

    doctorsToDisplay.forEach(doctor => {
        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${doctor.name}</td>
            <td>${doctor.department}</td>
            <td>${doctor.specialization || '-'}</td>
            <td>${doctor.availability || '-'}</td>
            <td>${doctor.max_opd_per_day}</td>
            <td>${doctor.phone || '-'}</td>
            <td id="actions-${doctor._id}"></td>
        `;

        tbody.appendChild(row);

        // Add action buttons
        const actionsCell = document.getElementById(`actions-${doctor._id}`);
        actionsCell.appendChild(
            createActionButtons(
                doctor._id,
                'doctor',
                editDoctor,
                deleteDoctor
            )
        );
    });
}

/**
 * Populate doctor select dropdown
 */
async function populateDoctorSelect() {
    const select = document.getElementById('appointment-doctor');
    select.innerHTML = '<option value="">Select Doctor</option>';

    doctors.forEach(doctor => {
        const option = document.createElement('option');
        option.value = doctor._id;
        option.textContent = `${doctor.name} (${doctor.department})`;
        select.appendChild(option);
    });
}

/**
 * Open add doctor modal
 */
function openAddDoctorModal() {
    currentEditingDoctorId = null;
    document.getElementById('doctor-modal-title').textContent = 'Add Doctor';
    document.getElementById('doctor-form').reset();
    document.getElementById('doctor-modal').classList.add('show');
    document.getElementById('doctor-modal').classList.remove('hidden');
}

/**
 * Close doctor modal
 */
function closeDoctorModal() {
    document.getElementById('doctor-modal').classList.remove('show');
    document.getElementById('doctor-modal').classList.add('hidden');
    currentEditingDoctorId = null;
}

/**
 * Edit doctor
 */
function editDoctor(id) {
    const doctor = doctors.find(d => d._id === id);
    if (!doctor) return;

    currentEditingDoctorId = id;
    document.getElementById('doctor-modal-title').textContent = 'Edit Doctor';
    document.getElementById('doctor-name').value = doctor.name;
    document.getElementById('doctor-department').value = doctor.department;
    document.getElementById('doctor-specialization').value = doctor.specialization || '';
    document.getElementById('doctor-availability').value = doctor.availability || '';
    document.getElementById('doctor-max-opd').value = doctor.max_opd_per_day;
    document.getElementById('doctor-phone').value = doctor.phone || '';

    document.getElementById('doctor-modal').classList.add('show');
    document.getElementById('doctor-modal').classList.remove('hidden');
}

/**
 * Save doctor
 */
async function saveDoctor(e) {
    e.preventDefault();

    const doctorData = {
        name: document.getElementById('doctor-name').value,
        department: document.getElementById('doctor-department').value,
        specialization: document.getElementById('doctor-specialization').value,
        availability: document.getElementById('doctor-availability').value,
        max_opd_per_day: parseInt(document.getElementById('doctor-max-opd').value),
        phone: document.getElementById('doctor-phone').value,
    };

    try {
        if (currentEditingDoctorId) {
            // Update
            await fetchAPI(`/doctors/${currentEditingDoctorId}`, {
                method: 'PUT',
                body: JSON.stringify(doctorData),
            });
            showAlert('Doctor updated successfully', 'success');
        } else {
            // Create
            await fetchAPI('/doctors', {
                method: 'POST',
                body: JSON.stringify(doctorData),
            });
            showAlert('Doctor added successfully', 'success');
        }

        closeDoctorModal();
        loadDoctorsData();
    } catch (error) {
        console.error('Error saving doctor:', error);
    }
}

/**
 * Delete doctor
 */
async function deleteDoctor(id) {
    try {
        await fetchAPI(`/doctors/${id}`, {
            method: 'DELETE',
        });
        showAlert('Doctor deleted successfully', 'success');
        loadDoctorsData();
    } catch (error) {
        console.error('Error deleting doctor:', error);
    }
}

/**
 * Setup doctor event listeners
 */
function setupDoctorListeners() {
    document.getElementById('btn-add-doctor').addEventListener('click', openAddDoctorModal);
    document.getElementById('doctor-form').addEventListener('submit', saveDoctor);
}

// Wait for DOM
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupDoctorListeners);
} else {
    setupDoctorListeners();
}

console.log('✓ Doctor module loaded');
