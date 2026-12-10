function setupJadwalLatihanSheet() {
  return mutationResponse_(() => {
    const spreadsheet = getDatabase_();
    let sheet = spreadsheet.getSheetByName(CONFIG.SHEETS.SCHEDULES);
    let created = false;

    if (!sheet) {
      sheet = spreadsheet.insertSheet(CONFIG.SHEETS.SCHEDULES);
      created = true;
    }

    const headers = getScheduleExpectedHeaders_();
    if (created) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    } else if (sheet.getLastRow() === 0 && sheet.getLastColumn() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    } else {
      const headerMap = getHeaderMap_(sheet);
      const obsoleteColumns = ["Materi", "Keterangan"]
        .map((name) => headerMap[name.toLowerCase()])
        .filter((column) => column !== undefined)
        .sort((a, b) => b - a);
      obsoleteColumns.forEach((column) => sheet.deleteColumns(column + 1, 1));
    }

    const columns = getScheduleFieldColumns_(sheet);
    const rowCount = Math.max(sheet.getMaxRows() - 1, 1);
    sheet.getRange(2, columns.JadwalID + 1, rowCount, 1).setNumberFormat("@");
    sheet.getRange(2, columns.BandID + 1, rowCount, 1).setNumberFormat("@");
    sheet.getRange(2, columns.Tanggal + 1, rowCount, 1).setNumberFormat("yyyy-mm-dd");
    sheet.getRange(2, columns.JamMulai + 1, rowCount, 1).setNumberFormat("HH:mm");
    sheet.getRange(2, columns.JamSelesai + 1, rowCount, 1).setNumberFormat("HH:mm");
    ["CreatedAt", "UpdatedAt"].forEach((field) => {
      sheet.getRange(2, columns[field] + 1, rowCount, 1).setNumberFormat("yyyy-mm-dd HH:mm:ss");
    });

    const statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(CONFIG.ENUMS.SCHEDULE_STATUSES, true)
      .setAllowInvalid(false)
      .setHelpText("Pilih status jadwal dari daftar.")
      .build();
    sheet.getRange(2, columns.Status + 1, rowCount, 1).setDataValidation(statusRule);

    return {
      success: true,
      created: created,
      message: created
        ? "Sheet JadwalLatihan berhasil dibuat."
        : "Sheet JadwalLatihan sudah sesuai dan formatnya diperbarui."
    };
  });
}

function getSchedules() {
  const sheet = getScheduleSheet_();
  const columns = getScheduleFieldColumns_(sheet);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  return sheet
    .getRange(2, 1, lastRow - 1, sheet.getLastColumn())
    .getDisplayValues()
    .filter((row) => String(row[columns.JadwalID] || "").trim() !== "")
    .map((row) => ({
      JadwalID: String(row[columns.JadwalID] || "").trim(),
      BandID: String(row[columns.BandID] || "").trim(),
      Tanggal: String(row[columns.Tanggal] || "").trim(),
      JamMulai: String(row[columns.JamMulai] || "").trim(),
      JamSelesai: String(row[columns.JamSelesai] || "").trim(),
      Lokasi: String(row[columns.Lokasi] || "").trim(),
      Status: String(row[columns.Status] || "").trim()
    }));
}

function getSchedulePageData() {
  return {
    schedules: getSchedules(),
    bands: getBands().map((band) => ({
      BandID: String(band.BandID || "").trim(),
      NamaBand: String(band.NamaBand || "").trim()
    })),
    statuses: CONFIG.ENUMS.SCHEDULE_STATUSES.slice()
  };
}

function writeScheduleRecord_(sheet, rowNumber, columns, record, isNew) {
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
    if (field === "Tanggal") {
      row[columns[field]] = scheduleDateToSheetValue_(record[field]);
    } else if (field === "JamMulai" || field === "JamSelesai") {
      row[columns[field]] = scheduleTimeToSheetValue_(record[field]);
    } else {
      row[columns[field]] = record[field];
    }
  });

  sheet.getRange(rowNumber, columns.JadwalID + 1).setNumberFormat("@");
  sheet.getRange(rowNumber, columns.BandID + 1).setNumberFormat("@");
  sheet.getRange(rowNumber, columns.Tanggal + 1).setNumberFormat("yyyy-mm-dd");
  sheet.getRange(rowNumber, columns.JamMulai + 1).setNumberFormat("HH:mm");
  sheet.getRange(rowNumber, columns.JamSelesai + 1).setNumberFormat("HH:mm");
  ["CreatedAt", "UpdatedAt"].forEach((field) => {
    sheet.getRange(rowNumber, columns[field] + 1).setNumberFormat("yyyy-mm-dd HH:mm:ss");
  });
  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(CONFIG.ENUMS.SCHEDULE_STATUSES, true)
    .setAllowInvalid(false)
    .setHelpText("Pilih status jadwal dari daftar.")
    .build();
  sheet.getRange(rowNumber, columns.Status + 1).setDataValidation(statusRule);
  sheet.getRange(rowNumber, 1, 1, width).setValues([row]);
}

function createSchedule(data) {
  return mutationResponse_(() => {
    const sheet = getScheduleSheet_();
    const columns = getScheduleFieldColumns_(sheet);
    const record = validateScheduleData_(data, true);
    assertNoScheduleConflict_(sheet, columns, record, "");
    record.JadwalID = makeUniqueId_("JDL", sheet, columns.JadwalID);
    record.CreatedAt = new Date();
    record.UpdatedAt = record.CreatedAt;
    const rowNumber = findNextRecordAppendRow_(sheet, columns.JadwalID);
    writeScheduleRecord_(sheet, rowNumber, columns, record, true);
    return {
      success: true,
      message: "Jadwal latihan berhasil ditambahkan.",
      id: record.JadwalID
    };
  });
}

function updateSchedule(id, data) {
  return mutationResponse_(() => {
    const normalizedId = String(id === undefined || id === null ? "" : id).trim();
    if (!normalizedId) throw new Error("JadwalID wajib diisi.");
    const sheet = getScheduleSheet_();
    const columns = getScheduleFieldColumns_(sheet);
    const rowNumber = findUniqueRowById_(sheet, normalizedId, columns.JadwalID);
    const record = validateScheduleData_(data, false);
    assertNoScheduleConflict_(sheet, columns, record, normalizedId);
    record.UpdatedAt = new Date();
    writeScheduleRecord_(sheet, rowNumber, columns, record, false);
    return {
      success: true,
      message: "Jadwal latihan berhasil diperbarui.",
      id: normalizedId
    };
  });
}

function cancelSchedule(id) {
  return mutationResponse_(() => {
    const normalizedId = String(id === undefined || id === null ? "" : id).trim();
    if (!normalizedId) throw new Error("JadwalID wajib diisi.");
    const sheet = getScheduleSheet_();
    const columns = getScheduleFieldColumns_(sheet);
    const rowNumber = findUniqueRowById_(sheet, normalizedId, columns.JadwalID);
    const currentStatus = String(sheet.getRange(rowNumber, columns.Status + 1).getDisplayValue() || "").trim();
    if (currentStatus === "Dibatalkan") {
      return { success: false, message: "Jadwal latihan sudah dibatalkan." };
    }
    sheet.getRange(rowNumber, columns.Status + 1).setValue("Dibatalkan");
    sheet.getRange(rowNumber, columns.UpdatedAt + 1).setValue(new Date());
    return { success: true, message: "Jadwal latihan berhasil dibatalkan." };
  });
}
