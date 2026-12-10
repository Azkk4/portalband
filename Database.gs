/**
 * Membuka koneksi ke Google Spreadsheet.
 */
function getDatabase_() {
  return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
}

/**
 * Membaca isi sheet dan mengubahnya menjadi array of objects.
 */
function getSheetData_(sheetName) {
  const sheet = getRequiredSheet_(sheetName);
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
        if (header) item[header] = row[index] || "";
      });
      return item;
    });
}

function getRequiredSheet_(sheetName) {
  const sheet = getDatabase_().getSheetByName(sheetName);
  if (!sheet) throw new Error("Sheet tidak ditemukan: " + sheetName);
  return sheet;
}

function getHeaderMap_(sheet) {
  const lastColumn = sheet.getLastColumn();
  if (!lastColumn) throw new Error("Header sheet tidak ditemukan: " + sheet.getName());
  const headers = sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0];
  const map = {};
  headers.forEach((header, index) => {
    const key = String(header || "").trim();
    if (key) map[key.toLowerCase()] = index;
  });
  return map;
}

function getAllowedOptions_(sheet, field) {
  const headers = getHeaderMap_(sheet);
  const column = headers[field.toLowerCase()];
  if (column === undefined) {
    throw new Error("Kolom " + field + " tidak ditemukan pada sheet " + sheet.getName() + ".");
  }

  const validationRows = Math.max(sheet.getMaxRows() - 1, 1);
  const validations = sheet
    .getRange(2, column + 1, validationRows, 1)
    .getDataValidations();
  let allowedOptions = null;
  let validationRule = null;
  const missingRows = [];
  validations.forEach((row, index) => {
    const rule = row[0];
    if (!rule) {
      missingRows.push(index + 2);
      return;
    }
    const options = getOptionsFromValidationRule_(rule, sheet, field);
    if (!allowedOptions) {
      allowedOptions = options;
      validationRule = rule;
      return;
    }
    if (options.slice().sort().join("\u0000") !== allowedOptions.slice().sort().join("\u0000")) {
      throw new Error(
        "Opsi Data Validation pada kolom " + field + " tidak konsisten. Samakan daftar pilihan di Google Sheets."
      );
    }
  });

  if (!allowedOptions) {
    allowedOptions = getConfiguredEnumOptions_(sheet, field);
    if (!allowedOptions.length) return [];
    validationRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(allowedOptions, true)
      .setAllowInvalid(false)
      .setHelpText("Pilih nilai dari daftar yang tersedia.")
      .build();
  }

  applyValidationToMissingRows_(sheet, column + 1, missingRows, validationRule);
  return allowedOptions;
}

function getOptionsFromValidationRule_(rule, sheet, field) {
  const criteria = rule.getCriteriaType();
  const values = rule.getCriteriaValues();
  if (criteria === SpreadsheetApp.DataValidationCriteria.VALUE_IN_LIST) {
    return uniqueOptionValues_(values[0] || []);
  }
  if (criteria === SpreadsheetApp.DataValidationCriteria.VALUE_IN_RANGE && values[0]) {
    const sourceRange = values[0];
    const sourceRows = Math.min(sourceRange.getNumRows(), 1000);
    const sourceColumns = Math.min(sourceRange.getNumColumns(), 20);
    return uniqueOptionValues_(
      sourceRange.getSheet().getRange(
        sourceRange.getRow(),
        sourceRange.getColumn(),
        sourceRows,
        sourceColumns
      ).getDisplayValues().reduce((all, row) => all.concat(row), [])
    );
  }
  throw new Error(
    "Aturan Data Validation pada kolom " + field + " di sheet " + sheet.getName() +
    " bukan daftar pilihan. Periksa konfigurasi kolom tersebut."
  );
}

function getConfiguredEnumOptions_(sheet, field) {
  const config = CONFIG.ENUMS || {};
  const optionsBySheet = sheet.getName() === CONFIG.SHEETS.MEMBERS
    ? { Instrumen: config.MEMBER_INSTRUMENTS, Status: config.MEMBER_STATUSES }
    : { Status: config.BAND_STATUSES };
  return uniqueOptionValues_(optionsBySheet[field] || []);
}

function applyValidationToMissingRows_(sheet, column, rows, rule) {
  if (!rows.length) return;
  let start = rows[0];
  let previous = start;
  rows.slice(1).forEach((row) => {
    if (row !== previous + 1) {
      sheet.getRange(start, column, previous - start + 1, 1).setDataValidation(rule);
      start = row;
    }
    previous = row;
  });
  sheet.getRange(start, column, previous - start + 1, 1).setDataValidation(rule);
}

function uniqueOptionValues_(values) {
  const seen = Object.create(null);
  return values.reduce((options, value) => {
    const option = String(value === undefined || value === null ? "" : value);
    if (option.trim() && !seen[option]) {
      seen[option] = true;
      options.push(option);
    }
    return options;
  }, []);
}

function getPortalOptions() {
  const memberSheet = getRequiredSheet_(CONFIG.SHEETS.MEMBERS);
  const bandSheet = getRequiredSheet_(CONFIG.SHEETS.BANDS);
  return {
    instruments: getAllowedOptions_(memberSheet, "Instrumen"),
    memberStatuses: getAllowedOptions_(memberSheet, "Status"),
    bandStatuses: getAllowedOptions_(bandSheet, "Status"),
    maxBandDescriptionLength: CONFIG.MAX_BAND_DESCRIPTION_LENGTH
  };
}

function ensureMemberColumns_(sheet) {
  const aliases = {
    NIS: ["NIS"],
    NISN: ["NISN"],
    TempatLahir: ["TempatLahir", "Tempat Lahir"],
    TanggalLahir: ["TanggalLahir", "Tanggal Lahir"],
    NoTelepon: ["NoTelepon", "No Telepon", "Nomor Telepon", "WhatsApp", "Nomor Telepon / WhatsApp"]
  };
  let headers = getHeaderMap_(sheet);
  Object.keys(aliases).forEach((canonical) => {
    const found = aliases[canonical].some((alias) =>
      Object.prototype.hasOwnProperty.call(headers, alias.toLowerCase())
    );
    if (!found) {
      const nextColumn = sheet.getLastColumn() + 1;
      sheet.getRange(1, nextColumn).setValue(canonical);
      headers[canonical.toLowerCase()] = nextColumn - 1;
    }
  });
  return getHeaderMap_(sheet);
}

function getMemberFieldColumns_(headers) {
  const aliases = {
    No: ["No"],
    ID: ["ID"],
    Nama: ["Nama"],
    NIS: ["NIS"],
    NISN: ["NISN"],
    Kelas: ["Kelas"],
    TempatLahir: ["TempatLahir", "Tempat Lahir"],
    TanggalLahir: ["TanggalLahir", "Tanggal Lahir"],
    Instrumen: ["Instrumen"],
    BandID: ["BandID"],
    NoTelepon: ["NoTelepon", "No Telepon", "Nomor Telepon", "WhatsApp", "Nomor Telepon / WhatsApp"],
    Status: ["Status"],
    CreatedAt: ["CreatedAt"],
    UpdatedAt: ["UpdatedAt"]
  };
  const columns = {};
  Object.keys(aliases).forEach((field) => {
    const alias = aliases[field].find((name) =>
      Object.prototype.hasOwnProperty.call(headers, name.toLowerCase())
    );
    if (alias) columns[field] = headers[alias.toLowerCase()];
  });
  ["ID", "Nama", "Kelas", "Instrumen", "BandID", "Status", "CreatedAt", "UpdatedAt"].forEach((field) => {
    if (!Object.prototype.hasOwnProperty.call(columns, field)) {
      throw new Error("Kolom wajib tidak ditemukan pada sheet Anggota: " + field);
    }
  });
  return columns;
}

function getBandFieldColumns_(headers) {
  const columns = {};
  ["No", "BandID", "NamaBand", "Deskripsi", "Status", "CreatedAt", "UpdatedAt"].forEach((field) => {
    const index = headers[field.toLowerCase()];
    if (field === "No" && index === undefined) return;
    if (index === undefined) {
      throw new Error("Kolom wajib tidak ditemukan pada sheet GrupBand: " + field);
    }
    columns[field] = index;
  });
  return columns;
}

function findUniqueRowById_(sheet, id, idColumn) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) throw new Error("Data dengan ID tersebut tidak ditemukan.");
  const values = sheet.getRange(2, idColumn + 1, lastRow - 1, 1).getDisplayValues();
  const matches = [];
  values.forEach((row, index) => {
    if (String(row[0]).trim() === id) matches.push(index + 2);
  });
  if (!matches.length) throw new Error("Data dengan ID tersebut tidak ditemukan.");
  if (matches.length > 1) throw new Error("ID duplikat ditemukan pada sheet. Periksa data terlebih dahulu.");
  return matches[0];
}

function validateRecord_(data, fields, requiredFields) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Data yang dikirim tidak valid.");
  }
  const record = {};
  const exactFields = ["NIS", "NISN", "NoTelepon", "Instrumen", "Status", "BandID"];
  requiredFields.forEach((field) => {
    const rawValue = data[field] === undefined || data[field] === null ? "" : String(data[field]);
    if (!rawValue.trim()) throw fieldValidationError_(field, field + " wajib diisi.");
    record[field] = exactFields.indexOf(field) !== -1 ? rawValue : rawValue.trim();
  });
  fields.forEach((field) => {
    if (!Object.prototype.hasOwnProperty.call(record, field)) {
      const rawValue = data[field] === undefined || data[field] === null ? "" : String(data[field]);
      record[field] = exactFields.indexOf(field) !== -1 ? rawValue : rawValue.trim();
    }
  });
  return record;
}

function fieldValidationError_(field, message) {
  const error = new Error(message);
  error.field = field;
  return error;
}

function assertUniqueValue_(sheet, column, value, ignoredRow, label, caseInsensitive, field) {
  if (!value) return;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;
  const sought = caseInsensitive ? value.toLowerCase() : value;
  const values = sheet.getRange(2, column + 1, lastRow - 1, 1).getDisplayValues();
  values.forEach((row, index) => {
    const rowNumber = index + 2;
    const current = String(row[0]).trim();
    const comparable = caseInsensitive ? current.toLowerCase() : current;
    if (rowNumber !== ignoredRow && comparable === sought) {
      throw fieldValidationError_(field || label, label + " sudah digunakan.");
    }
  });
}

function validateEnumValue_(sheet, field, value, label) {
  const options = getAllowedOptions_(sheet, field);
  if (!options.length) {
    throw fieldValidationError_(
      field,
      "Belum ada opsi " + label + " yang diizinkan. Atur Data Validation pada Google Sheets."
    );
  }
  if (options.indexOf(value) === -1) {
    throw fieldValidationError_(field, label + " harus dipilih dari opsi yang tersedia.");
  }
}

function ensureEnumValidations_(sheet, fields) {
  fields.forEach((field) => getAllowedOptions_(sheet, field));
}

function findMemberById_(id) {
  const normalizedId = String(id === undefined || id === null ? "" : id).trim();
  if (!normalizedId) throw new Error("ID anggota wajib diisi.");
  const sheet = getRequiredSheet_(CONFIG.SHEETS.MEMBERS);
  const headers = getHeaderMap_(sheet);
  const columns = getMemberFieldColumns_(headers);
  const rowNumber = findUniqueRowById_(sheet, normalizedId, columns.ID);
  const values = sheet.getRange(rowNumber, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const member = {};
  Object.keys(columns).forEach((field) => {
    member[field] = values[columns[field]] || "";
  });
  return member;
}

/**
 * Membaca anggota tanpa mengirimkan data pribadi ke tabel portal.
 */
function getMembers() {
  return getSheetData_(CONFIG.SHEETS.MEMBERS).map((member) => ({
    ID: member.ID || "",
    Nama: member.Nama || "",
    Kelas: member.Kelas || "",
    Instrumen: member.Instrumen || "",
    BandID: member.BandID || "",
    Status: member.Status || ""
  })).filter((member) => String(member.ID).trim() !== "");
}

function getMemberById(id) {
  try {
    return withWriteLock_(() => {
      ensureMemberColumns_(getRequiredSheet_(CONFIG.SHEETS.MEMBERS));
      return { success: true, data: findMemberById_(id) };
    });
  } catch (error) {
    return { success: false, message: error.message || "Data anggota gagal dimuat." };
  }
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
    options: getPortalOptions()
  };
}

function withWriteLock_(operation) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return operation();
  } finally {
    lock.releaseLock();
  }
}

function mutationResponse_(operation) {
  try {
    return withWriteLock_(operation);
  } catch (error) {
    const response = { success: false, message: error.message || "Operasi gagal. Silakan coba kembali." };
    if (error.field) response.field = error.field;
    return response;
  }
}

function makeUniqueId_(prefix, sheet, idColumn) {
  let id;
  do {
    id = prefix + "-" + Utilities.getUuid();
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) break;
    const ids = sheet.getRange(2, idColumn + 1, lastRow - 1, 1).getDisplayValues();
    if (!ids.some((row) => String(row[0]).trim() === id)) break;
  } while (true);
  return id;
}

function getIdRecordRows_(sheet, idColumn) {
  const maxRows = sheet.getMaxRows();
  if (maxRows < 2) return [];
  const ids = sheet.getRange(2, idColumn + 1, maxRows - 1, 1).getDisplayValues();
  return ids.reduce((rows, row, index) => {
    if (String(row[0]).trim()) rows.push(index + 2);
    return rows;
  }, []);
}

function findNextRecordAppendRow_(sheet, idColumn, numberColumn) {
  const idRows = getIdRecordRows_(sheet, idColumn);
  const startRow = idRows.length ? idRows[idRows.length - 1] + 1 : 2;
  const maxRows = sheet.getMaxRows();
  const width = sheet.getLastColumn();
  for (let rowNumber = startRow; rowNumber <= maxRows; rowNumber += 1) {
    const rowRange = sheet.getRange(rowNumber, 1, 1, width);
    const values = rowRange.getValues()[0];
    const formulas = rowRange.getFormulas()[0];
    const isAvailable = values.every((value, index) => {
      if (index === idColumn) return !String(value || "").trim() && !formulas[index];
      if (index === numberColumn && formulas[index]) return true;
      return !String(value === null || value === undefined ? "" : value).trim() && !formulas[index];
    });
    if (isAvailable) return rowNumber;
  }

  sheet.insertRowsAfter(maxRows, 1);
  return maxRows + 1;
}

function renumberRecords_(sheet, idColumn, numberColumn) {
  if (numberColumn === undefined) return;
  const rows = getIdRecordRows_(sheet, idColumn);
  rows.forEach((rowNumber, index) => {
    sheet.getRange(rowNumber, numberColumn + 1).setValue(index + 1);
  });
}

function writeRecord_(sheet, rowNumber, columns, values, isNew) {
  const width = sheet.getLastColumn();
  const rowRange = isNew ? null : sheet.getRange(rowNumber, 1, 1, width);
  const row = isNew ? new Array(width).fill("") : rowRange.getValues()[0];
  if (!isNew) {
    rowRange.getFormulas()[0].forEach((formula, index) => {
      if (formula && index !== columns.No) row[index] = formula;
    });
  }
  Object.keys(values).forEach((field) => {
    if (columns[field] !== undefined) row[columns[field]] = values[field];
  });
  ["ID", "NIS", "NISN", "TanggalLahir", "NoTelepon", "BandID"].forEach((field) => {
    if (columns[field] !== undefined) {
      sheet.getRange(rowNumber, columns[field] + 1).setNumberFormat("@");
    }
  });
  sheet.getRange(rowNumber, 1, 1, width).setValues([row]);
}

function validateMemberData_(data, memberSheet, memberColumns, ignoredRow) {
  const record = validateRecord_(
    data,
    ["Nama", "NIS", "NISN", "Kelas", "TempatLahir", "TanggalLahir", "Instrumen", "BandID", "NoTelepon", "Status"],
    ["Nama", "NIS", "NISN", "Kelas", "TempatLahir", "TanggalLahir", "Instrumen", "BandID", "NoTelepon", "Status"]
  );
  const birthDateParts = record.TanggalLahir.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const parsedBirthDate = birthDateParts
    ? new Date(Date.UTC(Number(birthDateParts[1]), Number(birthDateParts[2]) - 1, Number(birthDateParts[3])))
    : null;
  if (!birthDateParts ||
      parsedBirthDate.getUTCFullYear() !== Number(birthDateParts[1]) ||
      parsedBirthDate.getUTCMonth() !== Number(birthDateParts[2]) - 1 ||
      parsedBirthDate.getUTCDate() !== Number(birthDateParts[3])) {
    throw fieldValidationError_("TanggalLahir", "Tanggal lahir harus menggunakan tanggal yang valid.");
  }
  ["NIS", "NISN"].forEach((field) => {
    if (memberColumns[field] === undefined) throw new Error("Kolom " + field + " belum tersedia.");
    assertUniqueValue_(memberSheet, memberColumns[field], record[field], ignoredRow, field, false);
  });
  if (!/^\d+$/.test(record.NIS)) {
    throw fieldValidationError_("NIS", "NIS hanya boleh berisi angka.");
  }
  if (!/^\d{10}$/.test(record.NISN)) {
    throw fieldValidationError_("NISN", "NISN harus tepat 10 digit angka.");
  }
  if (!/^\d{11,13}$/.test(record.NoTelepon)) {
    throw fieldValidationError_("NoTelepon", "Nomor telepon harus terdiri dari 11 sampai 13 digit angka.");
  }
  validateEnumValue_(memberSheet, "Instrumen", record.Instrumen, "instrumen");
  validateEnumValue_(memberSheet, "Status", record.Status, "status anggota");

  const bandSheet = getRequiredSheet_(CONFIG.SHEETS.BANDS);
  const bandColumns = getBandFieldColumns_(getHeaderMap_(bandSheet));
  try {
    findUniqueRowById_(bandSheet, record.BandID, bandColumns.BandID);
  } catch (error) {
    if (error.message.indexOf("tidak ditemukan") !== -1) {
      throw fieldValidationError_("BandID", "Band yang dipilih tidak tersedia.");
    }
    throw error;
  }
  return record;
}

function createMember(data) {
  return mutationResponse_(() => {
    const sheet = getRequiredSheet_(CONFIG.SHEETS.MEMBERS);
    const headers = ensureMemberColumns_(sheet);
    const columns = getMemberFieldColumns_(headers);
    const submittedData = Object.assign({}, data || {}, { Status: "Aktif" });
    const record = validateMemberData_(submittedData, sheet, columns, null);
    record.ID = makeUniqueId_("MBR", sheet, columns.ID);
    record.CreatedAt = new Date();
    record.UpdatedAt = new Date();
    const rowNumber = findNextRecordAppendRow_(sheet, columns.ID, columns.No);
    ensureEnumValidations_(sheet, ["Instrumen", "Status"]);
    writeRecord_(sheet, rowNumber, columns, record, true);
    renumberRecords_(sheet, columns.ID, columns.No);
    return { success: true, message: "Data anggota berhasil ditambahkan.", id: record.ID };
  });
}

function updateMember(id, data) {
  return mutationResponse_(() => {
    const normalizedId = String(id === undefined || id === null ? "" : id).trim();
    if (!normalizedId) throw new Error("ID anggota wajib diisi.");
    const sheet = getRequiredSheet_(CONFIG.SHEETS.MEMBERS);
    const columns = getMemberFieldColumns_(getHeaderMap_(sheet));
    const rowNumber = findUniqueRowById_(sheet, normalizedId, columns.ID);
    const record = validateMemberData_(data, sheet, columns, rowNumber);
    record.UpdatedAt = new Date();
    writeRecord_(sheet, rowNumber, columns, record, false);
    return { success: true, message: "Data anggota berhasil diperbarui.", id: normalizedId };
  });
}

function deleteMember(id) {
  return mutationResponse_(() => {
    const normalizedId = String(id === undefined || id === null ? "" : id).trim();
    if (!normalizedId) throw new Error("ID anggota wajib diisi.");
    const sheet = getRequiredSheet_(CONFIG.SHEETS.MEMBERS);
    const columns = getMemberFieldColumns_(getHeaderMap_(sheet));
    const rowNumber = findUniqueRowById_(sheet, normalizedId, columns.ID);
    sheet.deleteRow(rowNumber);
    renumberRecords_(sheet, columns.ID, columns.No);
    return { success: true, message: "Data anggota berhasil dihapus." };
  });
}

function validateBandData_(data) {
  const record = validateRecord_(data, ["NamaBand", "Deskripsi", "Status"], ["NamaBand", "Status"]);
  if (record.Deskripsi.length > CONFIG.MAX_BAND_DESCRIPTION_LENGTH) {
    throw fieldValidationError_(
      "Deskripsi",
      "Deskripsi band maksimal " + CONFIG.MAX_BAND_DESCRIPTION_LENGTH + " karakter."
    );
  }
  validateEnumValue_(getRequiredSheet_(CONFIG.SHEETS.BANDS), "Status", record.Status, "status grup band");
  return record;
}

function createBand(data) {
  return mutationResponse_(() => {
    const sheet = getRequiredSheet_(CONFIG.SHEETS.BANDS);
    const columns = getBandFieldColumns_(getHeaderMap_(sheet));
    const record = validateBandData_(data);
    assertUniqueValue_(sheet, columns.NamaBand, record.NamaBand, null, "Nama band", true, "NamaBand");
    record.BandID = makeUniqueId_("BND", sheet, columns.BandID);
    record.CreatedAt = new Date();
    record.UpdatedAt = new Date();
    const rowNumber = findNextRecordAppendRow_(sheet, columns.BandID, columns.No);
    ensureEnumValidations_(sheet, ["Status"]);
    writeRecord_(sheet, rowNumber, columns, record, true);
    renumberRecords_(sheet, columns.BandID, columns.No);
    return { success: true, message: "Grup band berhasil ditambahkan.", id: record.BandID };
  });
}

function updateBand(id, data) {
  return mutationResponse_(() => {
    const normalizedId = String(id === undefined || id === null ? "" : id).trim();
    if (!normalizedId) throw new Error("BandID wajib diisi.");
    const sheet = getRequiredSheet_(CONFIG.SHEETS.BANDS);
    const columns = getBandFieldColumns_(getHeaderMap_(sheet));
    const rowNumber = findUniqueRowById_(sheet, normalizedId, columns.BandID);
    const record = validateBandData_(data);
    assertUniqueValue_(sheet, columns.NamaBand, record.NamaBand, rowNumber, "Nama band", true, "NamaBand");
    record.UpdatedAt = new Date();
    writeRecord_(sheet, rowNumber, columns, record, false);
    return { success: true, message: "Data grup band berhasil diperbarui.", id: normalizedId };
  });
}

function deleteBand(id) {
  return mutationResponse_(() => {
    const normalizedId = String(id === undefined || id === null ? "" : id).trim();
    if (!normalizedId) throw new Error("BandID wajib diisi.");
    const bandSheet = getRequiredSheet_(CONFIG.SHEETS.BANDS);
    const bandColumns = getBandFieldColumns_(getHeaderMap_(bandSheet));
    const rowNumber = findUniqueRowById_(bandSheet, normalizedId, bandColumns.BandID);
    const memberSheet = getRequiredSheet_(CONFIG.SHEETS.MEMBERS);
    const memberHeaders = getHeaderMap_(memberSheet);
    const memberBandColumn = memberHeaders["bandid"];
    if (memberBandColumn === undefined) {
      throw new Error("Kolom BandID tidak ditemukan pada sheet Anggota.");
    }
    const lastMemberRow = memberSheet.getLastRow();
    if (lastMemberRow >= 2) {
      const memberBandIds = memberSheet
        .getRange(2, memberBandColumn + 1, lastMemberRow - 1, 1)
        .getDisplayValues();
      const count = memberBandIds.filter((row) => String(row[0]).trim() === normalizedId).length;
      if (count) {
        throw new Error("Grup band masih memiliki " + count + " anggota. Pindahkan anggota ke band lain terlebih dahulu.");
      }
    }
    assertBandNotReferencedBySchedules_(normalizedId);
    assertBandNotReferencedByPerformances_(normalizedId);
    bandSheet.deleteRow(rowNumber);
    renumberRecords_(bandSheet, bandColumns.BandID, bandColumns.No);
    return { success: true, message: "Grup band berhasil dihapus." };
  });
}

/**
 * Fungsi pengujian koneksi database.
 */
function testDatabaseConnection() {
  const members = getMembers();
  const bands = getBands();
  Logger.log("Jumlah anggota: " + members.length);
  Logger.log("Jumlah grup band: " + bands.length);
  return "Koneksi database berhasil!";
}
