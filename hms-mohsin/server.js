

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const oracledb = require('oracledb');

const app = express();
const PORT = process.env.PORT || 3000;



const { getConnection } = require('../config/db.js');



async function runQuery(sql, binds = [], options = {}) {
    let connection;
    try {
        connection = await getConnection();
        
        const isWrite = /^(INSERT|UPDATE|DELETE)\s/i.test(sql.trim());
        if (isWrite) {
            options.autoCommit = true;
        }

        const result = await connection.execute(sql, binds, {
            outFormat: oracledb.OUT_FORMAT_OBJECT,
            ...options
        });
        return result;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error('Error closing Oracle connection:', err);
            }
        }
    }
}




app.get('/api/departments', async (req, res) => {
    try {
        const sql = `
            SELECT department_id AS "department_id", 
                   dept_code AS "dept_code", 
                   department_name AS "department_name"
            FROM mst_department
            WHERE status = 'Active'
            ORDER BY department_name ASC
        `;
        const result = await runQuery(sql);
        res.json(result.rows);
    } catch (error) {
        console.error('GET /api/departments Error:', error.message);
        res.status(500).json({ error: 'Database query failed', details: error.message });
    }
});


app.get('/api/doctors', async (req, res) => {
    const { search } = req.query;
    try {
        let sql = `
            SELECT doctor_id AS "doctor_id",
                   doctor_code AS "doctor_code",
                   doctor_name AS "doctor_name",
                   department_id AS "department_id",
                   specialization AS "specialization",
                   consultation_fee AS "consultation_fee",
                   status AS "status"
            FROM mst_doctor
        `;
        const binds = {};

        if (search) {
            sql += ` WHERE UPPER(doctor_code) LIKE UPPER(:qry) OR UPPER(doctor_name) LIKE UPPER(:qry)`;
            binds.qry = `%${search}%`;
        }

        sql += ` ORDER BY doctor_id DESC`;

        const result = await runQuery(sql, binds);
        res.json(result.rows);
    } catch (error) {
        console.error('GET /api/doctors Error:', error.message);
        res.status(500).json({ error: 'Database query failed', details: error.message });
    }
});


app.post('/api/doctors', async (req, res) => {
    const {
        doctor_code,
        doctor_name,
        department_id,
        specialization = '',
        consultation_fee = 0,
        status = 1
    } = req.body;

    if (!doctor_code || !doctor_name || !department_id) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    try {
        const sql = `
            INSERT INTO mst_doctor (doctor_code, doctor_name, department_id, specialization, consultation_fee, status)
            VALUES (:code, :name, :dept, :spec, :fee, :status)
            RETURNING doctor_id INTO :out_id
        `;

        const binds = {
            code: doctor_code.trim().toUpperCase(),
            name: doctor_name.trim(),
            dept: Number(department_id),
            spec: specialization.trim(),
            fee: Number(consultation_fee),
            status: Number(status),
            out_id: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT }
        };

        const result = await runQuery(sql, binds);
        const newId = result.outBinds.out_id[0];

        res.status(201).json({
            doctor_id: newId,
            doctor_code: doctor_code.trim().toUpperCase(),
            doctor_name: doctor_name.trim(),
            department_id: Number(department_id),
            specialization: specialization.trim(),
            consultation_fee: Number(consultation_fee),
            status: Number(status)
        });
    } catch (error) {
        console.error('POST /api/doctors Error:', error.message);
        // Handle unique constraint violation on doctor_code
        if (error.message.includes('ORA-00001')) {
            return res.status(409).json({ message: `Doctor code '${doctor_code}' already exists.` });
        }
        res.status(500).json({ message: 'Failed to insert doctor record', details: error.message });
    }
});


app.put('/api/doctors/:id', async (req, res) => {
    const doctor_id = req.params.id;
    const {
        doctor_code,
        doctor_name,
        department_id,
        specialization = '',
        consultation_fee = 0,
        status = 1
    } = req.body;

    try {
        const sql = `
            UPDATE mst_doctor
            SET doctor_code = :code,
                doctor_name = :name,
                department_id = :dept,
                specialization = :spec,
                consultation_fee = :fee,
                status = :status
            WHERE doctor_id = :id
        `;

        const binds = {
            code: doctor_code.trim().toUpperCase(),
            name: doctor_name.trim(),
            dept: Number(department_id),
            spec: specialization.trim(),
            fee: Number(consultation_fee),
            status: Number(status),
            id: Number(doctor_id)
        };

        const result = await runQuery(sql, binds);
        if (result.rowsAffected === 0) {
            return res.status(404).json({ message: `Doctor record with ID ${doctor_id} not found.` });
        }

        res.json({
            doctor_id: Number(doctor_id),
            doctor_code: doctor_code.trim().toUpperCase(),
            doctor_name: doctor_name.trim(),
            department_id: Number(department_id),
            specialization: specialization.trim(),
            consultation_fee: Number(consultation_fee),
            status: Number(status)
        });
    } catch (error) {
        console.error('PUT /api/doctors/:id Error:', error.message);
        res.status(500).json({ message: 'Failed to update doctor record', details: error.message });
    }
});


app.get('/api/roles', async (req, res) => {
    try {
        const sql = `
            SELECT role_id AS "role_id",
                   role_name AS "role_name",
                   description AS "description"
            FROM mst_role
            ORDER BY role_name ASC
        `;
        const result = await runQuery(sql);
        res.json(result.rows);
    } catch (error) {
        console.error('GET /api/roles Error:', error.message);
        res.status(500).json({ error: 'Database query failed', details: error.message });
    }
});


app.get('/api/staff', async (req, res) => {
    const { search } = req.query;
    try {
        let sql = `
            SELECT staff_id AS "staff_id",
                   staff_name AS "staff_name",
                   role_id AS "role_id",
                   mobile_no AS "mobile_no"
            FROM mst_staff
        `;
        const binds = {};
        if (search) {
            sql += ` WHERE UPPER(staff_name) LIKE UPPER(:qry) OR TO_CHAR(staff_id) LIKE :qry`;
            binds.qry = `%${search}%`;
        }
        sql += ` ORDER BY staff_id DESC`;
        const result = await runQuery(sql, binds);
        res.json(result.rows);
    } catch (error) {
        console.error('GET /api/staff Error:', error.message);
        res.status(500).json({ error: 'Database query failed', details: error.message });
    }
});


app.post('/api/staff', async (req, res) => {
    const {
        staff_name,
        role_id,
        mobile_no = ''
    } = req.body;

    if (!staff_name || !role_id) {
        return res.status(400).json({ message: 'Missing required fields (staff_name or role_id)' });
    }

    try {
        const sql = `
            INSERT INTO mst_staff (staff_name, role_id, mobile_no)
            VALUES (:name, :role, :mobile)
            RETURNING staff_id INTO :out_id
        `;
        const binds = {
            name: staff_name.trim(),
            role: Number(role_id),
            mobile: mobile_no.trim(),
            out_id: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT }
        };

        const result = await runQuery(sql, binds);
        const newId = result.outBinds.out_id[0];

        res.status(201).json({
            staff_id: newId,
            staff_name: staff_name.trim(),
            role_id: Number(role_id),
            mobile_no: mobile_no.trim()
        });
    } catch (error) {
        console.error('POST /api/staff Error:', error.message);
        res.status(500).json({ message: 'Failed to insert staff record', details: error.message });
    }
});


app.put('/api/staff/:id', async (req, res) => {
    const staff_id = req.params.id;
    const {
        staff_name,
        role_id,
        mobile_no = ''
    } = req.body;

    try {
        const sql = `
            UPDATE mst_staff
            SET staff_name = :name,
                role_id = :role,
                mobile_no = :mobile
            WHERE staff_id = :id
        `;
        const binds = {
            name: staff_name.trim(),
            role: Number(role_id),
            mobile: mobile_no.trim(),
            id: Number(staff_id)
        };

        const result = await runQuery(sql, binds);
        if (result.rowsAffected === 0) {
            return res.status(404).json({ message: `Staff record with ID ${staff_id} not found.` });
        }

        res.json({
            staff_id: Number(staff_id),
            staff_name: staff_name.trim(),
            role_id: Number(role_id),
            mobile_no: mobile_no.trim()
        });
    } catch (error) {
        console.error('PUT /api/staff/:id Error:', error.message);
        res.status(500).json({ message: 'Failed to update staff record', details: error.message });
    }
});


app.get('/api/lov/patients', async (req, res) => {
    try {
        const sql = `
            SELECT patient_id AS "patient_id",
                   patient_code AS "patient_code",
                   patient_name AS "patient_name",
                   mobile_no AS "mobile_no"
            FROM mst_patient
            WHERE status = 'Active'
            ORDER BY patient_name ASC
        `;
        const result = await runQuery(sql);
        res.json(result.rows);
    } catch (error) {
        console.error('GET /api/lov/patients Error:', error.message);
        res.status(500).json({ error: 'Database query failed', details: error.message });
    }
});


app.get('/api/lov/beds', async (req, res) => {
    try {
        const sql = `
            SELECT bed_id AS "bed_id",
                   ward_name AS "ward_name",
                   bed_number AS "bed_number",
                   bed_type AS "bed_type"
            FROM mst_bed
            WHERE status = 'Active'
            ORDER BY bed_number ASC
        `;
        const result = await runQuery(sql);
        res.json(result.rows);
    } catch (error) {
        console.error('GET /api/lov/beds Error:', error.message);
        res.status(500).json({ error: 'Database query failed', details: error.message });
    }
});


app.get('/api/admissions', async (req, res) => {
    const { search } = req.query;
    try {
        let sql = `
            SELECT a.admission_id AS "admission_id",
                   a.patient_id AS "patient_id",
                   a.bed_id AS "bed_id",
                   TO_CHAR(a.admission_date, 'YYYY-MM-DD') AS "admission_date",
                   TO_CHAR(a.discharge_date, 'YYYY-MM-DD') AS "discharge_date",
                   a.status AS "status",
                   p.patient_name AS "patient_name",
                   p.patient_code AS "patient_code",
                   b.bed_number AS "bed_number",
                   b.ward_name AS "ward_name"
            FROM trn_ipd_admission a
            LEFT JOIN mst_patient p ON a.patient_id = p.patient_id
            LEFT JOIN mst_bed b ON a.bed_id = b.bed_id
        `;
        const binds = {};

        if (search) {
            sql += ` WHERE TO_CHAR(a.admission_id) LIKE :qry OR UPPER(p.patient_name) LIKE UPPER(:qry) OR UPPER(b.bed_number) LIKE UPPER(:qry)`;
            binds.qry = `%${search}%`;
        }

        sql += ` ORDER BY a.admission_id DESC`;

        const result = await runQuery(sql, binds);
        res.json(result.rows);
    } catch (error) {
        console.error('GET /api/admissions Error:', error.message);
        res.status(500).json({ error: 'Database query failed', details: error.message });
    }
});


app.post('/api/admissions', async (req, res) => {
    const { patient_id, bed_id, admission_date, discharge_date, status = 'Admitted' } = req.body;

    if (!patient_id || !bed_id || !admission_date) {
        return res.status(400).json({ message: 'Patient, Bed, and Admission Date are required' });
    }

    try {
        const sql = `
            INSERT INTO trn_ipd_admission (patient_id, bed_id, admission_date, discharge_date, status)
            VALUES (:patient_id, :bed_id, TO_TIMESTAMP(SUBSTR(:admission_date, 1, 10), 'YYYY-MM-DD'), ${discharge_date ? `TO_TIMESTAMP(SUBSTR(:discharge_date, 1, 10), 'YYYY-MM-DD')` : 'NULL'}, :status)
            RETURNING admission_id INTO :id
        `;
        const binds = {
            patient_id: Number(patient_id),
            bed_id: Number(bed_id),
            admission_date: admission_date,
            status,
            id: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT }
        };
        if (discharge_date) {
            binds.discharge_date = discharge_date;
        }

        const result = await runQuery(sql, binds);
        const newId = result.outBinds.id[0];

        res.status(201).json({
            admission_id: Number(newId),
            patient_id: Number(patient_id),
            bed_id: Number(bed_id),
            admission_date,
            discharge_date: discharge_date || '',
            status
        });
    } catch (error) {
        console.error('POST /api/admissions Error:', error.message);
        res.status(500).json({ message: 'Failed to create admission record', details: error.message });
    }
});


app.put('/api/admissions/:id', async (req, res) => {
    const { id } = req.params;
    const { patient_id, bed_id, admission_date, discharge_date, status = 'Admitted' } = req.body;

    if (!patient_id || !bed_id || !admission_date) {
        return res.status(400).json({ message: 'Patient, Bed, and Admission Date are required' });
    }

    try {
        const sql = `
            UPDATE trn_ipd_admission
            SET patient_id = :patient_id,
                bed_id = :bed_id,
                admission_date = TO_TIMESTAMP(SUBSTR(:admission_date, 1, 10), 'YYYY-MM-DD'),
                discharge_date = ${discharge_date ? `TO_TIMESTAMP(SUBSTR(:discharge_date, 1, 10), 'YYYY-MM-DD')` : 'NULL'},
                status = :status
            WHERE admission_id = :id
        `;
        const binds = {
            patient_id: Number(patient_id),
            bed_id: Number(bed_id),
            admission_date: admission_date,
            status,
            id: Number(id)
        };
        if (discharge_date) {
            binds.discharge_date = discharge_date;
        }

        const result = await runQuery(sql, binds);
        if (result.rowsAffected === 0) {
            return res.status(404).json({ message: `Admission record with ID ${id} not found.` });
        }

        res.json({
            admission_id: Number(id),
            patient_id: Number(patient_id),
            bed_id: Number(bed_id),
            admission_date,
            discharge_date: discharge_date || '',
            status
        });
    } catch (error) {
        console.error('PUT /api/admissions/:id Error:', error.message);
        res.status(500).json({ message: 'Failed to update admission record', details: error.message });
    }
});

module.exports = app;
