UUID = jasgc@royjosephargumido.github.io
VERSION = $(shell sed -n 's/.*"version-name": *"\([^"]*\)".*/\1/p' metadata.json)

.PHONY: test check pack install

# The gjs tests cover the clock logic; the node tests cover the release tools and repo rules.
test:
	LC_ALL=C.UTF-8 gjs -m tests/gjs/run.js
	node --test "tests/unit/**/*.test.js"

check:
	tools/check.sh

pack:
	tools/pack.sh

install: pack
	gnome-extensions install --force dist/jasgc-$(VERSION).shell-extension.zip
