/**
 * Membuka koneksi ke Google Spreadsheet.
 */
function getDatabase_() {
  return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
}

/**
 * Membaca isi sheet dan mengubahnya
 * menjadi array of objects.
 */
function getSheetData_(sheetName) {
  const spreadsheet = getDatabase_();
  const sheet = spreadsheet.getSheetByName(sheetName);

  if (!sheet) {
    throw new Error("Sheet tidak ditemukan: " + sheetName);
  }

  const values = sheet.getDataRange().getDisplayValues();

  if (values.length < 2) {
    return [];
  }

  const headers = values[0].map((header) => header.trim());

  return values
    .slice(1)
    .filter((row) => row.some((value) => value.trim() !== ""))
    .map((row) => {
      const item = {};

      headers.forEach((header, index) => {
        item[header] = row[index] || "";
      });

      return item;
    });
}

/**
 * Mengambil seluruh data anggota.
 */
function getMembers() {
  return getSheetData_(CONFIG.SHEETS.MEMBERS);
}

/**
 * Mengambil seluruh data grup band.
 */
function getBands() {
  return getSheetData_(CONFIG.SHEETS.BANDS);
}

/**
 * Mengambil data anggota dan grup band dalam satu permintaan.
 */
function getPortalData() {
  return {
    members: getMembers(),
    bands: getBands(),
  };
}

/**
 * Fungsi pengujian koneksi database.
 */
function testDatabaseConnection() {
  const members = getMembers();
  const bands = getBands();

  Logger.log("Jumlah anggota: " + members.length);
  Logger.log("Jumlah grup band: " + bands.length);

  Logger.log(
    JSON.stringify(
      {
        members: members,
        bands: bands,
      },
      null,
      2,
    ),
  );

  return "Koneksi database berhasil!";
}
