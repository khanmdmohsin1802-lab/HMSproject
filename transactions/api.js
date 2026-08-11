

const API_BASE_URL = 'http://localhost:3000/api';
// Transaction forms are served by the independent Flask application.
const TRANSACTION_API_BASE_URL = 'http://localhost:8000/api';

const DoctorAPI = {
    
    async getDepartmentsLOV() {
        try {
            const response = await fetch(`${API_BASE_URL}/departments`);
            if (!response.ok) throw new Error('Failed to fetch departments');
            return await response.json();
        } catch (error) {
            console.error('API Error (getDepartmentsLOV):', error);
            
            return [
                { department_id: 1, dept_code: 'CARD', department_name: 'Cardiology' },
                { department_id: 2, dept_code: 'NEUR', department_name: 'Neurology' },
                { department_id: 3, dept_code: 'ORTH', department_name: 'Orthopedics' },
                { department_id: 4, dept_code: 'PEDI', department_name: 'Pediatrics' }
            ];
        }
    },

    
    async getStatusLOV() {
        try {
            const response = await fetch(`${API_BASE_URL}/lov/STATUS`);
            if (!response.ok) throw new Error('Failed to fetch status LOV');
            return await response.json();
        } catch (error) {
            console.error('API Error (getStatusLOV):', error);
            // Fallback options if server is offline
            return [
                { option_value: 'Active', value: 1 },
                { option_value: 'Inactive', value: 0 }
            ];
        }
    },

    
    async getDoctors(query = '') {
        try {
            const url = query 
                ? `${API_BASE_URL}/doctors?search=${encodeURIComponent(query)}`
                : `${API_BASE_URL}/doctors`;
            const response = await fetch(url);
            if (!response.ok) throw new Error('Failed to fetch doctors');
            return await response.json();
        } catch (error) {
            console.error('API Error (getDoctors):', error);
            return [];
        }
    },

   
    async saveDoctor(doctorData) {
        const isUpdate = Boolean(doctorData.doctor_id);
        const url = isUpdate 
            ? `${API_BASE_URL}/doctors/${doctorData.doctor_id}`
            : `${API_BASE_URL}/doctors`;
        const method = isUpdate ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(doctorData)
        });

        if (!response.ok) {
            const errJson = await response.json().catch(() => ({}));
            throw new Error(errJson.message || 'Failed to save doctor record');
        }

        return await response.json();
    }
};

const StaffAPI = {
    
    async getRolesLOV() {
        try {
            const response = await fetch(`${API_BASE_URL}/roles`);
            if (!response.ok) throw new Error('Failed to fetch roles');
            return await response.json();
        } catch (error) {
            console.error('API Error (getRolesLOV):', error);
            return [
                { role_id: 1, role_name: 'Staff Nurse', description: 'Registered nursing staff' },
                { role_id: 2, role_name: 'Pharmacist', description: 'Hospital pharmacy department' },
                { role_id: 3, role_name: 'Lab Technician', description: 'Pathology & diagnostics lab' },
                { role_id: 4, role_name: 'Receptionist', description: 'Front desk & patient reception' }
            ];
        }
    },

    
    async getStaff(query = '') {
        try {
            const url = query 
                ? `${API_BASE_URL}/staff?search=${encodeURIComponent(query)}`
                : `${API_BASE_URL}/staff`;
            const response = await fetch(url);
            if (!response.ok) throw new Error('Failed to fetch staff');
            return await response.json();
        } catch (error) {
            console.error('API Error (getStaff):', error);
            return [];
        }
    },

    
    async saveStaff(staffData) {
        const isUpdate = Boolean(staffData.staff_id);
        const url = isUpdate 
            ? `${API_BASE_URL}/staff/${staffData.staff_id}`
            : `${API_BASE_URL}/staff`;
        const method = isUpdate ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(staffData)
        });

        if (!response.ok) {
            const errJson = await response.json().catch(() => ({}));
            throw new Error(errJson.message || 'Failed to save staff record');
        }

        return await response.json();
    }
};

const AdmissionAPI = {
    
    async getPatientsLOV() {
        try {
            const response = await fetch(`${TRANSACTION_API_BASE_URL}/lov/patients`);
            if (!response.ok) throw new Error('Failed to fetch patients LOV');
            return await response.json();
        } catch (error) {
            console.error('API Error (getPatientsLOV):', error);
            return [
                { patient_id: 1, patient_code: 'PAT-2026-0001', patient_name: 'Alice Smith', mobile_no: '+1-555-0101' },
                { patient_id: 2, patient_code: 'PAT-2026-0002', patient_name: 'Robert Johnson', mobile_no: '+1-555-0102' },
                { patient_id: 3, patient_code: 'PAT-2026-0003', patient_name: 'Elena Rostova', mobile_no: '+1-555-0103' }
            ];
        }
    },

    
    async getBedsLOV() {
        try {
            const response = await fetch(`${TRANSACTION_API_BASE_URL}/lov/beds`);
            if (!response.ok) throw new Error('Failed to fetch beds LOV');
            return await response.json();
        } catch (error) {
            console.error('API Error (getBedsLOV):', error);
            return [
                { bed_id: 1, ward_name: 'General Ward A', bed_number: 'A-101', bed_type: 'General' },
                { bed_id: 2, ward_name: 'General Ward A', bed_number: 'A-102', bed_type: 'General' },
                { bed_id: 3, ward_name: 'ICU Ward 1', bed_number: 'B-101', bed_type: 'ICU' },
                { bed_id: 4, ward_name: 'Private Wing B', bed_number: 'C-201', bed_type: 'Private Deluxe' }
            ];
        }
    },

    
    async getAdmissions(query = '') {
        try {
            const url = query 
                ? `${TRANSACTION_API_BASE_URL}/admissions?search=${encodeURIComponent(query)}`
                : `${TRANSACTION_API_BASE_URL}/admissions`;
            const response = await fetch(url);
            if (!response.ok) throw new Error('Failed to fetch admissions');
            return await response.json();
        } catch (error) {
            console.error('API Error (getAdmissions):', error);
            return [];
        }
    },

    
    async saveAdmission(admissionData) {
        const isUpdate = Boolean(admissionData.admission_id);
        const url = isUpdate 
            ? `${TRANSACTION_API_BASE_URL}/admissions/${admissionData.admission_id}`
            : `${TRANSACTION_API_BASE_URL}/admissions`;
        const method = isUpdate ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(admissionData)
        });

        if (!response.ok) {
            const errJson = await response.json().catch(() => ({}));
            throw new Error(errJson.message || 'Failed to save IPD admission record');
        }

        return await response.json();
    }
};

const LabOrderAPI = {
    async getPatientsLOV() {
        const response = await fetch(`${TRANSACTION_API_BASE_URL}/lov/patients`);
        if (!response.ok) throw new Error('Failed to fetch patients');
        return response.json();
    },

    async getLabTestsLOV() {
        const response = await fetch(`${TRANSACTION_API_BASE_URL}/lov/lab-tests`);
        if (!response.ok) throw new Error('Failed to fetch lab tests');
        return response.json();
    },

    async getLabOrders(query = '') {
        const url = query
            ? `${TRANSACTION_API_BASE_URL}/lab-orders?search=${encodeURIComponent(query)}`
            : `${TRANSACTION_API_BASE_URL}/lab-orders`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch lab orders');
        return response.json();
    },

    async saveLabOrder(orderData) {
        const isUpdate = Boolean(orderData.lab_order_id);
        const url = isUpdate
            ? `${TRANSACTION_API_BASE_URL}/lab-orders/${orderData.lab_order_id}`
            : `${TRANSACTION_API_BASE_URL}/lab-orders`;
        const response = await fetch(url, {
            method: isUpdate ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || 'Failed to save lab order');
        }
        return response.json();
    }
};
