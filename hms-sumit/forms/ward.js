
let isDirty = false;
let pendingAction = null;
const LANDING_PAGE_URL = 'http://localhost:3000/';
let pendingExit = false;

window.onload = function () {
    setNewMode();
    loadNextWardId();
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


/*
window.addEventListener("DOMContentLoaded", loadWardTypes);
async function loadWardTypes() {

    try {

        const response = await fetch("http://localhost:3000/wards/lov/ward-type");

        const data = await response.json();

        const wardName = document.getElementById("wardName");

        data.forEach(item => {

            const option = document.createElement("option");

            option.value = item.LOV_VALUE;
            option.textContent = item.LOV_VALUE;

            wardName.appendChild(option);

        });

    } catch (error) {

        console.error(error);

    }

}
*/

const wardIdSearch = document.getElementById("wardId");
wardIdSearch.addEventListener("input", loadWardIdSuggestions);

async function loadWardIdSuggestions() {

    const term = wardIdSearch.value.trim();

    if (term.length === 0) {
        document.getElementById("widSuggestionBox").innerHTML = "";
        document.getElementById("widSuggestionBox").style.display = "none";
        return;

    }

    const response = await fetch(`http://localhost:3000/wards/searchbywid?term=${term}`);
    const wards = await response.json();

    const widsuggestionBox = document.getElementById("widSuggestionBox");
    widsuggestionBox.innerHTML = `
    <div class="wid-header">
        <span>Ward ID</span>
        <span>Ward Name</span>
        <span>Capacity</span>
    </div>`;

    wards.forEach(ward => {

        const item = document.createElement("div");
        item.className = "widsuggestionBox-item";
        item.innerHTML = `
            <div class="wid-row">
                <span>${ward.WARD_ID}</span>
                <span>${ward.WARD_NAME}</span>
                <span>${ward.WARD_CAPACITY}</span>
            </div>`;

        item.onclick = async () => {

            widsuggestionBox.innerHTML = "";
            const response = await fetch(`http://localhost:3000/wards/${ward.WARD_ID}`);
            const data = await response.json();

            fillForm(data);
            setEditMode();
            widsuggestionBox.style.display = "none";
            isDirty = false;

        };

        widsuggestionBox.appendChild(item);

    });
    widsuggestionBox.style.display = wards.length ? "block" : "none";

}


async function loadNextWardId() {

    document.getElementById("nextBtn").disabled = true;
    try {
        const response = await fetch("http://localhost:3000/wards/generate-nextWard-id");
        const data = await response.json();
        document.getElementById("wardId").value = data.NEXT_ID;
    } catch (err) {
        showMessage("Unable To Load Next Ward ID", "error");
    }

}

function setNewMode() {
    document.getElementById("saveBtn").style.display = "inline-block";
    document.getElementById("updateBtn").style.display = "none";
    const findBtn = document.getElementById("findBtn");
    const newBtn = document.getElementById("newBtn");
    newBtn.style.background = "#7c3aed";
    newBtn.style.color = "white";
    findBtn.style.background = "white";
    findBtn.style.color = "black";

    document.getElementById("wardId").readOnly = true;
}

function setEditMode() {

    document.getElementById("saveBtn").style.display = "none";
    document.getElementById("updateBtn").style.display = "inline-block";
    const findBtn = document.getElementById("findBtn");
    const newBtn = document.getElementById("newBtn");
    findBtn.style.background = "#7c3aed";
    findBtn.style.color = "white";
    newBtn.style.background = "white";
    newBtn.style.color = "black";

    document.getElementById("wardId").readOnly = false;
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

document.getElementById("wardName").addEventListener("input", () => {
    clearValidationMessage();
    clearError("wardName");
    isDirty = true;
});

document.getElementById("capacity").addEventListener("input", () => {
    clearValidationMessage();
    clearError("capacity");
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

document.getElementById("wardForm").addEventListener("submit", async function (e) {

    e.preventDefault();

    const wardName = document.getElementById("wardName").value.trim();
    const capacity = document.getElementById("capacity").value.trim();

    if (wardName === "" && capacity === "") {
        showValidationMessage("Please Fill All The Fields.");
        markError("wardName");
        markError("capacity");
        return;
    }

    if (wardName === "") {
        showValidationMessage("Please Enter Ward Name.");
        document.getElementById("wardName").focus();
        return;
    }

    if (capacity === "") {
        showValidationMessage("Please Enter Capacity.");
        document.getElementById("capacity").focus();
        return;
    }

    clearValidationMessage();

    const data = {

        ward_name: document.getElementById("wardName").value,
        ward_capacity: document.getElementById("capacity").value,

    };

    try {
        const response = await fetch("http://localhost:3000/wards/add", {

            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)

        });
        const result = await response.json();
        if (response.ok) {
            showMessage(
                ` Ward has been saved successfully.\nGenerated Ward ID: ${result.ward_id}.`,
                "success"
            );
            this.reset();
            setNewMode();
            loadNextWardId();
            isDirty = false;

        } else {
            showMessage(result.message, "error");
        }

    } catch (error) {
        console.error(error);
        showMessage("Unable to connect to server.", "error");

    }

});


const wardId = document.getElementById("wardId");
const findBtn = document.getElementById("findBtn");
const newBtn = document.getElementById("newBtn");
const saveBtn = document.getElementById('saveBtn');

findBtn.addEventListener("click", function () {

    if (findBtn.innerText === "Find") {

        setEditMode();
        wardId.placeholder = "Enter Ward ID";
        wardId.value = "";
        document.getElementById("wardName").value = "";
        document.getElementById("capacity").value = "";

    }

});

function goNewMode() {
    document.getElementById("wardForm").reset();
    wardId.placeholder = "";
    setNewMode();
    loadNextWardId();
    // isDirty = false;
}

newBtn.addEventListener("click", function () {

    if (newBtn.innerText === "New") {
        if (isDirty === true) {
            showUnsavedModal(goNewMode);

        }
        else {
            document.getElementById("wardForm").reset();
            wardId.placeholder = "";
            setNewMode();
            loadNextWardId();
            document.getElementById("widSuggestionBox").style.display = "none";
            isDirty = false;
        }

    }
});


wardId.addEventListener("keypress", async function (e) {

    if (e.key === "Enter") {

        e.preventDefault();

        const id = wardId.value;
        try {


            const response = await fetch(`http://localhost:3000/wards/${id}`);

            const data = await response.json();

            /*document.getElementById("wardName").value = data.WARD_NAME;
            document.getElementById("capacity").value = data.WARD_CAPACITY;*/
            fillForm(data);
            setEditMode();
            isDirty = false;
        } catch (error) {
            console.error(error);
            showMessage("NO Record Exits.", "error");
        }

    }

});


document.getElementById("updateBtn").addEventListener("click", updateWard);

async function updateWard() {

    const wardId = document.getElementById("wardId").value;

    if (!wardId) {
        showMessage("No Ward ID.", "error");
        return;

    }
    if (isDirty === false) {
        showMessage("Update The entry, First", "error");
        return;
    }

    const data = {
        ward_name: document.getElementById("wardName").value,
        ward_capacity: document.getElementById("capacity").value.trim()
    };

    try {

        const response = await fetch(`http://localhost:3000/wards/${wardId}`,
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

    document.getElementById("wardId").value = data.WARD_ID;
    document.getElementById("wardName").value = data.WARD_NAME;
    document.getElementById("capacity").value = data.WARD_CAPACITY;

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

    const id = document.getElementById("wardId").value;

    try {

        const response = await fetch(`http://localhost:3000/wards/previous/${id}`);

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

    const id = document.getElementById("wardId").value;

    if (!id) {
        showMessage("No Ward ID.", "error");
        return;
    }

    if (isDirty) {
        showUnsavedModal(loadPreviousRecord);
    }

    else {
        // document.getElementById("nextBtn").disabled = false;
        loadPreviousRecord();
        setEditMode();
    }

});

async function loadNextRecord() {

    const id = document.getElementById("wardId").value;

    try {

        const response = await fetch(`http://localhost:3000/wards/next/${id}`);

        const data = await response.json();

        if (!response.ok) {
            showMessage(data.message, "error");
            document.getElementById("wardForm").reset();
            setNewMode();
            loadNextWardId();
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

    const id = document.getElementById("wardId").value;

    if (!id) {
        showMessage("No Ward ID.", "error");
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
    // isDirty=false;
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

    const success = await updateWard();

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


