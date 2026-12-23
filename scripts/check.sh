#!/bin/sh
# Short summary of failing content checks while writing lessons.
node --test --test-reporter=tap tests/content.test.mjs 2>&1 | grep -E "^not ok|^  error:|^    m[0-9]" | grep -v "it.own is not"
