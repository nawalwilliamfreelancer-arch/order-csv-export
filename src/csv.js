export function cell(value) {
  if (value === null || value === undefined) return '';
  const s = String(value);
  // Stop spreadsheet formula injection from customer-entered fields.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(columns, rows) {
  const lines = [columns.map(cell).join(',')];
  for (const row of rows) {
    lines.push(columns.map((c) => cell(row[c])).join(','));
  }
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}
