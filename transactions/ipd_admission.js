

document.addEventListener('DOMContentLoaded', async () => {
    
    let currentMode = 'NEW'; // 'NEW' or 'FIND'
    let admissionList = [];
    let currentAdmissionIndex = -1;
    let originalRecordData = null;
    let nextPredictedId = 1;

    
    const admissionIdInput = document.getElementById('admission_id');
    const patientSelect = document.getElementById('patient_id');
    const bedSelect = document.getElementById('bed_id');
    const statusSelect = document.getElementById('status');
    const admissionDateInput = document.getElementById('admission_date');
    const dischargeDateInput = document.getElementById('discharge_date');

    
    const btnModeFind = document.getElementById('btnModeFind');
    const btnModeNew = document.getElementById('btnModeNew');
    const btnSave = document.getElementById('btnSave');
    const btnPrevious = document.getElementById('btnPrevious');
    const btnNext = document.getElementById('btnNext');
    const btnExit = document.getElementById('btnExit');

    
    const statusBar = document.getElementById('statusMessage');
    const lookupDropdown = document.getElementById('lookupDropdown');

    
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

    
    function setStatus(message, type = '') {
        if (!statusBar) return;
        statusBar.textContent = message;
        statusBar.className = 'status-bar';
        if (type === 'error') statusBar.classList.add('error');
        if (type === 'success') statusBar.classList.add('success');
        if (type === 'loading') statusBar.classList.add('loading');
    }

    
    function showAlert(title, message) {
        if (alertModalTitle) alertModalTitle.textContent = title;
        if (alertModalMessage) alertModalMessage.textContent = message;
        if (alertModal) alertModal.classList.add('active');
    }

    if (btnAlertOk) {
        btnAlertOk.addEventListener('click', () => {
            alertModal.classList.remove('active');
        });
    }

    function showHelpModal(messageText) {
        if (helpModalMessage) helpModalMessage.textContent = messageText;
        if (helpModal) helpModal.classList.add('active');
    }

    if (btnHelpOk) {
        btnHelpOk.addEventListener('click', () => {
            helpModal.classList.remove('active');
        });
    }

    
    document.querySelectorAll('.help-badge').forEach(badge => {
        badge.addEventListener('click', (e) => {
            e.stopPropagation();
            const text = badge.getAttribute('title') || 'Information regarding this field.';
            showHelpModal(text);
        });
    });

    
    async function refreshPredictedNextId() {
        try {
            const list = await AdmissionAPI.getAdmissions();
            if (list && list.length > 0) {
                const maxId = Math.max(...list.map(a => Number(a.admission_id || a.ADMISSION_ID) || 0));
                nextPredictedId = maxId + 1;
            } else {
                nextPredictedId = 1;
            }
            if (currentMode === 'NEW') {
                admissionIdInput.placeholder = String(nextPredictedId);
            }
        } catch (e) {
            console.error('Error refreshing predicted ID:', e);
        }
    }

    
    function getFormSnapshot() {
        return {
            admission_id: admissionIdInput.value.trim(),
            patient_id: String(patientSelect.value || ''),
            bed_id: String(bedSelect.value || ''),
            status: String(statusSelect.value || 'Admitted'),
            admission_date: admissionDateInput.value || '',
            discharge_date: dischargeDateInput.value || ''
        };
    }

    function isFormDirty() {
        if (!originalRecordData) return false;
        const current = getFormSnapshot();
        return (
            current.patient_id !== originalRecordData.patient_id ||
            current.bed_id !== originalRecordData.bed_id ||
            current.status !== originalRecordData.status ||
            current.admission_date !== originalRecordData.admission_date ||
            current.discharge_date !== originalRecordData.discharge_date
        );
    }

    let pendingNavigationCallback = null;

    function checkUnsavedBeforeAction(onProceed) {
        if (!isFormDirty()) {
            return onProceed();
        }
        pendingNavigationCallback = onProceed;
        unsavedModal.classList.add('active');
    }

    if (btnUnsavedSave) {
        btnUnsavedSave.addEventListener('click', async () => {
            unsavedModal.classList.remove('active');
            const saved = await executeSaveOrUpdate();
            if (saved && pendingNavigationCallback) {
                pendingNavigationCallback();
                pendingNavigationCallback = null;
            }
        });
    }

    if (btnUnsavedDiscard) {
        btnUnsavedDiscard.addEventListener('click', () => {
            unsavedModal.classList.remove('active');
            if (pendingNavigationCallback) {
                pendingNavigationCallback();
                pendingNavigationCallback = null;
            }
        });
    }

    if (btnUnsavedCancel) {
        btnUnsavedCancel.addEventListener('click', () => {
            unsavedModal.classList.remove('active');
            pendingNavigationCallback = null;
        });
    }

    
    function updateActionButtons() {
        if (currentMode === 'NEW') {
            btnSave.textContent = 'Save';
            btnPrevious.disabled = true;
            btnNext.disabled = true;
        } else {
            btnSave.textContent = 'Update';
            if (!admissionList || admissionList.length <= 1) {
                btnPrevious.disabled = true;
                btnNext.disabled = true;
            } else if (currentAdmissionIndex !== -1) {
                btnPrevious.disabled = (currentAdmissionIndex === 0);
                btnNext.disabled = (currentAdmissionIndex >= admissionList.length - 1);
            } else {
                btnPrevious.disabled = false;
                btnNext.disabled = true;
            }
        }
    }

    
    function getCurrentDateLocal() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    
    function clearFields() {
        patientSelect.value = '';
        bedSelect.value = '';
        statusSelect.value = 'Admitted';
        admissionDateInput.value = getCurrentDateLocal();
        dischargeDateInput.value = '';
        currentAdmissionIndex = -1;
        lookupDropdown.classList.remove('active', 'excel-table-dropdown');
        lookupDropdown.innerHTML = '';
        clearErrors();
        originalRecordData = null;
    }

    async function populateForm(adm) {
        clearErrors();
        admissionIdInput.value = adm.admission_id || adm.ADMISSION_ID || '';
        patientSelect.value = adm.patient_id || adm.PATIENT_ID || '';
        bedSelect.value = adm.bed_id || adm.BED_ID || '';
        statusSelect.value = adm.status || adm.STATUS || 'Admitted';
        
        const rawAdmDate = String(adm.admission_date || adm.ADMISSION_DATE || getCurrentDateLocal());
        admissionDateInput.value = rawAdmDate.substring(0, 10);
        
        const rawDisDate = adm.discharge_date || adm.DISCHARGE_DATE ? String(adm.discharge_date || adm.DISCHARGE_DATE) : '';
        dischargeDateInput.value = rawDisDate ? rawDisDate.substring(0, 10) : '';

        originalRecordData = getFormSnapshot();
        setStatus('');
        if (!admissionList || admissionList.length === 0) {
            try { 
                admissionList = await AdmissionAPI.getAdmissions(); 
                admissionList.sort((a, b) => Number(a.admission_id || a.ADMISSION_ID || 0) - Number(b.admission_id || b.ADMISSION_ID || 0));
            } catch (e) {}
        }
        updateActionButtons();
    }

    
    function setMode(mode) {
        currentMode = mode;
        clearErrors();

        if (mode === 'NEW') {
            btnModeNew.classList.add('active');
            btnModeFind.classList.remove('active');
            lookupDropdown.classList.remove('active');
            btnSave.textContent = 'Save';

            admissionIdInput.readOnly = true;
            admissionIdInput.disabled = true;
            admissionIdInput.value = '';
            admissionIdInput.placeholder = String(nextPredictedId);
            admissionIdInput.classList.add('input-greyed');
            
            clearFields();
            setStatus('Ready to admit a new patient.');
            refreshPredictedNextId();
        } else {
            btnModeFind.classList.add('active');
            btnModeNew.classList.remove('active');
            btnSave.textContent = 'Update';

            admissionIdInput.readOnly = false;
            admissionIdInput.disabled = false;
            admissionIdInput.value = '';
            admissionIdInput.placeholder = 'Search ID...';
            admissionIdInput.classList.remove('input-greyed');
            
            clearFields();
            setStatus('In Find mode. Search by Admission ID, Patient Name, or Bed Number.');
            admissionIdInput.focus();
        }
        updateActionButtons();
    }

    btnModeNew.addEventListener('click', () => {
        if (currentMode === 'NEW') return;
        checkUnsavedBeforeAction(() => {
            setMode('NEW');
        });
    });

    btnModeFind.addEventListener('click', async () => {
        if (currentMode === 'FIND') return;
        checkUnsavedBeforeAction(async () => {
            setMode('FIND');
            setStatus('Loading admissions...', 'loading');
            admissionList = await AdmissionAPI.getAdmissions();
            if (admissionList && admissionList.length > 0) {
                admissionList.sort((a, b) => Number(a.admission_id || a.ADMISSION_ID || 0) - Number(b.admission_id || b.ADMISSION_ID || 0));
                currentAdmissionIndex = 0;
                populateForm(admissionList[0]);
                const curId = admissionList[0].admission_id || admissionList[0].ADMISSION_ID;
                setStatus(`Loaded admission #${curId}`);
            } else {
                setStatus('No admissions found in database.');
            }
            updateActionButtons();
        });
    });

    
    function clearErrors() {
        document.querySelectorAll('.error-hint').forEach(el => el.remove());
        document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
    }

    function showFieldError(inputEl, msg) {
        const wrapper = inputEl.closest('.input-wrapper');
        let hint = wrapper.querySelector('.error-hint');
        if (!hint) {
            hint = document.createElement('div');
            hint.className = 'error-hint';
            hint.style.color = '#dc2626';
            hint.style.fontSize = '0.82rem';
            hint.style.marginTop = '4px';
            wrapper.appendChild(hint);
        }
        hint.textContent = msg;
    }

    
    async function executeSaveOrUpdate() {
        clearErrors();

        
        if (currentMode === 'FIND' && !isFormDirty()) {
            showAlert('No Changes', 'No changes were made to update.');
            return false;
        }

        const admissionId = admissionIdInput.value.trim();
        const patientId = patientSelect.value;
        const bedId = bedSelect.value;
        const statusVal = statusSelect.value;
        const admissionDate = admissionDateInput.value;
        const dischargeDate = dischargeDateInput.value;

        
        let hasEmptyRequired = false;
        if (!patientId) {
            showFieldError(patientSelect, 'Please select a patient.');
            hasEmptyRequired = true;
        }
        if (!bedId) {
            showFieldError(bedSelect, 'Please allocate a bed.');
            hasEmptyRequired = true;
        }
        if (!admissionDate) {
            showFieldError(admissionDateInput, 'Admission date and time is required.');
            hasEmptyRequired = true;
        }
        if (hasEmptyRequired) {
            setStatus('Please complete all required fields above.', 'error');
            return false;
        }

        if (dischargeDate && new Date(dischargeDate) < new Date(admissionDate)) {
            showFieldError(dischargeDateInput, 'Discharge date cannot be before admission date.');
            setStatus('Discharge date cannot be before admission date.', 'error');
            return false;
        }

        const payload = {
            admission_id: admissionId ? Number(admissionId) : null,
            patient_id: Number(patientId),
            bed_id: Number(bedId),
            admission_date: admissionDate,
            discharge_date: dischargeDate || null,
            status: statusVal
        };

        const isUpdating = (currentMode === 'FIND');
        const actionText = isUpdating ? 'Updating' : 'Saving';
        setStatus(`${actionText} IPD admission record...`, 'loading');
        btnSave.disabled = true;

        try {
            const savedAdm = await AdmissionAPI.saveAdmission(payload);
            const savedId = savedAdm.admission_id || savedAdm.ADMISSION_ID;

            nextPredictedId = (Number(savedId) || nextPredictedId) + 1;
            btnModeFind.classList.add('active');
            btnModeNew.classList.remove('active');
            currentMode = 'FIND';
            btnSave.textContent = 'Update';

            admissionIdInput.readOnly = false;
            admissionIdInput.disabled = false;
            admissionIdInput.classList.remove('input-greyed');

            
            admissionList = await AdmissionAPI.getAdmissions();
            admissionList.sort((a, b) => Number(a.admission_id || a.ADMISSION_ID || 0) - Number(b.admission_id || b.ADMISSION_ID || 0));
            const idx = admissionList.findIndex(a => (a.admission_id || a.ADMISSION_ID) == savedId);
            if (idx !== -1) {
                currentAdmissionIndex = idx;
                populateForm(admissionList[idx]);
            } else {
                populateForm(savedAdm);
            }

            setStatus(isUpdating ? 'Record updated successfully' : 'Record saved successfully', 'success');
            btnSave.disabled = false;
            return true;
        } catch (error) {
            console.error('Save error:', error);
            setStatus(`Failed to ${isUpdating ? 'update' : 'save'} record: ${error.message}`, 'error');
            btnSave.disabled = false;
            updateActionButtons();
            return false;
        }
    }

    btnSave.addEventListener('click', () => executeSaveOrUpdate());

    
    btnPrevious.addEventListener('click', async () => {
        admissionList = await AdmissionAPI.getAdmissions();
        if (!admissionList || admissionList.length === 0) return setStatus('No admission records available.', 'error');

        
        admissionList.sort((a, b) => Number(a.admission_id || a.ADMISSION_ID || 0) - Number(b.admission_id || b.ADMISSION_ID || 0));

        const currentId = Number(admissionIdInput.value);
        let foundIdx = -1;
        if (currentId) {
            foundIdx = admissionList.findIndex(a => Number(a.admission_id || a.ADMISSION_ID) === currentId);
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
                targetIdx = admissionList.length - 1;
            }
            currentAdmissionIndex = targetIdx;
            btnModeFind.classList.add('active');
            btnModeNew.classList.remove('active');
            currentMode = 'FIND';
            btnSave.textContent = 'Update';
            populateForm(admissionList[targetIdx]);
        });
    });

    btnNext.addEventListener('click', async () => {
        if (currentMode === 'NEW') {
            return showAlert('End of Records', 'End of next records (Already in New record mode).');
        }

        admissionList = await AdmissionAPI.getAdmissions();
        if (!admissionList || admissionList.length === 0) return setStatus('No admission records available.', 'error');

        
        admissionList.sort((a, b) => Number(a.admission_id || a.ADMISSION_ID || 0) - Number(b.admission_id || b.ADMISSION_ID || 0));

        const currentId = Number(admissionIdInput.value);
        let foundIdx = -1;
        if (currentId) {
            foundIdx = admissionList.findIndex(a => Number(a.admission_id || a.ADMISSION_ID) === currentId);
        }

        if (foundIdx === admissionList.length - 1) {
            return checkUnsavedBeforeAction(() => setMode('NEW'));
        }

        checkUnsavedBeforeAction(() => {
            let targetIdx;
            if (foundIdx >= 0 && foundIdx < admissionList.length - 1) {
                targetIdx = foundIdx + 1;
            } else {
                targetIdx = 0;
            }
            currentAdmissionIndex = targetIdx;
            btnModeFind.classList.add('active');
            btnModeNew.classList.remove('active');
            currentMode = 'FIND';
            btnSave.textContent = 'Update';
            populateForm(admissionList[targetIdx]);
        });
    });

    
    admissionIdInput.addEventListener('input', () => {
        if (currentMode !== 'FIND') return;
        const qry = admissionIdInput.value.trim().toLowerCase();
        lookupDropdown.innerHTML = '';

        if (!qry) {
            lookupDropdown.classList.remove('active');
            lookupDropdown.classList.remove('excel-table-dropdown');
            return;
        }

        lookupDropdown.classList.add('excel-table-dropdown');

        
        const headerRow = document.createElement('div');
        headerRow.className = 'excel-grid-row excel-grid-header';
        headerRow.innerHTML = `
            <div class="excel-cell excel-cell-id">ID</div>
            <div class="excel-cell">Patient Name</div>
            <div class="excel-cell">Bed Allocated</div>
            <div class="excel-cell excel-cell-date">Admission Date</div>
        `;
        lookupDropdown.appendChild(headerRow);

        const matches = admissionList.filter(adm => {
            const id = String(adm.admission_id || adm.ADMISSION_ID || '');
            const patName = String(adm.patient_name || adm.PATIENT_NAME || '').toLowerCase();
            const bedNo = String(adm.bed_number || adm.BED_NUMBER || '').toLowerCase();
            const wardName = String(adm.ward_name || adm.WARD_NAME || '').toLowerCase();
            return id.includes(qry) || patName.includes(qry) || bedNo.includes(qry) || wardName.includes(qry);
        });

        if (matches.length === 0) {
            const emptyItem = document.createElement('div');
            emptyItem.className = 'excel-cell';
            emptyItem.style.gridColumn = '1 / -1';
            emptyItem.style.padding = '14px';
            emptyItem.style.textAlign = 'center';
            emptyItem.style.color = '#94a3b8';
            emptyItem.textContent = 'No matching admission found.';
            lookupDropdown.appendChild(emptyItem);
            lookupDropdown.classList.add('active');
            return;
        }

        matches.slice(0, 15).forEach(adm => {
            const admId = adm.admission_id || adm.ADMISSION_ID;
            const patName = adm.patient_name || adm.PATIENT_NAME || `Patient #${adm.patient_id}`;
            const bedNo = adm.bed_number || adm.BED_NUMBER || `Bed #${adm.bed_id}`;
            const wardName = adm.ward_name || adm.WARD_NAME || '';
            const bedDisplay = wardName ? `${bedNo} (${wardName})` : bedNo;
            const dateStr = String(adm.admission_date || adm.ADMISSION_DATE || '').substring(0, 10);

            const rowItem = document.createElement('div');
            rowItem.className = 'excel-grid-row excel-grid-item';
            rowItem.innerHTML = `
                <div class="excel-cell excel-cell-id">#${admId}</div>
                <div class="excel-cell" title="${patName}">${patName}</div>
                <div class="excel-cell" title="${bedDisplay}" style="color:var(--primary-purple); font-weight:600;">${bedDisplay}</div>
                <div class="excel-cell excel-cell-date">${dateStr}</div>
            `;
            rowItem.addEventListener('click', () => {
                const idx = admissionList.findIndex(a => (a.admission_id || a.ADMISSION_ID) == admId);
                if (idx !== -1) {
                    currentAdmissionIndex = idx;
                    populateForm(admissionList[idx]);
                    setStatus(`Showing admission #${admId}`);
                }
                lookupDropdown.classList.remove('active');
                lookupDropdown.classList.remove('excel-table-dropdown');
            });
            lookupDropdown.appendChild(rowItem);
        });
        lookupDropdown.classList.add('active');
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.input-wrapper')) {
            lookupDropdown.classList.remove('active');
            lookupDropdown.classList.remove('excel-table-dropdown');
        }
    });

    
    if (btnExit) {
        btnExit.addEventListener('click', () => {
            exitModal.classList.add('active');
        });
    }

    if (btnExitNo) {
        btnExitNo.addEventListener('click', () => {
            exitModal.classList.remove('active');
        });
    }

    if (btnExitYes) {
        btnExitYes.addEventListener('click', () => {
            exitModal.classList.remove('active');
            window.location.href = 'http://localhost:3000/';
        });
    }

    
    async function loadPatientsLOV() {
        const patients = await AdmissionAPI.getPatientsLOV();
        patientSelect.innerHTML = '<option value="" disabled selected hidden></option>';
        patients.forEach(pat => {
            const opt = document.createElement('option');
            opt.value = pat.patient_id;
            opt.textContent = `${pat.patient_code} — ${pat.patient_name}`;
            patientSelect.appendChild(opt);
        });
        patientSelect.value = '';
    }

    async function loadBedsLOV() {
        const beds = await AdmissionAPI.getBedsLOV();
        bedSelect.innerHTML = '<option value="" disabled selected hidden></option>';
        beds.forEach(bed => {
            const opt = document.createElement('option');
            opt.value = bed.bed_id;
            opt.textContent = `${bed.bed_type} (${bed.bed_number})`;
            bedSelect.appendChild(opt);
        });
        bedSelect.value = '';
    }

    await Promise.all([
        loadPatientsLOV(),
        loadBedsLOV()
    ]);
    await refreshPredictedNextId();
    setMode('NEW');
});
