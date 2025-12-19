# 🏥 Hospital OPD & Appointment Management System

A complete, production-ready web application for managing hospital OPD operations, doctor schedules, patient appointments, and analytics.

## 📋 Features

### Patient Management
- ✅ Add, edit, and delete patients
- ✅ Search patients by name or phone
- ✅ Store patient demographics (age, gender, address)
- ✅ Track patient registration dates

### Doctor Management
- ✅ Manage doctor profiles and departments
- ✅ Set availability hours and maximum OPD capacity per day
- ✅ Assign specializations and contact details
- ✅ View doctor-wise appointment load

### Appointment Booking
- ✅ Book appointments with real-time availability checking
- ✅ Prevent overbooking beyond doctor's daily limit
- ✅ Track appointment status (Pending, Completed, Cancelled, No-show)
- ✅ Filter appointments by date, status, and doctor
- ✅ Appointment notes and history

### Analytics Dashboard
- ✅ Real-time summary cards (Today's stats)
- ✅ Daily OPD trend chart (30-day view)
- ✅ Department-wise appointment distribution
- ✅ Appointment status breakdown
- ✅ Monthly appointment trends
- ✅ Peak hours analysis
- ✅ Doctor-wise OPD load

### Smart Alerts & Insights
- ⚠️ Alert when pending appointments exceed threshold
- 🚨 High patient load vs available doctors warning
- 📊 Peak hour detection and staffing recommendations
- ✓ System health indicators

### Reports & Export
- 📊 Export appointments as CSV
- 📄 Generate monthly OPD reports (TXT format)
- 💾 Complete data backup (JSON format)
- 🔄 Data restore from backup

### User Interface
- 🎨 Modern dark theme with responsive design
- 📱 Fully responsive on all devices
- ⚡ Real-time data updates
- 🎯 Intuitive navigation with sidebar menu

## 🛠 Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js + Express.js
- **Database**: MongoDB
- **Charts**: Chart.js v3.9.1
- **API**: REST API based architecture

## 📦 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.0 or higher) - Must be running
- npm or yarn

### Step 1: Install Dependencies

```bash
cd "path/to/Hospital-OPD-System"
npm install
```

### Step 2: Configure Environment

The `.env` file is already configured:

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/hospital_opd_db
DB_HOST=localhost
DB_PORT=27017
DB_NAME=hospital_opd_db
```

**Note**: Make sure MongoDB is running on `localhost:27017`

### Step 3: Start MongoDB

If you have MongoDB installed locally, start it:

```bash
# On Windows
mongod

# On macOS/Linux
brew services start mongodb-community
```

Or use MongoDB Atlas (cloud):
- Update `MONGODB_URI` in `.env` with your MongoDB Atlas connection string

### Step 4: Seed Sample Data (Optional)

To populate the database with sample data:

```bash
node seed.js
```

This will create:
- 8 sample patients
- 6 sample doctors
- 15 sample appointments

### Step 5: Start the Server

```bash
npm start
```

The server will start at: `http://localhost:5000`

### Step 6: Access the Application

Open your browser and navigate to:

```
http://localhost:5000
```

## 🗂 Project Structure

```
Hospital-OPD-System/
├── server/
│   ├── config/
│   │   └── database.js           # MongoDB connection & config
│   ├── controllers/
│   │   ├── PatientController.js
│   │   ├── DoctorController.js
│   │   ├── AppointmentController.js
│   │   └── AnalyticsController.js
│   ├── models/
│   │   ├── Patient.js            # Patient database model
│   │   ├── Doctor.js             # Doctor database model
│   │   └── Appointment.js        # Appointment database model
│   ├── routes/
│   │   ├── patientRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── appointmentRoutes.js
│   │   └── analyticsRoutes.js
│   ├── app.js                    # Express app configuration
│   └── server.js                 # Server entry point
├── public/
│   ├── index.html                # Main HTML file
│   ├── css/
│   │   └── style.css             # Styling (dark theme)
│   └── js/
│       ├── app.js                # Main app controller
│       ├── dashboard.js          # Dashboard functionality
│       ├── patients.js           # Patient module
│       ├── doctors.js            # Doctor module
│       ├── appointments.js       # Appointment module
│       ├── analytics.js          # Analytics module
│       └── reports.js            # Reports & export module
├── package.json
├── .env                          # Environment configuration
├── seed.js                       # Sample data initialization
└── README.md
```

## 🔗 API Endpoints

### Patients
- `POST /api/patients` - Create patient
- `GET /api/patients` - Get all patients
- `GET /api/patients/:id` - Get patient by ID
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient

### Doctors
- `POST /api/doctors` - Create doctor
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:id` - Get doctor by ID
- `PUT /api/doctors/:id` - Update doctor
- `DELETE /api/doctors/:id` - Delete doctor

### Appointments
- `POST /api/appointments` - Book appointment
- `GET /api/appointments` - Get appointments (with filters)
- `GET /api/appointments/:id` - Get appointment by ID
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### Analytics
- `GET /api/analytics/dashboard` - Dashboard metrics & charts data
- `GET /api/analytics/appointments-trend` - Monthly appointment trends
- `GET /api/analytics/peak-hours` - Peak hours analysis

### Health
- `GET /api/health` - Server health check

## 💼 Business Rules

1. **Overbooking Prevention**: System prevents booking appointments beyond doctor's max OPD limit per day
2. **Validation**: All inputs are validated on both frontend and backend
3. **Status Management**: Appointments can have 4 statuses - Pending, Completed, Cancelled, No-show
4. **Data Integrity**: MongoDB ensures ACID compliance for critical operations
5. **Error Handling**: Comprehensive error messages for user guidance

## 🎯 Usage Guide

### Dashboard
- View real-time OPD statistics
- Monitor daily trends and department performance
- Check system health and alerts

### Patient Management
1. Click "Patients" in sidebar
2. View all patients in the table
3. Click "+ Add Patient" to register a new patient
4. Use search to find specific patients
5. Edit or delete patient records

### Doctor Management
1. Click "Doctors" in sidebar
2. View all doctors and their departments
3. Click "+ Add Doctor" to add new doctors
4. Set max OPD capacity and availability
5. Edit doctor details as needed

### Appointment Booking
1. Click "Appointments" in sidebar
2. Click "+ Book Appointment"
3. Select patient and doctor
4. Choose date and time
5. System validates doctor availability
6. Confirm booking
7. Filter appointments by status or date

### Analytics
1. Click "Analytics" in sidebar
2. View doctor-wise OPD load
3. Check monthly trends and peak hours
4. Review smart alerts and insights

### Reports
1. Click "Reports" in sidebar
2. Export appointments as CSV
3. Generate monthly OPD reports
4. Create data backup (JSON)
5. Restore from backup file

## ⚙️ Configuration

### Database
- MongoDB connection: `.env` file
- Collections: patients, doctors, appointments
- Indexes created automatically on first run

### Server
- Default Port: 5000
- CORS enabled for frontend access
- JSON body parser configured

## 🔒 Security Notes

- ✅ Input validation on all endpoints
- ✅ Error handling without exposing sensitive data
- ✅ CORS configured for localhost
- ⚠️ For production: Add authentication, HTTPS, and rate limiting

## 🐛 Troubleshooting

### MongoDB Connection Error
**Problem**: "Cannot connect to MongoDB"

**Solution**:
1. Ensure MongoDB is running
2. Check `MONGODB_URI` in `.env`
3. Verify MongoDB is accessible on `localhost:27017`

### Port Already in Use
**Problem**: "Port 5000 already in use"

**Solution**:
1. Change PORT in `.env` to different port (e.g., 5001)
2. Or kill the process using port 5000

### Sample Data Not Loading
**Problem**: No data appears after starting server

**Solution**:
1. Run `node seed.js` to populate sample data
2. Check MongoDB is connected
3. Refresh browser

### API Not Responding
**Problem**: "Cannot connect to server"

**Solution**:
1. Ensure backend server is running (`npm start`)
2. Check if running on `http://localhost:5000`
3. Check console for errors

## 📈 Performance

- Optimized MongoDB queries with indexes
- Efficient chart rendering with Chart.js
- Responsive UI with minimal re-renders
- Aggregate functions for analytics calculations

## 📝 Sample Data

The seed script includes:
- **8 Patients**: Various demographic profiles
- **6 Doctors**: Different departments and specializations
- **15 Appointments**: Mix of statuses and dates (±15 days from today)

## 🚀 Future Enhancements

- User authentication & role-based access
- SMS/Email notifications for appointments
- Doctor availability calendar view
- Patient medical history
- Prescription management
- Bill & payment tracking
- Advanced reporting and BI
- Mobile app

## 📄 License

MIT License - Free to use and modify

## 🤝 Support

For issues or questions:
1. Check troubleshooting section
2. Review console logs for errors
3. Verify MongoDB connection
4. Check API endpoints

## 📞 Contact

For production deployment support or customization:
- Customize as needed for your hospital
- Extend with additional features
- Integrate with existing systems

---

**Version**: 1.0.0  
**Last Updated**: December 2025  
**Status**: ✅ Production Ready
#   H o s p i t a l - M a n a g e m e n t  
 