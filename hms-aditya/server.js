const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const oracledb = require('oracledb');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;



const { getConnection } = require('../config/db.js');
let useFallback = false;

const MOCK_DB_DIR = path.join(__dirname, 'mock_db');
if (!fs.existsSync(MOCK_DB_DIR)) {
  fs.mkdirSync(MOCK_DB_DIR);
}

const initMockFile = (filename, defaultData) => {
  const filePath = path.join(MOCK_DB_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
  }
};

initMockFile('mst_department.json', [
  { department_id: 1, department_name: 'Cardiology', description: 'Heart and blood vessels' },
  { department_id: 2, department_name: 'Orthopaedics', description: 'Bone and joint care' },
  { department_id: 3, department_name: 'Neurology', description: 'Brain and nervous system' }
]);

initMockFile('mst_patient.json', [
  {
    patient_id: 1,
    uhid: 'HMS/2026/000001',
    first_name: 'Rahul',
    last_name: 'Sharma',
    gender: 'Male',
    dob: '1985-03-15',
    mobile_no: '9876543210',
    email: 'rahul.sharma@email.com',
    blood_group: 'B+',
    address: '12, Andheri West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400058',
    emergency_contact_name: 'Sunita Sharma',
    emergency_contact_no: '9765432109',
    status: 'Active'
  }
]);

initMockFile('mst_role.json', [
  { role_id: 1, role_name: 'Admin', description: 'System Administrator with full access' },
  { role_id: 2, role_name: 'Doctor', description: 'Clinical Doctor role' },
  { role_id: 3, role_name: 'Nurse', description: 'Nursing staff role' }
]);

initMockFile('mst_insurance.json', [
  { insurance_id: 1, provider_name: 'Star Health and Allied Insurance', policy_type: 'Medi-Classic Individual' },
  { insurance_id: 2, provider_name: 'New India Assurance', policy_type: 'Floater Mediclaim Policy' },
  { insurance_id: 3, provider_name: 'United India Insurance', policy_type: 'Family Health Optima' }
]);

initMockFile('mst_common_dropdown.json', [
  { dropdown_id: 1, field_name: 'Gender', option_value: 'Male', status: 'Active' },
  { dropdown_id: 2, field_name: 'Gender', option_value: 'Female', status: 'Active' },
  { dropdown_id: 3, field_name: 'Gender', option_value: 'Other', status: 'Active' },
  { dropdown_id: 4, field_name: 'Blood Group', option_value: 'A+', status: 'Active' },
  { dropdown_id: 5, field_name: 'Blood Group', option_value: 'A-', status: 'Active' },
  { dropdown_id: 6, field_name: 'Blood Group', option_value: 'B+', status: 'Active' },
  { dropdown_id: 7, field_name: 'Blood Group', option_value: 'B-', status: 'Active' },
  { dropdown_id: 8, field_name: 'Blood Group', option_value: 'AB+', status: 'Active' },
  { dropdown_id: 9, field_name: 'Blood Group', option_value: 'AB-', status: 'Active' },
  { dropdown_id: 10, field_name: 'Blood Group', option_value: 'O+', status: 'Active' },
  { dropdown_id: 11, field_name: 'Blood Group', option_value: 'O-', status: 'Active' },
  { dropdown_id: 12, field_name: 'Department Status', option_value: 'Active', status: 'Active' },
  { dropdown_id: 13, field_name: 'Department Status', option_value: 'Inactive', status: 'Active' },
  { dropdown_id: 14, field_name: 'Role Status', option_value: 'Active', status: 'Active' },
  { dropdown_id: 15, field_name: 'Role Status', option_value: 'Inactive', status: 'Active' },
  { dropdown_id: 16, field_name: 'Patient Status', option_value: 'Active', status: 'Active' },
  { dropdown_id: 17, field_name: 'Patient Status', option_value: 'Inactive', status: 'Active' },
  { dropdown_id: 18, field_name: 'Patient Status', option_value: 'Deceased', status: 'Active' },
  { dropdown_id: 19, field_name: 'Doctor Status', option_value: 'Active', status: 'Active' },
  { dropdown_id: 20, field_name: 'Doctor Status', option_value: 'Inactive', status: 'Active' },
  { dropdown_id: 21, field_name: 'Doctor Status', option_value: 'On Leave', status: 'Active' },
  { dropdown_id: 22, field_name: 'Bed Status', option_value: 'Available', status: 'Active' },
  { dropdown_id: 23, field_name: 'Bed Status', option_value: 'Occupied', status: 'Active' },
  { dropdown_id: 24, field_name: 'Bed Status', option_value: 'Under Maintenance', status: 'Active' },
  { dropdown_id: 25, field_name: 'Bed Status', option_value: 'Reserved', status: 'Active' },
  { dropdown_id: 26, field_name: 'Staff Status', option_value: 'Active', status: 'Active' },
  { dropdown_id: 27, field_name: 'Staff Status', option_value: 'Inactive', status: 'Active' },
  { dropdown_id: 28, field_name: 'Staff Status', option_value: 'Resigned', status: 'Active' },
  { dropdown_id: 29, field_name: 'Medicine Status', option_value: 'Active', status: 'Active' },
  { dropdown_id: 30, field_name: 'Medicine Status', option_value: 'Inactive', status: 'Active' },
  { dropdown_id: 31, field_name: 'Lab Test Status', option_value: 'Active', status: 'Active' },
  { dropdown_id: 32, field_name: 'Lab Test Status', option_value: 'Inactive', status: 'Active' },
  { dropdown_id: 33, field_name: 'Insurance Status', option_value: 'Active', status: 'Active' },
  { dropdown_id: 34, field_name: 'Insurance Status', option_value: 'Inactive', status: 'Active' },
  { dropdown_id: 35, field_name: 'Bed Type', option_value: 'General', status: 'Active' },
  { dropdown_id: 36, field_name: 'Bed Type', option_value: 'Semi-Private', status: 'Active' },
  { dropdown_id: 37, field_name: 'Bed Type', option_value: 'Private', status: 'Active' },
  { dropdown_id: 38, field_name: 'Bed Type', option_value: 'ICU', status: 'Active' },
  { dropdown_id: 39, field_name: 'Bed Type', option_value: 'HDU', status: 'Active' },
  { dropdown_id: 40, field_name: 'Bed Type', option_value: 'NICU', status: 'Active' },
  { dropdown_id: 41, field_name: 'Unit of Meas', option_value: 'Tablet', status: 'Active' },
  { dropdown_id: 42, field_name: 'Unit of Meas', option_value: 'Capsule', status: 'Active' },
  { dropdown_id: 43, field_name: 'Unit of Meas', option_value: 'ml', status: 'Active' },
  { dropdown_id: 44, field_name: 'Unit of Meas', option_value: 'Syrup', status: 'Active' },
  { dropdown_id: 45, field_name: 'Unit of Meas', option_value: 'Vial', status: 'Active' },
  { dropdown_id: 46, field_name: 'Unit of Meas', option_value: 'Strip', status: 'Active' },
  { dropdown_id: 47, field_name: 'Test Category', option_value: 'Haematology', status: 'Active' },
  { dropdown_id: 48, field_name: 'Test Category', option_value: 'Biochemistry', status: 'Active' },
  { dropdown_id: 49, field_name: 'Test Category', option_value: 'Microbiology', status: 'Active' },
  { dropdown_id: 50, field_name: 'Test Category', option_value: 'Radiology', status: 'Active' },
  { dropdown_id: 51, field_name: 'Test Category', option_value: 'Pathology', status: 'Active' },
  { dropdown_id: 52, field_name: 'Test Category', option_value: 'Other', status: 'Active' },
  { dropdown_id: 53, field_name: 'Coverage Type', option_value: 'Cashless', status: 'Active' },
  { dropdown_id: 54, field_name: 'Coverage Type', option_value: 'Reimbursement', status: 'Active' },
  { dropdown_id: 55, field_name: 'Coverage Type', option_value: 'Both', status: 'Active' }
]);

initMockFile('mst_medicine.json', [
  { medicine_id: 1, medicine_name: "Crocin 500mg", generic_name: "Paracetamol", category: "Analgesic / Antipyretic", unit_of_meas: "Tablet", unit_price: 2.50, current_stock: 500, reorder_level: 50, manufacturer: "GSK India", status: "Active" },
  { medicine_id: 2, medicine_name: "Mox 250mg", generic_name: "Amoxicillin", category: "Antibiotic", unit_of_meas: "Capsule", unit_price: 8.00, current_stock: 200, reorder_level: 30, manufacturer: "Ranbaxy", status: "Active" },
  { medicine_id: 3, medicine_name: "Omez 20mg", generic_name: "Omeprazole", category: "Antacid / PPI", unit_of_meas: "Capsule", unit_price: 5.00, current_stock: 300, reorder_level: 50, manufacturer: "Dr. Reddy's", status: "Active" }
]);

initMockFile('trn_inventory_stock.json', [
  { stock_txn_id: 1, medicine_id: 1, txn_type: "IN", quantity: 100 },
  { stock_txn_id: 2, medicine_id: 2, txn_type: "IN", quantity: 50 },
  { stock_txn_id: 3, medicine_id: 1, txn_type: "OUT", quantity: 10 }
]);

initMockFile('trn_billing.json', [
  { bill_id: 1, patient_id: 1, bill_date: "2026-08-01", gross_amount: 500.00, net_amount: 450.00 },
  { bill_id: 2, patient_id: 2, bill_date: "2026-08-02", gross_amount: 200.00, net_amount: 200.00 },
  { bill_id: 3, patient_id: 3, bill_date: "2026-07-31", gross_amount: 1200.00, net_amount: 1000.00 }
]);

initMockFile('trn_payment.json', [
  { payment_id: 1, bill_id: 1, payment_mode: "Cash", amount_paid: 450.00 },
  { payment_id: 2, bill_id: 2, payment_mode: "UPI", amount_paid: 200.00 },
  { payment_id: 3, bill_id: 3, payment_mode: "Card", amount_paid: 1000.00 }
]);

async function initDb() {
  if (process.env.DB_FALLBACK === 'true') {
    useFallback = true;
    return;
  }
  try {
    oracledb = require('oracledb');
    const connection = await oracledb.getConnection({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: process.env.DB_CONNECT_STRING
    });
    await connection.close();
  } catch (err) {
    useFallback = true;
  }
}

async function runQuery(sql, binds = {}, options = {}) {
  if (useFallback) {
    throw new Error('Database operating in Mock Mode. DB connection is offline.');
  }
  let connection;
  try {
    connection = await getConnection();
    const isWrite = /^(INSERT|UPDATE|DELETE)\s/i.test(sql.trim());
    if (isWrite) options.autoCommit = true;
    // Use OUT_FORMAT_OBJECT by default for named access
    if (!options.outFormat) options.outFormat = oracledb.OUT_FORMAT_OBJECT;
    const result = await connection.execute(sql, binds, options);
    return result;
  } catch (err) {
    throw err;
  } finally {
    if (connection) {
      try { await connection.close(); } catch (closeErr) {}
    }
  }
}


function readMockData(table) {
  const filePath = path.join(MOCK_DB_DIR, `${table}.json`);
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeMockData(table, data) {
  const filePath = path.join(MOCK_DB_DIR, `${table}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

app.get('/health', (req, res) => {
  res.json({ status: 'OK', mode: useFallback ? 'Mock (JSON File)' : 'Oracle Database Connected' });
});

app.get('/getCommonDropdown', async (req, res) => {
  if (useFallback) {
    const data = readMockData('mst_common_dropdown');
    const arrayData = data.map(item => [
      item.dropdown_id,
      item.field_name,
      item.option_value,
      item.status
    ]);
    return res.json(arrayData);
  }
  try {
    const result = await runQuery(
      'SELECT dropdown_id, field_name, option_value, status FROM mst_common_dropdown ORDER BY dropdown_id'
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/saveCommonDropdown', async (req, res) => {
  const { id, field_name, option_value, status } = req.body;
  if (!field_name || !option_value || !status) {
    return res.status(400).send('Required fields missing');
  }
  const capFieldName = field_name.trim().charAt(0).toUpperCase() + field_name.trim().slice(1);
  const capOptionValue = option_value.trim().charAt(0).toUpperCase() + option_value.trim().slice(1);
  const capStatus = status.trim().charAt(0).toUpperCase() + status.trim().slice(1);

  if (useFallback) {
    const data = readMockData('mst_common_dropdown');
    if (id && id !== "") {
      const index = data.findIndex(d => d.dropdown_id === parseInt(id, 10));
      if (index === -1) {
        return res.status(404).send('Record not found');
      }
      data[index] = {
        dropdown_id: parseInt(id, 10),
        field_name: capFieldName,
        option_value: capOptionValue,
        status: capStatus
      };
      writeMockData('mst_common_dropdown', data);
      return res.send('Record updated successfully');
    } else {
      if (data.some(d => d.field_name.toLowerCase() === capFieldName.toLowerCase() && d.option_value.toLowerCase() === capOptionValue.toLowerCase())) {
        return res.status(400).send('Option already exists for this field');
      }
      const newId = data.length > 0 ? Math.max(...data.map(d => d.dropdown_id)) + 1 : 1;
      data.push({
        dropdown_id: newId,
        field_name: capFieldName,
        option_value: capOptionValue,
        status: capStatus
      });
      writeMockData('mst_common_dropdown', data);
      return res.send('Record saved successfully');
    }
  }
  try {
    if (id && id !== "") {
      const sql = `
        UPDATE mst_common_dropdown
        SET field_name = :field_name,
            option_value = :option_value,
            status = :status
        WHERE dropdown_id = :dropdown_id
      `;
      await runQuery(sql, {
        field_name: capFieldName,
        option_value: capOptionValue,
        status: capStatus,
        dropdown_id: parseInt(id, 10)
      });
      res.send('Record updated successfully');
    } else {
      const sql = `
        INSERT INTO mst_common_dropdown (field_name, option_value, status)
        VALUES (:field_name, :option_value, :status)
      `;
      await runQuery(sql, {
        field_name: capFieldName,
        option_value: capOptionValue,
        status: capStatus
      });
      res.send('Record saved successfully');
    }
  } catch (error) {
    let errMsg = error.message;
    if (errMsg.includes('ORA-00001')) {
      errMsg = 'Option already exists for this field.';
    }
    res.status(500).send(errMsg);
  }
});

app.get('/api/common_dropdown', async (req, res) => {
  const fieldName = req.query.field_name;
  if (!fieldName) {
    return res.status(400).json({ success: false, error: 'field_name query parameter is required' });
  }
  if (useFallback) {
    const data = readMockData('mst_common_dropdown');
    const filtered = data.filter(d => d.field_name.toLowerCase() === fieldName.toLowerCase() && d.status === 'Active');
    return res.json({ success: true, data: filtered });
  }
  try {
    const result = await runQuery(
      "SELECT dropdown_id, field_name, option_value, status FROM mst_common_dropdown WHERE LOWER(field_name) = LOWER(:field_name) AND status = 'Active' ORDER BY dropdown_id",
      { field_name: fieldName }
    );
    const data = result.rows.map(row => ({
      dropdown_id: row.DROPDOWN_ID,
      field_name: row.FIELD_NAME,
      option_value: row.OPTION_VALUE,
      status: row.STATUS
    }));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/mst_department', async (req, res) => {
  if (useFallback) {
    const data = readMockData('mst_department');
    return res.json({ success: true, data });
  }
  try {
    const result = await runQuery(
      'SELECT department_id, department_name, description FROM mst_department ORDER BY department_id'
    );
    const data = result.rows.map(row => ({
      department_id: row.DEPARTMENT_ID,
      department_name: row.DEPARTMENT_NAME,
      description: row.DESCRIPTION
    }));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


app.post('/api/mst_department', async (req, res) => {
  const { department_name, description } = req.body;
  if (!department_name) {
    return res.status(400).json({ success: false, error: 'department_name is required' });
  }
  if (useFallback) {
    const data = readMockData('mst_department');
    const nameDup = data.find(d => d.department_name.toLowerCase() === department_name.toLowerCase());
    if (nameDup) {
      return res.status(400).json({ success: false, error: `Department Name '${department_name}' already exists` });
    }
    const newDept = {
      department_id: data.length > 0 ? Math.max(...data.map(d => d.department_id)) + 1 : 1,
      department_name,
      description
    };
    data.push(newDept);
    writeMockData('mst_department', data);
    return res.json({ success: true, message: 'Department saved successfully', data: newDept });
  }
  try {
    const idResult = await runQuery('SELECT NVL(MAX(department_id), 0) + 1 AS NEXT_ID FROM mst_department');
    const newId = idResult.rows[0].NEXT_ID;

    const sql = `
      INSERT INTO mst_department (department_id, department_name, description)
      VALUES (:department_id, :department_name, :description)
    `;
    await runQuery(sql, {
      department_id: newId,
      department_name,
      description: description || null
    });
    res.json({ success: true, message: 'Department saved successfully', data: { department_id: newId, department_name, description } });
  } catch (error) {
    let errMsg = error.message;
    if (errMsg.includes('ORA-00001')) {
      errMsg = 'Department name already exists in database.';
    }
    res.status(500).json({ success: false, error: errMsg });
  }
});

app.put('/api/mst_department/:id', async (req, res) => {
  const department_id = parseInt(req.params.id, 10);
  const { department_name, description } = req.body;
  if (!department_name) {
    return res.status(400).json({ success: false, error: 'department_name is required' });
  }
  if (useFallback) {
    const data = readMockData('mst_department');
    const index = data.findIndex(d => d.department_id === department_id);
    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Department not found' });
    }
    const nameDup = data.find((d, idx) => idx !== index && d.department_name.toLowerCase() === department_name.toLowerCase());
    if (nameDup) {
      return res.status(400).json({ success: false, error: `Department Name '${department_name}' already exists` });
    }
    data[index] = {
      department_id,
      department_name,
      description
    };
    writeMockData('mst_department', data);
    return res.json({ success: true, message: 'Department updated successfully', data: data[index] });
  }
  try {
    const sql = `
      UPDATE mst_department 
      SET department_name = :department_name, 
          description = :description 
      WHERE department_id = :department_id
    `;
    await runQuery(sql, {
      department_name,
      description: description || null,
      department_id
    });
    res.json({ success: true, message: 'Department updated successfully' });
  } catch (error) {
    let errMsg = error.message;
    if (errMsg.includes('ORA-00001')) {
      errMsg = 'Department name already exists in database.';
    }
    res.status(500).json({ success: false, error: errMsg });
  }
});

app.get('/api/mst_role', async (req, res) => {
  if (useFallback) {
    const data = readMockData('mst_role');
    return res.json({ success: true, data });
  }
  try {
    const result = await runQuery(
      'SELECT role_id, role_name, description FROM mst_role ORDER BY role_id'
    );
    const data = result.rows.map(row => ({
      role_id: row.ROLE_ID,
      role_name: row.ROLE_NAME,
      description: row.DESCRIPTION
    }));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/mst_role', async (req, res) => {
  const { role_name, description } = req.body;
  if (!role_name) {
    return res.status(400).json({ success: false, error: 'role_name is required' });
  }
  if (useFallback) {
    const data = readMockData('mst_role');
    if (data.some(d => d.role_name.toLowerCase() === role_name.toLowerCase())) {
      return res.status(400).json({ success: false, error: 'Role name already exists' });
    }
    const newRole = {
      role_id: data.length > 0 ? Math.max(...data.map(d => d.role_id)) + 1 : 1,
      role_name,
      description
    };
    data.push(newRole);
    writeMockData('mst_role', data);
    return res.json({ success: true, message: 'Role saved successfully', data: newRole });
  }
  try {
    const idResult = await runQuery('SELECT NVL(MAX(role_id), 0) + 1 AS NEXT_ID FROM mst_role');
    const newId = idResult.rows[0].NEXT_ID;

    const sql = `
      INSERT INTO mst_role (role_id, role_name, description)
      VALUES (:role_id, :role_name, :description)
    `;
    await runQuery(sql, {
      role_id: newId,
      role_name,
      description: description || null
    });
    res.json({ success: true, message: 'Role saved successfully', data: { role_id: newId, role_name, description } });
  } catch (error) {
    let errMsg = error.message;
    if (errMsg.includes('ORA-00001')) {
      errMsg = 'Role name already exists in database.';
    }
    res.status(500).json({ success: false, error: errMsg });
  }
});

app.put('/api/mst_role/:id', async (req, res) => {
  const role_id = parseInt(req.params.id, 10);
  const { role_name, description } = req.body;
  if (!role_name) {
    return res.status(400).json({ success: false, error: 'role_name is required' });
  }
  if (useFallback) {
    const data = readMockData('mst_role');
    const index = data.findIndex(d => d.role_id === role_id);
    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Role not found' });
    }
    if (data.some((d, idx) => idx !== index && d.role_name.toLowerCase() === role_name.toLowerCase())) {
      return res.status(400).json({ success: false, error: 'Role name already exists' });
    }
    data[index] = {
      role_id,
      role_name,
      description
    };
    writeMockData('mst_role', data);
    return res.json({ success: true, message: 'Role updated successfully', data: data[index] });
  }
  try {
    const sql = `
      UPDATE mst_role 
      SET role_name = :role_name, 
          description = :description 
      WHERE role_id = :role_id
    `;
    await runQuery(sql, {
      role_name,
      description: description || null,
      role_id
    });
    res.json({ success: true, message: 'Role updated successfully' });
  } catch (error) {
    let errMsg = error.message;
    if (errMsg.includes('ORA-00001')) {
      errMsg = 'Role name already exists in database.';
    }
    res.status(500).json({ success: false, error: errMsg });
  }
});

app.get('/api/mst_patient', async (req, res) => {
  if (useFallback) {
    const data = readMockData('mst_patient');
    return res.json({ success: true, data });
  }
  try {
    const sql = `
      SELECT patient_id, uhid, first_name, last_name, gender, 
             TO_CHAR(dob, 'YYYY-MM-DD'), mobile_no, email, blood_group,
             address, city, state, pincode, emergency_contact_name, 
             emergency_contact_no, status 
      FROM mst_patient ORDER BY patient_id
    `;
    const result = await runQuery(sql);
    const data = result.rows.map(row => ({
      patient_id: row.PATIENT_ID,
      uhid: row.UHID,
      first_name: row.FIRST_NAME,
      last_name: row.LAST_NAME,
      gender: row.GENDER,
      dob: row.DOB,
      mobile_no: row.MOBILE_NO,
      email: row.EMAIL,
      blood_group: row.BLOOD_GROUP,
      address: row.ADDRESS,
      city: row.CITY,
      state: row.STATE,
      pincode: row.PINCODE,
      emergency_contact_name: row.EMERGENCY_CONTACT_NAME,
      emergency_contact_no: row.EMERGENCY_CONTACT_NO,
      status: row.STATUS
    }));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/next-uhid', async (req, res) => {
  const currentYear = new Date().getFullYear();
  const pattern = `HMS/${currentYear}/%`;
  if (useFallback) {
    const data = readMockData('mst_patient');
    const filtered = data.filter(p => p.uhid && p.uhid.startsWith(`HMS/${currentYear}/`));
    let nextNum = 1;
    if (filtered.length > 0) {
      const numbers = filtered.map(p => {
        const parts = p.uhid.split('/');
        return parseInt(parts[2], 10);
      });
      nextNum = Math.max(...numbers) + 1;
    }
    const padded = String(nextNum).padStart(6, '0');
    return res.json({ success: true, uhid: `HMS/${currentYear}/${padded}` });
  }
  try {
    const sql = `
      SELECT MAX(uhid) FROM mst_patient 
      WHERE uhid LIKE :pattern
    `;
    const result = await runQuery(sql, { pattern });
    let nextNum = 1;
    if (result.rows && result.rows[0][0]) {
      const lastUhid = result.rows[0][0];
      const parts = lastUhid.split('/');
      if (parts.length === 3) {
        nextNum = parseInt(parts[2], 10) + 1;
      }
    }
    const padded = String(nextNum).padStart(6, '0');
    res.json({ success: true, uhid: `HMS/${currentYear}/${padded}` });
  } catch (error) {
    const padded = String(1).padStart(6, '0');
    res.json({ success: true, uhid: `HMS/${currentYear}/${padded}` });
  }
});

app.post('/api/mst_patient', async (req, res) => {
  const p = req.body;
  if (!p.uhid || !p.first_name || !p.gender || !p.dob || !p.mobile_no) {
    return res.status(400).json({ success: false, error: 'Required fields missing (uhid, first_name, gender, dob, mobile_no)' });
  }
  if (useFallback) {
    const data = readMockData('mst_patient');
    if (data.some(d => d.uhid === p.uhid)) {
      return res.status(400).json({ success: false, error: 'UHID already exists' });
    }
    const newPatient = {
      patient_id: data.length > 0 ? Math.max(...data.map(d => d.patient_id)) + 1 : 1,
      uhid: p.uhid,
      first_name: p.first_name,
      last_name: p.last_name || null,
      gender: p.gender,
      dob: p.dob,
      mobile_no: p.mobile_no,
      email: p.email || null,
      blood_group: p.blood_group || null,
      address: p.address || null,
      city: p.city || null,
      state: p.state || null,
      pincode: p.pincode || null,
      emergency_contact_name: p.emergency_contact_name || null,
      emergency_contact_no: p.emergency_contact_no || null,
      status: p.status || 'Active'
    };
    data.push(newPatient);
    writeMockData('mst_patient', data);
    return res.json({ success: true, message: 'Patient saved successfully', data: newPatient });
  }
  try {
    const sql = `
      INSERT INTO mst_patient (
        uhid, first_name, last_name, gender, dob, mobile_no, email, blood_group,
        address, city, state, pincode, emergency_contact_name, emergency_contact_no, status
      ) VALUES (
        :uhid, :first_name, :last_name, :gender, TO_DATE(:dob, 'YYYY-MM-DD'), :mobile_no, :email, :blood_group,
        :address, :city, :state, :pincode, :emergency_contact_name, :emergency_contact_no, :status
      )
    `;
    await runQuery(sql, {
      uhid: p.uhid,
      first_name: p.first_name,
      last_name: p.last_name || null,
      gender: p.gender,
      dob: p.dob,
      mobile_no: p.mobile_no,
      email: p.email || null,
      blood_group: p.blood_group || null,
      address: p.address || null,
      city: p.city || null,
      state: p.state || null,
      pincode: p.pincode || null,
      emergency_contact_name: p.emergency_contact_name || null,
      emergency_contact_no: p.emergency_contact_no || null,
      status: p.status || 'Active'
    });
    res.json({ success: true, message: 'Patient saved successfully' });
  } catch (error) {
    let errMsg = error.message;
    if (errMsg.includes('ORA-00001')) {
      errMsg = 'Patient UHID already exists in database.';
    }
    res.status(500).json({ success: false, error: errMsg });
  }
});

app.get('/api/mst_insurance', async (req, res) => {
  if (useFallback) {
    const data = readMockData('mst_insurance');
    return res.json({ success: true, data });
  }
  try {
    const sql = `
      SELECT insurance_id, provider_name, policy_type 
      FROM mst_insurance ORDER BY insurance_id
    `;
    const result = await runQuery(sql);
    const data = result.rows.map(row => ({
      insurance_id: row.INSURANCE_ID,
      provider_name: row.PROVIDER_NAME,
      policy_type: row.POLICY_TYPE
    }));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/mst_insurance', async (req, res) => {
  const ins = req.body;
  if (!ins.provider_name) {
    return res.status(400).json({ success: false, error: 'provider_name is required' });
  }
  if (useFallback) {
    const data = readMockData('mst_insurance');
    const nameDup = data.find(d => d.provider_name.toLowerCase() === ins.provider_name.toLowerCase());
    if (nameDup) {
      return res.status(400).json({ success: false, error: `Insurance Provider Name '${ins.provider_name}' already exists` });
    }
    const newIns = {
      insurance_id: data.length > 0 ? Math.max(...data.map(d => d.insurance_id)) + 1 : 1,
      provider_name: ins.provider_name,
      policy_type: ins.policy_type || null
    };
    data.push(newIns);
    writeMockData('mst_insurance', data);
    return res.json({ success: true, message: 'Insurance saved successfully', data: newIns });
  }
  try {
    const sql = `
      INSERT INTO mst_insurance (
        provider_name, policy_type
      ) VALUES (
        :provider_name, :policy_type
      )
    `;
    await runQuery(sql, {
      provider_name: ins.provider_name,
      policy_type: ins.policy_type || null
    });
    res.json({ success: true, message: 'Insurance saved successfully' });
  } catch (error) {
    let errMsg = error.message;
    if (errMsg.includes('ORA-00001')) {
      errMsg = 'Insurance provider name already exists in database.';
    }
    res.status(500).json({ success: false, error: errMsg });
  }
});

app.put('/api/mst_insurance/:id', async (req, res) => {
  const insurance_id = parseInt(req.params.id, 10);
  const ins = req.body;
  if (!ins.provider_name) {
    return res.status(400).json({ success: false, error: 'provider_name is required' });
  }
  if (useFallback) {
    const data = readMockData('mst_insurance');
    const index = data.findIndex(d => d.insurance_id === insurance_id);
    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Insurance record not found' });
    }
    const nameDup = data.find((d, idx) => idx !== index && d.provider_name.toLowerCase() === ins.provider_name.toLowerCase());
    if (nameDup) {
      return res.status(400).json({ success: false, error: `Insurance Provider Name '${ins.provider_name}' already exists` });
    }
    data[index] = {
      insurance_id,
      provider_name: ins.provider_name,
      policy_type: ins.policy_type || null
    };
    writeMockData('mst_insurance', data);
    return res.json({ success: true, message: 'Insurance updated successfully', data: data[index] });
  }
  try {
    const sql = `
      UPDATE mst_insurance 
      SET provider_name = :provider_name, 
          policy_type = :policy_type 
      WHERE insurance_id = :insurance_id
    `;
    await runQuery(sql, {
      provider_name: ins.provider_name,
      policy_type: ins.policy_type || null,
      insurance_id
    });
    res.json({ success: true, message: 'Insurance updated successfully' });
  } catch (error) {
    let errMsg = error.message;
    if (errMsg.includes('ORA-00001')) {
      errMsg = 'Insurance provider name already exists in database.';
    }
    res.status(500).json({ success: false, error: errMsg });
  }
});

app.get('/api/mst_medicine', async (req, res) => {
  if (useFallback) {
    const data = readMockData('mst_medicine');
    return res.json({ success: true, data });
  }
  try {
    const result = await runQuery('SELECT medicine_id, medicine_name, unit_price, reorder_level FROM mst_medicine ORDER BY medicine_id', {}, {outFormat: require('oracledb').OUT_FORMAT_OBJECT});
    const data = result.rows.map(row => ({
      medicine_id: row.MEDICINE_ID,
      medicine_name: row.MEDICINE_NAME,
      unit_price: row.UNIT_PRICE,
      reorder_level: row.REORDER_LEVEL
    }));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


app.get('/api/trn_inventory_stock', async (req, res) => {
  if (useFallback) {
    const stockData = readMockData('trn_inventory_stock');
    const medData = readMockData('mst_medicine');
    const joined = stockData.map(item => {
      const med = medData.find(m => m.medicine_id === item.medicine_id);
      return {
        ...item,
        medicine_name: med ? med.medicine_name : ''
      };
    });
    return res.json({ success: true, data: joined });
  }
  try {
    const result = await runQuery(`
      SELECT s.stock_txn_id, s.medicine_id, m.medicine_name, s.txn_type, s.quantity 
      FROM trn_inventory_stock s 
      JOIN mst_medicine m ON s.medicine_id = m.medicine_id 
      ORDER BY s.stock_txn_id
    `);
    const data = result.rows.map(row => ({
      stock_txn_id: row[0],
      medicine_id: row[1],
      medicine_name: row[2],
      txn_type: row[3],
      quantity: row[4]
    }));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/trn_inventory_stock', async (req, res) => {
  const { medicine_id, txn_type, quantity } = req.body;
  if (!medicine_id || !txn_type || !quantity) {
    return res.status(400).json({ success: false, error: 'medicine_id, txn_type, and quantity are required' });
  }
  if (useFallback) {
    const data = readMockData('trn_inventory_stock');
    const newTxn = {
      stock_txn_id: data.length > 0 ? Math.max(...data.map(d => d.stock_txn_id)) + 1 : 1,
      medicine_id: parseInt(medicine_id, 10),
      txn_type,
      quantity: parseInt(quantity, 10)
    };
    data.push(newTxn);
    writeMockData('trn_inventory_stock', data);
    return res.json({ success: true, message: 'Stock transaction saved successfully', data: newTxn });
  }
  try {
    const sql = `
      INSERT INTO trn_inventory_stock (medicine_id, txn_type, quantity)
      VALUES (:medicine_id, :txn_type, :quantity)
    `;
    await runQuery(sql, {
      medicine_id: parseInt(medicine_id, 10),
      txn_type,
      quantity: parseInt(quantity, 10)
    });
    res.json({ success: true, message: 'Stock transaction saved successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/trn_inventory_stock/:id', async (req, res) => {
  const stock_txn_id = parseInt(req.params.id, 10);
  const { medicine_id, txn_type, quantity } = req.body;
  if (!medicine_id || !txn_type || !quantity) {
    return res.status(400).json({ success: false, error: 'medicine_id, txn_type, and quantity are required' });
  }
  if (useFallback) {
    const data = readMockData('trn_inventory_stock');
    const index = data.findIndex(d => d.stock_txn_id === stock_txn_id);
    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Stock transaction not found' });
    }
    data[index] = {
      stock_txn_id,
      medicine_id: parseInt(medicine_id, 10),
      txn_type,
      quantity: parseInt(quantity, 10)
    };
    writeMockData('trn_inventory_stock', data);
    return res.json({ success: true, message: 'Stock transaction updated successfully', data: data[index] });
  }
  try {
    const sql = `
      UPDATE trn_inventory_stock 
      SET medicine_id = :medicine_id, 
          txn_type = :txn_type, 
          quantity = :quantity 
      WHERE stock_txn_id = :stock_txn_id
    `;
    await runQuery(sql, {
      medicine_id: parseInt(medicine_id, 10),
      txn_type,
      quantity: parseInt(quantity, 10),
      stock_txn_id
    });
    res.json({ success: true, message: 'Stock transaction updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/trn_billing', async (req, res) => {
  if (useFallback) {
    const data = readMockData('trn_billing');
    return res.json({ success: true, data });
  }
  try {
    const result = await runQuery('SELECT bill_id, patient_id, gross_amount, net_amount FROM trn_billing ORDER BY bill_id');
    const data = result.rows.map(row => ({
      bill_id: row[0],
      patient_id: row[1],
      gross_amount: row[2],
      net_amount: row[3]
    }));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/trn_payment', async (req, res) => {
  if (useFallback) {
    const paymentData = readMockData('trn_payment');
    const billingData = readMockData('trn_billing');
    const joined = paymentData.map(item => {
      const bill = billingData.find(b => b.bill_id === item.bill_id);
      return {
        ...item,
        net_amount: bill ? bill.net_amount : 0
      };
    });
    return res.json({ success: true, data: joined });
  }
  try {
    const result = await runQuery(`
      SELECT p.payment_id, p.bill_id, p.payment_mode, p.amount_paid, b.net_amount 
      FROM trn_payment p 
      JOIN trn_billing b ON p.bill_id = b.bill_id 
      ORDER BY p.payment_id
    `);
    const data = result.rows.map(row => ({
      payment_id: row[0],
      bill_id: row[1],
      payment_mode: row[2],
      amount_paid: row[3],
      net_amount: row[4]
    }));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/trn_payment', async (req, res) => {
  const { bill_id, payment_mode, amount_paid } = req.body;
  if (!bill_id || !payment_mode || amount_paid === undefined) {
    return res.status(400).json({ success: false, error: 'bill_id, payment_mode, and amount_paid are required' });
  }
  if (useFallback) {
    const data = readMockData('trn_payment');
    const newPayment = {
      payment_id: data.length > 0 ? Math.max(...data.map(d => d.payment_id)) + 1 : 1,
      bill_id: parseInt(bill_id, 10),
      payment_mode,
      amount_paid: parseFloat(amount_paid)
    };
    data.push(newPayment);
    writeMockData('trn_payment', data);
    return res.json({ success: true, message: 'Payment saved successfully', data: newPayment });
  }
  try {
    const sql = `
      INSERT INTO trn_payment (bill_id, payment_mode, amount_paid)
      VALUES (:bill_id, :payment_mode, :amount_paid)
    `;
    await runQuery(sql, {
      bill_id: parseInt(bill_id, 10),
      payment_mode,
      amount_paid: parseFloat(amount_paid)
    });
    res.json({ success: true, message: 'Payment saved successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/trn_payment/:id', async (req, res) => {
  const payment_id = parseInt(req.params.id, 10);
  const { bill_id, payment_mode, amount_paid } = req.body;
  if (!bill_id || !payment_mode || amount_paid === undefined) {
    return res.status(400).json({ success: false, error: 'bill_id, payment_mode, and amount_paid are required' });
  }
  if (useFallback) {
    const data = readMockData('trn_payment');
    const index = data.findIndex(d => d.payment_id === payment_id);
    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Payment not found' });
    }
    data[index] = {
      payment_id,
      bill_id: parseInt(bill_id, 10),
      payment_mode,
      amount_paid: parseFloat(amount_paid)
    };
    writeMockData('trn_payment', data);
    return res.json({ success: true, message: 'Payment updated successfully', data: data[index] });
  }
  try {
    const sql = `
      UPDATE trn_payment 
      SET bill_id = :bill_id, 
          payment_mode = :payment_mode, 
          amount_paid = :amount_paid 
      WHERE payment_id = :payment_id
    `;
    await runQuery(sql, {
      bill_id: parseInt(bill_id, 10),
      payment_mode,
      amount_paid: parseFloat(amount_paid),
      payment_id
    });
    res.json({ success: true, message: 'Payment updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = app;
