param(
  [string]$OutFile = "js/generated/football-data.js"
)

$ErrorActionPreference = "Stop"

$teams = @(
  @{ name = "Arsenal"; id = "133604" },
  @{ name = "Chelsea"; id = "133610" },
  @{ name = "Liverpool"; id = "133602" },
  @{ name = "Manchester City"; id = "133613" },
  @{ name = "Manchester United"; id = "133612" },
  @{ name = "Tottenham"; id = "133616" },
  @{ name = "Real Madrid"; id = "133738" },
  @{ name = "Atletico Madrid"; id = "133729" },
  @{ name = "Bayern"; id = "133664" },
  @{ name = "Dortmund"; id = "133650" },
  @{ name = "PSG"; id = "133714" },
  @{ name = "Inter"; id = "133682" },
  @{ name = "AC Milan"; id = "133677" },
  @{ name = "Juventus"; id = "133676" },
  @{ name = "Napoli"; id = "133670" },
  @{ name = "Benfica"; id = "134881" },
  @{ name = "Porto"; id = "134878" },
  @{ name = "Sporting CP"; id = "134882" },
  @{ name = "Newcastle"; id = "134777" },
  @{ name = "Aston Villa"; id = "133601" },
  @{ name = "Crystal Palace"; id = "133632" },
  @{ name = "Brighton"; id = "133619" },
  @{ name = "West Ham"; id = "133636" }
)

function Convert-Position {
  param([string]$Position, [string]$Side)

  $p = ""
  if ($Position) { $p = $Position.ToLowerInvariant() }
  $s = ""
  if ($Side) { $s = $Side.ToLowerInvariant() }

  if ($p -match "goalkeeper|keeper") { return "GK" }
  if ($p -match "right-back|right back") { return "RB" }
  if ($p -match "left-back|left back") { return "LB" }
  if ($p -match "wing-back|wing back") {
    if ($s -match "left") { return "LWB" }
    return "RWB"
  }
  if ($p -match "centre-back|center-back|centre back|center back|defender") { return "CB" }
  if ($p -match "defensive midfield|holding midfield") { return "CDM" }
  if ($p -match "attacking midfield|playmaker") { return "CAM" }
  if ($p -match "right midfield") { return "RM" }
  if ($p -match "left midfield") { return "LM" }
  if ($p -match "right winger|right wing") { return "RW" }
  if ($p -match "left winger|left wing") { return "LW" }
  if ($p -match "forward|striker|centre-forward|center-forward") { return "ST" }
  if ($p -match "midfield") { return "CM" }

  return $null
}

function Convert-Age {
  param([string]$DateBorn)

  if ([string]::IsNullOrWhiteSpace($DateBorn)) { return $null }

  $born = [datetime]::Parse($DateBorn)
  $today = Get-Date
  $age = $today.Year - $born.Year
  if ($born.Date -gt $today.Date.AddYears(-$age)) { $age-- }
  return $age
}

function Convert-MoneyToEurMillions {
  param([string]$Amount)

  if ([string]::IsNullOrWhiteSpace($Amount)) { return $null }
  if ($Amount -match "Youth|Free|Loan|N/A") { return $null }
  if ($Amount -notmatch "[€£$]|\b[0-9]+(?:\.[0-9]+)?\s*[mk]\b") { return $null }
  if ($Amount -notmatch "([0-9]+(?:\.[0-9]+)?)\s*([mk])?") { return $null }

  $num = [double]$Matches[1]
  $unit = "m"
  if ($Matches[2]) { $unit = $Matches[2].ToLowerInvariant() }
  if ($unit -eq "k") { $num = $num / 1000 }
  if ($Amount -match "£") { $num = $num * 1.17 }
  if ($num -gt 250) { return $null }
  return [Math]::Round([Math]::Max(1, $num), 0)
}

function Estimate-Value {
  param($Player, [string]$Pos, [Nullable[int]]$Age)

  $signing = Convert-MoneyToEurMillions $Player.strSigning
  $wage = Convert-MoneyToEurMillions $Player.strWage

  $value = 10
  if ($signing) { $value = [Math]::Max($value, $signing) }
  if ($wage) { $value = [Math]::Max($value, $wage * 4) }
  if ($Player.intLoved) { $value += ([int]$Player.intLoved * 5) }

  if ($Pos -in @("RW", "LW", "ST", "CAM")) { $value += 8 }
  elseif ($Pos -in @("CM", "CDM")) { $value += 5 }

  if ($Age) {
    if ($Age -le 23) { $value += 10 }
    elseif ($Age -le 27) { $value += 6 }
    elseif ($Age -ge 32) { $value -= 8 }
  }

  return [Math]::Min(180, [Math]::Max(3, [int][Math]::Round($value)))
}

$playersById = [ordered]@{}

foreach ($team in $teams) {
  $uri = "https://www.thesportsdb.com/api/v1/json/3/lookup_all_players.php?id=$($team.id)"
  Write-Host "Fetching $($team.name)..."
  $response = Invoke-RestMethod -Uri $uri

  foreach ($player in @($response.player)) {
    if (-not $player) { continue }
    if ($player.strSport -ne "Soccer") { continue }
    if ($player.strGender -and $player.strGender -ne "Male") { continue }
    if ($player.strStatus -and $player.strStatus -ne "Active") { continue }

    $pos = Convert-Position $player.strPosition $player.strSide
    if (-not $pos) { continue }

    $age = Convert-Age $player.dateBorn
    if ($age -and ($age -lt 16 -or $age -gt 40)) { continue }

    $id = "api-$($player.idPlayer)"
    if ($playersById.Contains($id)) { continue }

    $value = Estimate-Value $player $pos $age
    $number = $null
    if ($player.strNumber -match "^\d+$") { $number = [int]$player.strNumber }

    $playersById[$id] = [ordered]@{
      id = $id
      name = $player.strPlayer
      club = $team.name
      pos = $pos
      nat = $player.strNationality
      age = $age
      value = $value
      number = $number
      sourceId = $player.idPlayer
    }
  }
}

$players = @($playersById.Values) | Sort-Object -Property @{ Expression = "value"; Descending = $true }, "name"
$json = $players | ConvertTo-Json -Depth 4
$stamp = Get-Date -Format "yyyy-MM-dd"
$content = @"
// Generated by tools/fetch-football-data.ps1 on $stamp.
// Source: TheSportsDB lookup_all_players.php public API.
window.FOOTBALL_DB_PLAYERS = $json;
"@

$dir = Split-Path $OutFile
if ($dir) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
Set-Content -Path $OutFile -Value $content -Encoding UTF8
Write-Host "Wrote $($players.Count) players to $OutFile"
