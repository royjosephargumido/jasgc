import GLib from 'gi://GLib';

export const DATE_FORMAT = '%a %b %-d';
export const TIME_FORMAT_12H = '%-l∶%M %p';
export const TIME_FORMAT_24H = '%H∶%M';
export const DATE_TIME_SEPARATOR = ' ';
export const ZONE_SEPARATOR = '  ·  ';

function ymd(dt) {
    return dt.get_ymd().join('-');
}

/**
 * @param {GLib.DateTime} nowUtc current instant
 * @param {GLib.TimeZone} localTz local timezone (rendered first, unlabelled)
 * @param {{tzId: string, label: string}[]} zones extra zones; blank/invalid ids skipped
 * @param {boolean} use24h
 * @returns {string}
 */
export function renderClock(nowUtc, localTz, zones, use24h) {
    const entries = [{label: '', dt: nowUtc.to_timezone(localTz)}];
    for (const {tzId, label} of zones) {
        if (!tzId)
            continue;
        const tz = GLib.TimeZone.new_identifier(tzId);
        if (!tz)
            continue;
        entries.push({label, dt: nowUtc.to_timezone(tz)});
    }

    const sameDate = entries.every(e => ymd(e.dt) === ymd(entries[0].dt));
    const timeFormat = use24h ? TIME_FORMAT_24H : TIME_FORMAT_12H;

    return entries.map(({label, dt}, i) => {
        const showDate = i === 0 || !sameDate;
        const time = dt.format(timeFormat);
        const text = showDate ? `${dt.format(DATE_FORMAT)}${DATE_TIME_SEPARATOR}${time}` : time;
        return label ? `${label} ${text}` : text;
    }).join(ZONE_SEPARATOR);
}
