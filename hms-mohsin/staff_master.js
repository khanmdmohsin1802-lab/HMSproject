document.addEventListener('DOMContentLoaded', async () => {
    
    const form = document.getElementById('staffMasterForm');
    const statusMsg = document.getElementById('statusMessage');
    const roleSelect = document.getElementById('role_id');
    const statusSelect = document.getElementById('status');
    const lookupDropdown = document.getElementById('lookupDropdown');

    
    const staffIdInput = document.getElementById('staff_id');
    const staffNameInput = document.getElementById('staff_name');
    const mobileInput = document.getElementById('mobile_no');

    
    const errStaffName = document.getElementById('err_staff_name');
    const errRole = document.getElementById('err_role_id');
    const errMobile = document.getElementById('err_mobile_no');
    const errStatus = document.getElementById('err_status');

    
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

    
    let currentMode = 'NEW'; // 'NEW' or 'FIND'
    let staffList = [];
    let currentStaffIndex = -1;
    let nextPredictedId = 1;
    let originalRecordData = null;
    let pendingNavigationAction = null;
    let roleMap = {};

    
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

    
    document.querySelectorAll('.help-badge').forEach(badge => {
        badge.addEventListener('click', (e) => {
            e.stopPropagation();
            const text = badge.getAttribute('title') || 'Information regarding this field.';
            showHelpModal(text);
        });
    });

    
    function isFormDirty() {
        if (currentMode === 'FIND') {
            if (!originalRecordData) return false;
            return (
                staffNameInput.value.trim() !== (originalRecordData.staff_name || '') ||
                String(roleSelect.value) !== String(originalRecordData.role_id || '') ||
                mobileInput.value.trim() !== (originalRecordData.mobile_no || '') ||
                String(statusSelect.value) !== String(originalRecordData.status != null ? originalRecordData.status : '1')
            );
        } else {
            
            return (
                staffNameInput.value.trim() !== '' ||
                roleSelect.value !== '' ||
                mobileInput.value.trim() !== ''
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

    
    async function loadRolesLOV() {
        const roles = await StaffAPI.getRolesLOV();
        
        roleSelect.innerHTML = '<option value="" disabled selected hidden></option>';
        roles.forEach(role => {
            roleMap[role.role_id] = role.role_name;
            const opt = document.createElement('option');
            opt.value = role.role_id;
            opt.textContent = role.role_name;
            roleSelect.appendChild(opt);
        });
        roleSelect.value = '';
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

    
    async function refreshPredictedNextId() {
        try {
            const list = await StaffAPI.getStaff();
            if (list && list.length > 0) {
                const maxId = Math.max(...list.map(s => Number(s.staff_id) || 0));
                nextPredictedId = maxId + 1;
            } else {
                nextPredictedId = 1;
            }
            if (currentMode === 'NEW') {
                staffIdInput.placeholder = String(nextPredictedId);
            }
        } catch (e) {
            console.error('Error refreshing predicted ID:', e);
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
        clearFieldError(staffNameInput, errStaffName);
        clearFieldError(roleSelect, errRole);
        clearFieldError(mobileInput, errMobile);
        clearFieldError(statusSelect, errStatus);
    }

    function updateActionButtons() {
        if (currentMode === 'NEW') {
            btnNext.disabled = true;
            btnPrevious.disabled = false;
            btnSave.disabled = false;
        } else {
            btnNext.disabled = false;
            if (staffList && staffList.length > 0 && staffIdInput.value) {
                const sorted = [...staffList].sort((a, b) => Number(a.staff_id) - Number(b.staff_id));
                const currentId = Number(staffIdInput.value);
                btnPrevious.disabled = (Number(sorted[0].staff_id) === currentId);
            } else {
                btnPrevious.disabled = false;
            }
            btnSave.disabled = !isFormDirty();
        }
    }

    staffNameInput.addEventListener('input', () => {
        clearFieldError(staffNameInput, errStaffName);
        updateActionButtons();
    });
    roleSelect.addEventListener('change', () => {
        clearFieldError(roleSelect, errRole);
        updateActionButtons();
    });
    mobileInput.addEventListener('input', () => {
        clearFieldError(mobileInput, errMobile);
        updateActionButtons();
    });
    statusSelect.addEventListener('change', updateActionButtons);

    
    function setMode(mode) {
        currentMode = mode;
        lookupDropdown.classList.remove('active');
        clearAllErrors();

        if (mode === 'NEW') {
            btnModeNew.classList.add('active');
            btnModeFind.classList.remove('active');
            btnSave.textContent = 'Save';
            
            staffIdInput.readOnly = true;
            staffIdInput.disabled = true;
            staffIdInput.value = '';
            staffIdInput.placeholder = String(nextPredictedId);
            staffIdInput.classList.add('input-greyed');
            clearFields();
            originalRecordData = null;
            setStatus('');
            refreshPredictedNextId();
        } else {
            btnModeFind.classList.add('active');
            btnModeNew.classList.remove('active');
            btnSave.textContent = 'Update';
            
            staffIdInput.readOnly = false;
            staffIdInput.disabled = false;
            staffIdInput.value = '';
            staffIdInput.placeholder = 'Search ID...';
            staffIdInput.classList.remove('input-greyed');
            originalRecordData = null;
            setStatus('');
            staffIdInput.focus();
        }
        updateActionButtons();
    }

    
    async function populateForm(staff) {
        clearAllErrors();
        staffIdInput.value = staff.staff_id || '';
        staffNameInput.value = staff.staff_name || '';
        roleSelect.value = staff.role_id || '';
        mobileInput.value = staff.mobile_no || '';
        statusSelect.value = staff.status != null ? staff.status : '1';
        
        
        originalRecordData = {
            staff_name: staff.staff_name || '',
            role_id: String(staff.role_id || ''),
            mobile_no: staff.mobile_no || '',
            status: String(staff.status != null ? staff.status : '1')
        };

        setStatus('');
        if (!staffList || staffList.length === 0) {
            try { staffList = await StaffAPI.getStaff(); } catch (e) {}
        }
        updateActionButtons();
    }

    function clearFields() {
        staffNameInput.value = '';
        roleSelect.value = '';
        mobileInput.value = '';
        if (statusSelect.options.length > 0) statusSelect.value = statusSelect.options[0].value;
        currentStaffIndex = -1;
        lookupDropdown.classList.remove('active', 'excel-table-dropdown');
        lookupDropdown.innerHTML = '';
    }

    
    btnModeNew.addEventListener('click', () => {
        if (currentMode === 'NEW') return;
        checkUnsavedBeforeAction(() => setMode('NEW'));
    });

    btnModeFind.addEventListener('click', () => {
        if (currentMode === 'FIND') return;
        checkUnsavedBeforeAction(() => setMode('FIND'));
    });

    
    staffIdInput.addEventListener('input', async () => {
        if (currentMode !== 'FIND') return;
        
        const query = staffIdInput.value.trim().toLowerCase();
        lookupDropdown.innerHTML = '';

        if (!query) {
            lookupDropdown.classList.remove('active', 'excel-table-dropdown');
            return;
        }

        lookupDropdown.classList.add('excel-table-dropdown');

        
        const headerRow = document.createElement('div');
        headerRow.className = 'excel-grid-row excel-grid-header';
        headerRow.innerHTML = `
            <div class="excel-cell excel-cell-id">ID</div>
            <div class="excel-cell">Staff Name</div>
            <div class="excel-cell">Role</div>
            <div class="excel-cell excel-cell-date">Mobile No.</div>
        `;
        lookupDropdown.appendChild(headerRow);

        const allStaff = await StaffAPI.getStaff();
        const matches = (allStaff || []).filter(s => {
            const idStr = String(s.staff_id || '');
            const nameStr = String(s.staff_name || '').toLowerCase();
            const mobileStr = String(s.mobile_no || '').toLowerCase();
            const roleName = String(roleMap[s.role_id] || '').toLowerCase();
            return idStr.includes(query) || nameStr.includes(query) || mobileStr.includes(query) || roleName.includes(query);
        });

        if (matches.length === 0) {
            const emptyItem = document.createElement('div');
            emptyItem.className = 'excel-cell';
            emptyItem.style.gridColumn = '1 / -1';
            emptyItem.style.padding = '14px';
            emptyItem.style.textAlign = 'center';
            emptyItem.style.color = '#94a3b8';
            emptyItem.textContent = 'No matching staff record found.';
            lookupDropdown.appendChild(emptyItem);
            lookupDropdown.classList.add('active');
            return;
        }

        matches.slice(0, 15).forEach((staff, idx) => {
            const stId = staff.staff_id;
            const stName = staff.staff_name || 'N/A';
            const roleName = roleMap[staff.role_id] || `Role #${staff.role_id || 'N/A'}`;
            const mobile = staff.mobile_no || 'N/A';

            const rowItem = document.createElement('div');
            rowItem.className = 'excel-grid-row excel-grid-item';
            rowItem.innerHTML = `
                <div class="excel-cell excel-cell-id">#${stId}</div>
                <div class="excel-cell" title="${stName}">${stName}</div>
                <div class="excel-cell" title="${roleName}" style="color:var(--primary-purple); font-weight:600;">${roleName}</div>
                <div class="excel-cell excel-cell-date">${mobile}</div>
            `;
            rowItem.addEventListener('click', () => {
                const foundIdx = (staffList || []).findIndex(s => s.staff_id == stId);
                if (foundIdx !== -1) {
                    currentStaffIndex = foundIdx;
                    populateForm(staffList[foundIdx]);
                } else {
                    currentStaffIndex = idx;
                    populateForm(staff);
                }
                setStatus(`Showing staff #${stId}`);
                lookupDropdown.classList.remove('active', 'excel-table-dropdown');
            });
            lookupDropdown.appendChild(rowItem);
        });

        lookupDropdown.classList.add('active');
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.input-wrapper')) {
            lookupDropdown.classList.remove('active', 'excel-table-dropdown');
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

        const nameRegex = /^[A-Za-z\s.'-]{2,200}$/;
        const nameVal = staffNameInput.value.trim();
        if (nameVal === '') {
            clearFieldError(staffNameInput, errStaffName);
            hasEmptyRequired = true;
            isValid = false;
        } else if (!nameRegex.test(nameVal)) {
            showFieldError(staffNameInput, errStaffName);
            hasInvalidFormat = true;
            isValid = false;
        } else {
            clearFieldError(staffNameInput, errStaffName);
        }

        if (!roleSelect.value) {
            clearFieldError(roleSelect, errRole);
            hasEmptyRequired = true;
            isValid = false;
        } else {
            clearFieldError(roleSelect, errRole);
        }

        const mobileVal = mobileInput.value.trim();
        if (mobileVal && !/^\+?[0-9\s-]{10,15}$/.test(mobileVal)) {
            showFieldError(mobileInput, errMobile);
            hasInvalidFormat = true;
            isValid = false;
        } else {
            clearFieldError(mobileInput, errMobile);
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
            staff_id: staffIdInput.value ? Number(staffIdInput.value) : null,
            staff_name: nameVal,
            role_id: Number(roleSelect.value),
            mobile_no: mobileVal,
            status: statusSelect.value
        };

        const isUpdating = (currentMode === 'FIND');
        const actionText = isUpdating ? 'Updating' : 'Saving';
        setStatus(`${actionText} staff record...`, 'loading');
        try {
            const savedStaff = await StaffAPI.saveStaff(payload);
            nextPredictedId = (savedStaff.staff_id || nextPredictedId) + 1;
            btnModeFind.classList.add('active');
            btnModeNew.classList.remove('active');
            currentMode = 'FIND';
            btnSave.textContent = 'Update';
            populateForm(savedStaff);
            setStatus(isUpdating ? 'Record updated successfully' : 'Record saved successfully', 'success');
            return true;
        } catch (error) {
            setStatus(error.message || `Error ${isUpdating ? 'updating' : 'saving'} staff record`, 'error');
            return false;
        }
    }

    btnSave.addEventListener('click', () => executeSaveOrUpdate());

    
    btnPrevious.addEventListener('click', async () => {
        staffList = await StaffAPI.getStaff();
        if (!staffList || staffList.length === 0) return setStatus('No staff records available.', 'error');

        staffList.sort((a, b) => Number(a.staff_id) - Number(b.staff_id));

        const currentId = Number(staffIdInput.value);
        let foundIdx = -1;
        if (currentId) {
            foundIdx = staffList.findIndex(s => Number(s.staff_id) === currentId);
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
                targetIdx = staffList.length - 1;
            }
            currentStaffIndex = targetIdx;
            btnModeFind.classList.add('active');
            btnModeNew.classList.remove('active');
            currentMode = 'FIND';
            btnSave.textContent = 'Update';
            populateForm(staffList[targetIdx]);
        });
    });

    btnNext.addEventListener('click', async () => {
        if (currentMode === 'NEW') {
            return showAlert('End of Records', 'End of next records (Already in New record mode).');
        }

        staffList = await StaffAPI.getStaff();
        if (!staffList || staffList.length === 0) return setStatus('No staff records available.', 'error');

        staffList.sort((a, b) => Number(a.staff_id) - Number(b.staff_id));

        const currentId = Number(staffIdInput.value);
        let foundIdx = -1;
        if (currentId) {
            foundIdx = staffList.findIndex(s => Number(s.staff_id) === currentId);
        }

        
        if (foundIdx === staffList.length - 1) {
            return checkUnsavedBeforeAction(() => setMode('NEW'));
        }

        checkUnsavedBeforeAction(() => {
            let targetIdx;
            if (foundIdx >= 0 && foundIdx < staffList.length - 1) {
                targetIdx = foundIdx + 1;
            } else {
                targetIdx = 0;
            }
            currentStaffIndex = targetIdx;
            btnModeFind.classList.add('active');
            btnModeNew.classList.remove('active');
            currentMode = 'FIND';
            btnSave.textContent = 'Update';
            populateForm(staffList[targetIdx]);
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
        window.location.href = 'http://localhost:3000/';
    });

    
    await loadRolesLOV();
    await loadStatusLOV();
    await refreshPredictedNextId();
    setMode('NEW');
});
