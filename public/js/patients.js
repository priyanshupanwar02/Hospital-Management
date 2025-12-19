/**
 * Patient Management Module
 */

let patients = [];
let currentEditingPatientId = null;

/**
 * Load patients data
 */
async function loadPatientsData() {
    try {
        const data = await fetchAPI('/patients');
        patients = data.data;
        displayPatients(patients);
    } catch (error) {
        console.error('Error loading patients:', error);
    }
}

/**
 * Display patients in table
 */
function displayPatients(patientsToDisplay) {
    const tbody = document.getElementById('patients-tbody');
    tbody.innerHTML = '';

    patientsToDisplay.forEach(patient => {
        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${patient.name}</td>
            <td>${patient.age || '-'}</td>
            <td>${patient.gender || '-'}</td>
            <td>${patient.phone}</td>
            <td>${patient.address || '-'}</td>
            <td id="actions-${patient._id}"></td>
        `;

        tbody.appendChild(row);

        // Add action buttons
        const actionsCell = document.getElementById(`actions-${patient._id}`);
        actionsCell.appendChild(
            createActionButtons(
                patient._id,
                'patient',
                editPatient,
                deletePatient
            )
        );
    });
}

/**
 * Open add patient modal
 */
function openAddPatientModal() {
    currentEditingPatientId = null;
    document.getElementById('patient-modal-title').textContent = 'Add Patient';
    document.getElementById('patient-form').reset();
    document.getElementById('patient-modal').classList.add('show');
    document.getElementById('patient-modal').classList.remove('hidden');
}

/**
 * Close patient modal
 */
function closePatientModal() {
    document.getElementById('patient-modal').classList.remove('show');
    document.getElementById('patient-modal').classList.add('hidden');
    currentEditingPatientId = null;
}

/**
 * Edit patient
 */
function editPatient(id) {
    const patient = patients.find(p => p._id === id);
    if (!patient) return;

    currentEditingPatientId = id;
    document.getElementById('patient-modal-title').textContent = 'Edit Patient';
    document.getElementById('patient-name').value = patient.name;
    document.getElementById('patient-age').value = patient.age || '';
    document.getElementById('patient-gender').value = patient.gender || 'Male';
    document.getElementById('patient-phone').value = patient.phone;
    document.getElementById('patient-address').value = patient.address || '';

    document.getElementById('patient-modal').classList.add('show');
    document.getElementById('patient-modal').classList.remove('hidden');
}

/**
 * Save patient
 */
async function savePatient(e) {
    e.preventDefault();

    const patientData = {
        name: document.getElementById('patient-name').value,
        age: parseInt(document.getElementById('patient-age').value) || null,
        gender: document.getElementById('patient-gender').value,
        phone: document.getElementById('patient-phone').value,
        address: document.getElementById('patient-address').value,
    };

    try {
        if (currentEditingPatientId) {
            // Update
            await fetchAPI(`/patients/${currentEditingPatientId}`, {
                method: 'PUT',
                body: JSON.stringify(patientData),
            });
            showAlert('Patient updated successfully', 'success');
        } else {
            // Create
            await fetchAPI('/patients', {
                method: 'POST',
                body: JSON.stringify(patientData),
            });
            showAlert('Patient added successfully', 'success');
        }

        closePatientModal();
        loadPatientsData();
    } catch (error) {
        console.error('Error saving patient:', error);
    }
}

/**
 * Delete patient
 */
async function deletePatient(id) {
    try {
        await fetchAPI(`/patients/${id}`, {
            method: 'DELETE',
        });
        showAlert('Patient deleted successfully', 'success');
        loadPatientsData();
    } catch (error) {
        console.error('Error deleting patient:', error);
    }
}

/**
 * Search patients
 */
function searchPatients() {
    const searchTerm = document.getElementById('patient-search').value.toLowerCase();
    const filtered = patients.filter(p =>
        p.name.toLowerCase().includes(searchTerm) ||
        p.phone.toLowerCase().includes(searchTerm)
    );
    displayPatients(filtered);
}

/**
 * Setup patient event listeners
 */
function setupPatientListeners() {
    document.getElementById('btn-add-patient').addEventListener('click', openAddPatientModal);
    document.getElementById('patient-form').addEventListener('submit', savePatient);
    document.getElementById('patient-search').addEventListener('keyup', searchPatients);
}

// Wait for DOM
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupPatientListeners);
} else {
    setupPatientListeners();
}

console.log('✓ Patient module loaded');
