/**
 * FYN PENJADWAL - Otomasi Jadwal Shift & Hari Libur
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('FYN Penjadwal')
    .addItem('Buat Jadwal Otomatis', 'buatJadwal')
    .addToUi();
}

function buatJadwal() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const barisMulai = 5;
  const kolomMulai = 4; // Kolom D
  const jumlahBaris = sheet.getLastRow() - barisMulai + 1;
  const jumlahKolom = sheet.getLastColumn() - kolomMulai + 1;

  if (jumlahBaris <= 0 || jumlahKolom <= 0) return;

  const daftarShift = ['P', 'S', 'M']; // Pagi, Siang, Middle
  const hasilJadwal = [];

  for (let r = 0; r < jumlahBaris; r++) {
    const baris = [];
    const hariLibur = r % 7; // Pembagian 1 hari libur per minggu
    for (let c = 0; c < jumlahKolom; c++) {
      if (c % 7 === hariLibur) {
        baris.push('OFF');
      } else {
        baris.push(daftarShift[(r + c) % daftarShift.length]);
      }
    }
    hasilJadwal.push(baris);
  }

  sheet.getRange(barisMulai, kolomMulai, jumlahBaris, jumlahKolom).setValues(hasilJadwal);
  SpreadsheetApp.getUi().alert('Jadwal berhasil dibuat!
');
}
