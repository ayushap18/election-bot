function compactDateTime(date, hour = 9) {
  if (!date) return null;
  const clean = String(date).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return null;
  const [year, month, day] = clean.split('-');
  const start = `${year}${month}${day}T${String(hour).padStart(2, '0')}0000`;
  const end = `${year}${month}${day}T${String(hour + 1).padStart(2, '0')}0000`;
  return `${start}/${end}`;
}

export function buildGoogleCalendarLink({ title, details, date, hour = 9 }) {
  const dates = compactDateTime(date, hour);
  if (!dates) return null;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    details,
    dates
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildDefaultCalendarLinks(electionDate) {
  const date = String(electionDate || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  return [
    {
      label: 'Verify registration and polling place',
      date,
      url: buildGoogleCalendarLink({
        title: 'Election prep: verify registration and polling place',
        details:
          'Use official election authority resources to confirm voter list status, polling place, ID/documents, and poll hours.',
        date,
        hour: 9
      })
    },
    {
      label: 'Voting day reminder',
      date,
      url: buildGoogleCalendarLink({
        title: 'Voting day reminder',
        details:
          'Carry accepted documents, arrive during official poll hours, and ask polling officials for procedural help if needed.',
        date,
        hour: 8
      })
    }
  ];
}
