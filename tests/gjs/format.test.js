import GLib from 'gi://GLib';
import {test, assertEqual} from './harness.js';
import {renderClock} from '../../lib/format.js';

const MANILA = GLib.TimeZone.new_identifier('Asia/Manila');
const utc = (h, m) => GLib.DateTime.new_utc(2026, 11, 30, h, m, 0);
const UK = {tzId: 'Europe/London', label: 'UK'};
const NZ = {tzId: 'Pacific/Auckland', label: 'NZ'};
const NP = {tzId: 'Asia/Kathmandu', label: 'NP'};
const S = ' ', R = '∶';

test('same date: only local shows the date (12h)', () => {
    assertEqual(renderClock(utc(5, 47), MANILA, [UK], false),
        `Mon Nov 30${S}1${R}47 PM  ·  UK 5${R}47 AM`);
});
test('same date with three zones', () => {
    assertEqual(renderClock(utc(5, 47), MANILA, [NZ, UK], false),
        `Mon Nov 30${S}1${R}47 PM  ·  NZ 6${R}47 PM  ·  UK 5${R}47 AM`);
});
test('dates differ: every zone shows its own date', () => {
    assertEqual(renderClock(utc(12, 0), MANILA, [NZ, UK], false),
        `Mon Nov 30${S}8${R}00 PM  ·  NZ Tue Dec 1${S}1${R}00 AM  ·  UK Mon Nov 30${S}12${R}00 PM`);
});
test('24h format', () => {
    assertEqual(renderClock(utc(5, 47), MANILA, [UK], true),
        `Mon Nov 30${S}13${R}47  ·  UK 05${R}47`);
});
test('blank zone slot is skipped without dangling separator', () => {
    assertEqual(renderClock(utc(5, 47), MANILA, [{tzId: '', label: ''}, UK], false),
        `Mon Nov 30${S}1${R}47 PM  ·  UK 5${R}47 AM`);
});
test('invalid tz id is skipped', () => {
    assertEqual(renderClock(utc(5, 47), MANILA, [{tzId: 'Not/AZone', label: 'XX'}, UK], false),
        `Mon Nov 30${S}1${R}47 PM  ·  UK 5${R}47 AM`);
});
test('no extra zones renders local only', () => {
    assertEqual(renderClock(utc(5, 47), MANILA, [], false), `Mon Nov 30${S}1${R}47 PM`);
});
test('45-minute offset just past midnight shares local date', () => {
    assertEqual(renderClock(utc(18, 20), MANILA, [NP], false),
        `Tue Dec 1${S}2${R}20 AM  ·  NP 12${R}05 AM`);
});
test('45-minute offset just before midnight differs from local date', () => {
    assertEqual(renderClock(utc(18, 10), MANILA, [NP], false),
        `Tue Dec 1${S}2${R}10 AM  ·  NP Mon Nov 30${S}11${R}55 PM`);
});
