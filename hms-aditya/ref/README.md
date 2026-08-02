# HMS Project Package
## Hospital Management System — Internship Project
**Oracle 23ai + Node.js + HTML/CSS/JS**

---

## 👥 Team Assignments

| Member | Tables | Priority | Complexity |
|--------|--------|----------|------------|
| **Aditya** | `mst_department` + `mst_doctor` | 🔴 START FIRST | Medium |
| **Mohsin** | `mst_patient` + `mst_insurance` | 🟡 After schema setup | High |
| **Anvith** | `mst_role` + `mst_staff` | 🟡 Needs Aditya's dept data | Medium |
| **Sumit** | `mst_bed` + `mst_medicine` + `mst_lab_test` | 🟡 Bed needs dept data | Medium |

> ⚠️ **Aditya must run `01_schema.sql` and `02_seed_data.sql` first, then share that the DB is ready.** This unblocks everyone else.

### Build Dependency Map
```
mst_department (Aditya)  ←── needed by ──→  mst_doctor (Aditya)
                                         →  mst_bed    (Sumit)
                                         →  mst_staff  (Anvith)

mst_role (Anvith)        ←── needed by ──→  mst_staff  (Anvith)

mst_patient  (Mohsin)   ─── independent
mst_insurance(Mohsin)   ─── independent
mst_medicine (Sumit)    ─── independent
mst_lab_test (Sumit)    ─── independent
```

---

## 📁 Project Structure

```
hms-package/
├── db/
│   ├── 00_setup_user.sql    ← Run ONCE as SYSDBA — creates Oracle user
│   ├── 01_schema.sql        ← Creates all 9 tables
│   └── 02_seed_data.sql     ← Inserts dummy data for all tables
└── server/
    ├── server.js            ← Node.js backend (shared by all members)
    └── package.json         ← Dependencies
```

---

## ✅ Prerequisites

| Tool | Check Command | Required Version |
|------|--------------|-----------------|
| Node.js | `node -v` | ≥ 18.x |
| npm | `npm -v` | ≥ 8.x |
| Docker | `docker --version` | Any recent |
| Oracle 23ai | `docker ps` | Running on port 1521 |

Install Node.js on Mac: `brew install node`

---

## 🚀 Setup — Step by Step

### Step 1 — Verify Oracle Docker is Running
```bash
docker ps
docker port <your_container_name>
# Should show:  1521/tcp -> 0.0.0.0:1521
```

### Step 2 — Create the HMS Oracle User (ONCE, as SYSDBA)
```bash
docker exec -it <your_container_name> sqlplus SYS/"<your_sys_password>"@localhost:1521/FREEPDB1 AS SYSDBA
```
Then in SQL*Plus: paste contents of `db/00_setup_user.sql`

### Step 3 — Create Tables (as hms_user)
```bash
sqlplus hms_user/"Hms@12345"@localhost:1521/FREEPDB1
```
```sql
@/full/path/to/db/01_schema.sql
```
Should list all 9 table names at end.

### Step 4 — Load Seed Data
```sql
@/full/path/to/db/02_seed_data.sql
```
Should show row counts for all 9 tables.

### Step 5 — Start the Backend Server
```bash
cd hms-package/server
npm install        # First time only
npm start
```
Should print:
```
🏥  HMS Backend Server  v1.0
  Server   →  http://localhost:3000
```

### Step 6 — Verify
Open browser: `http://localhost:3000/health` → should return OK JSON
Open browser: `http://localhost:3000/api/mst_department` → should return 5 departments

---

## 🌐 API Reference

### GET all records
```javascript
const res  = await fetch('http://localhost:3000/api/mst_department');
const json = await res.json();
// json.data → array of objects
```

### POST insert record
```javascript
const res = await fetch('http://localhost:3000/api/mst_patient', {
  method  : 'POST',
  headers : { 'Content-Type': 'application/json' },
  body    : JSON.stringify({
    uhid       : 'HMS/2026/000005',
    first_name : 'Test',
    gender     : 'Male',
    dob        : '1990-01-01',   // YYYY-MM-DD format for dates
    mobile_no  : '9876543210',
    status     : 'Active'
  })
});
const json = await res.json();
// json.success → true/false
// json.message or json.error
```

### GET next UHID (Mohsin — Patient form only)
```javascript
const res  = await fetch('http://localhost:3000/api/next-uhid');
const json = await res.json();
// json.uhid → "HMS/2026/000004"
```

---

## 🎨 CSS Design Tokens (Use in ALL forms)

```css
:root {
  /* Colours */
  --color-bg-page       : #EBF0F7;
  --color-bg-card       : #FFFFFF;
  --color-primary       : #1D4E6B;
  --color-primary-hover : #2C6E96;
  --color-danger        : #C0392B;
  --color-danger-light  : #FDEDEC;
  --color-border        : #CDD5E0;
  --color-border-focus  : #1D4E6B;
  --color-label         : #4A5568;
  --color-text          : #2D3748;
  --color-placeholder   : #A0AEC0;
  --color-footer-bg     : #1A2B3C;
  --color-footer-text   : #CBD5E0;
  --color-badge-new     : #2196A0;
  --color-success       : #27AE60;

  /* Typography */
  --font-family  : 'Inter', sans-serif;

  /* Shape */
  --radius-card  : 8px;
  --radius-input : 6px;
  --radius-btn   : 8px;
  --shadow-card  : 0 2px 8px rgba(0,0,0,0.08);
}
```

---

## 📋 Form Fields Reference

### Mohsin — `mst_patient`
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| uhid | Text (readonly) | ✅ | Auto-gen from `/api/next-uhid` |
| first_name | Text | ✅ | |
| last_name | Text | | |
| gender | Dropdown | ✅ | Male / Female / Other |
| dob | Date | ✅ | |
| mobile_no | Text | ✅ | 10-digit |
| email | Email | | |
| blood_group | Dropdown | | A+/A-/B+/B-/AB+/AB-/O+/O- |
| address | Textarea | | |
| city | Text | | |
| state | Text | | |
| pincode | Text | | |
| emergency_contact_name | Text | | |
| emergency_contact_no | Text | | |
| status | Dropdown | ✅ | Active / Inactive / Deceased |

### Mohsin — `mst_insurance`
| Field | Type | Required |
|-------|------|----------|
| provider_name | Text | ✅ |
| tpa_name | Text | |
| policy_type | Text | |
| coverage_type | Dropdown | | Cashless / Reimbursement / Both |
| contact_no | Text | |
| email | Email | |
| status | Dropdown | ✅ |

---

### Aditya — `mst_department` ⚠️ DO THIS FIRST
| Field | Type | Required |
|-------|------|----------|
| dept_code | Text | ✅ | e.g. CARD |
| department_name | Text | ✅ | |
| description | Textarea | | |
| status | Dropdown | ✅ | Active / Inactive |

### Aditya — `mst_doctor`
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| doctor_code | Text | ✅ | e.g. DOC005 |
| doctor_name | Text | ✅ | |
| department_id | Dropdown | | GET `/api/mst_department` |
| specialization | Text | | |
| qualification | Text | | |
| license_no | Text | ✅ | NMC Reg No. |
| mobile_no | Text | | |
| email | Email | | |
| consultation_fee | Number | | |
| joining_date | Date | | |
| status | Dropdown | ✅ | Active / Inactive / On Leave |

---

### Anvith — `mst_role` ⚠️ DO THIS BEFORE STAFF
| Field | Type | Required |
|-------|------|----------|
| role_name | Text | ✅ |
| description | Textarea | |
| status | Dropdown | ✅ |

### Anvith — `mst_staff`
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| employee_code | Text | ✅ | e.g. EMP005 |
| staff_name | Text | ✅ | |
| gender | Dropdown | | Male / Female / Other |
| role_id | Dropdown | | GET `/api/mst_role` |
| department_id | Dropdown | | GET `/api/mst_department` |
| mobile_no | Text | | |
| email | Email | | |
| joining_date | Date | | |
| status | Dropdown | ✅ | Active / Inactive / Resigned |

---

### Sumit — `mst_bed`
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| bed_number | Text | ✅ | e.g. BED-G03 |
| ward_name | Text | ✅ | |
| department_id | Dropdown | | GET `/api/mst_department` |
| floor_number | Text | | |
| bed_type | Dropdown | | General / Semi-Private / Private / ICU / HDU / NICU |
| status | Dropdown | ✅ | Available / Occupied / Under Maintenance / Reserved |

### Sumit — `mst_medicine`
| Field | Type | Required |
|-------|------|----------|
| medicine_name | Text | ✅ |
| generic_name | Text | |
| category | Text | |
| unit_of_meas | Dropdown | ✅ | Tablet / Capsule / ml / Syrup / Vial / Strip |
| unit_price | Number | ✅ |
| current_stock | Number | ✅ |
| reorder_level | Number | ✅ |
| manufacturer | Text | |
| status | Dropdown | ✅ |

### Sumit — `mst_lab_test`
| Field | Type | Required |
|-------|------|----------|
| test_code | Text | ✅ | e.g. CBC |
| test_name | Text | ✅ |
| test_category | Dropdown | | Haematology / Biochemistry / Microbiology / Radiology / Pathology / Other |
| sample_type | Text | |
| test_fee | Number | ✅ |
| turnaround_hours | Number | |
| status | Dropdown | ✅ |

---

## 🐛 Common Errors & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `ORA-01017: invalid username/password` | Wrong credentials | Check `DB_CONFIG` in server.js |
| `ORA-12541: no listener` | Oracle Docker not running | `docker start <container>` |
| `ORA-00942: table does not exist` | Schema not created | Run `01_schema.sql` |
| `Duplicate entry` | UNIQUE violation | Use a different unique value |
| `Invalid reference` | FK to non-existent parent | Insert parent record first / run seed data |
| `fetch failed / ECONNREFUSED` | Server not running | `npm start` in `/server` folder |
| CORS error in browser | Same — server not running | `npm start` |

---

## 🔑 Credentials

| Item | Value |
|------|-------|
| Oracle host | `localhost` |
| Oracle port | `1521` |
| Service | `FREEPDB1` |
| HMS DB user | `hms_user` |
| HMS password | `Hms@12345` |
| Backend URL | `http://localhost:3000` |
