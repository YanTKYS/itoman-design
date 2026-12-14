#!/usr/bin/env bash
# Usage: measure.sh <case> <app-root> <output> <label>
set -eu
base=$(realpath "$(dirname "$0")/../skill-baseline")
case_id=$1
app=$(realpath "$2")
out=$(realpath -m "$3")
label=$4
tmp=$(mktemp -d)
server=
cleanup() {
  if [[ -n "$server" ]]; then kill "$server" || true; fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT
cp "$base/$case_id/config.json" "$tmp/"
if [[ -f "$base/$case_id/mock.js" ]]; then cp "$base/$case_id/mock.js" "$tmp/"; fi
# Use the system Chromium with the baseline script in a temporary directory.
sed 's/chromium.launch()/chromium.launch({executablePath:process.env.CHROMIUM})/' "$base/measure.js" > "$tmp/measure.js"
case "$case_id" in
  seimon)
    # The first button can be hidden. Compare the original copy action by ID.
    sed -i "s/最初のボタン/参加者用URLをコピー/;s/main button/#copyMeeting/" "$tmp/config.json"
    export NP_ROOT="$app/src/NonPaper/wwwroot" ;;
  kikubatake)
    # Five participants in mock.js. Some versions also put totals inside tbody.
    sed -i 's/#table-container tbody tr"/#table-container tbody tr:nth-child(-n+5)"/' "$tmp/config.json"
    export KIKU_ASPX="$app/default.aspx"
    KIKU_JQUERY=$(node -p 'require.resolve("jquery")')
    export KIKU_JQUERY ;;
  shio)
    cp -R "$app/site" "$tmp/site"
    mkdir -p "$tmp/site/data"
    python3 "$base/shio/make_fixture.py" "$tmp/site/data"
    port=8731
    root="$tmp/site" ;;
  bibi) port=8741; root="$tmp"; cp -R "$app/src" "$tmp/src" ;;
  *) exit 2 ;;
esac
if [[ -n ${port:-} ]]; then
  python3 -m http.server "$port" -b 127.0.0.1 -d "$root" > "$tmp/http.log" 2>&1 &
  server=$!
  sleep 0.4
  kill -0 "$server"
fi
if [[ ${SMOKE:-0} == 1 ]]; then
  node "$(dirname "$0")/smoke.js" "$case_id" "$tmp"
else
  node "$tmp/measure.js" "$tmp/config.json" "$out" "$label"
fi
