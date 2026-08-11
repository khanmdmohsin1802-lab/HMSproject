"""Flask API for the IPD Admission and Lab Order transaction forms."""
import os
from contextlib import contextmanager

import oracledb
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__)
CORS(app)

DB_CONFIG = {
    "user": os.getenv("DB_USER", "KHANMDMOHSIN1802_SCHEMA_W2BSC"),
    "password": os.getenv("DB_PASSWORD", "FCPTA4SD3IFCFq8V4YN3KA$9T3CJDY"),
    "dsn": os.getenv("DB_DSN", "tcps://db.freesql.com:2484/26ai_un3c1"),
}
if os.getenv("DB_SYSDBA", "false").lower() == "true":
    DB_CONFIG["mode"] = oracledb.AUTH_MODE_SYSDBA

ADMISSION_STATUSES = {"Admitted", "Discharged", "Transferred", "Cancelled"}
ORDER_STATUSES = {"Pending", "Completed"}


@contextmanager
def connection():
    conn = oracledb.connect(**DB_CONFIG)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def rows_as_dicts(cursor):
    columns = [item[0].lower() for item in cursor.description]
    records = []
    for row in cursor:
        # Oracle returns CLOB columns as LOB objects. Flask's JSON response
        # cannot serialize those objects until their text is read.
        values = [value.read() if isinstance(value, oracledb.LOB) else value for value in row]
        records.append(dict(zip(columns, values)))
    return records


def query(sql, binds=None):
    with connection() as conn:
        with conn.cursor() as cursor:
            cursor.execute(sql, binds or {})
            return rows_as_dicts(cursor)


def fail(message, status=400):
    return jsonify({"message": message}), status


def validate_status(value, allowed, label):
    if value not in allowed:
        raise ValueError(f"{label} must be one of: {', '.join(sorted(allowed))}.")


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "service": "hms-transaction-api"})


@app.get("/api/lov/patients")
def patients_lov():
    return jsonify(query("""
        SELECT patient_id, patient_code, patient_name, mobile_no
        FROM mst_patient WHERE status = 'Active' ORDER BY patient_name
    """))


@app.get("/api/lov/beds")
def beds_lov():
    return jsonify(query("""
        SELECT b.bed_id, b.ward_name, b.bed_number, b.bed_type
        FROM mst_bed b
        WHERE b.status = 'Active'
        ORDER BY b.bed_number
    """))


@app.get("/api/lov/lab-tests")
def lab_tests_lov():
    return jsonify(query("""
        SELECT lab_test_id, test_code, test_name
        FROM mst_lab_test WHERE status = 'Active' ORDER BY test_name
    """))


@app.get("/api/admissions")
def list_admissions():
    search = request.args.get("search", "").strip()
    sql = """
        SELECT a.admission_id, a.patient_id, a.bed_id,
               TO_CHAR(a.admission_date, 'YYYY-MM-DD') AS admission_date,
               TO_CHAR(a.discharge_date, 'YYYY-MM-DD') AS discharge_date,
               a.status, p.patient_name, p.patient_code, b.bed_number, b.ward_name
        FROM trn_ipd_admission a
        JOIN mst_patient p ON p.patient_id = a.patient_id
        JOIN mst_bed b ON b.bed_id = a.bed_id
    """
    binds = {}
    if search:
        sql += """ WHERE TO_CHAR(a.admission_id) LIKE :search
            OR UPPER(p.patient_name) LIKE UPPER(:search)
            OR UPPER(b.bed_number) LIKE UPPER(:search)"""
        binds["search"] = f"%{search}%"
    return jsonify(query(sql + " ORDER BY a.admission_id DESC", binds))


def save_admission(admission_id=None):
    data = request.get_json(silent=True) or {}
    try:
        patient_id, bed_id = int(data["patient_id"]), int(data["bed_id"])
        admission_date = data["admission_date"]
        status = data.get("status", "Admitted")
        validate_status(status, ADMISSION_STATUSES, "Admission status")
    except (KeyError, TypeError, ValueError) as error:
        return fail(str(error) or "Patient, bed, and admission date are required.")
    discharge_date = data.get("discharge_date") or None
    if discharge_date and discharge_date < admission_date:
        return fail("Discharge date cannot be before admission date.")
    binds = {"patient_id": patient_id, "bed_id": bed_id, "admission_date": admission_date,
             "discharge_date": discharge_date, "status": status}
    try:
        with connection() as conn:
            with conn.cursor() as cursor:
                if admission_id is None:
                    new_id = cursor.var(oracledb.NUMBER)
                    cursor.execute("""
                        INSERT INTO trn_ipd_admission
                            (patient_id, bed_id, admission_date, discharge_date, status)
                        VALUES (:patient_id, :bed_id, TO_TIMESTAMP(:admission_date, 'YYYY-MM-DD'),
                                TO_TIMESTAMP(:discharge_date, 'YYYY-MM-DD'), :status)
                        RETURNING admission_id INTO :new_id
                    """, {**binds, "new_id": new_id})
                    admission_id = int(new_id.getvalue()[0])
                else:
                    binds["admission_id"] = admission_id
                    cursor.execute("""
                        UPDATE trn_ipd_admission SET patient_id = :patient_id, bed_id = :bed_id,
                            admission_date = TO_TIMESTAMP(:admission_date, 'YYYY-MM-DD'),
                            discharge_date = TO_TIMESTAMP(:discharge_date, 'YYYY-MM-DD'), status = :status
                        WHERE admission_id = :admission_id
                    """, binds)
                    if not cursor.rowcount:
                        return fail("Admission record not found.", 404)
        return jsonify({"admission_id": admission_id, **binds}), 201 if request.method == "POST" else 200
    except oracledb.Error as error:
        return fail(f"Database error: {error}", 500)


@app.post("/api/admissions")
def create_admission():
    return save_admission()


@app.put("/api/admissions/<int:admission_id>")
def update_admission(admission_id):
    return save_admission(admission_id)


@app.get("/api/lab-orders")
def list_lab_orders():
    search = request.args.get("search", "").strip()
    sql = """
        SELECT o.lab_order_id, o.patient_id, o.lab_test_id, o.result_value, o.order_status,
               p.patient_code, p.patient_name, t.test_code, t.test_name
        FROM trn_lab_order o
        JOIN mst_patient p ON p.patient_id = o.patient_id
        JOIN mst_lab_test t ON t.lab_test_id = o.lab_test_id
    """
    binds = {}
    if search:
        sql += """ WHERE TO_CHAR(o.lab_order_id) LIKE :search
            OR UPPER(p.patient_name) LIKE UPPER(:search)
            OR UPPER(t.test_name) LIKE UPPER(:search)"""
        binds["search"] = f"%{search}%"
    return jsonify(query(sql + " ORDER BY o.lab_order_id DESC", binds))


def save_lab_order(order_id=None):
    data = request.get_json(silent=True) or {}
    try:
        patient_id, lab_test_id = int(data["patient_id"]), int(data["lab_test_id"])
        order_status = data.get("order_status", "Pending")
        validate_status(order_status, ORDER_STATUSES, "Order status")
    except (KeyError, TypeError, ValueError) as error:
        return fail(str(error) or "Patient and lab test are required.")
    binds = {"patient_id": patient_id, "lab_test_id": lab_test_id,
             "result_value": data.get("result_value") or None, "order_status": order_status}
    try:
        with connection() as conn:
            with conn.cursor() as cursor:
                if order_id is None:
                    new_id = cursor.var(oracledb.NUMBER)
                    cursor.execute("""
                        INSERT INTO trn_lab_order (patient_id, lab_test_id, result_value, order_status)
                        VALUES (:patient_id, :lab_test_id, :result_value, :order_status)
                        RETURNING lab_order_id INTO :new_id
                    """, {**binds, "new_id": new_id})
                    order_id = int(new_id.getvalue()[0])
                else:
                    cursor.execute("""
                        UPDATE trn_lab_order SET patient_id = :patient_id, lab_test_id = :lab_test_id,
                            result_value = :result_value, order_status = :order_status
                        WHERE lab_order_id = :lab_order_id
                    """, {**binds, "lab_order_id": order_id})
                    if not cursor.rowcount:
                        return fail("Lab order record not found.", 404)
        return jsonify({"lab_order_id": order_id, **binds}), 201 if request.method == "POST" else 200
    except oracledb.Error as error:
        return fail(f"Database error: {error}", 500)


@app.post("/api/lab-orders")
def create_lab_order():
    return save_lab_order()


@app.put("/api/lab-orders/<int:order_id>")
def update_lab_order(order_id):
    return save_lab_order(order_id)


@app.get("/admission")
def admission_form():
    return send_from_directory(BASE_DIR, "ipd_admission.html")


@app.get("/ipd-order")
def lab_order_form():
    return send_from_directory(BASE_DIR, "ipd_order.html")


@app.get("/<path:filename>")
def static_files(filename):
    # Keep configuration and source files out of the development server.
    allowed = {"style.css", "api.js", "ipd_admission.js", "ipd_order.js"}
    if filename not in allowed:
        return fail("File not found.", 404)
    return send_from_directory(BASE_DIR, filename)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "8000")), debug=True)
