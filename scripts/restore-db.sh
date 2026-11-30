#!/usr/bin/env bash
# Restaure une sauvegarde (.dump ou .dump.gpg) dans une base PostgreSQL.
#
#   scripts/restore-db.sh <fichier> <adresse de la base cible>
#
# Pour un fichier chiffré, la phrase secrète est demandée (ou lue dans BACKUP_PASSPHRASE).
# Attention : les tables existantes de la base cible sont remplacées.
set -euo pipefail

FILE="${1:?Usage : scripts/restore-db.sh <fichier> <adresse de la base cible>}"
TARGET="${2:?Indiquez la base cible : External URL sur Render.}"

if [[ "$FILE" == *.gpg ]]; then
  PLAIN="$(mktemp)"
  trap 'rm -f "$PLAIN"' EXIT
  if [[ -n "${BACKUP_PASSPHRASE:-}" ]]; then
    gpg --batch --yes --quiet --passphrase "$BACKUP_PASSPHRASE" --output "$PLAIN" --decrypt "$FILE"
  else
    gpg --yes --output "$PLAIN" --decrypt "$FILE"
  fi
  FILE="$PLAIN"
fi

pg_restore --clean --if-exists --no-owner --no-acl --dbname="$TARGET" "$FILE"
echo "Restauration terminée."
