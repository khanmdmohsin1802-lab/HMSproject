
let isDirty = false;
let pendingAction = null;
const LANDING_PAGE_URL = 'http://localhost:3000/';
let pendingExit = false;

window.onload = function () {
    setNewMode();
    loadNextLabTestId();
};

const modal = document.getElementById("helpModal");
const title = document.getElementById("helpTitle");
const text = document.getElementById("helpText");
document.querySelectorAll(".help-icon").forEach(icon => {

    icon.addEventListener("click", function () {

        title.textContent = this.dataset.title;
        text.textContent = this.dataset.help;
        modal.style.display = "block";
    });

});

document.getElementById("closeHelp").onclick = function () {
    modal.style.display = "none";
};

window.onclick = function (e) {
    if (e.target === modal) {
        modal.style.display = "none";
    }

};


const ltIdSearch = document.getElementById("lab_testId");
ltIdSearch.addEventListener("input", loadltIdSuggestions);

async function loadltIdSuggestions() {

    const term = ltIdSearch.value.trim();

    if (term.length === 0) {
        document.getElementById("ltidSuggestionBox").innerHTML = "";
        document.getElementById("ltidSuggestionBox").style.display = "none";
        return;

    }

    const response = await fetch(`http://localhost:3000/lab_tests/searchbyltid?term=${term}`);
    const labtests = await response.json();

    const ltidsuggestionBox = document.getElementById("ltidSuggestionBox");
    ltidsuggestionBox.innerHTML = `
    <div class="ltid-header">
        <span>Lab Test ID</span>
        <span>Test Name</span>
        <span>Test Fee</span>
    </div>`;

    labtests.forEach(lts => {

        const item = document.createElement("div");
        item.className = "ltidsuggestionBox-item";
        item.innerHTML = `
            <div class="ltid-row">
                <span>${lts.LAB_TEST_ID}</span>
                <span>${lts.TEST_NAME}</span>
                <span>${lts.TEST_FEE}</span>
            </div>`;

        item.onclick = async () => {

            ltidsuggestionBox.innerHTML = "";
            const response = await fetch(`http://localhost:3000/lab_tests/${lts.LAB_TEST_ID}`);

            const data = await response.json();

            fillForm(data);
            setEditMode();
            ltidsuggestionBox.style.display = "none";
            isDirty = false;

        };

        ltidsuggestionBox.appendChild(item);

    });
    ltidsuggestionBox.style.display = labtests.length ? "block" : "none";

}


async function loadNextLabTestId() {

    document.getElementById("nextBtn").disabled = true;
    try {
        const response = await fetch("http://localhost:3000/lab_tests/generate-nextLabTest-id");
        const data = await response.json();
        document.getElementById("lab_testId").value = data.NEXT_ID;
    } catch (err) {
        showMessage("Unable To Load Next Lab Test ID", "error");
    }

}

function setNewMode() {
    document.getElementById("saveBtn").style.display = "inline-block";
    document.getElementById("updateBtn").style.display = "none";
    const findBtn = document.getElementById("findBtn");
    const newBtn = document.getElementById("newBtn");
    newBtn.style.background = "linear-gradient(90deg, #6a4df5, #7f59ff)";
    newBtn.style.color = "white";
    findBtn.style.background = "white";
    findBtn.style.color = "black";

    document.getElementById("lab_testId").readOnly = true;
}

function setEditMode() {

    document.getElementById("saveBtn").style.display = "none";
    document.getElementById("updateBtn").style.display = "inline-block";
    const findBtn = document.getElementById("findBtn");
    const newBtn = document.getElementById("newBtn");
    findBtn.style.background = "linear-gradient(90deg, #6a4df5, #7f59ff)";
    findBtn.style.color = "white";
    newBtn.style.background = "white";
    newBtn.style.color = "black";

    document.getElementById("lab_testId").readOnly = false;
}


function showValidationMessage(message, type = "error") {

    const validation = document.getElementById("validationMessage");
    validation.textContent = message;
    validation.className = type;
}

function clearValidationMessage() {

    const validation = document.getElementById("validationMessage");
    validation.textContent = "";
    validation.className = "";
}

document.getElementById("testName").addEventListener("input", () => {
    clearValidationMessage();
    clearError("testName");
    isDirty = true;
});

document.getElementById("testFee").addEventListener("input", () => {
    clearValidationMessage();
    clearError("testFee");
    isDirty = true;
});

function markError(fieldId) {
    document.getElementById(fieldId).classList.add("error-field");
}

function clearError(fieldId) {
    document.getElementById(fieldId).classList.remove("error-field");
}




function showMessage(message, type = "success") {
    const messageBox = document.getElementById("messageBox");
    messageBox.textContent = message;
    messageBox.className = "";
    messageBox.classList.add(type);
    messageBox.classList.add("show");
    setTimeout(() => {
        messageBox.classList.remove("show");
        messageBox.classList.remove(type);
    }, 4000);
}

document.getElementById("lab_testForm").addEventListener("submit", async function (e) {

    e.preventDefault();

    const testName = document.getElementById("testName").value.trim();
    const testFee = document.getElementById("testFee").value.trim();

    if (testName === "" && testFee === "") {
        showValidationMessage("Please Fill All The Fields.");
        markError("testFee");
        markError("testName");
        return;
    }


    if (testName === "") {
        showValidationMessage("Please Enter Test Name.");
        document.getElementById("testName").focus();
        return;
    }

    if (testFee === "") {
        showValidationMessage("Please Enter Test Fee.");
        document.getElementById("testFee").focus();
        return;
    }

    clearValidationMessage();

    const data = {

        test_name: document.getElementById("testName").value,
        test_fee: document.getElementById("testFee").value

    };

    try {
        const response = await fetch("http://localhost:3000/lab_tests/add", {

            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)

        });
        const result = await response.json();
        if (response.ok) {
            showMessage(
                ` Lab Test has been saved successfully.\nGenerated Lab Test ID: ${result.lab_test_id}`,
                "success"
            );
            this.reset();
            setNewMode();
            loadNextLabTestId();
            isDirty = false;

        } else {
            showMessage(result.message, "error");
        }

    } catch (error) {
        console.error(error);
        showMessage("Unable to connect to server.", "error");

    }

});


const lab_testId = document.getElementById("lab_testId");
const findBtn = document.getElementById("findBtn");
const newBtn = document.getElementById("newBtn");
const saveBtn = document.getElementById('saveBtn');

findBtn.addEventListener("click", function () {

    if (findBtn.innerText === "Find") {

        setEditMode();
        lab_testId.placeholder = "Enter Lab Test ID";
        lab_testId.value = "";
        document.getElementById("testName").value = "";
        document.getElementById("testFee").value = "";

    }

});

function goNewMode() {
    document.getElementById("lab_testForm").reset();
    lab_testId.placeholder = "";
    setNewMode();
    loadNextLabTestId();
    isDirty = false;
}

newBtn.addEventListener("click", function () {

    if (newBtn.innerText === "New") {
        if (isDirty === true) {
            showUnsavedModal(goNewMode);

        }
        else {
            document.getElementById("lab_testForm").reset();
            lab_testId.placeholder = "";
            document.getElementById("ltidSuggestionBox").style.display = "none";
            setNewMode();
            loadNextLabTestId();
            isDirty = false;
        }

    }
});


lab_testId.addEventListener("keypress", async function (e) {

    if (e.key === "Enter") {

        e.preventDefault();

        const id = lab_testId.value;
        try {


            const response = await fetch(`http://localhost:3000/lab_tests/${id}`);

            const data = await response.json();

            fillForm(data);
            setEditMode();
            isDirty = false;
        } catch (error) {
            console.error(error);
            showMessage("NO Record Exits.", "error");
        }

    }

});


document.getElementById("updateBtn").addEventListener("click", updateLabTest);

async function updateLabTest() {

    const lab_testId = document.getElementById("lab_testId").value;

    if (!lab_testId) {
        showMessage("No Lab Test ID.", "error");
        return;

    }
    if (isDirty === false) {
        showMessage("Update The Entry, First", "error");
        return;
    }

    const data = {
        test_name: document.getElementById("testName").value,
        test_fee: document.getElementById("testFee").value.trim()
    };

    try {

        const response = await fetch(`http://localhost:3000/lab_tests/${lab_testId}`,
            {

                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            }

        );
        const result = await response.json();

        if (response.ok) {
            showMessage(result.message, "success");
            isDirty = false;
            return true;

        }
        else {
            // showMessage(result.message, "error");
            showMessage("Failed To Update Ward Record", "error");
            return false;
        }
    }

    catch (err) {
        console.error(err);
        showMessage("Unable to connect to server.", "error");
    }

}


function fillForm(data) {

    document.getElementById("lab_testId").value = data.LAB_TEST_ID;
    document.getElementById("testName").value = data.TEST_NAME;
    document.getElementById("testFee").value = data.TEST_FEE;

    document.getElementById("nextBtn").disabled = false;

}

function showUnsavedModal(action, options = {}) {

    pendingAction = action;
    pendingExit = options.exit === true;
    const modal = document.getElementById("unsavedModal");
    const title = modal.querySelector("h2");
    const message = modal.querySelector("p");
    const cancelBtn = document.getElementById("cancelBtn");

    title.textContent = pendingExit ? "Confirm Exit" : "Unsaved Changes";
    message.innerHTML = pendingExit
        ? "Do you really want to exit?<br>Clicking Yes will return to the landing page without saving."
        : "You have unsaved changes.<br>Do you want to save them before leaving?";
    cancelBtn.style.display = pendingExit ? "none" : "";
    modal.style.display = "flex";

}

function closeUnsavedModal() {
    document.getElementById("unsavedModal").style.display = "none";
}


async function loadPreviousRecord() {

    const id = document.getElementById("lab_testId").value;

    try {

        const response = await fetch(`http://localhost:3000/lab_tests/previous/${id}`);

        const data = await response.json();

        if (!response.ok) {

            document.getElementById("prevBtn").disabled = true;
            showMessage(data.message, "error");
            return;

        }

        fillForm(data);
        isDirty = false;

    }

    catch (err) {

        showMessage("Unable to connect to server.", "error");

    }

}

document.getElementById("prevBtn").addEventListener("click", () => {

    const id = document.getElementById("lab_testId").value;

    if (!id) {
        showMessage("No Lab Test ID.", "error");
        return;
    }

    if (isDirty) {
        showUnsavedModal(loadPreviousRecord);
    }

    else {
        loadPreviousRecord();
        setEditMode();
    }

});

async function loadNextRecord() {

    const id = document.getElementById("lab_testId").value;

    try {

        const response = await fetch(`http://localhost:3000/lab_tests/next/${id}`);

        const data = await response.json();

        if (!response.ok) {
            showMessage(data.message, "error");
            document.getElementById("lab_testForm").reset();
            setNewMode();
            loadNextLabTestId();
            return;

        }

        fillForm(data);
        isDirty = false;

    }

    catch (err) {
        showMessage("Unable to connect to server.", "error");
    }

}

document.getElementById("nextBtn").addEventListener("click", () => {

    const id = document.getElementById("lab_testId").value;

    if (!id) {
        showMessage("No Lab Test ID.", "error");
        return;

    }

    if (isDirty) {
        showUnsavedModal(loadNextRecord);
    }

    else {
        document.getElementById("prevBtn").disabled = false;
        loadNextRecord();
        setEditMode();
    }

});


document.getElementById("noBtn").onclick = () => {

    if (pendingExit) {
        closeUnsavedModal();
        pendingAction = null;
        pendingExit = false;
        return;
    }

    isDirty = false;
    closeUnsavedModal();
    if (pendingAction) {
        pendingAction();
        pendingAction = null;
    }

};

document.getElementById("cancelBtn").onclick = () => {
    closeUnsavedModal();
    pendingAction = null;
    pendingExit = false;
};

document.getElementById("yesBtn").onclick = async () => {

    if (pendingExit) {
        closeUnsavedModal();
        if (pendingAction) pendingAction();
        pendingAction = null;
        pendingExit = false;
        return;
    }

    const success = await updateLabTest();

    if (success) {
        closeUnsavedModal();
        if (pendingAction) {
            pendingAction();
            pendingAction = null;
        }

    }

};

document.querySelector(".exit-btn").addEventListener("click", () => {
    showUnsavedModal(() => {
        window.location.href = LANDING_PAGE_URL;
    }, { exit: true });
});

