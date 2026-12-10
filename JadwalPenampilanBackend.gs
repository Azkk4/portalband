function getPerformanceExpectedHeaders_() {
  return [
    "PenampilanID",
    "NamaAcara",
    "BandID",
    "Tanggal",
    "JamMulai",
    "JamSelesai",
    "Lokasi",
    "Penyelenggara",
    "Status",
    "Keterangan",
    "PosterURL",
    "CreatedAt",
    "UpdatedAt"
  ];
}

function getPerformanceSheet_() {
  const sheet = getDatabase_().getSheetByName(CONFIG.SHEETS.PERFORMANCES);
  if (!sheet) {
    throw new Error(
      "Sheet JadwalPenampilan belum tersedia. Jalankan setupJadwalPenampilanSheet() satu kali dari Apps Script."
    );
  }
  return sheet;
}

function getPerformanceFieldColumns_(sheet) {
  const headers = getHeaderMap_(sheet);
  const columns = {};
  getPerformanceExpectedHeaders_().forEach((field) => {
    const index = headers[field.toLowerCase()];
    if (index === undefined) {
      throw new Error("Kolom wajib tidak ditemukan pada sheet JadwalPenampilan: " + field);
    }
    columns[field] = index;
  });
  return columns;
}

function setupJadwalPenampilanSheet() {
  return mutationResponse_(() => {
    const spreadsheet = getDatabase_();
    let sheet = spreadsheet.getSheetByName(CONFIG.SHEETS.PERFORMANCES);
    let created = false;
    if (!sheet) {
      sheet = spreadsheet.insertSheet(CONFIG.SHEETS.PERFORMANCES);
      created = true;
    }

    const headers = getPerformanceExpectedHeaders_();
    if (created || (sheet.getLastRow() === 0 && sheet.getLastColumn() === 0)) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    }
    const columns = getPerformanceFieldColumns_(sheet);
    const rowCount = Math.max(sheet.getMaxRows() - 1, 1);
    sheet.getRange(2, columns.PenampilanID + 1, rowCount, 1).setNumberFormat("@");
    sheet.getRange(2, columns.BandID + 1, rowCount, 1).setNumberFormat("@");
    sheet.getRange(2, columns.Tanggal + 1, rowCount, 1).setNumberFormat("yyyy-mm-dd");
    sheet.getRange(2, columns.JamMulai + 1, rowCount, 1).setNumberFormat("HH:mm");
    sheet.getRange(2, columns.JamSelesai + 1, rowCount, 1).setNumberFormat("HH:mm");
    ["CreatedAt", "UpdatedAt"].forEach((field) => {
      sheet.getRange(2, columns[field] + 1, rowCount, 1).setNumberFormat("yyyy-mm-dd HH:mm:ss");
    });
    const statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(CONFIG.ENUMS.PERFORMANCE_STATUSES, true)
      .setAllowInvalid(false)
      .setHelpText("Pilih status penampilan dari daftar.")
      .build();
    sheet.getRange(2, columns.Status + 1, rowCount, 1).setDataValidation(statusRule);

    return {
      success: true,
      created: created,
      message: created
        ? "Sheet JadwalPenampilan berhasil dibuat."
        : "Sheet JadwalPenampilan sudah sesuai."
    };
  });
}

function getPerformances() {
  const sheet = getPerformanceSheet_();
  const columns = getPerformanceFieldColumns_(sheet);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet
    .getRange(2, 1, lastRow - 1, sheet.getLastColumn())
    .getDisplayValues()
    .filter((row) => String(row[columns.PenampilanID] || "").trim() !== "")
    .map((row) => {
      const performance = {};
      getPerformanceExpectedHeaders_().forEach((field) => {
        performance[field] = String(row[columns[field]] || "").trim();
      });
      return performance;
    });
}

function getPerformancePageData() {
  return {
    performances: getPerformances(),
    bands: getBands().map((band) => ({
      BandID: String(band.BandID || "").trim(),
      NamaBand: String(band.NamaBand || "").trim()
    })),
    statuses: CONFIG.ENUMS.PERFORMANCE_STATUSES.slice()
  };
}

function validatePerformanceData_(data, isNew) {
  const fields = [
    "NamaAcara",
    "BandID",
    "Tanggal",
    "JamMulai",
    "JamSelesai",
    "Lokasi",
    "Penyelenggara",
    "Status",
    "Keterangan",
    "PosterURL"
  ];
  const required = ["NamaAcara", "BandID", "Tanggal", "JamMulai", "JamSelesai", "Lokasi", "Penyelenggara"];
  if (!isNew) required.push("Status");
  const record = validateRecord_(data, fields, required);
  record.BandID = record.BandID.trim();
  record.Status = String(record.Status || "").trim();

  if (!isValidScheduleDate_(record.Tanggal)) {
    throw fieldValidationError_("Tanggal", "Tanggal penampilan harus berupa tanggal yang valid.");
  }
  const start = parseScheduleTime_(record.JamMulai);
  const end = parseScheduleTime_(record.JamSelesai);
  if (start === null) {
    throw fieldValidationError_("JamMulai", "Jam mulai harus menggunakan format HH:mm yang valid.");
  }
  if (end === null) {
    throw fieldValidationError_("JamSelesai", "Jam selesai harus menggunakan format HH:mm yang valid.");
  }
  if (end <= start) {
    throw fieldValidationError_("JamSelesai", "Jam selesai harus lebih besar dari jam mulai.");
  }

  validateScheduleBand_(record.BandID);
  if (isNew) {
    record.Status = "Persiapan";
  } else if (CONFIG.ENUMS.PERFORMANCE_STATUSES.indexOf(record.Status) === -1) {
    throw fieldValidationError_("Status", "Status penampilan harus dipilih dari opsi yang tersedia.");
  }
  if (record.PosterURL &&
      (!/^https?:\/\/[^\s/?#]+(?:\/[^\s]*)?$/i.test(record.PosterURL) ||
       !/\.(?:jpe?g|png|gif|webp|avif|bmp|svg)(?:[?#].*)?$/i.test(record.PosterURL))) {
    throw fieldValidationError_("PosterURL", "URL poster harus berupa URL gambar HTTP atau HTTPS yang valid.");
  }
  return record;
}

function writePerformanceRecord_(sheet, rowNumber, columns, record, isNew) {
  const width = sheet.getLastColumn();
  const rowRange = isNew ? null : sheet.getRange(rowNumber, 1, 1, width);
  const row = isNew ? new Array(width).fill("") : rowRange.getValues()[0];
  if (!isNew) {
    rowRange.getFormulas()[0].forEach((formula, index) => {
      if (formula) row[index] = formula;
    });
  }
  Object.keys(record).forEach((field) => {
    if (columns[field] === undefined) return;
    if (field === "Tanggal") row[columns[field]] = scheduleDateToSheetValue_(record[field]);
    else if (field === "JamMulai" || field === "JamSelesai") {
      row[columns[field]] = scheduleTimeToSheetValue_(record[field]);
    } else row[columns[field]] = record[field];
  });

  sheet.getRange(rowNumber, columns.PenampilanID + 1).setNumberFormat("@");
  sheet.getRange(rowNumber, columns.BandID + 1).setNumberFormat("@");
  sheet.getRange(rowNumber, columns.Tanggal + 1).setNumberFormat("yyyy-mm-dd");
  sheet.getRange(rowNumber, columns.JamMulai + 1).setNumberFormat("HH:mm");
  sheet.getRange(rowNumber, columns.JamSelesai + 1).setNumberFormat("HH:mm");
  ["CreatedAt", "UpdatedAt"].forEach((field) => {
    sheet.getRange(rowNumber, columns[field] + 1).setNumberFormat("yyyy-mm-dd HH:mm:ss");
  });
  sheet.getRange(rowNumber, 1, 1, width).setValues([row]);
}

function createPerformance(data) {
  return mutationResponse_(() => {
    const sheet = getPerformanceSheet_();
    const columns = getPerformanceFieldColumns_(sheet);
    const record = validatePerformanceData_(data, true);
    record.PenampilanID = makeUniqueId_("PNP", sheet, columns.PenampilanID);
    record.CreatedAt = new Date();
    record.UpdatedAt = record.CreatedAt;
    const rowNumber = findNextRecordAppendRow_(sheet, columns.PenampilanID);
    writePerformanceRecord_(sheet, rowNumber, columns, record, true);
    return { success: true, message: "Penampilan berhasil ditambahkan.", id: record.PenampilanID };
  });
}

function updatePerformance(id, data) {
  return mutationResponse_(() => {
    const normalizedId = String(id === undefined || id === null ? "" : id).trim();
    if (!normalizedId) throw new Error("PenampilanID wajib diisi.");
    const sheet = getPerformanceSheet_();
    const columns = getPerformanceFieldColumns_(sheet);
    const rowNumber = findUniqueRowById_(sheet, normalizedId, columns.PenampilanID);
    const record = validatePerformanceData_(data, false);
    record.UpdatedAt = new Date();
    writePerformanceRecord_(sheet, rowNumber, columns, record, false);
    return { success: true, message: "Penampilan berhasil diperbarui.", id: normalizedId };
  });
}

function deletePerformance(id) {
  return mutationResponse_(() => {
    const normalizedId = String(id === undefined || id === null ? "" : id).trim();
    if (!normalizedId) throw new Error("PenampilanID wajib diisi.");
    const sheet = getPerformanceSheet_();
    const columns = getPerformanceFieldColumns_(sheet);
    const rowNumber = findUniqueRowById_(sheet, normalizedId, columns.PenampilanID);
    sheet.deleteRow(rowNumber);
    return { success: true, message: "Penampilan berhasil dihapus." };
  });
}
