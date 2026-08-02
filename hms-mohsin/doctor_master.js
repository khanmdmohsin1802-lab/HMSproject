/**
 * doctor_master.js — jitne bhi Controller & UI interaction ke logic hai Doctor Master Entry ke !!
 */

document.addEventListener('DOMContentLoaded', async () => {
    
    const form = document.getElementById('doctorMasterForm');
    const statusMsg = document.getElementById('statusMessage');
    const deptSelect = document.getElementById('department_id');
    const lookupDropdown = document.getElementById('lookupDropdown');

    
    const doctorIdInput = document.getElementById('doctor_id');
    const doctorCodeInput = document.getElementById('doctor_code');
    const doctorNameInput = document.getElementById('doctor_name');
    const specializationInput = document.getElementById('specialization');
    const feeInput = document.getElementById('consultation_fee');
    const statusSelect = document.getElementById('status');

    
    const errDoctorCode = document.getElementById('err_doctor_code');
    const errDoctorName = document.getElementById('err_doctor_name');
    const errDept = document.getElementById('err_department_id');
    const errFee = document.getElementById('err_consultation_fee');

     
    const btnModeFind = document.getElementById('btnModeFind');
    const btnModeNew = document.getElementById('btnModeNew');
    const btnSave = document.getElementById('btnSave');
    const btnPrevious = document.getElementById('btnPrevious');
    const btnNext = document.getElementById('btnNext');
    const btnExit = document.getElementById('btnExit');

    
    const exitModal = document.getElementById('exitModal');
    const btnExitYes = document.getElementById('btnExitYes');
    const btnExitNo = document.getElementById('btnExitNo');

    const helpModal = document.getElementById('helpModal');
    const helpModalMessage = document.getElementById('helpModalMessage');
    const btnHelpOk = document.getElementById('btnHelpOk');

    const unsavedModal = document.getElementById('unsavedModal');
    const btnUnsavedSave = document.getElementById('btnUnsavedSave');
    const btnUnsavedDiscard = document.getElementById('btnUnsavedDiscard');
    const btnUnsavedCancel = document.getElementById('btnUnsavedCancel');

    const alertModal = document.getElementById('alertModal');
    const alertModalTitle = document.getElementById('alertModalTitle');
    const alertModalMessage = document.getElementById('alertModalMessage');
    const btnAlertOk = document.getElementById('btnAlertOk');

    // State
    let currentMode = 'NEW'; // ya tou NEW nhi tou FIND
    let doctorsList = [];
    let currentDoctorIndex = -1;
    let nextPredictedId = 101;
    let originalRecordData = null;
    let pendingNavigationAction = null;

    // --- 1. Helper Modals ---
    function showAlert(title, message) {
        alertModalTitle.textContent = title;
        alertModalMessage.textContent = message;
        alertModal.classList.add('active');
    }

    btnAlertOk.addEventListener('click', () => {
        alertModal.classList.remove('active');
    });

    function showHelpModal(messageText) {
        helpModalMessage.textContent = messageText;
        helpModal.classList.add('active');
    }

    btnHelpOk.addEventListener('click', () => {
        helpModal.classList.remove('active');
    });

    // help button ke liye click functionality
    document.querySelectorAll('.help-badge').forEach(badge => {
        badge.addEventListener('click', (e) => {
            e.stopPropagation();
            const text = badge.getAttribute('title') || 'Information regarding this field.';
            showHelpModal(text);
        });
    });

    // unsaved changes check krne ke liye function
    function isFormDirty() {
        if (currentMode === 'FIND') {
            if (!originalRecordData) return false;
            return (
                doctorCodeInput.value.trim() !== (originalRecordData.doctor_code || '') ||
                doctorNameInput.value.trim() !== (originalRecordData.doctor_name || '') ||
                String(deptSelect.value) !== String(originalRecordData.department_id || '') ||
                specializationInput.value.trim() !== (originalRecordData.specialization || '') ||
                Number(feeInput.value || 0).toFixed(2) !== Number(originalRecordData.consultation_fee || 0).toFixed(2) ||
                String(statusSelect.value) !== String(originalRecordData.status != null ? originalRecordData.status : '1')
            );
        } else {
            
            return (
                doctorCodeInput.value.trim() !== '' ||
                doctorNameInput.value.trim() !== '' ||
                deptSelect.value !== '' ||
                specializationInput.value.trim() !== '' ||
                feeInput.value.trim() !== ''
            );
        }
    }

    function checkUnsavedBeforeAction(actionCallback) {
        if (isFormDirty()) {
            pendingNavigationAction = actionCallback;
            unsavedModal.classList.add('active');
        } else {
            actionCallback();
        }
    }

    btnUnsavedCancel.addEventListener('click', () => {
        unsavedModal.classList.remove('active');
        pendingNavigationAction = null;
    });

    btnUnsavedDiscard.addEventListener('click', () => {
        unsavedModal.classList.remove('active');
        if (pendingNavigationAction) {
            const action = pendingNavigationAction;
            pendingNavigationAction = null;
            action();
        }
    });

    btnUnsavedSave.addEventListener('click', async () => {
        unsavedModal.classList.remove('active');
        const savedSuccessfully = await executeSaveOrUpdate();
        if (savedSuccessfully && pendingNavigationAction) {
            const action = pendingNavigationAction;
            pendingNavigationAction = null;
            action();
        }
    });

    
    async function loadDepartmentsLOV() {
        const departments = await DoctorAPI.getDepartmentsLOV();
        
        deptSelect.innerHTML = '';
        departments.forEach(dept => {
            const opt = document.createElement('option');
            opt.value = dept.department_id;
            opt.textContent = dept.department_name || dept.dept_code || 'Unnamed Department';
            deptSelect.appendChild(opt);
        });
        if (departments.length > 0) {
            deptSelect.value = departments[0].department_id;
        }
    }

    async function loadStatusLOV() {
        const statusList = await DoctorAPI.getStatusLOV();
        statusSelect.innerHTML = '';
        statusList.forEach(st => {
            const opt = document.createElement('option');
            opt.value = st.value != null ? st.value : (st.option_value === 'Active' ? 1 : 0);
            opt.textContent = st.option_value;
            statusSelect.appendChild(opt);
        });
        if (statusList.length > 0) {
            statusSelect.value = statusSelect.options[0].value;
        }
    }

    
    function setStatus(message, type = '') {
        statusMsg.textContent = message;
        statusMsg.className = 'status-bar';
        if (type) statusMsg.classList.add(type);
    }

    
    function showFieldError(field, hintElement) {
        field.classList.add('input-error');
        if (hintElement) hintElement.classList.add('active');
    }

    function clearFieldError(field, hintElement) {
        field.classList.remove('input-error');
        if (hintElement) hintElement.classList.remove('active');
    }

    function clearAllErrors() {
        clearFieldError(doctorCodeInput, errDoctorCode);
        clearFieldError(doctorNameInput, errDoctorName);
        clearFieldError(deptSelect, errDept);
        clearFieldError(feeInput, errFee);
    }

    function updateActionButtons() {
        if (currentMode === 'NEW') {
            btnNext.disabled = true;
            btnPrevious.disabled = false;
            btnSave.disabled = false;
        } else {
            btnNext.disabled = false;
            if (doctorsList && doctorsList.length > 0 && doctorIdInput.value) {
                const sorted = [...doctorsList].sort((a, b) => Number(a.doctor_id) - Number(b.doctor_id));
                const currentId = Number(doctorIdInput.value);
                btnPrevious.disabled = (Number(sorted[0].doctor_id) === currentId);
            } else {
                btnPrevious.disabled = false;
            }
            btnSave.disabled = !isFormDirty();
        }
    }

    doctorCodeInput.addEventListener('input', () => {
        doctorCodeInput.value = doctorCodeInput.value.toUpperCase();
        clearFieldError(doctorCodeInput, errDoctorCode);
        updateActionButtons();
    });

    doctorNameInput.addEventListener('input', () => {
        clearFieldError(doctorNameInput, errDoctorName);
        updateActionButtons();
    });
    deptSelect.addEventListener('change', () => {
        clearFieldError(deptSelect, errDept);
        updateActionButtons();
    });
    specializationInput.addEventListener('input', updateActionButtons);
    feeInput.addEventListener('input', () => {
        clearFieldError(feeInput, errFee);
        updateActionButtons();
    });

    feeInput.addEventListener('blur', () => {
        if (feeInput.value.trim() && !isNaN(feeInput.value)) {
            feeInput.value = parseFloat(feeInput.value).toFixed(2);
        }
        updateActionButtons();
    });
    statusSelect.addEventListener('change', updateActionButtons);

    
    async function refreshPredictedNextId() {
        try {
            const list = await DoctorAPI.getDoctors();
            if (list && list.length > 0) {
                const maxId = Math.max(...list.map(d => Number(d.doctor_id) || 0));
                nextPredictedId = maxId + 1;
            } else {
                nextPredictedId = 1;
            }
            if (currentMode === 'NEW') {
                doctorIdInput.placeholder = String(nextPredictedId);
            }
        } catch (e) {
            console.error('Error refreshing predicted ID:', e);
        }
    }

    function setMode(mode) {
        currentMode = mode;
        lookupDropdown.classList.remove('active');
        clearAllErrors();

        if (mode === 'NEW') {
            btnModeNew.classList.add('active');
            btnModeFind.classList.remove('active');
            btnSave.textContent = 'Save';
            
            doctorIdInput.value = '';
            doctorIdInput.placeholder = String(nextPredictedId);
            doctorIdInput.classList.add('input-greyed');
            clearFields();
            originalRecordData = null;
            setStatus('');
            refreshPredictedNextId(); 
        } else {
            btnModeFind.classList.add('active');
            btnModeNew.classList.remove('active');
            btnSave.textContent = 'Update';
            
            doctorIdInput.value = '';
            doctorIdInput.placeholder = '';
            originalRecordData = null;
            setStatus('');
            doctorCodeInput.focus();
        }
        updateActionButtons();
    }

   
    async function populateForm(doc) {
        clearAllErrors();
        doctorIdInput.value = doc.doctor_id || '';
        doctorCodeInput.value = doc.doctor_code || '';
        doctorNameInput.value = doc.doctor_name || '';
        deptSelect.value = doc.department_id || '';
        specializationInput.value = doc.specialization || '';
        feeInput.value = doc.consultation_fee != null ? Number(doc.consultation_fee).toFixed(2) : '';
        statusSelect.value = doc.status != null ? doc.status : '1';
        
        
        originalRecordData = {
            doctor_code: doc.doctor_code || '',
            doctor_name: doc.doctor_name || '',
            department_id: String(doc.department_id || ''),
            specialization: doc.specialization || '',
            consultation_fee: Number(doc.consultation_fee || 0).toFixed(2),
            status: String(doc.status != null ? doc.status : '1')
        };

        setStatus('');
        if (!doctorsList || doctorsList.length === 0) {
            try { doctorsList = await DoctorAPI.getDoctors(); } catch (e) {}
        }
        updateActionButtons();
    }

    function clearFields() {
        doctorCodeInput.value = '';
        doctorNameInput.value = '';
        deptSelect.value = '';
        specializationInput.value = '';
        feeInput.value = '';
        statusSelect.value = '1';
        currentDoctorIndex = -1;
    }

    
    btnModeNew.addEventListener('click', () => {
        if (currentMode === 'NEW') return;
        checkUnsavedBeforeAction(() => setMode('NEW'));
    });

    btnModeFind.addEventListener('click', () => {
        if (currentMode === 'FIND') return;
        checkUnsavedBeforeAction(() => setMode('FIND'));
    });

    
    doctorCodeInput.addEventListener('input', async () => {
        if (currentMode !== 'FIND') return;
        
        const query = doctorCodeInput.value.trim();
        if (!query) {
            lookupDropdown.classList.remove('active');
            return;
        }

        doctorsList = await DoctorAPI.getDoctors(query);
        lookupDropdown.innerHTML = '';

        if (doctorsList.length === 0) {
            lookupDropdown.classList.remove('active');
            return;
        }

        doctorsList.forEach((doc, idx) => {
            const item = document.createElement('div');
            item.className = 'lookup-item';
            item.textContent = `${doc.doctor_code} — ${doc.doctor_name}`;
            item.addEventListener('click', () => {
                currentDoctorIndex = idx;
                populateForm(doc);
                lookupDropdown.classList.remove('active');
            });
            lookupDropdown.appendChild(item);
        });

        lookupDropdown.classList.add('active');
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.input-wrapper')) {
            lookupDropdown.classList.remove('active');
        }
    });

    
    async function executeSaveOrUpdate() {
        // If in FIND mode and no changes were made
        if (currentMode === 'FIND' && !isFormDirty()) {
            showAlert('No Changes', 'No changes were made to update.');
            return false;
        }

        let isValid = true;
        let hasEmptyRequired = false;
        let hasInvalidFormat = false;

        const codeRegex = /^DOC-\d{4}-\d{4}$/;
        const codeVal = doctorCodeInput.value.trim();
        if (codeVal === '') {
            clearFieldError(doctorCodeInput, errDoctorCode);
            hasEmptyRequired = true;
            isValid = false;
        } else if (!codeRegex.test(codeVal)) {
            showFieldError(doctorCodeInput, errDoctorCode);
            hasInvalidFormat = true;
            isValid = false;
        } else {
            clearFieldError(doctorCodeInput, errDoctorCode);
        }

        const nameRegex = /^[A-Za-z\s.'-]{2,100}$/;
        const nameVal = doctorNameInput.value.trim();
        if (nameVal === '') {
            clearFieldError(doctorNameInput, errDoctorName);
            hasEmptyRequired = true;
            isValid = false;
        } else if (!nameRegex.test(nameVal)) {
            showFieldError(doctorNameInput, errDoctorName);
            hasInvalidFormat = true;
            isValid = false;
        } else {
            clearFieldError(doctorNameInput, errDoctorName);
        }

        if (!deptSelect.value) {
            clearFieldError(deptSelect, errDept);
            hasEmptyRequired = true;
            isValid = false;
        } else {
            clearFieldError(deptSelect, errDept);
        }

        if (feeInput.value.trim() !== '') {
            const feeNum = parseFloat(feeInput.value);
            if (isNaN(feeNum) || feeNum < 0 || feeNum > 10000) {
                showFieldError(feeInput, errFee);
                hasInvalidFormat = true;
                isValid = false;
            } else {
                clearFieldError(feeInput, errFee);
            }
        }

        if (!isValid) {
            if (hasInvalidFormat) {
                setStatus('Please correct the highlighted fields with invalid formats.', 'error');
            } else if (hasEmptyRequired) {
                setStatus('Please fill in all required fields (*).', 'error');
            }
            return false;
        }

        const payload = {
            doctor_id: doctorIdInput.value ? Number(doctorIdInput.value) : null,
            doctor_code: codeVal,
            doctor_name: nameVal,
            department_id: Number(deptSelect.value),
            specialization: specializationInput.value.trim(),
            consultation_fee: feeInput.value ? parseFloat(feeInput.value) : 0,
            status: Number(statusSelect.value)
        };

        const isUpdating = (currentMode === 'FIND');
        const actionText = isUpdating ? 'Updating' : 'Saving';
        setStatus(`${actionText} doctor record...`, 'loading');
        try {
            const savedDoc = await DoctorAPI.saveDoctor(payload);
            nextPredictedId = (savedDoc.doctor_id || nextPredictedId) + 1;
            btnModeFind.classList.add('active');
            btnModeNew.classList.remove('active');
            currentMode = 'FIND';
            btnSave.textContent = 'Update';
            populateForm(savedDoc);
            setStatus(isUpdating ? 'Record updated successfully' : 'Record saved successfully', 'success');
            return true;
        } catch (error) {
            setStatus(error.message || `Error ${isUpdating ? 'updating' : 'saving'} doctor record`, 'error');
            return false;
        }
    }

    btnSave.addEventListener('click', () => executeSaveOrUpdate());

    btnPrevious.addEventListener('click', async () => {
        doctorsList = await DoctorAPI.getDoctors();
        if (!doctorsList || doctorsList.length === 0) return setStatus('No doctor records available.', 'error');

        // Always sort chronologically by doctor_id ascending (1, 2, 3...)
        doctorsList.sort((a, b) => Number(a.doctor_id) - Number(b.doctor_id));

        const currentId = Number(doctorIdInput.value);
        let foundIdx = -1;
        if (currentId) {
            foundIdx = doctorsList.findIndex(d => Number(d.doctor_id) === currentId);
        }

        if (foundIdx === 0) {
            btnPrevious.disabled = true;
            return;
        }

        checkUnsavedBeforeAction(() => {
            let targetIdx;
            if (foundIdx > 0) {
                targetIdx = foundIdx - 1;
            } else {
                
                targetIdx = doctorsList.length - 1;
            }
            currentDoctorIndex = targetIdx;
            btnModeFind.classList.add('active');
            btnModeNew.classList.remove('active');
            currentMode = 'FIND';
            btnSave.textContent = 'Update';
            populateForm(doctorsList[targetIdx]);
        });
    });

    btnNext.addEventListener('click', async () => {
        if (currentMode === 'NEW') {
            return showAlert('End of Records', 'End of next records (Already in New record mode).');
        }

        doctorsList = await DoctorAPI.getDoctors();
        if (!doctorsList || doctorsList.length === 0) return setStatus('No doctor records available.', 'error');

        
        doctorsList.sort((a, b) => Number(a.doctor_id) - Number(b.doctor_id));

        const currentId = Number(doctorIdInput.value);
        let foundIdx = -1;
        if (currentId) {
            foundIdx = doctorsList.findIndex(d => Number(d.doctor_id) === currentId);
        }

        
        if (foundIdx === doctorsList.length - 1) {
            return checkUnsavedBeforeAction(() => setMode('NEW'));
        }

        checkUnsavedBeforeAction(() => {
            let targetIdx;
            if (foundIdx >= 0 && foundIdx < doctorsList.length - 1) {
                targetIdx = foundIdx + 1;
            } else {
                
                targetIdx = 0;
            }
            currentDoctorIndex = targetIdx;
            btnModeFind.classList.add('active');
            btnModeNew.classList.remove('active');
            currentMode = 'FIND';
            btnSave.textContent = 'Update';
            populateForm(doctorsList[targetIdx]);
        });
    });

    btnExit.addEventListener('click', () => {
        exitModal.classList.add('active');
    });

    btnExitNo.addEventListener('click', () => {
        exitModal.classList.remove('active');
    });

    btnExitYes.addEventListener('click', () => {
        exitModal.classList.remove('active');
        setMode('NEW');
    });

    await loadDepartmentsLOV();
    await loadStatusLOV();
    await refreshPredictedNextId();
    setMode('NEW');
});
