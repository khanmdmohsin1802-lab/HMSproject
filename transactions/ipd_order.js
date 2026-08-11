document.addEventListener('DOMContentLoaded', async () => {
    const $ = id => document.getElementById(id);
    const idInput = $('lab_order_id'), patient = $('patient_id'), test = $('lab_test_id');
    const result = $('result_value'), status = $('order_status'), lookup = $('lookupDropdown');
    const saveButton = $('btnSave'), previous = $('btnPrevious'), next = $('btnNext');
    const statusBar = $('statusMessage');
    let mode = 'NEW', orders = [], currentIndex = -1, original = null, nextId = 1, pendingAction = null;

    const snapshot = () => ({
        lab_order_id: idInput.value.trim(), patient_id: patient.value, lab_test_id: test.value,
        result_value: result.value.trim(), order_status: status.value
    });
    const dirty = () => original && JSON.stringify(snapshot()) !== JSON.stringify(original);
    const setStatus = (message, type = '') => { statusBar.textContent = message; statusBar.className = `status-bar ${type}`; };
    const alert = (title, message) => { $('alertModalTitle').textContent = title; $('alertModalMessage').textContent = message; $('alertModal').classList.add('active'); };
    const clearErrors = () => document.querySelectorAll('.input-error, .error-hint').forEach(el => el.classList.contains('error-hint') ? el.remove() : el.classList.remove('input-error'));
    const showError = (field, message) => { field.classList.add('input-error'); const hint = document.createElement('div'); hint.className = 'error-hint'; hint.textContent = message; field.closest('.input-wrapper').appendChild(hint); };

    function updateButtons() {
        saveButton.textContent = mode === 'NEW' ? 'Save' : 'Update';
        previous.disabled = mode === 'NEW' || currentIndex <= 0;
        next.disabled = mode === 'NEW' || currentIndex < 0 || currentIndex >= orders.length - 1;
    }
    function clear() { patient.value = ''; test.value = ''; result.value = ''; status.value = 'Pending'; idInput.value = ''; original = null; currentIndex = -1; clearErrors(); }
    async function refreshNextId() { const list = await LabOrderAPI.getLabOrders(); nextId = list.length ? Math.max(...list.map(o => Number(o.lab_order_id))) + 1 : 1; if (mode === 'NEW') idInput.placeholder = nextId; }
    function setMode(newMode) {
        mode = newMode; clear(); lookup.classList.remove('active', 'excel-table-dropdown');
        const finding = mode === 'FIND';
        $('btnModeFind').classList.toggle('active', finding); $('btnModeNew').classList.toggle('active', !finding);
        idInput.disabled = !finding; idInput.readOnly = !finding; idInput.classList.toggle('input-greyed', !finding);
        idInput.placeholder = finding ? 'Search ID, patient, or test...' : String(nextId);
        setStatus(finding ? 'In Find mode. Search by order ID, patient, or test.' : 'Ready to create a new lab order.');
        updateButtons();
    }
    function populate(order) {
        idInput.value = order.lab_order_id; patient.value = order.patient_id; test.value = order.lab_test_id;
        result.value = order.result_value || ''; status.value = order.order_status || 'Pending'; original = snapshot();
        currentIndex = orders.findIndex(o => Number(o.lab_order_id) === Number(order.lab_order_id)); updateButtons();
    }
    async function loadLovs() {
        const [patients, tests] = await Promise.all([LabOrderAPI.getPatientsLOV(), LabOrderAPI.getLabTestsLOV()]);
        patient.innerHTML = '<option value="" disabled selected hidden></option>';
        patients.forEach(p => patient.add(new Option(`${p.patient_code} — ${p.patient_name}`, p.patient_id)));
        test.innerHTML = '<option value="" disabled selected hidden></option>';
        tests.forEach(t => test.add(new Option(`${t.test_code} — ${t.test_name}`, t.lab_test_id)));
    }
    function confirmUnsaved(action) { if (!dirty()) return action(); pendingAction = action; $('unsavedModal').classList.add('active'); }
    async function save() {
        if (mode === 'FIND' && !dirty()) return alert('No Changes', 'No changes were made to update.');
        clearErrors();
        if (!patient.value) showError(patient, 'Please select a patient.');
        if (!test.value) showError(test, 'Please select a lab test.');
        if (!patient.value || !test.value) return setStatus('Please complete all required fields above.', 'error');
        saveButton.disabled = true; setStatus(`${mode === 'NEW' ? 'Saving' : 'Updating'} lab order...`, 'loading');
        try {
            const saved = await LabOrderAPI.saveLabOrder({ lab_order_id: idInput.value || null, patient_id: Number(patient.value), lab_test_id: Number(test.value), result_value: result.value.trim() || null, order_status: status.value });
            orders = await LabOrderAPI.getLabOrders(); orders.reverse();
            mode = 'FIND'; $('btnModeFind').classList.add('active'); $('btnModeNew').classList.remove('active'); idInput.disabled = false; idInput.readOnly = false; idInput.classList.remove('input-greyed');
            populate(orders.find(o => Number(o.lab_order_id) === Number(saved.lab_order_id)) || saved);
            setStatus('Record saved successfully.', 'success'); await refreshNextId(); return true;
        } catch (error) { setStatus(`Failed to save record: ${error.message}`, 'error'); return false; }
        finally { saveButton.disabled = false; updateButtons(); }
    }
    async function search() {
        const query = idInput.value.trim().toLowerCase(); lookup.innerHTML = '';
        if (!query) return lookup.classList.remove('active', 'excel-table-dropdown');
        orders = await LabOrderAPI.getLabOrders();
        orders.sort((a, b) => Number(a.lab_order_id) - Number(b.lab_order_id));
        const matches = orders.filter(o => [o.lab_order_id, o.patient_name, o.test_name, o.test_code].some(v => String(v || '').toLowerCase().includes(query)));
        lookup.classList.add('excel-table-dropdown');
        const header = document.createElement('div'); header.className = 'excel-grid-row excel-grid-header'; header.innerHTML = '<div class="excel-cell excel-cell-id">ID</div><div class="excel-cell">Patient</div><div class="excel-cell">Lab Test</div><div class="excel-cell excel-cell-date">Status</div>'; lookup.appendChild(header);
        if (!matches.length) { const row = document.createElement('div'); row.className = 'excel-cell'; row.textContent = 'No matching lab order found.'; lookup.appendChild(row); }
        matches.slice(0, 15).forEach(o => { const row = document.createElement('div'); row.className = 'excel-grid-row excel-grid-item'; row.innerHTML = `<div class="excel-cell excel-cell-id">#${o.lab_order_id}</div><div class="excel-cell">${o.patient_name}</div><div class="excel-cell">${o.test_name}</div><div class="excel-cell excel-cell-date">${o.order_status}</div>`; row.addEventListener('click', () => { populate(o); lookup.classList.remove('active', 'excel-table-dropdown'); setStatus(`Showing lab order #${o.lab_order_id}`); }); lookup.appendChild(row); });
        lookup.classList.add('active');
    }
    $('btnModeNew').addEventListener('click', () => mode !== 'NEW' && confirmUnsaved(() => setMode('NEW')));
    $('btnModeFind').addEventListener('click', async () => {
        if (mode === 'FIND') return;
        confirmUnsaved(async () => {
            try {
                orders = await LabOrderAPI.getLabOrders();
                orders.sort((a, b) => Number(a.lab_order_id) - Number(b.lab_order_id));
                setMode('FIND');
                if (orders.length) {
                    populate(orders[0]);
                    setStatus(`Loaded lab order #${orders[0].lab_order_id}`);
                } else {
                    setStatus('No lab orders found in the database.');
                }
            } catch (error) {
                setStatus(`Unable to load lab orders: ${error.message}`, 'error');
            }
        });
    });
    idInput.addEventListener('input', search); saveButton.addEventListener('click', save);
    [patient, test, result, status].forEach(field => field.addEventListener('input', updateButtons));
    previous.addEventListener('click', () => confirmUnsaved(() => populate(orders[currentIndex - 1])));
    next.addEventListener('click', () => confirmUnsaved(() => populate(orders[currentIndex + 1])));
    $('btnExit').addEventListener('click', () => $('exitModal').classList.add('active'));
    $('btnExitNo').addEventListener('click', () => $('exitModal').classList.remove('active'));
    $('btnExitYes').addEventListener('click', () => {
        $('exitModal').classList.remove('active');
        window.location.href = 'http://localhost:3000/';
    });
    $('btnHelpOk').addEventListener('click', () => $('helpModal').classList.remove('active'));
    $('btnAlertOk').addEventListener('click', () => $('alertModal').classList.remove('active'));
    $('btnUnsavedCancel').addEventListener('click', () => { $('unsavedModal').classList.remove('active'); pendingAction = null; });
    $('btnUnsavedDiscard').addEventListener('click', () => { $('unsavedModal').classList.remove('active'); if (pendingAction) pendingAction(); pendingAction = null; });
    $('btnUnsavedSave').addEventListener('click', async () => { $('unsavedModal').classList.remove('active'); if (await save() && pendingAction) pendingAction(); pendingAction = null; });
    document.querySelectorAll('.help-badge').forEach(b => b.addEventListener('click', () => { $('helpModalMessage').textContent = b.title; $('helpModal').classList.add('active'); }));
    document.addEventListener('click', e => { if (!e.target.closest('.input-wrapper')) lookup.classList.remove('active', 'excel-table-dropdown'); });
    await loadLovs(); await refreshNextId(); setMode('NEW');
});
