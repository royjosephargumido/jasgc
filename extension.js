import Clutter from 'gi://Clutter';
import GLib from 'gi://GLib';
import GnomeDesktop from 'gi://GnomeDesktop';
import Gio from 'gi://Gio';
import St from 'gi://St';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

import {parseZoneTab, resolveLabel} from './lib/labels.js';
import {renderClock} from './lib/format.js';

const ZONE_TAB = '/usr/share/zoneinfo/zone.tab';
const SLOTS = [1, 2];

function loadCountryMap() {
    try {
        const [, bytes] = GLib.file_get_contents(ZONE_TAB);
        return parseZoneTab(new TextDecoder().decode(bytes));
    } catch (e) {
        console.error(`jasgc: cannot read ${ZONE_TAB}: ${e.message}`);
        return new Map();
    }
}

export default class JasgcExtension extends Extension {
    enable() {
        this._countryMap = loadCountryMap();
        this._settings = this.getSettings();
        this._interfaceSettings = new Gio.Settings({schema_id: 'org.gnome.desktop.interface'});

        this._dateMenu = Main.panel.statusArea.dateMenu;
        const original = this._dateMenu._clockDisplay;
        this._label = new St.Label({style_class: 'clock', y_align: Clutter.ActorAlign.CENTER});
        this._label.clutter_text.y_align = Clutter.ActorAlign.CENTER;
        original.get_parent().insert_child_above(this._label, original);
        original.hide();
        this._dateMenu.label_actor = this._label;

        this._wallClock = new GnomeDesktop.WallClock();
        this._wallClockId = this._wallClock.connect('notify::clock', () => this._render());
        this._settingsId = this._settings.connect('changed', () => this._render());
        this._formatId = this._interfaceSettings.connect('changed::clock-format', () => this._render());

        this._render();
    }

    disable() {
        this._wallClock?.disconnect(this._wallClockId);
        this._settings?.disconnect(this._settingsId);
        this._interfaceSettings?.disconnect(this._formatId);

        const original = this._dateMenu?._clockDisplay;
        if (original) {
            original.show();
            this._dateMenu.label_actor = original;
        }
        this._label?.destroy();

        this._wallClock = null;
        this._settings = null;
        this._interfaceSettings = null;
        this._dateMenu = null;
        this._label = null;
        this._countryMap = null;
    }

    _render() {
        try {
            const zones = SLOTS.map(n => {
                const tzId = this._settings.get_string(`zone-${n}`).trim();
                const tz = tzId ? GLib.TimeZone.new_identifier(tzId) : null;
                const abbreviation = tz ? GLib.DateTime.new_now(tz).get_timezone_abbreviation() : '';
                const override = this._settings.get_string(`label-${n}`);
                return {tzId, label: tz ? resolveLabel(override, tzId, this._countryMap, abbreviation) : ''};
            });
            const use24h = this._interfaceSettings.get_string('clock-format') === '24h';
            this._label.text = renderClock(GLib.DateTime.new_now_utc(), GLib.TimeZone.new_local(), zones, use24h);
        } catch (e) {
            console.error(`jasgc: render failed: ${e.message}`);
        }
    }
}
