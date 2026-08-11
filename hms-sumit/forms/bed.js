
let isDirty = false;
let pendingAction = null;
const LANDING_PAGE_URL = 'http://localhost:3000/';
let pendingExit = false;
let wards = [];
let selectedWardId = null;

window.onload = function () {
    setNewMode();
    loadNextBedId();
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


window.addEventListener("DOMContentLoaded", loadBedTypes);
window.addEventListener("DOMContentLoaded", loadWardTypes);

async function loadBedTypes() {

    try {

        const response = await fetch("http://localhost:3000/beds/lov/bed-type");

        const data = await response.json();

        const bedType = document.getElementById("bedType");

        data.forEach(item => {

            const option = document.createElement("option");

            option.value = item.LOV_VALUE;
            option.textContent = item.LOV_VALUE;

            bedType.appendChild(option);

        });

    } catch (error) {
        // console.error(error);
        showValidationMessage("Failed To Load Bed Types", "error");
        setTimeout(() => {
            clearValidationMessage();
        }, 1000);

    }

}

async function loadWardTypes() {

    try {

        const response = await fetch("http://localhost:3000/beds/WardTypes");

        wards = await response.json();

        /*const wardName = document.getElementById("wardName");

        data.forEach(item => {

            const option = document.createElement("option");

            option.value = item.WARD_ID;
            option.textContent = item.WARD_NAME;

            wardName.appendChild(option);

        });*/

    } catch (error) {
        console.error(error);
        showValidationMessage("Failed To Load Ward Names", "error");
        setTimeout(() => {
            clearValidationMessage();
        }, 2000);

    }

}

async function loadNextBedId() {

    document.getElementById("nextBtn").disabled = true;
    try {
        const response = await fetch("http://localhost:3000/beds/generate-next-id");
        const data = await response.json();
        document.getElementById("bedId").value = data.NEXT_ID;
    } catch (err) {
        showValidationMessage("Unable To Load Next Bed ID", "error");
        setTimeout(() => {
            clearValidationMessage();
        }, 4000);
    }


}

const wardInput = document.getElementById("wardName");
const suggestionBox = document.getElementById("wardSuggestions");

wardInput.addEventListener("input", function () {

    const value = this.value.toLowerCase();
    selectedWardId = null;
    suggestionBox.innerHTML = "";
    if (value === "") {
        suggestionBox.style.display = "none";
        return;

    }

    const filtered = wards.filter(w =>

        w.WARD_NAME
            .toLowerCase()
            .includes(value)

    );

    filtered.forEach(ward => {

        const div = document.createElement("div");
        div.className = "suggestion-item";
        div.textContent = ward.WARD_NAME;

        div.onclick = () => {

            wardInput.value = ward.WARD_NAME;
            selectedWardId = ward.WARD_ID;
            suggestionBox.style.display = "none";
            loadWardDetails(selectedWardId);

        };

        suggestionBox.appendChild(div);

    });

    suggestionBox.style.display = filtered.length ? "block" : "none";

});

document.addEventListener("click", function (e) {

    if (!e.target.closest(".autocomplete")) {
        suggestionBox.style.display = "none";
    }

});

const bedSearch = document.getElementById("bedNumber");
bedSearch.addEventListener("input", loadBedSuggestions);

async function loadBedSuggestions() {

    const term = bedSearch.value.trim();

    if (term.length === 0) {
        document.getElementById("bedSuggestionBox").innerHTML = "";
        document.getElementById("bedSuggestionBox").style.display = "none";
        return;

    }

    const response = await fetch(`http://localhost:3000/beds/search?term=${encodeURIComponent(term)}`);

    if (!response.ok) {
        document.getElementById("bedSuggestionBox").style.display = "none";
        return;
    }

    const beds = await response.json();

    const bsuggestionBox = document.getElementById("bedSuggestionBox");
    // bsuggestionBox.innerHTML = "";
    bsuggestionBox.innerHTML = `
    <div class="bed-header">
        <span>Bed No</span>
        <span>Ward Name</span>
        <span>Bed Type</span>
    </div>`;

    beds.forEach(bed => {

        const item = document.createElement("div");
        item.className = "bsuggestionBox-item";
        item.innerHTML = `
            <div class="bed-row">
                <span>${bed.BED_NUMBER}</span>
                <span>${bed.WARD_NAME}</span>
                <span>${bed.BED_TYPE}</span>
            </div>`;

        item.onclick = async () => {

            bsuggestionBox.innerHTML = "";
            const response = await fetch(
                `http://localhost:3000/beds/${bed.BED_ID}`
            );

            const data = await response.json();

            fillForm(data);
            setEditMode();
            bsuggestionBox.style.display = "none";
            isDirty = false;

        };

        bsuggestionBox.appendChild(item);

    });
    bsuggestionBox.style.display = beds.length ? "block" : "none";

}

const bedIdSearch = document.getElementById("bedId");
bedIdSearch.addEventListener("input", loadBedIdSuggestions);

async function loadBedIdSuggestions() {

    const term = bedIdSearch.value.trim();

    if (term.length === 0) {
        document.getElementById("bidSuggestionBox").innerHTML = "";
        document.getElementById("bidSuggestionBox").style.display = "none";
        return;

    }

    const response = await fetch(`http://localhost:3000/beds/searchbyid?term=${encodeURIComponent(term)}`);

    if (!response.ok) {
        document.getElementById("bidSuggestionBox").style.display = "none";
        return;
    }
    const beds = await response.json();

    const bidsuggestionBox = document.getElementById("bidSuggestionBox");
    bidsuggestionBox.innerHTML = `
    <div class="bedid-header">
        <span>Bed ID</span>
        <span>Bed Number</span>
        <span>Ward Name</span>
        <span>Bed Type</span>
    </div>`;

    beds.forEach(bed => {

        const item = document.createElement("div");
        item.className = "bidsuggestionBox-item";
        item.innerHTML = `
            <div class="bedid-row">
                <span>${bed.BED_ID}</span>
                <span>${bed.BED_NUMBER}</span>
                <span>${bed.WARD_NAME}</span>
                <span>${bed.BED_TYPE}</span>
            </div>`;

        item.onclick = async () => {

            bidsuggestionBox.innerHTML = "";
            const response = await fetch(`http://localhost:3000/beds/${bed.BED_ID}`);

            const data = await response.json();

            fillForm(data);
            setEditMode();
            bidsuggestionBox.style.display = "none";
            isDirty = false;

        };

        bidsuggestionBox.appendChild(item);

    });
    bidsuggestionBox.style.display = beds.length ? "block" : "none";

}

async function loadWardDetails(selectedWardId) {

    // const wardId = document.getElementById("wardName").value;
    const wardId = selectedWardId;

    if (!wardId) {

        document.getElementById("wardCapacity").value = "";
        document.getElementById("availableBeds").value = "";

        return;
    }

    try {

        const response = await fetch(`http://localhost:3000/beds/wards/${wardId}/details`);

        const data = await response.json();

        document.getElementById("wardCapacity").value = data.capacity;
        document.getElementById("availableBeds").value = data.availableBeds;

    }

    catch (err) {

        console.log(err);
        showMessage("Unable to load ward details.", "error");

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
    document.getElementById("bedSuggestionBox").style.display = "none";

    document.getElementById("bedId").readOnly = true;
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
    document.getElementById("bedSuggestionBox").style.display = "none";

    document.getElementById("bedId").readOnly = false;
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
    // loadWardDetails();
});

document.getElementById("bedNumber").addEventListener("input", () => {
    clearValidationMessage();
    clearError("bedNumber")
    isDirty = true;
});

document.getElementById("bedType").addEventListener("change", () => {
    clearValidationMessage();
    clearError("bedType");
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

document.getElementById("bedForm").addEventListener("submit", async function (e) {

    e.preventDefault();

    const wardName = document.getElementById("wardName").value;
    const bedNumber = document.getElementById("bedNumber").value.trim();
    const bedType = document.getElementById("bedType").value;

    if (wardName === "" && bedNumber === "" && bedType === "") {
        showValidationMessage("Please Fill All The Fields.");
        markError("wardName");
        markError("bedNumber");
        markError("bedType");
        return;
    }


    if (wardName === "") {
        showValidationMessage("Please Enter Ward Name.");
        document.getElementById("wardName").focus();
        return;
    }

    if (!selectedWardId) {
        showValidationMessage("Please select a ward from the suggestions.");
        document.getElementById("wardName").focus();
        return;
    }

    if (bedNumber === "") {
        showValidationMessage("Please Enter Bed Number.");
        document.getElementById("bedNumber").focus();
        return;
    }

    if (bedType === "") {
        showValidationMessage("Please Select Bed Type.");
        document.getElementById("bedType").focus();
        return;
    }

    clearValidationMessage();


    // ward_name: document.getElementById("wardName").value,
    // ward_id: document.getElementById("wardName").value,
    const data = {

        ward_id: selectedWardId,
        bed_number: document.getElementById("bedNumber").value,
        bed_type: document.getElementById("bedType").value

    };

    try {
        const response = await fetch("http://localhost:3000/beds/addbed", {

            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)

        });
        const result = await response.json();
        if (response.ok) {
            // showMessage(result.message, "success");
            showMessage(
                ` Bed has been saved successfully.\nGenerated Bed ID: ${result.bed_id}.`,
                "success"
            );
            this.reset();
            setNewMode();
            loadNextBedId();
            isDirty = false;

        } else {
            showMessage(result.message, "error");
        }

    } catch (error) {
        // console.error(error);
        showMessage("Unable to connect to server.", "error");

    }

});


const bedId = document.getElementById("bedId");
const findBtn = document.getElementById("findBtn");
const newBtn = document.getElementById("newBtn");
const saveBtn = document.getElementById('saveBtn');

findBtn.addEventListener("click", function () {

    if (findBtn.innerText === "Find") {

        setEditMode();
        bedId.placeholder = "Enter Bed ID";
        bedId.value = "";
        document.getElementById("wardName").value = "";
        document.getElementById("wardCapacity").value = "";
        document.getElementById("availableBeds").value = "";

    }

});

function goNewMode() {
    document.getElementById("bedForm").reset();
    bedId.placeholder = "";
    setNewMode();
    loadNextBedId();
    // isDirty = false;
}

newBtn.addEventListener("click", function () {

    if (newBtn.innerText === "New") {
        if (isDirty === true) {
            showUnsavedModal(goNewMode);
        }
        else {
            document.getElementById("bedForm").reset();
            bedId.placeholder = "";
            setNewMode();
            loadNextBedId();
            isDirty = false;
        }

    }
});


bedId.addEventListener("keypress", async function (e) {

    if (e.key === "Enter") {

        e.preventDefault();

        const id = bedId.value;

        try {

            const response = await fetch(`http://localhost:3000/beds/${id}`);

            const data = await response.json();

            if (!response.ok) {
                showMessage(data.message, "error");
                return;
            }

            /*document.getElementById("bedId").value = data.BED_ID;
            selectedWardId = data.WARD_ID;
            document.getElementById("wardName").value = data.WARD_NAME;
            await loadWardDetails(selectedWardId);
            document.getElementById("bedNumber").value = data.BED_NUMBER;
            document.getElementById("bedType").value = data.BED_TYPE;*/

            fillForm(data);
            setEditMode();
            isDirty = false;

        } catch (error) {
            // console.error(error);
            showMessage("Unable to connect to server.", "error");

        }

    }

});

document.getElementById("updateBtn").addEventListener("click", updateBed);

async function updateBed() {

    const bedId = document.getElementById("bedId").value;

    if (!bedId) {
        showMessage("No bed Id.", "error");
        return;

    }
    if (!selectedWardId) {
        showMessage("Please select a ward from the suggestions.", "error");
        return false;
    }
    if (isDirty === false) {
        showMessage("Update The entry, First", "error");
        return;
    }



    const data = {
        // ward_id: document.getElementById("wardName").value,
        ward_id: selectedWardId,
        bed_number: document.getElementById("bedNumber").value.trim(),
        bed_type: document.getElementById("bedType").value
    };

    try {

        const response = await fetch(`http://localhost:3000/beds/${bedId}`,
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
            showMessage("Failed To Update Bed Record. Enter Unique Bed Number", "error");
            return false;
        }
    }

    catch (err) {
        console.error(err);
        showMessage("Unable to connect to server.", "error");
    }

}



async function fillForm(data) {

    document.getElementById("bedId").value = data.BED_ID;
    selectedWardId = data.WARD_ID;
    document.getElementById("wardName").value = data.WARD_NAME;
    await loadWardDetails(selectedWardId);
    document.getElementById("bedNumber").value = data.BED_NUMBER;
    document.getElementById("bedType").value = data.BED_TYPE;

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

    const id = document.getElementById("bedId").value;

    try {

        const response = await fetch(`http://localhost:3000/beds/previous/${id}`);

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

    const id = document.getElementById("bedId").value;

    if (!id) {
        showMessage("No Bed Id.", "error");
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

    const id = document.getElementById("bedId").value;

    try {

        const response = await fetch(`http://localhost:3000/beds/next/${id}`);

        const data = await response.json();

        if (!response.ok) {
            showMessage(data.message, "error");
            document.getElementById("bedForm").reset();
            setNewMode();
            loadNextBedId();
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

    const id = document.getElementById("bedId").value;

    if (!id) {
        showMessage("NO Bed Id.", "error");
        return;

    }

    if (isDirty) {
        showUnsavedModal(loadNextRecord);
    }

    else {
        document.getElementById("prevBtn").disabled = false;
        loadNextRecord();
        setEditMode();//new add from ward 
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

    const success = await updateBed();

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

