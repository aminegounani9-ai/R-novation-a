#!/usr/bin/env bash
# Usage : DATABASE_URL=postgres://… supabase/tests/lancer.sh  (base vide et jetable)
set -euo pipefail; cd "$(dirname "$0")/.."
psql "$DATABASE_URL" -qX -v ON_ERROR_STOP=1 -f tests/preparer.sql -f migrations/20261230180000_schema.sql -f migrations/20261231090000_utilisateurs.sql -f migrations/20270101110000_metres.sql -f tests/acces.sql -f tests/utilisateurs.sql
