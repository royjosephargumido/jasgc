import {test, assertEqual} from './harness.js';
import {parseZoneTab, autoLabel, resolveLabel, zoneChoices} from '../../lib/labels.js';

const FIXTURE = `# comment line
NZ\t-3652+17446\tPacific/Auckland\tNew Zealand (most areas)
NZ\t-4357-17633\tPacific/Chatham\tChatham Islands
GB\t+513030-0000731\tEurope/London
US\t+404251-0740023\tAmerica/New_York\tEastern (most areas)
US\t+433649-1161209\tAmerica/Boise\tMountain - ID (south); OR (east)
AU\t-3352+15113\tAustralia/Sydney\tNew South Wales (most areas)
PH\t+1435+12100\tAsia/Manila
NP\t+2743+08519\tAsia/Kathmandu
`;
const map = parseZoneTab(FIXTURE);

test('parseZoneTab maps tz ids to country codes', () => {
    assertEqual(map.get('Pacific/Auckland'), 'NZ');
    assertEqual(map.get('Asia/Manila'), 'PH');
    assertEqual(map.size, 8);
});
test('single-zone country gets country code (NZ despite Chatham)', () => {
    assertEqual(autoLabel('Pacific/Auckland', map, 'NZDT'), 'NZ');
    assertEqual(autoLabel('Pacific/Chatham', map, '+1345'), 'NZ');
});
test('GB is displayed as UK', () => {
    assertEqual(autoLabel('Europe/London', map, 'GMT'), 'UK');
});
test('multi-zone country gets city code from table', () => {
    assertEqual(autoLabel('America/New_York', map, 'EST'), 'NYC');
    assertEqual(autoLabel('Australia/Sydney', map, 'AEDT'), 'SYD');
});
test('multi-zone city not in table falls back to first 3 letters', () => {
    assertEqual(autoLabel('America/Boise', map, 'MST'), 'BOI');
});
test('fallback strips underscores', () => {
    const m = parseZoneTab('US\t+0\tAmerica/North_Dakota/New_Salem\n');
    assertEqual(autoLabel('America/North_Dakota/New_Salem', m, 'CST'), 'NEW');
});
test('zone without a country uses abbreviation', () => {
    assertEqual(autoLabel('Etc/UTC', map, 'UTC'), 'UTC');
});
test('whitespace-only override falls back to auto label', () => {
    assertEqual(resolveLabel('  ', 'Europe/London', map, 'GMT'), 'UK');
});
test('override is trimmed and wins', () => {
    assertEqual(resolveLabel(' Home ', 'Europe/London', map, 'GMT'), 'Home');
});
test('zoneChoices lists None, UTC, then sorted zone ids', () => {
    const choices = zoneChoices(map);
    assertEqual(choices[0], 'None');
    assertEqual(choices[1], 'UTC');
    assertEqual(choices[2], 'America/Boise');
    assertEqual(choices[choices.length - 1], 'Pacific/Chatham');
    assertEqual(choices.length, 10);
});
