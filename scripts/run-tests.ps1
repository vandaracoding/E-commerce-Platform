
param(
    [switch]$SkipIntegration,
    [switch]$SkipPreview
)

$ErrorActionPreference = "Stop"

# =============================================
# 1. Project configuration
# =============================================

$ProjectRoot = Split-Path -Parent $PSScriptRoot

$BackendPath = Join-Path $ProjectRoot "backend"
$FrontendPath = Join-Path $ProjectRoot "frontend"
$ReportPath = Join-Path $ProjectRoot "reports/testing"

$ApiUrl = "http://localhost:4001/api"
$PreviewUrl = "http://localhost:4173/api"

$Timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"

$LogFile = Join-Path $ReportPath "QA-$Timestamp.log"
$CsvFile = Join-Path $ReportPath "QA-$Timestamp.csv"

$Results = [System.Collections.Generic.List[object]]::new()

$StartTime = Get-Date
$ExitCode = 0
$TranscriptStarted = $false

New-Item -ItemType Directory `
    -Force -Path $ReportPath | Out-Null

# =============================================
# 2. Reusable helper functions
# =============================================

function Write-Section {
    param([string]$Title)

    Write-Host ""
    Write-Host "========================================" `
        -ForegroundColor Cyan

    Write-Host $Title -ForegroundColor Cyan

    Write-Host "========================================" `
        -ForegroundColor Cyan
}

function Add-TestResult {
    param(
        [string]$Name,
        [string]$Status,
        [string]$Message,
        [double]$Duration = 0
    )

    $Results.Add([PSCustomObject]@{
        Test = $Name
        Status = $Status
        DurationSeconds = [math]::Round($Duration, 2)
        Message = $Message
    })

    $Color = switch ($Status) {
        "PASS" { "Green" }
        "FAIL" { "Red" }
        "SKIP" { "Yellow" }
        default { "White" }
    }

    Write-Host "[$Status] $Name - $Message" `
        -ForegroundColor $Color
}

function Invoke-TestStep {
    param(
        [string]$Name,
        [scriptblock]$Action
    )

    Write-Section $Name

    $Timer = [System.Diagnostics.Stopwatch]::StartNew()

    try {
        & $Action | Out-Host

        $Timer.Stop()

        Add-TestResult `
            -Name $Name `
            -Status "PASS" `
            -Message "Completed successfully" `
            -Duration $Timer.Elapsed.TotalSeconds

        return $true
    }
    catch {
        $Timer.Stop()

        Add-TestResult `
            -Name $Name `
            -Status "FAIL" `
            -Message $_.Exception.Message `
            -Duration $Timer.Elapsed.TotalSeconds

        return $false
    }
}

function Invoke-NativeCommand {
    param(
        [string]$Command,
        [string[]]$Arguments
    )

    & $Command @Arguments | Out-Host

    if ($LASTEXITCODE -ne 0) {
        throw "$Command failed with exit code $LASTEXITCODE"
    }
}

function Test-ApiEndpoint {
    param(
        [string]$Url
    )

    $Response = Invoke-WebRequest `
        -Uri $Url `
        -Method Get `
        -UseBasicParsing `
        -TimeoutSec 15

    if ($Response.StatusCode -ne 200) {
        throw "Expected HTTP 200: $Url"
    }

    if ($Response.Headers["Content-Type"] -notmatch "application/json") {
        throw "Expected JSON response: $Url"
    }

    $Data = $Response.Content | ConvertFrom-Json

    Write-Host "HTTP 200 - $Url" `
        -ForegroundColor Green

    return $Data
}

# =============================================
# 3. Start QA execution
# =============================================

try {
    Start-Transcript -Path $LogFile | Out-Null
    $TranscriptStarted = $true

    Write-Section "PRISMTECH - AUTOMATED QA TEST RUNNER"

    Write-Host "Project: $ProjectRoot"
    Write-Host "Started: $StartTime"
    Write-Host "Test API: $ApiUrl"

    # -----------------------------------------
    # Step 1: Verify environment isolation
    # -----------------------------------------

    $EnvironmentReady = Invoke-TestStep `
        -Name "Test environment verification" `
        -Action {

        Push-Location $BackendPath

        try {
            if (!(Test-Path ".env.test")) {
                throw ".env.test does not exist."
            }

            $CheckEnvironment = @'
const expected = {
    NODE_ENV: "test",
    PORT: "4001",
    DB_NAME: "E_commerce_Test",
    TEST_BASE_URL: "http://localhost:4001/api"
};

for (const [key, value] of Object.entries(expected)) {
    if (process.env[key] !== value) {
        console.error("Incorrect configuration: " + key);
        process.exitCode = 1;
    } else {
        console.log(key + " = " + value);
    }
}
'@

            Invoke-NativeCommand `
                -Command "node" `
                -Arguments @(
                    "--env-file=.env.test",
                    "-e",
                    $CheckEnvironment
                )

            $CheckDatabase = @'
import { db } from "./src/db.js";

try {
    const [rows] = await db.query(
        "SELECT DB_NAME() AS DatabaseName"
    );

    if (rows[0].DatabaseName !== "E_commerce_Test") {
        throw new Error("Incorrect database connection");
    }

    console.log("Database verified: E_commerce_Test");
} finally {
    await db.close();
}
'@

            Invoke-NativeCommand `
                -Command "node" `
                -Arguments @(
                    "--env-file=.env.test",
                    "--input-type=module",
                    "-e",
                    $CheckDatabase
                )
        }
        finally {
            Pop-Location
        }
    }

    if (!$EnvironmentReady) {
        throw "Unsafe or invalid test environment. Execution stopped."
    }

    # -----------------------------------------
    # Step 2: Backend health check
    # -----------------------------------------

    $BackendReady = Invoke-TestStep `
        -Name "Backend health check" `
        -Action {

        $Health = Test-ApiEndpoint "$ApiUrl/health"

        if ($Health.database -ne "connected") {
            throw "Database health check failed."
        }
    }

    if (!$BackendReady) {
        throw "Start the test backend before running tests."
    }

    # -----------------------------------------
    # Step 3: Public API verification
    # -----------------------------------------

    $PublicApiReady = Invoke-TestStep `
        -Name "Public API verification" `
        -Action {

        $Products = Test-ApiEndpoint "$ApiUrl/products"

        if ($null -eq $Products.rows) {
            throw "Invalid product listing response."
        }

        $null = Test-ApiEndpoint "$ApiUrl/categories"
        $null = Test-ApiEndpoint "$ApiUrl/brands"
    }

    # -----------------------------------------
    # Step 4: QA account verification
    # -----------------------------------------

    $AccountsReady = Invoke-TestStep `
        -Name "QA account authentication" `
        -Action {

        Push-Location $BackendPath

        try {
            Invoke-NativeCommand `
                -Command "node" `
                -Arguments @(
                    "--env-file=.env.test",
                    "src/tests/integration/checkQaAccounts.js"
                )
        }
        finally {
            Pop-Location
        }
    }

    # -----------------------------------------
    # Step 5: Backend unit tests
    # -----------------------------------------

    $null = Invoke-TestStep `
        -Name "Backend unit tests" `
        -Action {

        Push-Location $BackendPath

        try {
            Invoke-NativeCommand `
                -Command "npm.cmd" `
                -Arguments @("test")
        }
        finally {
            Pop-Location
        }
    }

    # -----------------------------------------
    # Step 6: Backend regression tests
    # -----------------------------------------

    if ($AccountsReady) {

        $null = Invoke-TestStep `
            -Name "Backend regression tests" `
            -Action {

            Push-Location $BackendPath

            try {
                Invoke-NativeCommand `
                    -Command "npm.cmd" `
                    -Arguments @("run", "test:regression")
            }
            finally {
                Pop-Location
            }
        }

    } else {

        Add-TestResult `
            -Name "Backend regression tests" `
            -Status "SKIP" `
            -Message "QA authentication failed."
    }

    # -----------------------------------------
    # Step 7: Commerce integration tests
    # -----------------------------------------

    if ($SkipIntegration) {

        Add-TestResult `
            -Name "Commerce integration tests" `
            -Status "SKIP" `
            -Message "Skipped by command-line option."

    } elseif (!$AccountsReady -or !$PublicApiReady) {

        Add-TestResult `
            -Name "Commerce integration tests" `
            -Status "SKIP" `
            -Message "Required API or account checks failed."

    } else {

        $null = Invoke-TestStep `
            -Name "Commerce integration tests" `
            -Action {

            Push-Location $BackendPath

            try {
                Invoke-NativeCommand `
                    -Command "npm.cmd" `
                    -Arguments @("run", "test:integration")
            }
            finally {
                Pop-Location
            }
        }
    }

    # -----------------------------------------
    # Step 8: Frontend production build
    # -----------------------------------------

    $BuildReady = Invoke-TestStep `
        -Name "Frontend production build" `
        -Action {

        Push-Location $FrontendPath

        try {
            Invoke-NativeCommand `
                -Command "npm.cmd" `
                -Arguments @("run", "build")

            if (!(Test-Path "dist/index.html")) {
                throw "Production build output not found."
            }

            Write-Host "dist/index.html verified."
        }
        finally {
            Pop-Location
        }
    }

    # -----------------------------------------
    # Step 9: Production preview verification
    # -----------------------------------------

    if ($SkipPreview) {

        Add-TestResult `
            -Name "Production preview verification" `
            -Status "SKIP" `
            -Message "Skipped by command-line option."

    } elseif (!$BuildReady) {

        Add-TestResult `
            -Name "Production preview verification" `
            -Status "SKIP" `
            -Message "Frontend production build failed."

    } else {

        $null = Invoke-TestStep `
            -Name "Production preview verification" `
            -Action {

            $Page = Invoke-WebRequest `
                -Uri "http://localhost:4173" `
                -UseBasicParsing `
                -TimeoutSec 15

            if ($Page.StatusCode -ne 200) {
                throw "Frontend preview unavailable."
            }

            $Health = Test-ApiEndpoint "$PreviewUrl/health"

            if ($Health.database -ne "connected") {
                throw "Preview database health check failed."
            }

            $Products = Test-ApiEndpoint "$PreviewUrl/products"

            if ($null -eq $Products.rows) {
                throw "Invalid preview product response."
            }

            $null = Test-ApiEndpoint "$PreviewUrl/categories"
            $null = Test-ApiEndpoint "$PreviewUrl/brands"
        }
    }

}
catch {
    $ExitCode = 1

    Add-TestResult `
        -Name "Runner execution" `
        -Status "FAIL" `
        -Message $_.Exception.Message
}
finally {

    # =========================================
    # 4. Generate final QA report
    # =========================================

    $EndTime = Get-Date
    $Duration = $EndTime - $StartTime

    $Passed = @(
        $Results | Where-Object Status -eq "PASS"
    ).Count

    $Failed = @(
        $Results | Where-Object Status -eq "FAIL"
    ).Count

    $Skipped = @(
        $Results | Where-Object Status -eq "SKIP"
    ).Count

    $Total = $Results.Count

    $PassRate = if ($Total -gt 0) {
        [math]::Round(($Passed / $Total) * 100, 2)
    } else {
        0
    }

    Write-Section "FINAL QA TEST RESULTS"

    $Results | Format-Table -AutoSize -Wrap | Out-Host

    Write-Host "Total steps : $Total"
    Write-Host "Passed      : $Passed" -ForegroundColor Green
    Write-Host "Failed      : $Failed" -ForegroundColor Red
    Write-Host "Skipped     : $Skipped" -ForegroundColor Yellow
    Write-Host "Pass rate   : $PassRate%"
    Write-Host "Duration    : $($Duration.ToString())"

    $Results | Export-Csv `
        -Path $CsvFile `
        -NoTypeInformation `
        -Encoding UTF8

    Write-Host ""
    Write-Host "Log report: $LogFile"
    Write-Host "CSV report: $CsvFile"

    if ($Failed -gt 0 -or $ExitCode -ne 0) {

        $ExitCode = 1

        Write-Host "FINAL STATUS: FAILED" `
            -ForegroundColor Red

    } elseif ($Skipped -gt 0) {

        $ExitCode = 2

        Write-Host "FINAL STATUS: INCOMPLETE" `
            -ForegroundColor Yellow

    } else {

        Write-Host "FINAL STATUS: ALL STEPS PASSED" `
            -ForegroundColor Green
    }

    if ($TranscriptStarted) {
        Stop-Transcript | Out-Null
    }
}

exit $ExitCode
