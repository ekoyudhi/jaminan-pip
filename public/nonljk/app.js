// ===== Konfigurasi aset (ubah sesuai kebijakan) =====
const ASET_UTAMA = [
  { nama: 'Tagihan Piutang', cat:1, likuidasi: 0.70, maks: 0.80, ket: 'Wajib Menggunakan Daftar Nominatif Jaminan Tagihan Piutang\nBerdasarkan indikasi LK terakhir' },
  { nama: 'Persediaan (Bahan/Hasil Usaha)', cat:1, likuidasi: 0.50, maks: 0.80, ket: 'Wajib Menggunakan Daftar Nominatif Jaminan Bahan/Peralatan/Hasil Usaha dan dinilai oleh KJPP\nBerdasarkan indikasi LK terakhir' },
  { nama: 'Mesin/Peralatan', cat:1, likuidasi: 0.60, maks: 0.80, ket: 'Wajib Menggunakan Daftar Nominatif Jaminan Bahan/Peralatan/Hasil Usaha dan dinilai oleh KJPP\nBerdasarkan indikasi LK terakhir' },
  { nama: 'Resi Gudang', cat:1, likuidasi: 0.8, maks: 0.80, ket: 'Wajib Menggunakan Daftar Nominatif Jaminan Resi Gudang' },
  { nama: 'PO (Purchase Order)', cat:1, likuidasi: 0.3, maks: 0.30, ket: 'Wajib Memenuhi Syarat dan Ketentuan PIP' },
  { nama: 'Deposit Dana', cat:2, likuidasi: 1, maks: 1, ket: 'Berupa Deposito, Giro, Tabungan di Bank\nUntuk NonLJK Rasio Likudisai Deposit Dana dan/atau Jaminan Tambahan Min 20%' },
];
const ASET_TAMBAHAN = [
  { nama: 'Tabungan Emas', likuidasi: 1, ket: '' },
  { nama: 'Logam Mulia', likuidasi: 1, ket: '' },
  { nama: 'Surat Berharga Negara', likuidasi: 1, ket: '' },
  { nama: 'Aset Tetap Tempat Tinggal/Bangunan Usaha Bentuk Tapak', likuidasi: 0.80, ket: 'Wajib dinilai KJPP' },
  { nama: 'Aset Tetap Tempat Tinggal Rusun/Bangunan Usaha Bentuk Bertingkat', likuidasi: 0.70, ket: 'Wajib dinilai KJPP' },
  { nama: 'Aset Tetap Utk Pertanian, Perkebunan, Peternakan, Perikanan', likuidasi: 0.60, ket: 'Wajib dinilai KJPP' },
  { nama: 'Aset Tetap Alat Berat', likuidasi: 0.60, ket: 'Wajib dinilai KJPP' },
  { nama: 'Aset Tetap Kendaraan Bermotor', likuidasi: 0.50, ket: 'Wajib dinilai KJPP' },
];
const FAKTOR_TANPA_PENJAMINAN = 1.30; // Pakai Penjaminan = Tidak
const MIN_TAMBAHAN = 0.20;

// ===== Helper =====
const $ = id => document.getElementById(id);
const fmt = n => Math.round(n || 0).toLocaleString('id-ID');
const pct = (n, d = 2) => (n * 100).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';
const parse = s => Number(String(s).replace(/\D/g, '')) || 0;

function bindNumber(el, cb) {
  el.addEventListener('input', () => {
    const v = parse(el.value);
    el.value = v ? fmt(v) : '';
    cb();
  });
}

// ===== Baris tabel =====
function addRow(tbodyId, aset, withMax) {
  const tb = document.querySelector(`#${tbodyId} tbody`);
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="no"></td>
    <td><select>${aset.map((a, i) => `<option value="${i}">${a.nama}</option>`).join('')}</select></td>
    <td><input class="num dasar" inputmode="numeric" placeholder="0"></td>
    <td class="ro ind"></td>
    <td class="ro lik"></td>
    <td class="ro kom"></td>
    <td class="ketk"></td>
    <td class="ro dit"></td>
    <td class="ket"></td>
    <td class="x"><button type="button" class="del" title="Hapus baris">×</button></td>`;
  tb.appendChild(tr);
  tr.querySelector('select').addEventListener('change', hitung);
  bindNumber(tr.querySelector('.dasar'), hitung);
  tr.querySelector('.del').addEventListener('click', () => { tr.remove(); hitung(); });
  hitung();
}

// ===== Perhitungan =====
function hitung() {
  const plafon = parse($('plafon').value);

  const fSkor = Number($('scoring').value);
  $('scoringPct').textContent = pct(fSkor, 0);
  const minSkor = plafon * fSkor;
  $('minScoring').value = fmt(minSkor);

  const pakai = $('penjaminan').value === 'Ya';
  const fJamin = pakai ? fSkor : FAKTOR_TANPA_PENJAMINAN;
  $('penjaminanPct').textContent = pct(fJamin, 0);
  const minAkhir = plafon * fJamin;
  $('minAkhir').value = fmt(minAkhir);

  let totUtama = 0;
  let totNilaiDasar = 0;
  let totNilaiDasarDepositDana = 0;
  let likDepositDana = 0;
  let totDepositDana = 0;
  let likUtama = 0;
  let memenuhiUtama = true;
  let memenuhiDepositDanTambahan = true;
  document.querySelectorAll('#tblUtama tbody tr').forEach((tr, i) => {
    const a = ASET_UTAMA[tr.querySelector('select').value];
    const dasar = parse(tr.querySelector('.dasar').value);
    const lik = dasar * a.likuidasi;
    const kom = minAkhir ? lik / minAkhir : 0;
    const dit = Math.min(lik, a.maks * minAkhir);
    if (a.cat == 2) { //deposit dana
      totNilaiDasarDepositDana += dasar;
      likDepositDana += lik;
      totDepositDana +=dit;
    } else { 
      totUtama += dit;
      totNilaiDasar += dasar;
      likUtama += lik;
    }
    tr.querySelector('.no').textContent = i + 1;
    tr.querySelector('.ind').textContent = pct(a.likuidasi, 0);
    tr.querySelector('.lik').textContent = fmt(lik);
    tr.querySelector('.kom').textContent = pct(kom);
    tr.querySelector('.ketk').textContent = 'Max ' + pct(a.maks, 0);
    tr.querySelector('.kom').classList.toggle('warn', kom > a.maks);
    tr.querySelector('.dit').textContent = fmt(dit);
    tr.querySelector('.ket').innerHTML = a.ket.replace(/\n/g, '<br>');
  });
  $('totUtama').textContent = fmt(totUtama);
  $('likUtama').textContent = fmt(likUtama);
  $('totNilaiDasar').textContent = fmt(totNilaiDasar);
  //deposit dana
  $('totDepositDana').textContent = fmt(totDepositDana);
  $('likDepositDana').textContent = fmt(likDepositDana);
  $('totNilaiDasarDepositDana').textContent = fmt(totNilaiDasarDepositDana);

  $('ketUtama').classList.toggle('warn', totNilaiDasar < plafon);
  $('ketUtama').classList.toggle('success', totNilaiDasar >= plafon);
  if (totNilaiDasar < plafon) {
    memenuhiUtama = false;
    $('ketUtama').textContent = ("Total Nilai Dasar Jaminan Utama belum memenuhi plafon. Mohon menambahkan Jaminan Utama atau menurunkan plafon");
  } else {
    if (likUtama >= (plafon * 0.8)) {
      totUtama = plafon * 0.8;
      $('totUtama').textContent = fmt(totUtama);
    } else {
      totUtama = likUtama;
      $('totUtama').textContent = fmt(totUtama);
    }
    memenuhiUtama = true;
    $('ketUtama').textContent = ("Jaminan Utama MEMENUHI. Untuk NonLJK Rasio/Komposisi Nilai Likuidasi Jaminan Utama terhadap Plafon yang diperkenankan Max 80%");
  }

  //SubTotal Deposit dana
  const komDepositDana = plafon ? likDepositDana / plafon : 0;
  $('komDepositDana').textContent = pct(komDepositDana);
  $('komDepositDana').classList.toggle('warn', komDepositDana < 0.2);
  if (likDepositDana < (plafon * 0.2)) {
    $('ketDepositDana').textContent = "";
  } else {
    $('ketDepositDana').textContent = "Memenuhi Rasio Likuidasi Jaminan Deposit Dana Minimal 20%";
  }

  const komUtama = plafon ? likUtama / plafon : 0;
  $('komUtama').textContent = pct(komUtama);
  $('komUtama').classList.toggle('warn', komUtama > 0.8);

  let likTambahan = 0;
  document.querySelectorAll('#tblTambahan tbody tr').forEach((tr, i) => {
    const a = ASET_TAMBAHAN[tr.querySelector('select').value];
    const dasar = parse(tr.querySelector('.dasar').value);
    const lik = dasar * a.likuidasi;
    likTambahan += lik;
    tr.querySelector('.no').textContent = i + 1;
    tr.querySelector('.ind').textContent = pct(a.likuidasi, 0);
    tr.querySelector('.lik').textContent = fmt(lik);
    tr.querySelector('.dit').textContent = fmt(lik);
    tr.querySelector('.ket').textContent = a.ket;
  });

  const komTambahan = minAkhir ? likTambahan / minAkhir : 0;
  $('likTambahan').textContent = fmt(likTambahan);
  $('komTambahan').textContent = pct(komTambahan);
  $('komTambahan').classList.toggle('warn', komTambahan < MIN_TAMBAHAN);
  $('totTambahan').textContent = fmt(likTambahan);

  const total = totUtama + totDepositDana + likTambahan;
  $('totalJaminan').textContent = fmt(total);
  $('persen').textContent = pct(plafon ? total / plafon : 0);

  const totalDepositDanTambahan = totDepositDana + likTambahan;
  if (totalDepositDanTambahan <= plafon * 0.2) {
    memenuhiDepositDanTambahan = false;
  } else {
    memenuhiDepositDanTambahan = true;
  }

  const st = $('status');
  if (!plafon) { st.textContent = ''; return; }
  const cukup = total >= minAkhir, komOk = (likTambahan + likDepositDana) >= (plafon * MIN_TAMBAHAN);
  st.className = cukup && komOk && memenuhiUtama ? 'ok' : 'bad';
  st.textContent = cukup && komOk && memenuhiUtama
    ? 'Jaminan memenuhi ketentuan.'
    : [!cukup && 'Total jaminan kurang dari nilai jaminan minimal akhir.',
       //!komOk && 'Komposisi jaminan tambahan di bawah minimum 20%.'].filter(Boolean).join(' ');
       !komOk && 'Rasio Nilai Likuidasi Jaminan Deposit Dana dan/atau Jaminan Tambahan Min 20%.',
       !memenuhiUtama && 'Total Nilai Dasar Jaminan Utama belum memenuhi plafon. Mohon menambahkan Jaminan Utama atau menurunkan plafon'].filter(Boolean).join(' ');
}

// ===== Init =====
bindNumber($('plafon'), hitung);
$('scoring').addEventListener('change', hitung);
$('penjaminan').addEventListener('change', hitung);
$('addUtama').addEventListener('click', () => addRow('tblUtama', ASET_UTAMA, true));
$('addTambahan').addEventListener('click', () => addRow('tblTambahan', ASET_TAMBAHAN, false));

addRow('tblUtama', ASET_UTAMA, true);
addRow('tblUtama', ASET_UTAMA, true);
addRow('tblTambahan', ASET_TAMBAHAN, false);
// Contoh data sesuai gambar
const rows = document.querySelectorAll('#tblUtama tbody tr');
rows[1].querySelector('select').value = '1';
rows[0].querySelector('.dasar').value = fmt(3534996968);
rows[1].querySelector('.dasar').value = fmt(983602500);
document.querySelector('#tblTambahan .dasar').value = fmt(5000000000);
hitung();