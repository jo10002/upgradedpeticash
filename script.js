// === VARIABLES ===
let receiptCounter = 1;
let selectedFormat = 'format1';
let historyData = [];
let selectedDate = new Date().toISOString().split('T')[0];

// === LOAD ON STARTUP ===
window.onload = function() {
  document.getElementById('receiptDateInput').value = selectedDate;
  loadData();
};

// Date input change handler
document.getElementById('receiptDateInput').addEventListener('change', function(){
    selectedDate = this.value;
    showStatus('✅ Date updated', 'success');
    saveData();
});

// === LOAD DATA FROM LOCALSTORAGE ===
function loadData() {
  const saved = localStorage.getItem('wci_petitcash_data');
  if (saved) {
    const data = JSON.parse(saved);
    receiptCounter = data.receiptCounter || 1;
    historyData = data.history || [];
    selectedDate = data.selectedDate || selectedDate;
    document.getElementById('nextNumber').textContent = receiptCounter;
    document.getElementById('receiptDateInput').value = selectedDate;
    loadHistory();
  }
}

// === SAVE DATA TO LOCALSTORAGE ===
function saveData() {
  const data = {
    receiptCounter: receiptCounter,
    history: historyData,
    selectedDate: selectedDate,
    lastSave: new Date().toISOString()
  };
  localStorage.setItem('wci_petitcash_data', JSON.stringify(data));
}

// === SET CUSTOM START NUMBER ===
window.setCustomStartNumber = function() {
    const input = document.getElementById('customStartInput');
    const val = parseInt(input.value);

    if (isNaN(val) || val < 1) {
        alert("Please enter a valid number greater than 0.");
        return;
    }

    receiptCounter = val;
    document.getElementById('nextNumber').textContent = receiptCounter;
    
    input.value = '';
    showStatus('✅ Start number set to ' + val, 'success');
    saveData();
};

// === SELECT FORMAT ===
window.selectFormat = function(format) {
  selectedFormat = format;
  document.querySelectorAll('.format-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
  showStatus('🎨 Format selected: ' + format.replace('format', '').toUpperCase(), 'success');
};

// === Number to Words Function ===
function numberToWords(n) {
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
  const teens = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  
  if (n === 0) return "Zero";

  function convert_hundreds(num) {
    let str = "";
    if (num > 99) {
      str += ones[Math.floor(num / 100)] + " Hundred ";
      num = num % 100;
    }
    if (num >= 10 && num < 20) {
      str += teens[num - 10] + " ";
    } else if (num >= 20) {
      str += tens[Math.floor(num / 10)] + " ";
      num = num % 10;
    }
    if (num > 0 && num < 10) {
      str += ones[num] + " ";
    }
    return str.trim();
  }

  let result = "";
  if (n >= 1000000) {
    result += convert_hundreds(Math.floor(n / 1000000)) + " Million ";
    n = n % 1000000;
  }
  if (n >= 1000) {
    result += convert_hundreds(Math.floor(n / 1000)) + " Thousand ";
    n = n % 1000;
  }
  if (n > 0) {
    result += convert_hundreds(n);
  }
  return result.trim();
}

// === FORMAT DATE FOR DISPLAY ===
function formatDate(isoDate) {
    const d = new Date(isoDate);
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

// === GENERATE PREVIEW ===
window.generatePreview = function() {
  const container = document.getElementById('previewContainer');
  container.innerHTML = '';
  
  let validCount = 0;
  
  for(let i = 1; i <= 3; i++) {
    const name = document.getElementById('name' + i).value.trim();
    const amount = document.getElementById('amount' + i).value;
    const purpose = document.getElementById('purpose' + i).value.trim();
    
    if(name && amount) {
      validCount++;
      const amountNumber = parseInt(amount);
      const amountWords = numberToWords(amountNumber);
      const previewNum = receiptCounter + (validCount - 1);
      
      const preview = createPreviewReceipt(previewNum, name, amountNumber, amountWords, purpose, selectedFormat, formatDate(selectedDate));
      container.appendChild(preview);
      
      if(i < 3) {
        const separator = document.createElement('div');
        separator.className = 'receipt-separator';
        container.appendChild(separator);
      }
    }
  }
  
  if(validCount === 0) {
    container.innerHTML = '<div class="empty-state">⚠️ Please fill at least one entry</div>';
    showStatus('⚠️ Fill entries to preview', 'error');
    return;
  }
  
  showStatus('✅ Preview: ' + validCount + '/3 receipts ready', 'success');
};

// === CREATE PREVIEW RECEIPT (HTML) ===
function createPreviewReceipt(number, name, amount, amountWords, purpose, format, date) {
  const div = document.createElement('div');
  div.className = 'petit-cash-preview ' + format;
  
  const formattedAmount = amount.toString(); 
  
  div.innerHTML = `
    <div class="pc-header">
      <div class="pc-title">PETIT CASH - WCI DJAGBLE</div>
      <div class="pc-number">Receipt No: ${String(number).padStart(4, '0')}</div>
      <div class="pc-date">📅 ${date}</div>
    </div>
    <div class="pc-body">
      <div class="pc-row">
        <span class="pc-label">👤 Received By:</span>
        <span class="pc-value">${name}</span>
      </div>
      <div class="pc-row">
        <span class="pc-label">💰 Amount:</span>
        <span class="pc-value">${formattedAmount} FCFA</span>
      </div>
      <div class="pc-words">📝 ${amountWords} Francs CFA</div>
      <div class="pc-row">
        <span class="pc-label">📋 Purpose:</span>
        <span class="pc-value">${purpose || 'N/A'}</span>
      </div>
      <div class="pc-amount">${formattedAmount} FCFA</div>
    </div>
    <div class="pc-signatures">
      <div class="pc-sig">
        <div class="pc-sig-title">Accountant</div>
        <div class="pc-sig-line"></div>
        <div class="pc-sig-name">Nwachukwu</div>
        <div class="pc-sig-sign">Sign: _______</div>
      </div>
      <div class="pc-sig">
        <div class="pc-sig-title">Authorised</div>
        <div class="pc-sig-line"></div>
        <div class="pc-sig-name">FMC Aline</div>
        <div class="pc-sig-sign">Sign: _______</div>
      </div>
      <div class="pc-sig">
        <div class="pc-sig-title">Approved (Pr)</div>
        <div class="pc-sig-line"></div>
        <div class="pc-sig-name">Pr</div>
        <div class="pc-sig-sign">Sign: _______</div>
      </div>
      <div class="pc-sig">
        <div class="pc-sig-title">Received by</div>
        <div class="pc-sig-line"></div>
        <div class="pc-sig-name">${name}</div>
        <div class="pc-sig-sign">Sign: _______</div>
      </div>
    </div>
  `;
  
  return div;
}

// === GENERATE PDF ===
window.generatePDF = async function(){
  const names = document.querySelectorAll(".name");
  const amounts = document.querySelectorAll(".amount");
  const purposes = document.querySelectorAll(".purpose");
  
  let entries = [];
  let validCount = 0;

  for(let i = 0; i < 3; i++){
    if(names[i].value === "" || amounts[i].value === "") continue;
    
    const amountNumber = parseInt(amounts[i].value);
    const amountWords = numberToWords(amountNumber);
    
    entries.push({
      number: receiptCounter + validCount,
      name: names[i].value.trim(),
      amount: amountNumber,
      amountWords: amountWords,
      purpose: purposes[i].value.trim() || "N/A",
      format: selectedFormat,
      date: formatDate(selectedDate)
    });

    validCount++;
  }
  
  if(entries.length === 0){
    showStatus('⚠️ Fill at least one entry', 'error');
    return;
  }
  
  document.getElementById('loadingOverlay').classList.add('show');
  showStatus('🔄 Generating PDF...', 'loading');
  
  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = 210;
    const margin = 10;
    const receiptWidth = pageWidth - (margin * 2);
    const receiptAreaHeight = 88; 
    
    let yPos = margin;
    
    for(let i = 0; i < entries.length && i < 3; i++){
      const entry = entries[i];
      
      const tempReceipt = createPreviewReceipt(entry.number, entry.name, entry.amount, entry.amountWords, entry.purpose, entry.format, entry.date);
      tempReceipt.style.position = 'absolute';
      tempReceipt.style.left = '-9999px';
      tempReceipt.style.top = '-9999px';
      tempReceipt.style.width = receiptWidth + 'mm';
      tempReceipt.style.padding = '10mm';
      document.body.appendChild(tempReceipt);
      
      const canvas = await html2canvas(tempReceipt, {
        scale: 3,
        useCORS: true,
        backgroundColor: '#ffffff',
        width: tempReceipt.offsetWidth,
        windowWidth: tempReceipt.offsetWidth
      });
      
      document.body.removeChild(tempReceipt);
      
      const imgData = canvas.toDataURL('image/png');
      const imgProps = doc.getImageProperties(imgData);
      const pdfImgWidth = receiptWidth - 4;
      const pdfImgHeight = (imgProps.height * pdfImgWidth) / imgProps.width;
      const maxHeight = receiptAreaHeight - 10;
      const finalImgHeight = Math.min(pdfImgHeight, maxHeight);
      
      doc.addImage(imgData, 'PNG', margin + 2, yPos + 2, pdfImgWidth, finalImgHeight);
      
      if(i < 2 && i < entries.length - 1){
        const sepY = yPos + finalImgHeight + 8;
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.3);
        doc.setLineDashPattern([2, 2], 0);
        doc.line(margin, sepY, pageWidth - margin, sepY);
        doc.setLineDashPattern([], 0);
      }
      
      yPos += receiptAreaHeight;
      addToHistory(entry.number, entry.name, entry.amount, entry.purpose, entry.date);
    }
    
    // Update counter
    receiptCounter += validCount;
    document.getElementById('nextNumber').textContent = receiptCounter;
    saveData();
    
    const fileName = "WCI_PetitCash_" + selectedDate + ".pdf";
    doc.save(fileName);
    
    showStatus('✅ PDF saved! ' + entries.length + ' receipt(s)', 'success');
    
  } catch(error) {
    console.error('PDF Error:', error);
    showStatus('❌ Error: ' + error.message, 'error');
  } finally {
    document.getElementById('loadingOverlay').classList.remove('show');
  }
}

// === HISTORY FUNCTIONS ===
function addToHistory(number, name, amount, purpose, date) {
  const item = { id: Date.now(), number, name, amount, purpose, date, timestamp: new Date().toLocaleString() };
  historyData.unshift(item);
  if (historyData.length > 50) historyData.pop();
  loadHistory();
  saveData();
}

function loadHistory() {
  const historyList = document.getElementById('historyList');
  if (historyData.length === 0) {
    historyList.innerHTML = '<div class="empty-state">No history yet</div>';
    return;
  }
  let html = '';
  historyData.slice(0, 10).forEach(item => {
    html += `
      <div class="history-item">
        <div><strong>#${String(item.number).padStart(4, '0')}</strong> - ${item.name}<br><small style="color:#666;">${item.date} | ${item.purpose}</small></div>
        <div style="font-weight:bold; color:#1e3c72;">${item.amount.toString()} FCFA</div>
      </div>
    `;
  });
  historyList.innerHTML = html;
}

window.exportData = function() {
  const data = { receiptCounter, history: historyData, selectedDate, exportDate: new Date().toLocaleString() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'WCI_Export_' + new Date().toISOString().split('T')[0] + '.json';
  a.click();
  URL.revokeObjectURL(url);
  showStatus('💾 Data exported!', 'success');
};

window.importData = function(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      if (data.receiptCounter) receiptCounter = data.receiptCounter;
      if (data.history) historyData = data.history;
      if (data.selectedDate) selectedDate = data.selectedDate;
      document.getElementById('nextNumber').textContent = receiptCounter;
      document.getElementById('receiptDateInput').value = selectedDate;
      saveData();
      loadHistory();
      showStatus('📁 Data imported!', 'success');
    } catch (err) { showStatus('⚠️ Invalid file', 'error'); }
  };
  reader.readAsText(file);
  event.target.value = '';
};

window.resetCounter = function(){
  if(confirm("Reset receipt numbering to 1?")){
    receiptCounter = 1;
    document.getElementById('nextNumber').textContent = 1;
    saveData();
    showStatus('🔄 Counter reset to 1', 'success');
  }
}

window.clearHistory = function() {
  if (confirm('Clear all history?')) {
    historyData = [];
    loadHistory();
    saveData();
    showStatus('🗑️ History cleared', 'success');
  }
};

function showStatus(message, type) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = 'status ' + type + ' show';
  if (type !== 'loading') {
    setTimeout(() => { if (status.textContent === message) status.className = 'status'; }, 4000);
  }
}