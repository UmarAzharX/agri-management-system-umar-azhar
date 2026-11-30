param([string]$PostgresBin = 'C:\Program Files\PostgreSQL\17\bin')
$ErrorActionPreference = 'Stop'
$destination = Join-Path $PSScriptRoot '.env'
if (Test-Path $destination) { throw 'An .env file already exists.' }
$credentialFile = Join-Path $env:LOCALAPPDATA 'UDevs-postgres-password.xml'
$secure = if (Test-Path $credentialFile) { Import-Clixml $credentialFile } else { Read-Host 'Local postgres password' -AsSecureString }
$env:PGPASSWORD = [Net.NetworkCredential]::new('', $secure).Password
try {
    $appPassword = [guid]::NewGuid().ToString('N')
    "CREATE ROLE agri_app LOGIN PASSWORD '$appPassword'; CREATE DATABASE technodevs37 OWNER agri_app;" | & "$PostgresBin\psql.exe" -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -U postgres -d postgres
    if ($LASTEXITCODE) { throw 'Database setup failed. See the PostgreSQL message above.' }
    $jwt = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
    Set-Content $destination @('DB_NAME=technodevs37', 'DB_USER=agri_app', "DB_PASSWORD=$appPassword", 'DB_HOST=127.0.0.1', "JWT_SECRET=$jwt", 'PORT_NAME=5000')
} finally {
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
}
