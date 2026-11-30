# Security Policy

## Supported Versions

Only the latest version on `main` receives security fixes.

## Reporting a Vulnerability

Report a security issue by opening a [private security advisory](https://github.com/royjosephargumido/jasgc/security/advisories/new) on GitHub, or by emailing [royjosephargumido@gmail.com](mailto:royjosephargumido@gmail.com). Never open a public GitHub issue for it.

Include:

- A description of the vulnerability and its impact.
- Steps to reproduce, or a proof of concept.
- Any fix you suggest.

You get an acknowledgment within 48 hours, and a critical fix aims to ship within 14 days.

Out of scope: anything that needs code already running as your user, since that code can change your settings directly, and bugs in GNOME Shell, GLib, or the system timezone data themselves, which belong upstream.

## Privacy

jasgc never collects, sends, or shares any data. It has no telemetry, analytics, crash reporting, accounts, or update checks, and it makes no network connections.

- Everything jasgc stores stays on your computer: the four settings in dconf.
- The timezones you pick never leave your computer.

## Security Posture

- **Reads:** jasgc reads `/usr/share/zoneinfo/zone.tab` from the system timezone data, to map each zone to its country. It reads no other file.
- **Network:** jasgc opens no network connection.
- **Files:** jasgc writes no files.
- **Settings:** your timezones and labels live only in dconf, under `/org/gnome/shell/extensions/jasgc/`. A label is shown as plain text in the top bar and is never run or parsed as markup.
- **Commands:** jasgc runs no commands and starts no processes.
