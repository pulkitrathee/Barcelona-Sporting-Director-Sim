param(
  [string]$OutFile = "public/data/football-data.json",
  [switch]$Force,
  [switch]$Check
)

$ErrorActionPreference = "Stop"
$script = Join-Path $PSScriptRoot "fetch-football-data.mjs"
$arguments = @($script, "--out", $OutFile)
if ($Force) { $arguments += "--force" }
if ($Check) { $arguments += "--check" }
& node @arguments
if ($LASTEXITCODE -ne 0) { throw "Football database refresh failed; see the message above." }
