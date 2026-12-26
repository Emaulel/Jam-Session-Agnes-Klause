export const WEEKDAYS = [
  'Sonntag',
  'Montag',
  'Dienstag',
  'Mittwoch',
  'Donnerstag',
  'Freitag',
  'Samstag'
];

export function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

export function weekdayForIso(value) {
  if (!isValidIsoDate(value)) return '';
  const [year, month, day] = value.split('-').map(Number);
  return WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

export function formatGermanDate(value) {
  const [year, month, day] = value.split('-');
  return `${day}.${month}.${year}`;
}

export function normalizeEvents(events) {
  if (!Array.isArray(events)) {
    throw new Error('Termine müssen als Liste vorliegen.');
  }
  return events.map((event, index) => {
    const row = index + 1;
    const date = String(event && event.date != null ? event.date : '').trim();
    const weekday = String(event && event.weekday != null ? event.weekday : '').trim();
    const time = String(event && event.time != null ? event.time : '').trim();

    if (!isValidIsoDate(date)) {
      throw new Error(`Termin ${row}: Bitte ein gültiges Datum angeben.`);
    }
    if (!weekday) {
      throw new Error(`Termin ${row}: Bitte einen Wochentag angeben.`);
    }
    if (!time) {
      throw new Error(`Termin ${row}: Bitte eine Uhrzeit angeben.`);
    }
    if (weekday.length > 60) {
      throw new Error(`Termin ${row}: Der Wochentag ist zu lang.`);
    }
    if (time.length > 60) {
      throw new Error(`Termin ${row}: Die Uhrzeit ist zu lang.`);
    }
    return { date, weekday, time };
  });
}
