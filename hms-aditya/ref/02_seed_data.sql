-- ============================================================
--  HMS SEED DATA  v1.0
--  Oracle 23ai | Run as: hms_user
--  Run AFTER 01_schema.sql
--
--  This is the STANDARD dataset. All 4 members run this
--  so dropdowns and FK references are consistent.
-- ============================================================

-- ── Order matters: populate parent tables before children ──

-- ═══════════════════════════════════════════════════════════════
--  1. DEPARTMENTS  (no dependencies)
-- ═══════════════════════════════════════════════════════════════
INSERT INTO mst_department (department_name, description)
VALUES ('Cardiology', 'Diagnosis and treatment of heart and cardiovascular diseases');

INSERT INTO mst_department (department_name, description)
VALUES ('Orthopaedics', 'Bone, joint, ligament, muscle and tendon disorders');

INSERT INTO mst_department (department_name, description)
VALUES ('Neurology', 'Disorders of the nervous system, brain and spinal cord');

INSERT INTO mst_department (department_name, description)
VALUES ('General Medicine', 'General medical care and outpatient consultations');

INSERT INTO mst_department (department_name, description)
VALUES ('Paediatrics', 'Medical care for infants, children and adolescents');

-- ═══════════════════════════════════════════════════════════════
--  2. ROLES  (no dependencies)
-- ═══════════════════════════════════════════════════════════════
INSERT INTO mst_role (role_name, description)
VALUES ('Admin', 'System administrator with full access');

INSERT INTO mst_role (role_name, description)
VALUES ('Doctor', 'Licensed medical practitioner');

INSERT INTO mst_role (role_name, description)
VALUES ('Nurse', 'Registered nursing staff');

INSERT INTO mst_role (role_name, description)
VALUES ('Pharmacist', 'Pharmacy and dispensing staff');

INSERT INTO mst_role (role_name, description)
VALUES ('Lab Technician', 'Laboratory testing and reporting staff');

INSERT INTO mst_role (role_name, description)
VALUES ('Receptionist', 'Front desk and patient registration');

INSERT INTO mst_role (role_name, description)
VALUES ('Billing Executive', 'Billing, invoicing and payment processing');

-- ═══════════════════════════════════════════════════════════════
--  3. PATIENTS  (no FK dependencies)
-- ═══════════════════════════════════════════════════════════════
INSERT INTO mst_patient (
    uhid, first_name, last_name, gender, dob, mobile_no,
    email, blood_group, address, city, state, pincode,
    emergency_contact_name, emergency_contact_no, status
) VALUES (
    'HMS/2026/000001', 'Rahul', 'Sharma', 'Male',
    TO_DATE('1985-03-15', 'YYYY-MM-DD'), '9876543210',
    'rahul.sharma@email.com', 'B+',
    '12, Andheri West, Near Station', 'Mumbai', 'Maharashtra', '400058',
    'Sunita Sharma', '9765432109', 'Active'
);

INSERT INTO mst_patient (
    uhid, first_name, last_name, gender, dob, mobile_no,
    email, blood_group, address, city, state, pincode,
    emergency_contact_name, emergency_contact_no, status
) VALUES (
    'HMS/2026/000002', 'Priya', 'Patel', 'Female',
    TO_DATE('1992-07-22', 'YYYY-MM-DD'), '9823456789',
    'priya.patel@email.com', 'O+',
    '45, Koregaon Park, Lane 3', 'Pune', 'Maharashtra', '411001',
    'Rajesh Patel', '9812345678', 'Active'
);

INSERT INTO mst_patient (
    uhid, first_name, last_name, gender, dob, mobile_no,
    email, blood_group, address, city, state, pincode,
    emergency_contact_name, emergency_contact_no, status
) VALUES (
    'HMS/2026/000003', 'Mohammed', 'Khan', 'Male',
    TO_DATE('1978-11-08', 'YYYY-MM-DD'), '9741234567',
    NULL, 'A+',
    '7, Lajpat Nagar, Block B', 'New Delhi', 'Delhi', '110024',
    'Fatima Khan', '9730987654', 'Active'
);

-- ═══════════════════════════════════════════════════════════════
--  4. BEDS  (FK → mst_department)
-- ═══════════════════════════════════════════════════════════════
INSERT INTO mst_bed (bed_number, ward_name, department_id, floor_number, bed_type, status)
VALUES ('BED-G01', 'General Ward', (SELECT department_id FROM mst_department WHERE department_name = 'General Medicine'), 'Ground', 'General', 'Available');

INSERT INTO mst_bed (bed_number, ward_name, department_id, floor_number, bed_type, status)
VALUES ('BED-G02', 'General Ward', (SELECT department_id FROM mst_department WHERE department_name = 'General Medicine'), 'Ground', 'General', 'Occupied');

INSERT INTO mst_bed (bed_number, ward_name, department_id, floor_number, bed_type, status)
VALUES ('BED-ICU01', 'ICU Ward', (SELECT department_id FROM mst_department WHERE department_name = 'Cardiology'), '2nd Floor', 'ICU', 'Available');

INSERT INTO mst_bed (bed_number, ward_name, department_id, floor_number, bed_type, status)
VALUES ('BED-PVT01', 'Private Ward', (SELECT department_id FROM mst_department WHERE department_name = 'Orthopaedics'), '1st Floor', 'Private', 'Available');

INSERT INTO mst_bed (bed_number, ward_name, department_id, floor_number, bed_type, status)
VALUES ('BED-NICU01', 'Paediatric Ward', (SELECT department_id FROM mst_department WHERE department_name = 'Paediatrics'), '3rd Floor', 'NICU', 'Reserved');

-- ═══════════════════════════════════════════════════════════════
--  5. MEDICINES  (no FK dependencies)
-- ═══════════════════════════════════════════════════════════════
INSERT INTO mst_medicine (medicine_name, generic_name, category, unit_of_meas, unit_price, current_stock, reorder_level, manufacturer, status)
VALUES ('Crocin 500mg', 'Paracetamol', 'Analgesic / Antipyretic', 'Tablet', 2.50, 500, 50, 'GSK India', 'Active');

INSERT INTO mst_medicine (medicine_name, generic_name, category, unit_of_meas, unit_price, current_stock, reorder_level, manufacturer, status)
VALUES ('Mox 250mg', 'Amoxicillin', 'Antibiotic', 'Capsule', 8.00, 200, 30, 'Ranbaxy', 'Active');

INSERT INTO mst_medicine (medicine_name, generic_name, category, unit_of_meas, unit_price, current_stock, reorder_level, manufacturer, status)
VALUES ('Omez 20mg', 'Omeprazole', 'Antacid / PPI', 'Capsule', 5.00, 300, 50, 'Dr. Reddy''s', 'Active');

INSERT INTO mst_medicine (medicine_name, generic_name, category, unit_of_meas, unit_price, current_stock, reorder_level, manufacturer, status)
VALUES ('Glycomet 500mg', 'Metformin HCl', 'Antidiabetic', 'Tablet', 3.50, 400, 50, 'USV Pvt. Ltd.', 'Active');

INSERT INTO mst_medicine (medicine_name, generic_name, category, unit_of_meas, unit_price, current_stock, reorder_level, manufacturer, status)
VALUES ('Brufen 400mg', 'Ibuprofen', 'NSAID / Anti-inflammatory', 'Tablet', 4.00, 25, 30, 'Abbott India', 'Active');

-- ═══════════════════════════════════════════════════════════════
--  6. LAB TESTS  (no FK dependencies)
-- ═══════════════════════════════════════════════════════════════
INSERT INTO mst_lab_test (test_code, test_name, test_category, sample_type, test_fee, turnaround_hours, status)
VALUES ('CBC', 'Complete Blood Count', 'Haematology', 'Blood', 250.00, 4, 'Active');

INSERT INTO mst_lab_test (test_code, test_name, test_category, sample_type, test_fee, turnaround_hours, status)
VALUES ('LFT', 'Liver Function Test', 'Biochemistry', 'Blood', 450.00, 6, 'Active');

INSERT INTO mst_lab_test (test_code, test_name, test_category, sample_type, test_fee, turnaround_hours, status)
VALUES ('KFT', 'Kidney Function Test', 'Biochemistry', 'Blood', 400.00, 6, 'Active');

INSERT INTO mst_lab_test (test_code, test_name, test_category, sample_type, test_fee, turnaround_hours, status)
VALUES ('RBS', 'Random Blood Sugar', 'Biochemistry', 'Blood', 80.00, 1, 'Active');

INSERT INTO mst_lab_test (test_code, test_name, test_category, sample_type, test_fee, turnaround_hours, status)
VALUES ('ECG', 'Electrocardiogram', 'Other', 'N/A', 200.00, 1, 'Active');

INSERT INTO mst_lab_test (test_code, test_name, test_category, sample_type, test_fee, turnaround_hours, status)
VALUES ('URINE-RE', 'Urine Routine Examination', 'Pathology', 'Urine', 120.00, 2, 'Active');

-- ═══════════════════════════════════════════════════════════════
--  7. INSURANCE PROVIDERS  (no FK dependencies)
-- ═══════════════════════════════════════════════════════════════
INSERT INTO mst_insurance (provider_name, policy_type)
VALUES ('Star Health and Allied Insurance', 'Medi-Classic Individual');

INSERT INTO mst_insurance (provider_name, policy_type)
VALUES ('New India Assurance', 'Floater Mediclaim Policy');

INSERT INTO mst_insurance (provider_name, policy_type)
VALUES ('United India Insurance', 'Family Health Optima');

-- ═══════════════════════════════════════════════════════════════
--  8. DOCTORS  (FK → mst_department)
-- ═══════════════════════════════════════════════════════════════
INSERT INTO mst_doctor (
    doctor_code, doctor_name, department_id, specialization,
    qualification, license_no, mobile_no, email,
    consultation_fee, joining_date, status
) VALUES (
    'DOC001', 'Dr. Rajesh Mehta',
    (SELECT department_id FROM mst_department WHERE department_name = 'Cardiology'),
    'Interventional Cardiology',
    'MBBS, MD (Cardiology)', 'NMC/2015/12345',
    '9812345678', 'rajesh.mehta@hms.in',
    800.00, TO_DATE('2015-06-01', 'YYYY-MM-DD'), 'Active'
);

INSERT INTO mst_doctor (
    doctor_code, doctor_name, department_id, specialization,
    qualification, license_no, mobile_no, email,
    consultation_fee, joining_date, status
) VALUES (
    'DOC002', 'Dr. Sunita Iyer',
    (SELECT department_id FROM mst_department WHERE department_name = 'Neurology'),
    'Clinical Neurology',
    'MBBS, MD (Neurology), DM (Neurology)', 'NMC/2012/67890',
    '9887654321', 'sunita.iyer@hms.in',
    700.00, TO_DATE('2012-09-15', 'YYYY-MM-DD'), 'Active'
);

INSERT INTO mst_doctor (
    doctor_code, doctor_name, department_id, specialization,
    qualification, license_no, mobile_no, email,
    consultation_fee, joining_date, status
) VALUES (
    'DOC003', 'Dr. Vikram Singh',
    (SELECT department_id FROM mst_department WHERE department_name = 'Orthopaedics'),
    'Joint Replacement Surgery',
    'MBBS, MS (Orthopaedics)', 'NMC/2018/24680',
    '9765432109', 'vikram.singh@hms.in',
    600.00, TO_DATE('2018-03-20', 'YYYY-MM-DD'), 'Active'
);

INSERT INTO mst_doctor (
    doctor_code, doctor_name, department_id, specialization,
    qualification, license_no, mobile_no, email,
    consultation_fee, joining_date, status
) VALUES (
    'DOC004', 'Dr. Ananya Krishnan',
    (SELECT department_id FROM mst_department WHERE department_name = 'Paediatrics'),
    'Neonatology',
    'MBBS, MD (Paediatrics)', 'NMC/2016/13579',
    '9654321098', 'ananya.krishnan@hms.in',
    500.00, TO_DATE('2016-07-01', 'YYYY-MM-DD'), 'Active'
);

-- ═══════════════════════════════════════════════════════════════
--  9. STAFF  (FK → mst_role, mst_department)
-- ═══════════════════════════════════════════════════════════════
INSERT INTO mst_staff (
    employee_code, staff_name, gender, role_id, department_id,
    mobile_no, email, joining_date, status
) VALUES (
    'EMP001', 'Lakshmi Devi', 'Female',
    (SELECT role_id FROM mst_role WHERE role_name = 'Nurse'),
    (SELECT department_id FROM mst_department WHERE department_name = 'General Medicine'),
    '9654321087', 'lakshmi.devi@hms.in',
    TO_DATE('2020-01-15', 'YYYY-MM-DD'), 'Active'
);

INSERT INTO mst_staff (
    employee_code, staff_name, gender, role_id, department_id,
    mobile_no, email, joining_date, status
) VALUES (
    'EMP002', 'Arun Kumar', 'Male',
    (SELECT role_id FROM mst_role WHERE role_name = 'Pharmacist'),
    (SELECT department_id FROM mst_department WHERE department_name = 'General Medicine'),
    '9543210976', 'arun.kumar@hms.in',
    TO_DATE('2019-06-10', 'YYYY-MM-DD'), 'Active'
);

INSERT INTO mst_staff (
    employee_code, staff_name, gender, role_id, department_id,
    mobile_no, email, joining_date, status
) VALUES (
    'EMP003', 'Meena Kumari', 'Female',
    (SELECT role_id FROM mst_role WHERE role_name = 'Lab Technician'),
    (SELECT department_id FROM mst_department WHERE department_name = 'Neurology'),
    '9432109865', 'meena.kumari@hms.in',
    TO_DATE('2021-03-22', 'YYYY-MM-DD'), 'Active'
);

INSERT INTO mst_staff (
    employee_code, staff_name, gender, role_id, department_id,
    mobile_no, email, joining_date, status
) VALUES (
    'EMP004', 'Rohan Desai', 'Male',
    (SELECT role_id FROM mst_role WHERE role_name = 'Receptionist'),
    (SELECT department_id FROM mst_department WHERE department_name = 'General Medicine'),
    '9321098754', 'rohan.desai@hms.in',
    TO_DATE('2022-08-01', 'YYYY-MM-DD'), 'Active'
);

-- ═══════════════════════════════════════════════════════════════
--  10. COMMON DROPDOWN (LOV) SEEDS
-- ═══════════════════════════════════════════════════════════════
-- Gender
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Gender', 'Male', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Gender', 'Female', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Gender', 'Other', 'Active');

-- Blood Group
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Blood Group', 'A+', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Blood Group', 'A-', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Blood Group', 'B+', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Blood Group', 'B-', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Blood Group', 'AB+', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Blood Group', 'AB-', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Blood Group', 'O+', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Blood Group', 'O-', 'Active');

-- Status
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Department Status', 'Active', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Department Status', 'Inactive', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Role Status', 'Active', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Role Status', 'Inactive', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Patient Status', 'Active', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Patient Status', 'Inactive', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Patient Status', 'Deceased', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Doctor Status', 'Active', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Doctor Status', 'Inactive', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Doctor Status', 'On Leave', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Bed Status', 'Available', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Bed Status', 'Occupied', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Bed Status', 'Under Maintenance', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Bed Status', 'Reserved', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Staff Status', 'Active', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Staff Status', 'Inactive', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Staff Status', 'Resigned', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Medicine Status', 'Active', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Medicine Status', 'Inactive', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Lab Test Status', 'Active', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Lab Test Status', 'Inactive', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Insurance Status', 'Active', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Insurance Status', 'Inactive', 'Active');

-- Bed Type
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Bed Type', 'General', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Bed Type', 'Semi-Private', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Bed Type', 'Private', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Bed Type', 'ICU', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Bed Type', 'HDU', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Bed Type', 'NICU', 'Active');

-- Unit of Meas
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Unit of Meas', 'Tablet', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Unit of Meas', 'Capsule', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Unit of Meas', 'ml', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Unit of Meas', 'Syrup', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Unit of Meas', 'Vial', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Unit of Meas', 'Strip', 'Active');

-- Test Category
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Test Category', 'Haematology', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Test Category', 'Biochemistry', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Test Category', 'Microbiology', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Test Category', 'Radiology', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Test Category', 'Pathology', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Test Category', 'Other', 'Active');

-- Coverage Type
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Coverage Type', 'Cashless', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Coverage Type', 'Reimbursement', 'Active');
INSERT INTO mst_common_dropdown (field_name, option_value, status) VALUES ('Coverage Type', 'Both', 'Active');

-- ═══════════════════════════════════════════════════════════════
--  11. INVENTORY STOCK TRANSACTION SEEDS
-- ═══════════════════════════════════════════════════════════════
INSERT INTO trn_inventory_stock (medicine_id, txn_type, quantity) VALUES (1, 'IN', 100);
INSERT INTO trn_inventory_stock (medicine_id, txn_type, quantity) VALUES (2, 'IN', 50);
INSERT INTO trn_inventory_stock (medicine_id, txn_type, quantity) VALUES (1, 'OUT', 10);

-- ═══════════════════════════════════════════════════════════════
--  12. PHARMACY SALE TRANSACTION SEEDS
-- ═══════════════════════════════════════════════════════════════
INSERT INTO trn_pharmacy_sale (patient_id, sale_date, total_amount) VALUES (1, SYSDATE - 1, 250.00);
INSERT INTO trn_pharmacy_sale (patient_id, sale_date, total_amount) VALUES (2, SYSDATE, 120.00);
INSERT INTO trn_pharmacy_sale (patient_id, sale_date, total_amount) VALUES (3, SYSDATE - 2, 450.00);

-- ═══════════════════════════════════════════════════════════════
--  13. BILLING TRANSACTION SEEDS
-- ═══════════════════════════════════════════════════════════════
INSERT INTO trn_billing (patient_id, bill_date, gross_amount, net_amount) VALUES (1, SYSDATE - 1, 500.00, 450.00);
INSERT INTO trn_billing (patient_id, bill_date, gross_amount, net_amount) VALUES (2, SYSDATE, 200.00, 200.00);
INSERT INTO trn_billing (patient_id, bill_date, gross_amount, net_amount) VALUES (3, SYSDATE - 2, 1200.00, 1000.00);

-- ═══════════════════════════════════════════════════════════════
--  14. PAYMENT TRANSACTION SEEDS
-- ═══════════════════════════════════════════════════════════════
INSERT INTO trn_payment (bill_id, payment_mode, amount_paid) VALUES (1, 'Cash', 450.00);
INSERT INTO trn_payment (bill_id, payment_mode, amount_paid) VALUES (2, 'UPI', 200.00);
INSERT INTO trn_payment (bill_id, payment_mode, amount_paid) VALUES (3, 'Card', 1000.00);

COMMIT;

-- ── Verification: Row counts for all tables ──────────────────
SELECT 'mst_department' AS table_name, COUNT(*) AS row_count FROM mst_department UNION ALL
SELECT 'mst_role',       COUNT(*) FROM mst_role       UNION ALL
SELECT 'mst_patient',    COUNT(*) FROM mst_patient     UNION ALL
SELECT 'mst_bed',        COUNT(*) FROM mst_bed         UNION ALL
SELECT 'mst_medicine',   COUNT(*) FROM mst_medicine    UNION ALL
SELECT 'mst_lab_test',   COUNT(*) FROM mst_lab_test    UNION ALL
SELECT 'mst_insurance',  COUNT(*) FROM mst_insurance   UNION ALL
SELECT 'mst_doctor',     COUNT(*) FROM mst_doctor      UNION ALL
SELECT 'mst_staff',      COUNT(*) FROM mst_staff       UNION ALL
SELECT 'mst_common_dropdown', COUNT(*) FROM mst_common_dropdown UNION ALL
SELECT 'trn_inventory_stock', COUNT(*) FROM trn_inventory_stock UNION ALL
SELECT 'trn_pharmacy_sale', COUNT(*) FROM trn_pharmacy_sale UNION ALL
SELECT 'trn_billing', COUNT(*) FROM trn_billing UNION ALL
SELECT 'trn_payment', COUNT(*) FROM trn_payment
ORDER BY 1;
