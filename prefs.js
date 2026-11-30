import Adw from 'gi://Adw';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

import {parseZoneTab, autoLabel, zoneChoices, NO_ZONE} from './lib/labels.js';

const ZONE_TAB = '/usr/share/zoneinfo/zone.tab';

function loadCountryMap() {
    try {
        const [, bytes] = GLib.file_get_contents(ZONE_TAB);
        return parseZoneTab(new TextDecoder().decode(bytes));
    } catch (e) {
        console.error(`jasgc: cannot read ${ZONE_TAB}: ${e.message}`);
        return new Map();
    }
}

export default class JasgcPrefs extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        window._settings = settings;
        const countryMap = loadCountryMap();
        const choices = zoneChoices(countryMap);

        const page = new Adw.PreferencesPage();
        const group = new Adw.PreferencesGroup({
            title: 'Extra timezones',
            description: 'Shown after local time in the top bar. Leave a label empty to use the automatic one.',
        });
        page.add(group);
        window.add(page);

        for (const n of [1, 2]) {
            const zoneKey = `zone-${n}`;
            const labelKey = `label-${n}`;

            const combo = new Adw.ComboRow({
                title: `Timezone ${n}`,
                model: Gtk.StringList.new(choices),
                enable_search: true,
                // Search needs an expression to read each item's text.
                expression: new Gtk.PropertyExpression(Gtk.StringObject, null, 'string'),
            });
            const entry = new Adw.EntryRow({show_apply_button: false});

            const updateEntryTitle = () => {
                const tzId = settings.get_string(zoneKey);
                const tz = tzId ? GLib.TimeZone.new_identifier(tzId) : null;
                entry.title = tz
                    ? `Label (auto: ${autoLabel(tzId, countryMap, GLib.DateTime.new_now(tz).get_timezone_abbreviation())})`
                    : 'Label';
                entry.sensitive = Boolean(tz);
            };

            const current = settings.get_string(zoneKey);
            const index = current ? choices.indexOf(current) : 0;
            combo.selected = index >= 0 ? index : 0;
            combo.connect('notify::selected', () => {
                const choice = choices[combo.selected];
                settings.set_string(zoneKey, choice === NO_ZONE ? '' : choice);
                updateEntryTitle();
            });

            entry.text = settings.get_string(labelKey);
            entry.connect('changed', () => settings.set_string(labelKey, entry.text));

            updateEntryTitle();
            group.add(combo);
            group.add(entry);
        }
    }
}
