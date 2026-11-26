const API = '/api/receipts';

const form = document.getElementById('receiptForm');
const formTitle = document.getElementById('formTitle');
const listEl = document.getElementById('list');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const invoiceModal = document.getElementById('invoiceModal');
const invoiceContent = document.getElementById('invoiceContent');
const printInvoiceBtn = document.getElementById('printInvoiceBtn');
const closeInvoiceBtn = document.getElementById('closeInvoiceBtn');

let editingId = null;

function fmtRp(value) {
  const num = Number(value) || 0;
  return 'Rp ' + num.toLocaleString('id-ID');
}

function terbilang(n) {
  n = Math.floor(Math.abs(Number(n) || 0));
  const angka = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
  function toWords(x) {
    if (x < 12) return angka[x];
    if (x < 20) return toWords(x - 10) + ' belas';
    if (x < 100) return toWords(Math.floor(x / 10)) + ' puluh' + (x % 10 ? ' ' + toWords(x % 10) : '');
    if (x < 200) return 'seratus' + (x - 100 ? ' ' + toWords(x - 100) : '');
    if (x < 1000) return toWords(Math.floor(x / 100)) + ' ratus' + (x % 100 ? ' ' + toWords(x % 100) : '');
    if (x < 2000) return 'seribu' + (x - 1000 ? ' ' + toWords(x - 1000) : '');
    if (x < 1000000) return toWords(Math.floor(x / 1000)) + ' ribu' + (x % 1000 ? ' ' + toWords(x % 1000) : '');
    if (x < 1000000000) return toWords(Math.floor(x / 1000000)) + ' juta' + (x % 1000000 ? ' ' + toWords(x % 1000000) : '');
    if (x < 1000000000000) return toWords(Math.floor(x / 1000000000)) + ' miliar' + (x % 1000000000 ? ' ' + toWords(x % 1000000000) : '');
    return String(x);
  }
  if (n === 0) return 'nol rupiah';
  const hasil = toWords(n).replace(/\s+/g, ' ').trim();
  return hasil.charAt(0).toUpperCase() + hasil.slice(1) + ' rupiah';
}

async function fetchReceipts() {
  const res = await fetch(API);
  const data = await res.json();
  return data.receipts || [];
}

async function renderList() {
  const receipts = await fetchReceipts();
  listEl.innerHTML = '';
  if (!receipts.length) {
    listEl.innerHTML = '<p class="empty">Belum ada kwitansi.</p>';
    return;
  }
  for (const r of receipts) {
    const item = document.createElement('div');
    item.className = 'receipt-item';

    const top = document.createElement('div');
    top.className = 'top';
    const no = document.createElement('span');
    no.className = 'no';
    no.textContent = r.number ? 'No. ' + r.number : 'Kwitansi';
    const amount = document.createElement('span');
    amount.className = 'amount';
    amount.textContent = fmtRp(r.amount);
    top.appendChild(no);
    top.appendChild(amount);

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent =
      (r.receivedFrom ? 'Dari: ' + r.receivedFrom : '') +
      (r.inPaymentOf ? ' | Untuk: ' + r.inPaymentOf : '') +
      (r.date ? ' | Tgl: ' + r.date : '');

    const actions = document.createElement('div');
    actions.className = 'actions';
    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.textContent = 'Lihat/Cetak';
    viewBtn.addEventListener('click', () => openInvoice(r.id));
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'secondary';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => openEdit(r.id));
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'danger';
    delBtn.textContent = 'Hapus';
    delBtn.addEventListener('click', () => removeReceipt(r.id));
    actions.appendChild(viewBtn);
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    item.appendChild(top);
    item.appendChild(meta);
    item.appendChild(actions);
    listEl.appendChild(item);
  }
}

async function openEdit(id) {
  const res = await fetch(API + '/' + id);
  const data = await res.json();
  const r = data.receipt;
  if (!r) return;
  editingId = id;
  formTitle.textContent = 'Edit Kwitansi';
  submitBtn.textContent = 'Update';
  cancelBtn.style.display = 'inline-block';
  document.getElementById('number').value = r.number || '';
  document.getElementById('receivedFrom').value = r.receivedFrom || '';
  document.getElementById('amount').value = r.amount || 0;
  document.getElementById('inPaymentOf').value = r.inPaymentOf || '';
  document.getElementById('date').value = r.date || '';
  document.getElementById('notes').value = r.notes || '';
  document.getElementById('jenis').value = r.jenis || '';
  document.getElementById('perangkat').value = r.perangkat || '';
  document.getElementById('gejala').value = r.gejala || '';
  document.getElementById('tempat').value = r.tempat || '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetForm() {
  form.reset();
  formTitle.textContent = 'Tambah Kwitansi';
  submitBtn.textContent = 'Simpan';
  cancelBtn.style.display = 'none';
  editingId = null;
}

async function removeReceipt(id) {
  if (!confirm('Hapus kwitansi ini?')) return;
  const res = await fetch(API + '/' + id, { method: 'DELETE' });
  if (res.ok) await renderList();
}

function formatTanggal(dateStr, tempat) {
  if (!dateStr) return (tempat ? tempat + ', -' : '-');
  const d = new Date(dateStr);
  const tgl = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
  return (tempat ? tempat + ', ' : '') + tgl;
}

function renderInvoice(r) {
  const amountNum = Number(r.amount) || 0;
  const amountWords = r.amountWords || terbilang(amountNum);
  const tanggal = formatTanggal(r.date, r.tempat);
  invoiceContent.innerHTML = `
    <div class="inv-head">
      <img src="/logo_kwitansi.jpg" alt="Logo" class="inv-logo" onerror="this.style.display='none'" />
      <div class="inv-brand">
        <div class="inv-company">SERVICE CENTER</div>
        <div class="inv-address">Komplek Citra Banua Raya Blok A.19 Rt.08/Rw.05 Sekumpul Muhibbin Martapura<br>No. tlp 085705440423</div>
        <div class="inv-title">KWITANSI</div>
        <div class="inv-sub">RECEIPT</div>
      </div>
      <div class="inv-no">No. : <span>${escapeHtml(r.number || '................')}</span></div>
    </div>
    <table class="inv-table">
      <tr><td class="lbl">Sudah terima dari<br><small>Received from</small></td><td class="sep">:</td><td class="val"><strong>${escapeHtml(r.receivedFrom || '-')}</strong></td></tr>
      <tr><td class="lbl">Banyaknya uang<br><small>Amount received</small></td><td class="sep">:</td><td class="val"><div class="terbilang"># ${escapeHtml(amountWords)} #</div></td></tr>
      <tr><td class="lbl">Untuk pembayaran<br><small>In payment of</small></td><td class="sep">:</td><td class="val">${escapeHtml(r.inPaymentOf || '-')}</td></tr>
      ${r.jenis ? `<tr><td class="lbl">Jenis Perbaikan</td><td class="sep">:</td><td class="val">${escapeHtml(r.jenis)}</td></tr>` : ''}
      ${r.perangkat ? `<tr><td class="lbl">Komputer / Printer</td><td class="sep">:</td><td class="val">${escapeHtml(r.perangkat)}</td></tr>` : ''}
      ${r.gejala ? `<tr><td class="lbl">Gejala / Masalah</td><td class="sep">:</td><td class="val">${escapeHtml(r.gejala)}</td></tr>` : ''}
      ${r.notes ? `<tr><td class="lbl">Catatan</td><td class="sep">:</td><td class="val">${escapeHtml(r.notes)}</td></tr>` : ''}
    </table>
    <div class="inv-footer">
      <div class="inv-amount-box">
        <div class="label">Jumlah / Amount</div>
        <div class="value">${fmtRp(amountNum)}</div>
      </div>
      <div class="inv-sign">
        <div class="date">${escapeHtml(tanggal)}</div>
        <div class="sign-space"></div>
        <div class="sign-line">( ........................................ )</div>
      </div>
    </div>
  `;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

async function openInvoice(id) {
  const res = await fetch(API + '/' + id);
  const data = await res.json();
  if (!data.receipt) return;
  renderInvoice(data.receipt);
  invoiceModal.style.display = 'block';
}

function closeInvoice() {
  invoiceModal.style.display = 'none';
}
window.closeInvoice = closeInvoice;

printInvoiceBtn.addEventListener('click', () => {
  document.body.classList.add('printing-invoice');
  window.print();
});
closeInvoiceBtn.addEventListener('click', closeInvoice);
window.addEventListener('afterprint', () => {
  document.body.classList.remove('printing-invoice');
});

// auto isi terbilang saat amount berubah? not stored in form, computed on invoice; keep simple

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const amount = Number(document.getElementById('amount').value) || 0;
  const payload = {
    number: document.getElementById('number').value.trim(),
    receivedFrom: document.getElementById('receivedFrom').value.trim(),
    amount,
    amountWords: terbilang(amount),
    inPaymentOf: document.getElementById('inPaymentOf').value.trim(),
    date: document.getElementById('date').value,
    notes: document.getElementById('notes').value.trim(),
    jenis: document.getElementById('jenis').value.trim(),
    perangkat: document.getElementById('perangkat').value.trim(),
    gejala: document.getElementById('gejala').value.trim(),
    tempat: document.getElementById('tempat').value.trim(),
  };

  try {
    let res;
    if (editingId) {
      res = await fetch(API + '/' + editingId, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } else {
      res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }
    if (res.ok) {
      resetForm();
      await renderList();
    } else {
      alert('Gagal menyimpan kwitansi.');
    }
  } catch (err) {
    alert('Terjadi kesalahan koneksi.');
  }
});

cancelBtn.addEventListener('click', resetForm);

(async function init() {
  await renderList();
})();
