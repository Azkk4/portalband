function getPerformanceExpectedHeaders_() {
  return [
    "PenampilanID",
    "NamaAcara",
    "BandID",
    "TanggalMulai",
    "TanggalSelesai",
    "JamMulai",
    "JamSelesai",
    "Lokasi",
    "Status",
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
      throw new Error(
        "Kolom wajib tidak ditemukan pada sheet JadwalPenampilan: " + field +
        (field === "TanggalMulai" || field === "TanggalSelesai"
          ? ". Jalankan migrateJadwalPenampilanDateRange() secara manual terlebih dahulu."
          : "")
      );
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
    ["TanggalMulai", "TanggalSelesai"].forEach((field) => {
      sheet.getRange(2, columns[field] + 1, rowCount, 1).setNumberFormat("yyyy-mm-dd");
    });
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

function migrateJadwalPenampilanDateRange() {
  return mutationResponse_(() => {
    const sheet = getPerformanceSheet_();
    const headers = getHeaderMap_(sheet);
    const oldDateColumn = headers.tanggal;
    if (oldDateColumn === undefined &&
        headers.tanggalmulai !== undefined && headers.tanggalselesai !== undefined) {
      return { success: true, message: "Skema rentang tanggal sudah tersedia." };
    }
    if (oldDateColumn === undefined) {
      throw new Error("Kolom Tanggal lama tidak ditemukan; migrasi rentang tanggal tidak dapat dilanjutkan.");
    }
    if (headers.penampilanid === undefined) {
      throw new Error("Kolom PenampilanID tidak ditemukan pada sheet JadwalPenampilan.");
    }

    const lastRow = sheet.getLastRow();
    const rows = lastRow >= 2
      ? sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues()
      : [];
    const displayRows = lastRow >= 2
      ? sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getDisplayValues()
      : [];
    const formulas = lastRow >= 2
      ? sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getFormulas()
      : [];
    const invalidRows = [];
    rows.forEach((row, index) => {
      if (!String(displayRows[index][headers.penampilanid] || "").trim()) return;
      const oldDate = normalizePerformanceDate_(row[oldDateColumn]);
      const hasMissingRangeDate =
        headers.tanggalmulai === undefined ||
        headers.tanggalselesai === undefined ||
        (!String(row[headers.tanggalmulai] || "").trim() && !formulas[index][headers.tanggalmulai]) ||
        (!String(row[headers.tanggalselesai] || "").trim() && !formulas[index][headers.tanggalselesai]);
      if (hasMissingRangeDate && String(displayRows[index][oldDateColumn] || "").trim() && !oldDate) {
        invalidRows.push(index + 2);
      }
    });
    if (invalidRows.length) {
      throw new Error("Tanggal lama tidak valid pada baris: " + invalidRows.join(", ") + ". Tidak ada data yang diubah.");
    }

    let lastColumn = sheet.getLastColumn();
    ["TanggalMulai", "TanggalSelesai"].forEach((field) => {
      if (headers[field.toLowerCase()] === undefined) {
        lastColumn += 1;
        sheet.getRange(1, lastColumn).setValue(field);
      }
    });

    const migratedHeaders = getHeaderMap_(sheet);
    if (migratedHeaders.status !== undefined) {
      const statusRule = SpreadsheetApp.newDataValidation()
        .requireValueInList(CONFIG.ENUMS.PERFORMANCE_STATUSES, true)
        .setAllowInvalid(false)
        .setHelpText("Pilih status penampilan dari daftar.")
        .build();
      sheet.getRange(2, migratedHeaders.status + 1, Math.max(sheet.getMaxRows() - 1, 1), 1)
        .setDataValidation(statusRule);
    }
    const rowCount = Math.max(lastRow - 1, 0);
    if (rowCount) {
      const values = sheet.getRange(2, 1, rowCount, sheet.getLastColumn()).getValues();
      const displays = sheet.getRange(2, 1, rowCount, sheet.getLastColumn()).getDisplayValues();
      const currentFormulas = sheet.getRange(2, 1, rowCount, sheet.getLastColumn()).getFormulas();
      let migratedCount = 0;
      values.forEach((row, index) => {
        const hasId = String(displays[index][migratedHeaders.penampilanid] || "").trim();
        if (!hasId) return;
        const oldDate = normalizePerformanceDate_(row[oldDateColumn]);
        if (!oldDate) return;
        ["tanggalmulai", "tanggalselesai"].forEach((header) => {
          const column = migratedHeaders[header];
          if (String(row[column] || "").trim() || currentFormulas[index][column]) return;
          sheet.getRange(index + 2, column + 1)
            .setValue(scheduleDateToSheetValue_(oldDate))
            .setNumberFormat("yyyy-mm-dd");
          migratedCount += 1;
        });
      });
      return {
        success: true,
        message: "Rentang tanggal berhasil ditambahkan untuk " + migratedCount +
          " sel. Kolom Tanggal lama tetap dipertahankan."
      };
    }
    return {
      success: true,
      message: "Rentang tanggal berhasil ditambahkan. Kolom Tanggal lama tetap dipertahankan."
    };
  });
}

function normalizePerformanceDate_(value) {
  if (value instanceof Date && !isNaN(value.getTime())) {
    return Utilities.formatDate(
      value,
      getDatabase_().getSpreadsheetTimeZone(),
      "yyyy-MM-dd"
    );
  }
  const date = String(value || "").trim();
  return isValidScheduleDate_(date) ? date : "";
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
    "TanggalMulai",
    "TanggalSelesai",
    "JamMulai",
    "JamSelesai",
    "Lokasi",
    "Status"
  ];
  const required = [
    "NamaAcara",
    "BandID",
    "TanggalMulai",
    "TanggalSelesai",
    "JamMulai",
    "JamSelesai",
    "Lokasi"
  ];
  if (!isNew) required.push("Status");
  const record = validateRecord_(data, fields, required);
  record.BandID = record.BandID.trim();
  record.Status = String(record.Status || "").trim();

  if (!isValidScheduleDate_(record.TanggalMulai)) {
    throw fieldValidationError_("TanggalMulai", "Tanggal mulai harus berupa tanggal yang valid.");
  }
  if (!isValidScheduleDate_(record.TanggalSelesai)) {
    throw fieldValidationError_("TanggalSelesai", "Tanggal selesai harus berupa tanggal yang valid.");
  }
  if (record.TanggalSelesai < record.TanggalMulai) {
    throw fieldValidationError_("TanggalSelesai", "Tanggal selesai tidak boleh lebih awal daripada tanggal mulai.");
  }
  const start = parseScheduleTime_(record.JamMulai);
  const end = parseScheduleTime_(record.JamSelesai);
  if (start === null) {
    throw fieldValidationError_("JamMulai", "Jam mulai harus menggunakan format HH:mm yang valid.");
  }
  if (end === null) {
    throw fieldValidationError_("JamSelesai", "Jam selesai harus menggunakan format HH:mm yang valid.");
  }
  if (record.TanggalMulai === record.TanggalSelesai && end <= start) {
    throw fieldValidationError_("JamSelesai", "Jam selesai harus lebih besar dari jam mulai.");
  }

  validateScheduleBand_(record.BandID);
  if (isNew) {
    record.Status = "Persiapan";
  } else if (CONFIG.ENUMS.PERFORMANCE_STATUSES.indexOf(record.Status) === -1) {
    throw fieldValidationError_("Status", "Status penampilan harus dipilih dari opsi yang tersedia.");
  }
  return {
    record: record,
    posterUpload: validatePerformancePosterUpload_(data.posterUpload)
  };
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
    if (field === "TanggalMulai" || field === "TanggalSelesai") {
      row[columns[field]] = scheduleDateToSheetValue_(record[field]);
    }
    else if (field === "JamMulai" || field === "JamSelesai") {
      row[columns[field]] = scheduleTimeToSheetValue_(record[field]);
    } else row[columns[field]] = record[field];
  });

  sheet.getRange(rowNumber, columns.PenampilanID + 1).setNumberFormat("@");
  sheet.getRange(rowNumber, columns.BandID + 1).setNumberFormat("@");
  ["TanggalMulai", "TanggalSelesai"].forEach((field) => {
    sheet.getRange(rowNumber, columns[field] + 1).setNumberFormat("yyyy-mm-dd");
  });
  sheet.getRange(rowNumber, columns.JamMulai + 1).setNumberFormat("HH:mm");
  sheet.getRange(rowNumber, columns.JamSelesai + 1).setNumberFormat("HH:mm");
  ["CreatedAt", "UpdatedAt"].forEach((field) => {
    sheet.getRange(rowNumber, columns[field] + 1).setNumberFormat("yyyy-mm-dd HH:mm:ss");
  });
  sheet.getRange(rowNumber, 1, 1, width).setValues([row]);
}

function validatePerformancePosterUpload_(upload) {
  if (upload === undefined || upload === null || upload === "") return null;
  if (!upload || typeof upload !== "object" || Array.isArray(upload)) {
    throw fieldValidationError_("Poster", "Data poster tidak valid.");
  }
  const originalName = String(upload.name || "").trim();
  const originalType = String(upload.type || "").trim().toLowerCase();
  const originalSize = Number(upload.size);
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  const extension = originalName.match(/\.([a-z0-9]+)$/i);
  const extensionType = extension && ({
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp"
  })[extension[1].toLowerCase()];
  if (!extensionType || allowedTypes.indexOf(originalType) === -1 || extensionType !== originalType) {
    throw fieldValidationError_("Poster", "Poster harus berupa JPG, JPEG, PNG, atau WEBP.");
  }
  if (!isFinite(originalSize) || originalSize <= 0 ||
      originalSize > CONFIG.MAX_PERFORMANCE_POSTER_BYTES) {
    throw fieldValidationError_("Poster", "Ukuran file poster melebihi batas 5 MB.");
  }

  const match = String(upload.dataUrl || "").match(
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/
  );
  if (!match) throw fieldValidationError_("Poster", "Hasil crop poster tidak valid.");
  if (match[2].length > Math.ceil(CONFIG.MAX_PERFORMANCE_POSTER_OUTPUT_BYTES * 4 / 3) + 4) {
    throw fieldValidationError_("Poster", "Ukuran hasil crop poster melebihi batas 2 MB.");
  }
  const mimeType = match[1].toLowerCase();
  let bytes;
  try {
    bytes = Utilities.base64Decode(match[2]);
  } catch (error) {
    throw fieldValidationError_("Poster", "Data gambar poster tidak dapat dibaca.");
  }
  if (!bytes.length || bytes.length > CONFIG.MAX_PERFORMANCE_POSTER_OUTPUT_BYTES) {
    throw fieldValidationError_("Poster", "Ukuran hasil crop poster melebihi batas 2 MB.");
  }

  const byteAt = (index) => bytes[index] < 0 ? bytes[index] + 256 : bytes[index];
  const signatureMatches = mimeType === "image/jpeg"
    ? byteAt(0) === 0xff && byteAt(1) === 0xd8 && byteAt(2) === 0xff
    : mimeType === "image/png"
      ? byteAt(0) === 0x89 && byteAt(1) === 0x50 && byteAt(2) === 0x4e && byteAt(3) === 0x47
      : String.fromCharCode.apply(null, bytes.slice(0, 4)) === "RIFF" &&
        String.fromCharCode.apply(null, bytes.slice(8, 12)) === "WEBP";
  if (!signatureMatches) {
    throw fieldValidationError_("Poster", "Format isi file poster tidak cocok dengan tipe gambarnya.");
  }
  return {
    name: originalName,
    mimeType: mimeType,
    bytes: bytes
  };
}

function savePerformancePoster_(upload, eventName) {
  if (!upload) return "";
  const folderId = String(CONFIG.POSTER_FOLDER_ID || "").trim();
  if (!folderId) {
    throw fieldValidationError_("Poster", "Isi POSTER_FOLDER_ID pada Config.gs sebelum mengunggah poster.");
  }
  const safeName = String(eventName || "Penampilan")
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9_-]+/gi, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60) || "Penampilan";
  const extension = upload.mimeType === "image/jpeg" ? "jpg" :
    (upload.mimeType === "image/png" ? "png" : "webp");
  const blob = Utilities.newBlob(
    upload.bytes,
    upload.mimeType,
    "PortalBand_" + safeName + "_" + Date.now() + "." + extension
  );
  return DriveApp.getFolderById(folderId).createFile(blob).getId();
}

function getPerformancePosterData(fileId) {
  const normalizedId = String(fileId || "").trim();
  if (!normalizedId) throw new Error("File ID poster wajib diisi.");
  const folderId = String(CONFIG.POSTER_FOLDER_ID || "").trim();
  if (!folderId) throw new Error("POSTER_FOLDER_ID belum diisi pada Config.gs.");
  const file = DriveApp.getFileById(normalizedId);
  const parents = file.getParents();
  let belongsToPosterFolder = false;
  while (parents.hasNext()) {
    if (parents.next().getId() === folderId) belongsToPosterFolder = true;
  }
  if (!belongsToPosterFolder) throw new Error("Poster tidak ditemukan pada folder PortalBand.");
  const blob = file.getBlob();
  const mimeType = String(blob.getContentType() || "").toLowerCase();
  if (["image/jpeg", "image/png", "image/webp"].indexOf(mimeType) === -1) {
    throw new Error("File poster bukan JPG, PNG, atau WEBP.");
  }
  if (file.getSize() > CONFIG.MAX_PERFORMANCE_POSTER_OUTPUT_BYTES) {
    throw new Error("Ukuran file poster melebihi batas tampilan.");
  }
  return {
    mimeType: mimeType,
    data: Utilities.base64Encode(blob.getBytes())
  };
}

function assertBandNotReferencedByPerformances_(bandId) {
  const sheet = getDatabase_().getSheetByName(CONFIG.SHEETS.PERFORMANCES);
  if (!sheet) return;
  const headers = getHeaderMap_(sheet);
  const bandColumn = headers.bandid;
  if (bandColumn === undefined) {
    throw new Error("Kolom BandID tidak ditemukan pada sheet JadwalPenampilan.");
  }
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;
  const bandIds = sheet.getRange(2, bandColumn + 1, lastRow - 1, 1).getDisplayValues();
  const count = bandIds.filter((row) => String(row[0]).trim() === bandId).length;
  if (count) {
    throw new Error(
      "Grup band masih digunakan oleh " + count +
      " jadwal penampilan. Batalkan atau pindahkan penampilan terlebih dahulu."
    );
  }
}

function createPerformance(data) {
  return mutationResponse_(() => {
    const sheet = getPerformanceSheet_();
    const columns = getPerformanceFieldColumns_(sheet);
    const validated = validatePerformanceData_(data, true);
    const record = validated.record;
    record.PosterURL = savePerformancePoster_(validated.posterUpload, record.NamaAcara);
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
    const validated = validatePerformanceData_(data, false);
    const record = validated.record;
    record.PosterURL = validated.posterUpload
      ? savePerformancePoster_(validated.posterUpload, record.NamaAcara)
      : sheet.getRange(rowNumber, columns.PosterURL + 1).getDisplayValue();
    record.UpdatedAt = new Date();
    writePerformanceRecord_(sheet, rowNumber, columns, record, false);
    return { success: true, message: "Penampilan berhasil diperbarui.", id: normalizedId };
  });
}

function cancelPerformance(id) {
  return mutationResponse_(() => {
    const normalizedId = String(id === undefined || id === null ? "" : id).trim();
    if (!normalizedId) throw new Error("PenampilanID wajib diisi.");
    const sheet = getPerformanceSheet_();
    const columns = getPerformanceFieldColumns_(sheet);
    const rowNumber = findUniqueRowById_(sheet, normalizedId, columns.PenampilanID);
    const status = sheet.getRange(rowNumber, columns.Status + 1).getDisplayValue();
    if (status === "Dibatalkan") {
      return { success: true, message: "Penampilan sudah dibatalkan.", id: normalizedId };
    }
    if (status === "Selesai") {
      throw new Error("Penampilan yang sudah selesai tidak dapat dibatalkan.");
    }
    sheet.getRange(rowNumber, columns.Status + 1).setValue("Dibatalkan");
    sheet.getRange(rowNumber, columns.UpdatedAt + 1).setValue(new Date())
      .setNumberFormat("yyyy-mm-dd HH:mm:ss");
    return { success: true, message: "Penampilan berhasil dibatalkan.", id: normalizedId };
  });
}
