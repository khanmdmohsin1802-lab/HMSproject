var dropdown_data = [];
var position = -1;
var record_id = "";
var find_clicked = false;

window.onload = function()
{
    get_dropdown_data();

    document.getElementById("fieldName").value = "";
    document.getElementById("optionValue").value = "";
    document.getElementById("status").value = "Active";

    document.getElementById("fieldMsg").innerHTML = "";
    document.getElementById("optionMsg").innerHTML = "";
    document.getElementById("statusMsg").innerHTML = "";
    showMsg("", "");

    document.getElementById("modeButton").innerHTML = "Find";
    document.getElementById("saveBtn").innerHTML = "Save";

    document.querySelectorAll("input").forEach(element => {
        element.addEventListener("input", function() {
            this.classList.remove("error-border");
            const msgId = this.id + "Msg";
            const msgEl = document.getElementById(msgId);
            if (msgEl) msgEl.innerHTML = "";
        });
    });

    document.getElementById("fieldName").oninput = function()
    {
        this.classList.remove("error-border");
        document.getElementById("fieldMsg").innerHTML = "";

        var field_name = this.value.trim();
        if(field_name != "")
        {
            var first = field_name.charAt(0);
            if(first >= "a" && first <= "z")
            {
                document.getElementById("fieldMsg").innerHTML = "First letter should be capital";
                this.classList.add("error-border");
                return;
            }
        }

        if(find_clicked == true && record_id == "")
        {
            position = -1;
            search_record();
        }
    }

    document.getElementById("optionValue").oninput = function()
    {
        this.classList.remove("error-border");
        document.getElementById("optionMsg").innerHTML = "";

        var option_value = this.value.trim();
        if(option_value != "")
        {
            var first = option_value.charAt(0);
            if(first >= "a" && first <= "z")
            {
                document.getElementById("optionMsg").innerHTML = "First letter should be capital";
                this.classList.add("error-border");
            }
        }
    }

    document.getElementById("status").oninput = function()
    {
        this.classList.remove("error-border");
        document.getElementById("statusMsg").innerHTML = "";

        var status_value = this.value.trim();
        if(status_value != "")
        {
            var first = status_value.charAt(0);
            if(first >= "a" && first <= "z")
            {
                document.getElementById("statusMsg").innerHTML = "First letter should be capital";
                this.classList.add("error-border");
            }
        }
    }
}

function mode_change()
{
    var btn_value = document.getElementById("modeButton").innerHTML;

    document.getElementById("fieldName").value = "";
    document.getElementById("optionValue").value = "";
    document.getElementById("status").value = "Active";

    document.querySelectorAll("input").forEach(el => el.classList.remove("error-border"));

    document.getElementById("fieldMsg").innerHTML = "";
    document.getElementById("optionMsg").innerHTML = "";
    document.getElementById("statusMsg").innerHTML = "";
    showMsg("", "");

    record_id = "";
    position = -1;

    if(btn_value == "Find")
    {
        find_clicked = true;
        document.getElementById("modeButton").innerHTML = "New";
        document.getElementById("saveBtn").innerHTML = "Update";
    }
    else
    {
        find_clicked = false;
        document.getElementById("modeButton").innerHTML = "Find";
        document.getElementById("saveBtn").innerHTML = "Save";
    }

    document.getElementById("fieldName").focus();
}

function showMsg(message, type) {
    const msgEl = document.getElementById("msg");
    if (!message) {
        msgEl.style.display = "none";
        msgEl.className = "";
        msgEl.innerText = "";
        return;
    }
    msgEl.innerText = message;
    msgEl.className = "";
    if (type === "success" || type === "green") {
        msgEl.classList.add("msg-success");
    } else {
        msgEl.classList.add("msg-error");
    }
}

function save_data()
{
    var fieldname = document.getElementById("fieldName").value.trim();
    var option_value = document.getElementById("optionValue").value.trim();
    var status_value = document.getElementById("status").value.trim();

    document.querySelectorAll("input").forEach(el => el.classList.remove("error-border"));
    document.getElementById("fieldMsg").innerHTML = "";
    document.getElementById("optionMsg").innerHTML = "";
    document.getElementById("statusMsg").innerHTML = "";
    showMsg("", "");

    if(fieldname == "")
    {
        document.getElementById("fieldMsg").innerHTML = "Required";
        document.getElementById("fieldName").classList.add("error-border");
        return;
    }

    if(option_value == "")
    {
        document.getElementById("optionMsg").innerHTML = "Required";
        document.getElementById("optionValue").classList.add("error-border");
        return;
    }

    if(status_value == "")
    {
        document.getElementById("statusMsg").innerHTML = "Required";
        document.getElementById("status").classList.add("error-border");
        return;
    }

    var first1 = fieldname.charAt(0);
    if(first1 >= "a" && first1 <= "z")
    {
        document.getElementById("fieldMsg").innerHTML = "First letter should be capital";
        document.getElementById("fieldName").classList.add("error-border");
        return;
    }
    
    var first2 = option_value.charAt(0);
    if(first2 >= "a" && first2 <= "z")
    {
        document.getElementById("optionMsg").innerHTML = "First letter should be capital";
        document.getElementById("optionValue").classList.add("error-border");
        return;
    }

    var first3 = status_value.charAt(0);
    if(first3 >= "a" && first3 <= "z")
    {
        document.getElementById("statusMsg").innerHTML = "First letter should be capital";
        document.getElementById("status").classList.add("error-border");
        return;
    }

    if (status_value !== "Active" && status_value !== "Inactive") {
        document.getElementById("statusMsg").innerHTML = "Must be Active or Inactive";
        document.getElementById("status").classList.add("error-border");
        return;
    }

    if(find_clicked == true && record_id == "")
    {
        showMsg("Search record first", "error");
        return;
    }

    var data = {
        id: record_id,
        field_name: fieldname,
        option_value: option_value,
        status: status_value
    };

    fetch("/saveCommonDropdown", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
    .then(function(response)
    {
        if (!response.ok) {
            return response.text().then(text => { throw new Error(text); });
        }
        return response.text();
    })
    .then(function(reply)
    {
        showMsg(reply, "success");
        get_dropdown_data();

        if(find_clicked == false)
        {
            document.getElementById("fieldName").value = "";
            document.getElementById("optionValue").value = "";
            document.getElementById("status").value = "Active";

            record_id = "";
            position = -1;

            document.getElementById("modeButton").innerHTML = "Find";
            document.getElementById("saveBtn").innerHTML = "Save";
        }
        else
        {
            document.getElementById("saveBtn").innerHTML = "Update";
        }
    })
    .catch(function(err)
    {
        showMsg(err.message || "Record not saved", "error");
    });
}

function search_record()
{
    var fieldname = document.getElementById("fieldName").value.trim();

    if(fieldname == "")
    {
        document.getElementById("optionValue").value = "";
        document.getElementById("status").value = "Active";

        record_id = "";
        position = -1;
        return;
    }

    var found = false;
    for(var i = 0; i < dropdown_data.length; i++)
    {
        if(dropdown_data[i][1].toLowerCase() == fieldname.toLowerCase())
        {
            position = i;
            record_id = dropdown_data[i][0];
            found = true;
            break;
        }
    }

    if(found == true)
    {
        show_data();
        showMsg("", "");
    }
    else
    {
        document.getElementById("optionValue").value = "";
        document.getElementById("status").value = "Active";

        record_id = "";
        position = -1;
    }
}

function next_data()
{
    if(dropdown_data.length == 0)
    {
        showMsg("No next record", "error");
        return;
    }

    if(position == -1)
    {
        position = 0;
    }
    else
    {
        if(position < dropdown_data.length - 1)
        {
            position = position + 1;
        }
        else
        {
            showMsg("No next record", "error");
            return;
        }
    }

    show_data();
    showMsg("", "");
}

function previous_data()
{
    if(dropdown_data.length == 0)
    {
        showMsg("No previous record", "error");
        return;
    }

    if(position == -1)
    {
        position = dropdown_data.length - 1;
    }
    else
    {
        if(position > 0)
        {
            position = position - 1;
        }
        else
        {
            showMsg("No previous record", "error");
            return;
        }
    }

    show_data();
    showMsg("", "");
}

function show_data()
{
    if(position < 0 || position >= dropdown_data.length)
    {
        return;
    }

    record_id = dropdown_data[position][0];

    document.getElementById("fieldName").value = dropdown_data[position][1];
    document.getElementById("optionValue").value = dropdown_data[position][2];
    document.getElementById("status").value = dropdown_data[position][3];

    find_clicked = true;

    document.getElementById("modeButton").innerHTML = "New";
    document.getElementById("saveBtn").innerHTML = "Update";

    document.querySelectorAll("input").forEach(el => el.classList.remove("error-border"));
    document.getElementById("fieldMsg").innerHTML = "";
    document.getElementById("optionMsg").innerHTML = "";
    document.getElementById("statusMsg").innerHTML = "";
}

function get_dropdown_data()
{
    fetch("/getCommonDropdown")
    .then(function(response)
    {
        return response.json();
    })
    .then(function(data)
    {
        dropdown_data = data;
    })
    .catch(function()
    {
        showMsg("Unable to load records", "error");
    });
}

function exit_page()
{
    var existing = document.getElementById("exit-confirm-modal");
    if (existing) {
        existing.remove();
    }

    var modal = document.createElement("div");
    modal.id = "exit-confirm-modal";
    modal.style.position = "fixed";
    modal.style.inset = "0";
    modal.style.backgroundColor = "rgba(0, 0, 0, 0.4)";
    modal.style.display = "flex";
    modal.style.alignItems = "center";
    modal.style.justifyContent = "center";
    modal.style.zIndex = "9999";

    var box = document.createElement("div");
    box.style.backgroundColor = "#ffffff";
    box.style.padding = "28px";
    box.style.borderRadius = "12px";
    box.style.boxShadow = "0 20px 40px rgba(0, 0, 0, 0.18)";
    box.style.textAlign = "center";
    box.style.maxWidth = "420px";
    box.style.width = "90%";

    var title = document.createElement("h3");
    title.textContent = "Confirm Exit";

    var message = document.createElement("p");
    message.textContent = "Do you really want to exit? Clicking Yes will return to the landing page without saving.";

    var actions = document.createElement("div");
    actions.style.display = "flex";
    actions.style.gap = "12px";
    actions.style.justifyContent = "center";

    var yesBtn = document.createElement("button");
    yesBtn.type = "button";
    yesBtn.textContent = "YES";
    yesBtn.onclick = function() {
        window.location.href = "/";
    };

    var noBtn = document.createElement("button");
    noBtn.type = "button";
    noBtn.textContent = "NO";
    noBtn.onclick = function() {
        modal.remove();
    };

    actions.appendChild(yesBtn);
    actions.appendChild(noBtn);
    box.appendChild(title);
    box.appendChild(message);
    box.appendChild(actions);
    modal.appendChild(box);
    document.body.appendChild(modal);
}
