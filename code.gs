/**
 * ============================================================
 *  code.gs — Google Apps Script untuk Dashboard Kelulusan
 *  SMK Negeri 1 Maluku Tengah TP 2025/2026
 * ============================================================
 *
 *  CARA DEPLOY:
 *  1. Buka Google Sheets Anda
 *  2. Klik menu Extensions → Apps Script
 *  3. Paste seluruh kode ini, ganti kode lama
 *  4. Klik ikon 💾 (Save)
 *  5. Klik Deploy → New deployment
 *  6. Pilih Type: Web app
 *  7. Execute as: Me
 *  8. Who has access: Anyone
 *  9. Klik Deploy → salin URL yang muncul
 * 10. Paste URL tersebut ke index.html pada variabel DATA_SOURCE
 *     dan ubah MODE menjadi 'apps-script'
 * ============================================================
 */

// ---- KONFIGURASI ----
// Nama sheet (tab) yang berisi data siswa
const SHEET_NAME = 'Sheet1'; // Ganti jika nama tab berbeda

// Baris pertama data siswa (setelah semua header, nomor urut dimulai dari baris ini)
// Sesuaikan jika struktur sheet berubah
const DATA_START_ROW = 9;

// Indeks kolom (0-based) — sesuaikan jika kolom bergeser
const COL = {
  NO          : 0,   // Kolom A: Nomor
  NIS_NISN    : 1,   // Kolom B: NIS / NISN
  NAMA        : 2,   // Kolom C: Nama Siswa
  KELAS       : 3,   // Kolom D: Kelas / Jurusan
  NILAI_AKHIR : 14,  // Kolom O: Nilai Akhir
  STATUS      : 15,  // Kolom P: Status Kelulusan
};

// ---- MAIN HANDLER ----
/**
 * Dipanggil saat ada request GET ke URL Web App.
 * Mengembalikan JSON array berisi data seluruh siswa.
 */
function doGet(e) {
  // Aktifkan CORS agar bisa diakses dari GitHub Pages
  const output = ContentService
    .createTextOutput(JSON.stringify(getStudentData()))
    .setMimeType(ContentService.MimeType.JSON);

  return output;
}

// ---- AMBIL DATA SISWA ----
/**
 * Membaca semua data dari Google Sheets dan mengembalikan array objek siswa.
 */
function getStudentData() {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    return { error: `Sheet "${SHEET_NAME}" tidak ditemukan.` };
  }

  // Ambil semua data sekaligus (lebih efisien daripada per-baris)
  const lastRow  = sheet.getLastRow();
  const lastCol  = sheet.getLastColumn();
  const allData  = sheet.getRange(1, 1, lastRow, lastCol).getValues();

  const students = [];

  for (let i = DATA_START_ROW - 1; i < allData.length; i++) {
    const row = allData[i];

    // Skip baris kosong atau bukan data siswa (kolom No harus berupa angka)
    const no = row[COL.NO];
    if (!no || isNaN(parseInt(no))) continue;

    const nisNisn = String(row[COL.NIS_NISN] || '').trim();
    const nama    = String(row[COL.NAMA]     || '').trim();
    const kelas   = String(row[COL.KELAS]    || '').trim();

    if (!nama) continue;

    // Pisah NIS dan NISN
    const parts = nisNisn.split('/');
    const nis   = (parts[0] || '').trim();
    const nisn  = (parts[1] || '').trim();

    // Pisah kelas dan jurusan
    const kelasParts = kelas.split('/');
    const tingkat    = (kelasParts[0] || '').trim();
    const jurusan    = (kelasParts[1] || '').trim();

    // Nilai akhir dan status
    const nilaiAkhir = parseFloat(row[COL.NILAI_AKHIR]) || 0;
    const status     = String(row[COL.STATUS] || '').trim().toUpperCase();

    students.push({
      no       : parseInt(no),
      nis,
      nisn,
      name     : nama,
      kelas,
      tingkat,
      jurusan,
      nilaiAkhir,
      status
    });
  }

  return students;
}

// ---- FUNGSI TEST (Jalankan dari editor untuk debug) ----
/**
 * Jalankan fungsi ini dari editor Apps Script untuk mengetes
 * apakah data terbaca dengan benar sebelum deploy.
 */
function testGetData() {
  const data = getStudentData();
  Logger.log('Jumlah siswa: ' + data.length);
  Logger.log('Contoh data pertama: ' + JSON.stringify(data[0]));
  Logger.log('Contoh data terakhir: ' + JSON.stringify(data[data.length - 1]));
}
