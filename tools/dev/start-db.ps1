# Starts the local MariaDB dev server (data dir inside .dev/, never committed).
# Usage:  powershell -ExecutionPolicy Bypass -File tools/dev/start-db.ps1
$root = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$data = Join-Path $root '.dev\mariadb-data'
$bin  = 'C:\Program Files\MariaDB 13.1\bin'
if (-not (Test-Path $data)) {
  New-Item -ItemType Directory -Force $data | Out-Null
  & "$bin\mariadb-install-db.exe" "--datadir=$data" "--password=alfa_dev_root"
}
& "$bin\mariadbd.exe" "--defaults-file=$data\my.ini" --port=3306 --bind-address=127.0.0.1 --max_allowed_packet=256M --console
