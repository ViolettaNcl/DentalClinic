#!/usr/bin/env bash
# Pull only the pinned Microsoft SQL Server image. Retry registry transport failures
# without relaxing digest verification or starting an unverified container.
set -euo pipefail

image="${SQL_LAB_IMAGE:-}"
if [[ ! "$image" =~ ^mcr\.microsoft\.com/mssql/server:[a-zA-Z0-9._-]+@sha256:[a-f0-9]{64}$ ]]; then
  echo "SQL Lab requires a pinned Microsoft SQL Server image." >&2
  exit 2
fi
expected="mcr.microsoft.com/mssql/server@${image##*@}"
evidence=sql-lab-pull.json

record() {
  printf '{"schemaVersion":1,"attempts":%s,"status":"%s","expectedDigest":"%s"}\n' "$1" "$2" "${image##*@}" > "$evidence"
}

for attempt in 1 2 3; do
  record "$attempt" pulling
  echo "Pinned SQL Server image pull: attempt $attempt/3"
  if timeout --kill-after=10s 240s docker pull "$image"; then
    # Inspect the exact digest ref, never a mutable tag. An inspection failure
    # must not be retried as if it were a registry network failure.
    if ! digests="$(docker image inspect --format '{{range .RepoDigests}}{{println .}}{{end}}' "$image")"; then
      record "$attempt" inspection_failed
      exit 1
    fi
    if ! grep -Fxq "$expected" <<< "$digests"; then
      record "$attempt" digest_mismatch
      echo "SQL Server image digest could not be verified." >&2
      exit 1
    fi
    record "$attempt" verified
    exit 0
  fi
  if [[ "$attempt" != 3 ]]; then
    echo "Registry pull failed; retrying the same pinned image." >&2
    sleep "$((attempt * 10))"
  fi
done
record 3 pull_failed
echo "Pinned SQL Server image unavailable after bounded retries." >&2
exit 1
