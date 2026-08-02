const DB_BASE_URL = 'http://localhost:3000/api';

async function dbFetch(endpoint, method = 'GET', body = null) {
  const url = `${DB_BASE_URL}${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      throw new Error(errJson.error || errJson.message || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`API Fetch Error [${method} ${endpoint}]:`, error);
    showToast(error.message || 'Connection to server failed', 'error');
    throw error;
  }
}

function showToast(message, type = 'success') {
}

function validateMobile(mobile) {
  const clean = mobile.replace(/[\s-()]/g, '');
  return /^[6-9]\d{9}$/.test(clean);
}

function validateEmail(email) {
  if (!email) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

class FormNavigator {
  constructor(tableName, populateCallback, onResetCallback) {
    this.tableName = tableName;
    this.populateCallback = populateCallback;
    this.onResetCallback = onResetCallback;
    this.records = [];
    this.currentIndex = -1;
  }

  async init() {
    await this.loadRecords();
  }

  async loadRecords() {
    try {
      const res = await dbFetch(`/${this.tableName}`);
      if (res && res.success && Array.isArray(res.data)) {
        this.records = res.data;
      } else {
        this.records = [];
      }
    } catch (e) {
      console.warn("Could not retrieve records for navigation; operating in new-record only mode.");
      this.records = [];
    }
    this.currentIndex = this.records.length;
  }

  async next() {
    if (this.currentIndex < this.records.length - 1) {
      this.currentIndex++;
      this.populateCallback(this.records[this.currentIndex]);
    } else if (this.currentIndex === this.records.length - 1) {
      this.currentIndex = this.records.length;
      this.onResetCallback();
      showToast("Showing new record entry form", "success");
    } else {
      showToast("Already at the new record screen", "error");
    }
  }

  async prev() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.populateCallback(this.records[this.currentIndex]);
    } else {
      showToast("Already at the first record", "error");
    }
  }

  async refresh() {
    await this.loadRecords();
  }
}

function showAlert(message, isSuccess = true) {
  if (typeof message === 'string') {
    message = message
      .replace(/\s+in\s+Mock\s+DB/gi, '')
      .replace(/\s+inserted\s+into\s+Oracle\s+successfully/gi, ' saved successfully')
      .replace(/\s+updated\s+in\s+Oracle\s+successfully/gi, ' updated successfully');
  }

  const existing = document.getElementById('alert-modal');
  if (existing) existing.remove();
  
  const modal = document.createElement('div');
  modal.id = 'alert-modal';
  modal.style.position = 'fixed';
  modal.style.top = '0';
  modal.style.left = '0';
  modal.style.width = '100%';
  modal.style.height = '100%';
  modal.style.backgroundColor = 'rgba(0, 0, 0, 0.4)';
  modal.style.display = 'flex';
  modal.style.alignItems = 'center';
  modal.style.justifyContent = 'center';
  modal.style.zIndex = '9999';
  modal.style.fontFamily = "'Outfit', sans-serif";
  
  const box = document.createElement('div');
  box.style.backgroundColor = '#ffffff';
  box.style.padding = '25px 35px';
  box.style.borderRadius = '16px';
  box.style.boxShadow = '0 20px 40px rgba(0,0,0,0.15)';
  box.style.textAlign = 'center';
  box.style.maxWidth = '400px';
  box.style.width = '90%';
  box.style.transform = 'scale(0.8)';
  box.style.transition = 'transform 0.2s ease-out';
  
  const msg = document.createElement('div');
  msg.innerText = message;
  msg.style.fontSize = '16px';
  msg.style.fontWeight = '600';
  msg.style.color = '#2d3748';
  msg.style.marginBottom = '24px';
  msg.style.lineHeight = '1.5';
  
  const btn = document.createElement('button');
  btn.innerText = 'OK';
  btn.style.backgroundColor = '#3b82f6';
  btn.style.color = '#ffffff';
  btn.style.border = 'none';
  btn.style.padding = '10px 28px';
  btn.style.fontSize = '14px';
  btn.style.fontWeight = '600';
  btn.style.borderRadius = '8px';
  btn.style.cursor = 'pointer';
  btn.style.transition = 'background-color 0.2s ease';
  btn.style.boxShadow = '0 4px 10px rgba(59, 130, 246, 0.2)';
  
  btn.onmouseover = () => {
    btn.style.backgroundColor = '#2563eb';
  };
  btn.onmouseout = () => {
    btn.style.backgroundColor = '#3b82f6';
  };
  
  btn.onclick = () => {
    modal.remove();
  };
  
  box.appendChild(msg);
  box.appendChild(btn);
  modal.appendChild(box);
  document.body.appendChild(modal);
  
  setTimeout(() => {
    box.style.transform = 'scale(1)';
  }, 10);
}

async function populateDropdownFromLOV(selectId, fieldName, defaultOptions = []) {
  const selectEl = document.getElementById(selectId);
  if (!selectEl) return;

  try {
    const res = await fetch(`http://localhost:3000/api/common_dropdown?field_name=${encodeURIComponent(fieldName)}`);
    if (res.ok) {
      const result = await res.json();
      if (result && result.success && Array.isArray(result.data) && result.data.length > 0) {
        const placeholderOption = selectEl.querySelector('option[disabled][selected]') || 
                                  selectEl.querySelector('option[value=""]') || 
                                  (selectEl.options.length > 0 && selectEl.options[0].value === "" ? selectEl.options[0] : null);
                                  
        selectEl.innerHTML = '';
        
        if (placeholderOption) {
          const clone = placeholderOption.cloneNode(true);
          selectEl.appendChild(clone);
        }

        result.data.forEach(opt => {
          const val = opt.option_value;
          const option = document.createElement('option');
          option.value = val;
          option.textContent = val;
          selectEl.appendChild(option);
        });
        return;
      }
    }
  } catch (error) {
  }

  if (defaultOptions.length > 0) {
    const placeholderOption = selectEl.querySelector('option[disabled][selected]') || 
                              selectEl.querySelector('option[value=""]') || 
                              (selectEl.options.length > 0 && selectEl.options[0].value === "" ? selectEl.options[0] : null);
                              
    selectEl.innerHTML = '';
    if (placeholderOption) {
      const clone = placeholderOption.cloneNode(true);
      selectEl.appendChild(clone);
    }
    defaultOptions.forEach(opt => {
      const option = document.createElement('option');
      option.value = opt;
      option.textContent = opt;
      selectEl.appendChild(option);
    });
  }
}
