export function calendarEvent(place, best, duration, now = Date.now()) {
  const stamp = epoch => new Date(epoch * 1000).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const clean = v => String(v).replace(/\\/g, '\\\\').replace(/[\r\n]/g, ' ').replace(/[,;]/g, ' ');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Outside//Weather Planner//EN','BEGIN:VEVENT',
    'UID:' + best.epoch + '-' + clean(place.id) + '@outside-weather',
    'DTSTAMP:' + stamp(now/1000), 'DTSTART:' + stamp(best.epoch),
    'DTEND:' + stamp(best.epoch+duration*3600),
    'SUMMARY:' + clean('Time outside in ' + place.name),
    'DESCRIPTION:Forecast-based plan. Recheck weather and local warnings before leaving.',
    'END:VEVENT','END:VCALENDAR'].join('\r\n') + '\r\n';
}