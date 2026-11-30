#!/usr/bin/env bash
# Sauvegarde de la base PostgreSQL envoyée sur Telegram (lancée chaque jour par GitHub Actions).
#
# Variables :
#   BACKUP_DATABASE_URL  adresse externe de la base (Render › base › Connect › External URL)
#   TELEGRAM_BOT_TOKEN   jeton du bot (BotFather)
#   TELEGRAM_CHAT_ID     identifiant de la conversation qui reçoit les sauvegardes
#   BACKUP_PASSPHRASE    facultatif : chiffre la sauvegarde (GPG, AES-256) ; fortement conseillé,
#                        car la base contient les adresses e-mail et les empreintes de mots de passe
#   DB_EXPIRES_ON        facultatif (AAAA-MM-JJ) : date d'expiration d'une base gratuite Render ;
#                        un rappel est ajouté au message quand elle approche
set -euo pipefail

: "${BACKUP_DATABASE_URL:?BACKUP_DATABASE_URL manquant}"
: "${TELEGRAM_BOT_TOKEN:?TELEGRAM_BOT_TOKEN manquant}"
: "${TELEGRAM_CHAT_ID:?TELEGRAM_CHAT_ID manquant}"

API="https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}"
STAMP="$(date -u +%Y-%m-%d_%H%M)"
WORKDIR="$(mktemp -d)"
trap 'rm -rf "$WORKDIR"' EXIT

# Appel à l'API Telegram ; en cas de refus, affiche la raison donnée par Telegram
# (par exemple « chat not found »), sans jamais afficher le jeton.
telegram() {
  local method="$1"
  shift
  local response
  if ! response="$(curl -sS "${API}/${method}" "$@")"; then
    echo "Telegram injoignable (${method})." >&2
    return 1
  fi
  if [[ "$response" != *'"ok":true'* ]]; then
    echo "Telegram a refusé ${method} : $(sed -n 's/.*"description":"\([^"]*\)".*/\1/p' <<<"$response")" >&2
    return 1
  fi
}

notify_failure() {
  telegram sendMessage \
    --form-string "chat_id=${TELEGRAM_CHAT_ID}" \
    --form-string "text=⚠️ Master IA : la sauvegarde du ${STAMP} a échoué. Voir l'onglet Actions du dépôt." || true
}
trap 'notify_failure' ERR

FILE="${WORKDIR}/master-ia_${STAMP}.dump"
# Format « custom » : compressé, restaurable table par table avec pg_restore.
pg_dump --format=custom --no-owner --no-acl --file="$FILE" "$BACKUP_DATABASE_URL"

if [[ -n "${BACKUP_PASSPHRASE:-}" ]]; then
  gpg --batch --yes --quiet --symmetric --cipher-algo AES256 \
    --passphrase "$BACKUP_PASSPHRASE" --output "${FILE}.gpg" "$FILE"
  rm "$FILE"
  FILE="${FILE}.gpg"
  LOCK="🔒 chiffrée"
else
  LOCK="⚠️ non chiffrée (ajoutez BACKUP_PASSPHRASE)"
fi

SIZE="$(du -h "$FILE" | cut -f1)"
CAPTION="Master IA · sauvegarde du ${STAMP} UTC · ${SIZE} · ${LOCK}"

if [[ -n "${DB_EXPIRES_ON:-}" ]]; then
  DAYS=$(( ( $(date -u -d "$DB_EXPIRES_ON" +%s) - $(date -u -d "$(date -u +%F)" +%s) ) / 86400 ))
  if (( DAYS <= 7 )); then
    CAPTION="${CAPTION}
⏳ La base gratuite Render expire dans ${DAYS} jour(s) (${DB_EXPIRES_ON}) : créez-en une nouvelle et restaurez cette sauvegarde (README › Déploiement)."
  fi
fi

# Les bots Telegram acceptent des fichiers jusqu'à 50 Mo.
telegram sendDocument \
  --form-string "chat_id=${TELEGRAM_CHAT_ID}" \
  --form-string "caption=${CAPTION}" \
  -F "document=@${FILE}"
echo "Sauvegarde envoyée : $(basename "$FILE") (${SIZE})."
