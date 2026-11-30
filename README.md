<p align="center">
  <img src="data/icons/jasgc-logo.svg" alt="jasgc logo" height="82">
</p>

<br>

# jasgc: just another simple gnome clock

The GNOME top bar clock, with local time plus up to two extra timezones in one line.

![The GNOME top bar clock showing local time, then the time in New Zealand and the United Kingdom](assets/topbar.png)

## Requirements

- GNOME Shell 50, in a Wayland session.

## Install

1. Download `jasgc-<version>.shell-extension.zip` from the [latest release](https://github.com/royjosephargumido/jasgc/releases/latest).
2. Install it:

   ```bash
   gnome-extensions install --force jasgc-*.shell-extension.zip
   ```

3. Log out and back in. On Wayland, GNOME Shell loads a new extension only at login.
4. Enable the extension:

   ```bash
   gnome-extensions enable jasgc@royjosephargumido.github.io
   ```

5. Open Preferences from the Extensions app, and pick your timezones.

### From source

Clone the repository, then run `make install` in place of steps 1 and 2.

## Update

1. Install the new version, from a release zip or from source:

   ```bash
   gnome-extensions install --force jasgc-*.shell-extension.zip   # release zip
   make install                                                   # source
   ```

2. Log out and back in, so GNOME Shell loads the new version.

## Uninstall

```bash
gnome-extensions uninstall jasgc@royjosephargumido.github.io
```

Uninstalling keeps your settings, so a reinstall picks up your timezones and labels. To remove them too:

```bash
dconf reset -f /org/gnome/shell/extensions/jasgc/
```

## How it reads

jasgc takes the place of the clock text inside GNOME's own date button. Clicking the clock still opens the calendar and notifications menu.

| Case | The top bar shows |
|---|---|
| No extra timezone set | `Mon Nov 30 1∶47 PM`, the same as GNOME's clock. |
| Every zone on the same date | `Mon Nov 30 1∶47 PM  ·  NZ 6∶47 PM  ·  UK 5∶47 AM`. |
| Zones on different dates | `Mon Nov 30 1∶47 PM  ·  NZ Tue Dec 1 6∶47 PM  ·  UK Mon Nov 30 5∶47 AM`. |

- **Date rule:** when every zone shown is on the same calendar date, only local time shows the date. When any zone is on another date, every zone shows its own date.
- **Date format:** the weekday and month names follow your locale.
- **Time format:** times follow the 12 hour or 24 hour setting in GNOME Settings, and change as soon as you switch it.
- **Updates:** the clock ticks on the minute, from the same wall clock GNOME Shell uses.

### Labels

Each extra timezone gets a short label, worked out from the zone:

| Zone | Label | Example |
|---|---|---|
| In a country that uses one offset | The two-letter country code. | `Pacific/Auckland` shows `NZ`. |
| In the United Kingdom | `UK`, in place of the country code `GB`. | `Europe/London` shows `UK`. |
| In US, CA, MX, BR, RU, AU, ID, KZ, MN, CD, or CL | A three-letter city code. | `America/New_York` shows `NYC`, `Australia/Sydney` shows `SYD`. |
| A city with no code in jasgc's table | The first three letters of the city, in capitals. | `America/Boise` shows `BOI`. |
| With no country | The zone's abbreviation. | `UTC` shows `UTC`. |

A label you type in Preferences wins over the automatic one.

## Preferences

Open Preferences from the Extensions app, or with `gnome-extensions prefs jasgc@royjosephargumido.github.io`. The `Extra timezones` group holds two rows for each of the two slots:

| Row | What it does |
|---|---|
| `Timezone 1`, `Timezone 2` | Picks the zone, with search. `None` leaves the slot unused, and `UTC` sits at the top of the list. |
| `Label` | Overrides the slot's label. Its title shows the automatic label, and an empty box uses it. The row is off while the slot is `None`. |

Changes show in the top bar right away. jasgc stores them in four keys under `/org/gnome/shell/extensions/jasgc/`:

| Key | Default | Meaning |
|---|---|---|
| `zone-1` | `''` | The first extra timezone, as an IANA id. Empty means unused. |
| `zone-2` | `''` | The second extra timezone, as an IANA id. Empty means unused. |
| `label-1` | `''` | The label for the first zone. Empty means automatic. |
| `label-2` | `''` | The label for the second zone. Empty means automatic. |

## Troubleshooting

- **The clock looks like GNOME's own:** check that `gnome-extensions info jasgc@royjosephargumido.github.io` shows `State: ACTIVE`, and that at least one timezone is set in Preferences.
- **Labels show as the zone abbreviation:** jasgc could not read `/usr/share/zoneinfo/zone.tab`. Install the `tzdata` package.
- **Logs:** run `journalctl --user -b -o cat | grep 'jasgc:'`.

## Development

```bash
make test      # gjs unit tests for lib/, then node tests for tools/ and the repo rules
make check     # syntax check of every JS file, strict schema validation
make pack      # build dist/jasgc-<version>.shell-extension.zip
make install   # pack, then install the zip with gnome-extensions
```

The Node.js version comes from `.nvmrc`, and gjs comes from your system.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the project layout, branching, commit messages, the pre-PR checklist, and releasing.

## Project

- [CHANGELOG.md](CHANGELOG.md): what changed in each version.
- [SECURITY.md](SECURITY.md): how to report a vulnerability, and jasgc's privacy statement. jasgc collects no data and makes no network connections.
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md): how everyone taking part in jasgc is expected to behave.

## License

Copyright © 2026 [Roy Joseph Argumido](mailto:royjosephargumido@gmail.com).

jasgc is free software under the [GNU General Public License v3.0 or later](LICENSE) (`GPL-3.0-or-later`). You can redistribute and modify it under the terms of version 3 of that license, or any later version. jasgc comes with no warranty.
