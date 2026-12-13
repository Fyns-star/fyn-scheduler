/**
 * FYN SCHEDULER ENGINE v2.1
 * Otomasi Jadwal Shift, Auto-Off Mingguan, Aturan Jumat Staf Perempuan, & Pewarnaan Sel
 *
 * Struktur Kolom yang Diharapkan pada Sheet Jadwal:
 * - Kolom B : Nama Staf
 * - Kolom C : Gender ('P' / 'Perempuan' / 'F' untuk staf perempuan, atau 'L' / 'Laki')
 * - Kolom D dst : Tanggal / Hari jadwal (baris header tanggal berada di Baris 4)
 * - Baris 5 dst : Data jadwal per staf
 */

const FYN_CONFIG = {
  BARIS_TANGGAL: 4,
  BARIS_MULAI: 5,
  KOLOM_GENDER: 3, // Kolom C
  KOLOM_MULAI: 4, // Kolom D
  DAFTAR_SHIFT: ['P', 'S', 'M'], // Pagi, Siang, Middle
  KODE_OFF: 'OFF',
  WARNA_OFF: '#FCE8E6',
  TEKS_OFF: '#A50E0E'
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('⚡ FYN Scheduler')
    .addItem('1. Generate Jadwal & Auto-Off', 'generateJadwalMutakhir')
    .addItem('2. Rapikan & Warnai Sel OFF', 'warnaiSelOff')
    .addToUi();
}

function isFemaleStaff(genderVal) {
  if (!genderVal) return false;
  const g = String(genderVal).trim().toLowerCase();
  return g === 'p' || g === 'perempuan' || g === 'wanita' || g === 'f' || g === 'female';
}

function isFridayDate(val) {
  if (!val) return false;
  if (val instanceof Date && !isNaN(val.getTime())) {
    return val.getDay() === 5; // 5 = Jumat
  }
  const str = String(val).trim().toLowerCase();
  return str.startsWith('jum') || str.startsWith('fri');
}

function generateJadwalMutakhir() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getActiveSheet();

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();

  if (lastRow < FYN_CONFIG.BARIS_MULAI || lastCol < FYN_CONFIG.KOLOM_MULAI) {
    SpreadsheetApp.getUi().alert('Rentang data jadwal belum tersedia (mulai baris 5, kolom D).');
    return;
  }

  const numRows = lastRow - FYN_CONFIG.BARIS_MULAI + 1;
  const numCols = lastCol - FYN_CONFIG.KOLOM_MULAI + 1;

  // Batch Read: baca gender staf, header tanggal, dan grid jadwal sekaligus
  const genderData = sheet
    .getRange(FYN_CONFIG.BARIS_MULAI, FYN_CONFIG.KOLOM_GENDER, numRows, 1)
    .getValues();
  const tanggalHeader = sheet
    .getRange(FYN_CONFIG.BARIS_TANGGAL, FYN_CONFIG.KOLOM_MULAI, 1, numCols)
    .getValues()[0];
  const grid = sheet
    .getRange(FYN_CONFIG.BARIS_MULAI, FYN_CONFIG.KOLOM_MULAI, numRows, numCols)
    .getValues();

  // Tentukan indeks kolom yang merupakan hari Jumat (jika header tanggal terdeteksi)
  const fridayCols = [];
  for (let c = 0; c < numCols; c++) {
    if (isFridayDate(tanggalHeader[c])) {
      fridayCols.push(c);
    }
  }

  let fridayQuotaCounter = 0;

  // 1. Atur hari libur (OFF) per staf
  for (let r = 0; r < numRows; r++) {
    const isFemale = isFemaleStaff(genderData[r][0]);
    const assignedOffCols = new Set();

    // Prioritas libur hari Jumat untuk staf perempuan secara bergiliran
    if (isFemale && fridayCols.length > 0) {
      const chosenFriday = fridayCols[fridayQuotaCounter % fridayCols.length];
      grid[r][chosenFriday] = FYN_CONFIG.KODE_OFF;
      assignedOffCols.add(chosenFriday);
      fridayQuotaCounter++;
    }

    // Tambahkan rotasi libur mingguan (1 hari off per blok 7 hari) jika belum ada off di blok tsb
    const totalWeeks = Math.ceil(numCols / 7);
    for (let w = 0; w < totalWeeks; w++) {
      const startIdx = w * 7;
      const endIdx = Math.min(startIdx + 7, numCols);

      let alreadyHasOffInWeek = false;
      for (let c = startIdx; c < endIdx; c++) {
        if (assignedOffCols.has(c) || grid[r][c] === FYN_CONFIG.KODE_OFF) {
          alreadyHasOffInWeek = true;
          break;
        }
      }

      if (!alreadyHasOffInWeek) {
        const targetCol = startIdx + ((r + w) % (endIdx - startIdx));
        grid[r][targetCol] = FYN_CONFIG.KODE_OFF;
      }
    }
  }

  // 2. Isi rotasi shift (P, S, M) pada hari kerja aktif
  for (let c = 0; c < numCols; c++) {
    let shiftIdx = 0;
    for (let r = 0; r < numRows; r++) {
      if (grid[r][c] === FYN_CONFIG.KODE_OFF) continue;
      grid[r][c] = FYN_CONFIG.DAFTAR_SHIFT[(shiftIdx + c) % FYN_CONFIG.DAFTAR_SHIFT.length];
      shiftIdx++;
    }
  }

  // Batch Write: tulis seluruh jadwal dalam satu kali operasi
  const targetRange = sheet.getRange(
    FYN_CONFIG.BARIS_MULAI,
    FYN_CONFIG.KOLOM_MULAI,
    numRows,
    numCols
  );
  targetRange.setValues(grid);

  applyOffColors(sheet, targetRange, grid);
  SpreadsheetApp.getUi().alert('Jadwal mutakhir berhasil dibuat & diwarnai!');
}

function warnaiSelOff() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < FYN_CONFIG.BARIS_MULAI || lastCol < FYN_CONFIG.KOLOM_MULAI) return;

  const numRows = lastRow - FYN_CONFIG.BARIS_MULAI + 1;
  const numCols = lastCol - FYN_CONFIG.KOLOM_MULAI + 1;
  const range = sheet.getRange(
    FYN_CONFIG.BARIS_MULAI,
    FYN_CONFIG.KOLOM_MULAI,
    numRows,
    numCols
  );
  const grid = range.getValues();

  applyOffColors(sheet, range, grid);
  SpreadsheetApp.getUi().alert('Pewarnaan sel OFF selesai diperbarui.');
}

function applyOffColors(sheet, range, grid) {
  const bgColors = range.getBackgrounds();
  const fontColors = range.getFontColors();

  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === FYN_CONFIG.KODE_OFF) {
        bgColors[r][c] = FYN_CONFIG.WARNA_OFF;
        fontColors[r][c] = FYN_CONFIG.TEKS_OFF;
      }
    }
  }

  range.setBackgrounds(bgColors);
  range.setFontColors(fontColors);
}
