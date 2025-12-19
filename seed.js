/**
 * Sample Data Initialization Script
 * Run this script to populate the database with sample data
 */

require('dotenv').config();
const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME;

/**
 * Initialize sample data
 */
async function initializeSampleData() {
    const client = new MongoClient(MONGODB_URI);

    try {
        await client.connect();
        console.log('✓ Connected to MongoDB');

        const db = client.db(DB_NAME);

        // Clear existing data
        console.log('🗑️  Clearing existing data...');
        await db.collection('patients').deleteMany({});
        await db.collection('doctors').deleteMany({});
        await db.collection('appointments').deleteMany({});

        // Sample Patients
        const samplePatients = [
            {
                name: 'Rajesh Kumar',
                age: 45,
                gender: 'Male',
                phone: '9876543210',
                address: '123 Main Street, City',
                created_at: new Date(),
                updated_at: new Date(),
            },
            {
                name: 'Priya Sharma',
                age: 32,
                gender: 'Female',
                phone: '9876543211',
                address: '456 Park Lane, City',
                created_at: new Date(),
                updated_at: new Date(),
            },
            {
                name: 'Amit Patel',
                age: 55,
                gender: 'Male',
                phone: '9876543212',
                address: '789 Oak Avenue, City',
                created_at: new Date(),
                updated_at: new Date(),
            },
            {
                name: 'Neha Singh',
                age: 28,
                gender: 'Female',
                phone: '9876543213',
                address: '321 Elm Street, City',
                created_at: new Date(),
                updated_at: new Date(),
            },
            {
                name: 'Vikram Desai',
                age: 50,
                gender: 'Male',
                phone: '9876543214',
                address: '654 Maple Drive, City',
                created_at: new Date(),
                updated_at: new Date(),
            },
            {
                name: 'Anjali Gupta',
                age: 35,
                gender: 'Female',
                phone: '9876543215',
                address: '987 Cedar Road, City',
                created_at: new Date(),
                updated_at: new Date(),
            },
            {
                name: 'Suresh Reddy',
                age: 42,
                gender: 'Male',
                phone: '9876543216',
                address: '147 Birch Lane, City',
                created_at: new Date(),
                updated_at: new Date(),
            },
            {
                name: 'Divya Mehta',
                age: 38,
                gender: 'Female',
                phone: '9876543217',
                address: '258 Pine Street, City',
                created_at: new Date(),
                updated_at: new Date(),
            },
        ];

        const patientsResult = await db.collection('patients').insertMany(samplePatients);
        console.log(`✓ Inserted ${patientsResult.insertedCount} patients`);

        // Sample Doctors
        const sampleDoctors = [
            {
                name: 'Dr. Rajendra Singh',
                department: 'Cardiology',
                specialization: 'Heart & Cardiovascular',
                availability: '9:00 AM - 5:00 PM',
                max_opd_per_day: 20,
                phone: '9111111111',
                created_at: new Date(),
                updated_at: new Date(),
            },
            {
                name: 'Dr. Meera Patel',
                department: 'Orthopedics',
                specialization: 'Bone & Joint Surgery',
                availability: '8:00 AM - 4:00 PM',
                max_opd_per_day: 25,
                phone: '9111111112',
                created_at: new Date(),
                updated_at: new Date(),
            },
            {
                name: 'Dr. Arjun Kumar',
                department: 'Pediatrics',
                specialization: 'Child Health & Diseases',
                availability: '9:00 AM - 6:00 PM',
                max_opd_per_day: 30,
                phone: '9111111113',
                created_at: new Date(),
                updated_at: new Date(),
            },
            {
                name: 'Dr. Priya Sharma',
                department: 'Neurology',
                specialization: 'Nervous System Disorders',
                availability: '10:00 AM - 5:00 PM',
                max_opd_per_day: 18,
                phone: '9111111114',
                created_at: new Date(),
                updated_at: new Date(),
            },
            {
                name: 'Dr. Vikram Desai',
                department: 'Dermatology',
                specialization: 'Skin & Hair Disorders',
                availability: '9:00 AM - 5:00 PM',
                max_opd_per_day: 22,
                phone: '9111111115',
                created_at: new Date(),
                updated_at: new Date(),
            },
            {
                name: 'Dr. Anjali Verma',
                department: 'General',
                specialization: 'General Medicine',
                availability: '8:00 AM - 6:00 PM',
                max_opd_per_day: 35,
                phone: '9111111116',
                created_at: new Date(),
                updated_at: new Date(),
            },
        ];

        const doctorsResult = await db.collection('doctors').insertMany(sampleDoctors);
        console.log(`✓ Inserted ${doctorsResult.insertedCount} doctors`);

        // Get IDs for appointments
        const patients = await db.collection('patients').find({}).toArray();
        const doctors = await db.collection('doctors').find({}).toArray();

        // Sample Appointments
        const sampleAppointments = [];
        const appointmentStatuses = ['Pending', 'Completed', 'Cancelled', 'No-show'];
        const times = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];

        for (let i = 0; i < 15; i++) {
            const appointmentDate = new Date();
            appointmentDate.setDate(appointmentDate.getDate() + Math.floor(Math.random() * 30) - 15);

            sampleAppointments.push({
                patient_id: patients[i % patients.length]._id,
                doctor_id: doctors[i % doctors.length]._id,
                date: appointmentDate,
                time: times[Math.floor(Math.random() * times.length)],
                status: appointmentStatuses[Math.floor(Math.random() * appointmentStatuses.length)],
                notes: `Sample appointment #${i + 1}`,
                created_at: new Date(),
                updated_at: new Date(),
            });
        }

        const appointmentsResult = await db.collection('appointments').insertMany(sampleAppointments);
        console.log(`✓ Inserted ${appointmentsResult.insertedCount} appointments`);

        console.log('\n✅ Sample data initialization completed successfully!');
        console.log('You can now start using the application with sample data.');

    } catch (error) {
        console.error('❌ Error initializing sample data:', error.message);
    } finally {
        await client.close();
        process.exit(0);
    }
}

// Run initialization
initializeSampleData();
