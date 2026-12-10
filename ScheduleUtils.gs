function getScheduleExpectedHeaders_() {
  return [
    "JadwalID",
    "BandID",
    "Tanggal",
    "JamMulai",
    "JamSelesai",
    "Lokasi",
    "Status",
    "CreatedAt",
    "UpdatedAt"
  ];
}

function getScheduleSheet_() {
  const sheet = getDatabase_().getSheetByName(CONFIG.SHEETS.SCHEDULES);
  if (!sheet) {
    throw new Error(
      "Sheet JadwalLatihan belum tersedia. Jalankan setupJadwalLatihanSheet() satu kali dari Apps Script."
    );
  }
  return sheet;
}

function getScheduleFieldColumns_(sheet) {
  const headers = getHeaderMap_(sheet);
  const columns = {};
  getScheduleExpectedHeaders_().forEach((field) => {
    const index = headers[field.toLowerCase()];
    if (index === undefined) {
      throw new Error("Kolom " + field + " tidak ditemukan pada sheet JadwalLatihan.");
    }
    columns[field] = index;
  });
  return columns;
}

function isValidScheduleDate_(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.getUTCFullYear() === Number(match[1]) &&
    date.getUTCMonth() === Number(match[2]) - 1 &&
    date.getUTCDate() === Number(match[3]);
}

function parseScheduleTime_(value) {
  const match = String(value || "").match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function scheduleIntervalsOverlap_(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

function scheduleDateToSheetValue_(value) {
  const parts = value.split("-").map(Number);
  return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0));
}

function scheduleTimeToSheetValue_(value) {
  return parseScheduleTime_(value) / (24 * 60);
}

function validateScheduleBand_(bandId) {
  const bandSheet = getRequiredSheet_(CONFIG.SHEETS.BANDS);
  const bandColumns = getBandFieldColumns_(getHeaderMap_(bandSheet));
  try {
    findUniqueRowById_(bandSheet, bandId, bandColumns.BandID);
  } catch (error) {
    if (error.message.indexOf("tidak ditemukan") !== -1) {
      throw fieldValidationError_("BandID", "Band yang dipilih tidak tersedia.");
    }
    throw error;
  }
}

function validateScheduleStatus_(status) {
  const statuses = CONFIG.ENUMS.SCHEDULE_STATUSES;
  if (!statuses || statuses.indexOf(status) === -1) {
    throw fieldValidationError_("Status", "Status jadwal harus dipilih dari opsi yang tersedia.");
  }
}

function toTitleCase_(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\S+/g, (word) => word.charAt(0).toUpperCase() + word.slice(1));
}

function validateScheduleData_(data, isNew) {
  const record = validateRecord_(
    data,
    ["BandID", "Tanggal", "JamMulai", "JamSelesai", "Lokasi", "Status"],
    isNew
      ? ["BandID", "Tanggal", "JamMulai", "JamSelesai", "Lokasi"]
      : ["BandID", "Tanggal", "JamMulai", "JamSelesai", "Lokasi", "Status"]
  );

  if (!isValidScheduleDate_(record.Tanggal)) {
    throw fieldValidationError_("Tanggal", "Tanggal jadwal harus berupa tanggal yang valid.");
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

  record.Lokasi = record.Lokasi === "Kandang"
    ? "Kandang"
    : toTitleCase_(record.Lokasi);
  if (!record.Lokasi) {
    throw fieldValidationError_("Lokasi", "Lokasi wajib diisi.");
  }
  validateScheduleBand_(record.BandID);
  if (isNew) record.Status = "Terjadwal";
  else validateScheduleStatus_(record.Status);
  return record;
}

function assertNoScheduleConflict_(sheet, columns, record, ignoredId) {
  if (record.Status === "Dibatalkan") return;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  const rows = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getDisplayValues();
  const newStart = parseScheduleTime_(record.JamMulai);
  const newEnd = parseScheduleTime_(record.JamSelesai);
  rows.forEach((row) => {
    const existingId = String(row[columns.JadwalID] || "").trim();
    if (!existingId || existingId === ignoredId) return;
    if (String(row[columns.Status] || "").trim() === "Dibatalkan") return;
    if (String(row[columns.BandID] || "").trim() !== record.BandID) return;
    if (String(row[columns.Tanggal] || "").trim() !== record.Tanggal) return;

    const existingStart = parseScheduleTime_(row[columns.JamMulai]);
    const existingEnd = parseScheduleTime_(row[columns.JamSelesai]);
    if (existingStart === null || existingEnd === null) {
      throw new Error(
        "Jadwal " + existingId + " memiliki waktu yang tidak valid. Periksa data pada sheet JadwalLatihan."
      );
    }
    if (scheduleIntervalsOverlap_(newStart, newEnd, existingStart, existingEnd)) {
      throw fieldValidationError_(
        "JamMulai",
        "Jadwal bertabrakan dengan sesi lain untuk band dan tanggal yang sama."
      );
    }
  });
}

function assertBandNotReferencedBySchedules_(bandId) {
  const sheet = getDatabase_().getSheetByName(CONFIG.SHEETS.SCHEDULES);
  if (!sheet) return;
  const columns = getScheduleFieldColumns_(sheet);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;
  const bandIds = sheet
    .getRange(2, columns.BandID + 1, lastRow - 1, 1)
    .getDisplayValues();
  const count = bandIds.filter((row) => String(row[0]).trim() === bandId).length;
  if (count) {
    throw new Error(
      "Grup band masih digunakan oleh " + count + " jadwal latihan. Hapus atau pindahkan jadwal terlebih dahulu."
    );
  }
}
