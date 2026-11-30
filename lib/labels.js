// Pure label logic: GLib-free, Shell-free, unit-testable with plain gjs.

// Countries genuinely split across several offsets: these get a city code.
const MULTI_ZONE_COUNTRIES = new Set(['US', 'CA', 'MX', 'BR', 'RU', 'AU', 'ID', 'KZ', 'MN', 'CD', 'CL']);

const COUNTRY_ALIASES = {GB: 'UK'};

// IATA-style city codes keyed by IANA zone id.
const CITY_CODES = {
    'America/New_York': 'NYC', 'America/Chicago': 'CHI', 'America/Denver': 'DEN',
    'America/Phoenix': 'PHX', 'America/Los_Angeles': 'LAX', 'America/Anchorage': 'ANC',
    'Pacific/Honolulu': 'HNL', 'America/Detroit': 'DTT', 'America/Indiana/Indianapolis': 'IND',
    'America/Toronto': 'YTO', 'America/Vancouver': 'YVR', 'America/Edmonton': 'YEG',
    'America/Winnipeg': 'YWG', 'America/Halifax': 'YHZ', 'America/St_Johns': 'YYT',
    'America/Regina': 'YQR', 'America/Mexico_City': 'MEX', 'America/Cancun': 'CUN',
    'America/Tijuana': 'TIJ', 'America/Monterrey': 'MTY', 'America/Sao_Paulo': 'SAO',
    'America/Manaus': 'MAO', 'America/Fortaleza': 'FOR', 'America/Recife': 'REC',
    'America/Noronha': 'FEN', 'America/Santiago': 'SCL', 'Pacific/Easter': 'IPC',
    'America/Punta_Arenas': 'PUQ', 'Europe/Moscow': 'MOW', 'Europe/Kaliningrad': 'KGD',
    'Europe/Samara': 'KUF', 'Asia/Yekaterinburg': 'SVX', 'Asia/Omsk': 'OMS',
    'Asia/Novosibirsk': 'OVB', 'Asia/Krasnoyarsk': 'KJA', 'Asia/Irkutsk': 'IKT',
    'Asia/Yakutsk': 'YKS', 'Asia/Vladivostok': 'VVO', 'Asia/Magadan': 'GDX',
    'Asia/Kamchatka': 'PKC', 'Australia/Sydney': 'SYD', 'Australia/Melbourne': 'MEL',
    'Australia/Brisbane': 'BNE', 'Australia/Perth': 'PER', 'Australia/Adelaide': 'ADL',
    'Australia/Darwin': 'DRW', 'Australia/Hobart': 'HBA', 'Asia/Jakarta': 'JKT',
    'Asia/Makassar': 'UPG', 'Asia/Jayapura': 'DJJ', 'Asia/Almaty': 'ALA',
    'Asia/Aqtobe': 'AKX', 'Asia/Ulaanbaatar': 'ULN', 'Asia/Hovd': 'HVD',
    'Africa/Kinshasa': 'FIH', 'Africa/Lubumbashi': 'FBM', 'Pacific/Auckland': 'AKL',
    'Europe/London': 'LON',
};

export function parseZoneTab(text) {
    const map = new Map();
    for (const line of text.split('\n')) {
        if (!line || line.startsWith('#'))
            continue;
        const [code, , tzId] = line.split('\t');
        if (code && tzId)
            map.set(tzId, code);
    }
    return map;
}

export function autoLabel(tzId, countryMap, abbreviation) {
    const country = countryMap.get(tzId);
    if (!country)
        return abbreviation;
    if (!MULTI_ZONE_COUNTRIES.has(country))
        return COUNTRY_ALIASES[country] ?? country;
    if (CITY_CODES[tzId])
        return CITY_CODES[tzId];
    const city = tzId.split('/').pop().replace(/_/g, '');
    return city.slice(0, 3).toUpperCase();
}

export function resolveLabel(override, tzId, countryMap, abbreviation) {
    const trimmed = (override ?? '').trim();
    return trimmed || autoLabel(tzId, countryMap, abbreviation);
}

export const NO_ZONE = 'None';

// Picker entries: 'None' (unused slot), 'UTC', then every zone.tab id sorted.
export function zoneChoices(countryMap) {
    return [NO_ZONE, 'UTC', ...[...countryMap.keys()].sort()];
}
