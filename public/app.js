const fileInput = document.querySelector('#fileInput');
const uploadButton = document.querySelector('#uploadButton');
const uploadPanel = document.querySelector('#uploadPanel');
const reviewPanel = document.querySelector('#reviewPanel');
const uploadError = document.querySelector('#uploadError');
const approveButton = document.querySelector('#approveButton');
const loadingOverlay = document.querySelector('#loadingOverlay');
const lineSearch = document.querySelector('#lineSearch');
const lineFilter = document.querySelector('#lineFilter');
let currentNeedsReview = false;

uploadButton.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => { if (fileInput.files[0]) analyze(fileInput.files[0]); });

document.querySelector('#newInvoice').addEventListener('click', resetForm);
document.querySelector('#addLine').addEventListener('click', () => addLineItem({ description: '', quantity: 1, amount: 0, confidence: 50 }));
document.querySelector('#approveButton').addEventListener('click', () => {
  if (currentNeedsReview) {
    showToast('Complete human review before approval');
    return;
  }
  setClerkDecision('approved');
  showToast('Invoice approved successfully');
});
document.querySelector('#reviewButton').addEventListener('click', () => {
  setClerkDecision('review');
  showToast('Invoice marked for review');
});

async function analyze(file) {
  uploadError.textContent = '';
  if (file.size > 10 * 1024 * 1024) {
    uploadError.textContent = 'This file is larger than 10 MB.';
    return;
  }
  const allowed = ['application/pdf', 'image/png', 'image/jpeg'];
  if (!allowed.includes(file.type)) {
    uploadError.textContent = 'Choose a PDF, PNG or JPG invoice.';
    return;
  }

  setUploadLoading(true);
  uploadButton.innerHTML = '<span class="upload-icon">…</span><strong>Reading invoice…</strong><span>This should only take a moment</span>';
  const form = new FormData();
  form.append('invoice', file);

  try {
    const response = await fetch('/api/analyze', { method: 'POST', body: form });
    if (!response.ok) throw new Error((await response.json()).error || 'Upload failed');
    renderResult(await response.json());
  } catch (error) {
    uploadError.textContent = error.message;
  } finally {
    setUploadLoading(false);
    uploadButton.innerHTML = '<span class="upload-icon" aria-hidden="true">↑</span><strong>Upload an invoice</strong><span>PDF, PNG or JPG · no larger than 10 MB</span>';
  }
}

function renderResult(result) {
  const data = result.extracted;
  uploadPanel.hidden = true;
  reviewPanel.hidden = false;
  document.querySelector('#documentName').textContent = result.documentName;
  const statusElement = document.querySelector('#documentStatus');
  statusElement.textContent = result.decision === 'ready' ? 'Ready to approve' : 'Needs review';
  statusElement.removeAttribute('style');
  statusElement.className = `status-pill ${result.decision === 'ready' ? 'ready' : 'danger'}`;
  document.querySelector('#documentStatus').removeAttribute('style');
  document.querySelector('#demoNotice').textContent = result.demoNotice;

  setField('vendor', data.vendor);
  setField('invoiceNumber', data.invoiceNumber);
  setField('issueDate', data.issueDate);
  setField('dueDate', data.dueDate);

  document.querySelector('#subtotal').textContent = money(data.subtotal.value);
  document.querySelector('#vat').textContent = money(data.vat.value);
  document.querySelector('#total').textContent = money(data.total.value);
  document.querySelector('#previewTotal').textContent = money(data.total.value);

  const confidenceValues = [data.vendor.confidence, data.invoiceNumber.confidence, data.issueDate.confidence, data.dueDate.confidence, data.subtotal.confidence];
  const overall = Math.round(confidenceValues.reduce((a, b) => a + b, 0) / confidenceValues.length);
  document.querySelector('#overallConfidence').textContent = `${overall}% confidence`;

  const banner = document.querySelector('#decisionBanner');
  const needsReview = result.decision === 'needs_review';
  currentNeedsReview = needsReview;
  approveButton.disabled = needsReview;
  banner.classList.toggle('ready', !needsReview);
  document.querySelector('#decisionIcon').textContent = needsReview ? '!' : '✓';
  document.querySelector('#decisionTitle').textContent = needsReview ? 'Human review recommended' : 'Looks ready to approve';
  document.querySelector('#decisionText').textContent = needsReview
    ? 'Check the highlighted fields and warnings before approval.'
    : 'Core fields agree and no duplicate or validation warning was found.';

  document.querySelector('#lineItems').innerHTML = '';
  data.lineItems.forEach(addLineItem);

  const warningsElement = document.querySelector('#warnings');
  warningsElement.innerHTML = '';
  result.warnings.forEach(warning => {
    const div = document.createElement('div');
    div.className = 'warning';
    div.textContent = `! ${warning}`;
    warningsElement.appendChild(div);
  });

  if (!result.calculatedTotalCheck) {
    const div = document.createElement('div');
    div.className = 'warning';
    div.textContent = '! Subtotal and VAT do not calculate to the stated total';
    warningsElement.appendChild(div);
  }

  if (result.warnings.length === 0) {
    const div = document.createElement('div');
    div.className = 'warning success';
    div.textContent = 'No validation warnings detected';
    warningsElement.appendChild(div);
  }
}

function setField(id, field) {
  document.querySelector(`#${id}`).value = field.value || '';
  const confidenceIds = {
    vendor: 'vendorConfidence',
    invoiceNumber: 'invoiceConfidence',
    issueDate: 'issueConfidence',
    dueDate: 'dueConfidence'
  };
  const confidenceElement = document.querySelector(`#${confidenceIds[id]}`);
  if (confidenceElement) {
    confidenceElement.textContent = `${field.confidence}%`;
    confidenceElement.className = 'confidence ' + (field.confidence < 70 ? 'low' : field.confidence < 85 ? 'medium' : '');
  }
}

function addLineItem(line) {
  const tr = document.createElement('tr');
  const confidence = Number(line.confidence || 68);
  tr.dataset.description = (line.description || '').toLowerCase();
  tr.dataset.quantity = Number(line.quantity || 1);
  tr.dataset.amount = Number(line.amount || 0);
  tr.dataset.confidence = confidence;
  tr.innerHTML = `<td><input value="${escapeHtml(line.description || '')}" aria-label="Line description"></td>
    <td><input type="number" value="${line.quantity || 1}" aria-label="Quantity"></td>
    <td><input type="number" step="0.01" value="${Number(line.amount || 0).toFixed(2)}" aria-label="Amount"></td>
    <td><span class="row-confidence ${confidence >= 85 ? 'high' : ''}">${confidence}%</span></td>`;
  document.querySelector('#lineItems').appendChild(tr);
}

function money(value) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(value);
}

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function resetForm() {
  reviewPanel.hidden = true;
  uploadPanel.hidden = false;
  uploadError.textContent = '';
  fileInput.value = '';
  currentNeedsReview = false;
  approveButton.disabled = false;
  lineSearch.value = '';
  lineFilter.value = 'all';
  document.querySelector('#emptyLines').hidden = true;
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  const type = toastTypeForStatus(message);
  toast.className = `toast show ${type === 'success' ? '' : type}`.trim();
  document.querySelector('#toastIcon').textContent = type === 'error' ? '!' : type === 'warning' ? '!' : '✓';
  document.querySelector('#toastTitle').textContent = type === 'error' ? 'Action required' : type === 'warning' ? 'Review status updated' : 'Success';
  document.querySelector('#toastMessage').textContent = message;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 3200);
}

document.querySelector('#toastClose').addEventListener('click', () => {
  document.querySelector('#toast').classList.remove('show');
});

function setClerkDecision(decision) {
  const banner = document.querySelector('#decisionBanner');
  const status = document.querySelector('#documentStatus');
  const title = document.querySelector('#decisionTitle');
  const text = document.querySelector('#decisionText');
  const icon = document.querySelector('#decisionIcon');

  if (decision === 'approved') {
    banner.classList.add('ready');
    status.textContent = 'Approved by clerk';
    status.className = 'status-pill ready';
    icon.textContent = '✓';
    title.textContent = 'Invoice data approved';
    text.textContent = 'The extraction is confirmed for the next workflow step; no payment has been made.';
  } else {
    banner.classList.remove('ready');
    status.textContent = 'Marked for review';
    status.className = 'status-pill danger';
    icon.textContent = '!';
    title.textContent = 'Marked for human review';
    text.textContent = 'This invoice remains outside automatic approval until a clerk resolves the warnings.';
  }
}

function setUploadLoading(isLoading) {
  loadingOverlay.hidden = !isLoading;
}

// Allow invoices to be dropped onto the upload control.
const uploadBox = document.querySelector('#uploadButton');
['dragenter', 'dragover'].forEach(eventName => {
  uploadBox.addEventListener(eventName, event => {
    event.preventDefault();
    uploadBox.classList.add('dragging');
  });
});
['dragleave', 'drop'].forEach(eventName => {
  uploadBox.addEventListener(eventName, event => {
    event.preventDefault();
    uploadBox.classList.remove('dragging');
  });
});
uploadBox.addEventListener('drop', event => {
  const file = event.dataTransfer.files[0];
  if (file) analyze(file);
});

function applyLineFilters() {
  const query = lineSearch.value.trim().toLowerCase();
  const filter = lineFilter.value;
  const rows = [...document.querySelectorAll('#lineItems tr')];
  let visibleCount = 0;

  rows.forEach(row => {
    const amount = Number(row.dataset.amount);
    const matchesSearch = (row.dataset.description || '').includes(query);
    const matchesFilter = filter === 'all' || (filter === 'high' && amount >= 500) || (filter === 'low' && amount < 500);
    row.hidden = !(matchesSearch && matchesFilter);
    if (!row.hidden) visibleCount++;
  });

  document.querySelector('#emptyLines').hidden = visibleCount !== 0;
}

lineSearch.addEventListener('input', applyLineFilters);
lineFilter.addEventListener('change', applyLineFilters);

document.querySelectorAll('.sort-button').forEach(button => {
  button.addEventListener('click', () => {
    const key = button.dataset.sort;
    const ascending = button.dataset.direction !== 'ascending';
    button.dataset.direction = ascending ? 'ascending' : 'descending';
    const body = document.querySelector('#lineItems');
    const rows = [...body.querySelectorAll('tr')];

    rows.sort((a, b) => {
      const first = key === 'description' ? a.dataset.description : Number(a.dataset[key]);
      const second = key === 'description' ? b.dataset.description : Number(b.dataset[key]);
      const result = typeof first === 'string' ? first.localeCompare(second) : first - second;
      return ascending ? result : -result;
    });

    rows.forEach(row => body.appendChild(row));
    applyLineFilters();
  });
});
