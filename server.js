const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDB } = require('./config/db.js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Initialize Database Connection Pool once for all sub-projects
initDB();

// ---------------------------------------------------------
// Static Files
// ---------------------------------------------------------
// We mount each sub-project's static directory to the root.
// Note: To avoid CSS conflicts, ensure CSS files are named uniquely 
// (e.g., mohsin-style.css, anvith-style.css) and updated in HTML.
app.use(express.static(path.join(__dirname, 'landing-page/dist')));
app.use(express.static(path.join(__dirname, 'hms-mohsin')));  // HTMLs live directly in hms-mohsin/
app.use(express.static(path.join(__dirname, 'hms-anvith/public')));
app.use(express.static(path.join(__dirname, 'hms-sumit/forms'))); // Sumit used 'forms' folder for static assets
app.use(express.static(path.join(__dirname, 'hms-aditya')));

// ---------------------------------------------------------
// Sub-Project API Routes
// ---------------------------------------------------------
// We require their refactored server/app files and mount them.
app.use('/', require('./hms-mohsin/server.js'));
app.use('/', require('./hms-anvith/server.js'));
app.use('/', require('./hms-sumit/server.js'));
app.use('/', require('./hms-aditya/server.js'));

// Start unified server
app.listen(PORT, () => {
    console.log(`Unified Hospital Management System Backend running on port ${PORT}`);
    console.log(`Access any HTML file, e.g., http://localhost:${PORT}/doctor/doctor_master.html`);
});
