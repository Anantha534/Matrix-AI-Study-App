param()

$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

Write-Host "Running backend sanity checks..."
python -m compileall app tests
python -m unittest discover -s tests -p 'test_*.py'
Write-Host "All backend tests passed."