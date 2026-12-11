
param(
    [switch]$IncludeCommerce
)

$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot

$EvidenceDir = Join-Path `
    $Root "docs/testing/evidence/phase4"

New-Item `
    -ItemType Directory `
    -Force `
    -Path $EvidenceDir | Out-Null

$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"

$LogFile = Join-Path `
    $EvidenceDir "regression-$Timestamp.log"

$Results = @()

function Invoke-TestStep {
    param(
        [string]$Name,
        [string]$Directory,
        [scriptblock]$Command
    )

    Write-Host ""
    Write-Host "===================================="
    Write-Host $Name -ForegroundColor Cyan
    Write-Host "===================================="

    Push-Location $Directory

    $Started = Get-Date
    $Status = "FAIL"

    try {
        $global:LASTEXITCODE = 0

        & $Command

        if ($LASTEXITCODE -eq 0) {
            $Status = "PASS"
        }
    }
    catch {
        Write-Host $_ -ForegroundColor Red
    }
    finally {
        Pop-Location
    }

    $Duration = (
        (Get-Date) - $Started
    ).TotalSeconds

    $script:Results += [PSCustomObject]@{
        Test = $Name
        Status = $Status
        Seconds = [Math]::Round($Duration, 2)
    }

    if ($Status -eq "PASS") {
        Write-Host "[PASS] $Name" `
            -ForegroundColor Green
    }
    else {
        Write-Host "[FAIL] $Name" `
            -ForegroundColor Red
    }
}

if ($env:NODE_ENV -ne "test") {
    throw "NODE_ENV must be test."
}

if (
    $env:TEST_BASE_URL -ne
    "http://localhost:4001/api"
) {
    throw "The isolated test API is required."
}

$Backend = Join-Path $Root "backend"
$Frontend = Join-Path $Root "frontend"

$PreviousApiUrl = $env:VITE_API_URL

Start-Transcript -Path $LogFile

try {
    Invoke-TestStep `
        -Name "Backend unit tests" `
        -Directory $Backend `
        -Command {
            npm.cmd test
        }

    Invoke-TestStep `
        -Name "Frontend navigation unit tests" `
        -Directory $Frontend `
        -Command {
            npm.cmd test
        }

    Invoke-TestStep `
        -Name "API regression tests" `
        -Directory $Backend `
        -Command {
            node --test `
                --test-concurrency=1 `
                src/tests/integration/regression.test.js
        }

    if ($IncludeCommerce) {
        Invoke-TestStep `
            -Name "Commerce integration tests" `
            -Directory $Backend `
            -Command {
                node --test `
                    --test-concurrency=1 `
                    src/tests/integration/commerce.test.js
            }
    }

    $env:VITE_API_URL = "/api"

    Invoke-TestStep `
        -Name "Frontend production build" `
        -Directory $Frontend `
        -Command {
            npm.cmd run build
        }

    Write-Host ""
    Write-Host "REGRESSION SUMMARY" `
        -ForegroundColor Cyan

    $Results | Format-Table -AutoSize

    $Failed = @(
        $Results |
            Where-Object {
                $_.Status -eq "FAIL"
            }
    ).Count

    $Passed = @(
        $Results |
            Where-Object {
                $_.Status -eq "PASS"
            }
    ).Count

    Write-Host "Passed steps: $Passed"
    Write-Host "Failed steps: $Failed"

    $CsvPath = Join-Path `
        $EvidenceDir "summary-$Timestamp.csv"

    $Results |
        Export-Csv `
            -Path $CsvPath `
            -NoTypeInformation

    Write-Host "Summary saved: $CsvPath"

    if ($Failed -gt 0) {
        throw "Regression testing failed."
    }
}
finally {
    $env:VITE_API_URL = $PreviousApiUrl

    Stop-Transcript
}
