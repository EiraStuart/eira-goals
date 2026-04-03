# Azure deployment helper (PowerShell)
# Creates resource group and web app in swedencentral, then zip-deploys the current folder.
# Usage: az login; .\azure-deploy.ps1

param()

if (-not (Get-Command az -ErrorAction SilentlyContinue)){
  Write-Error "Azure CLI (az) not found. Install from https://aka.ms/InstallAzureCli"
  exit 1
}

Write-Output "Logging in to Azure (interactive)..."
az account show > $null 2>&1
if ($LASTEXITCODE -ne 0) {
  az login | Out-Null
}

$projectName = 'eira-goals'
$rg = "eira-$projectName"
$location = 'swedencentral'

# generate a unique app name
$rand = Get-Random -Maximum 99999
$appName = "eira-goals-webapp-$rand"

Write-Output "Creating resource group: $rg in $location"
az group create --name $rg --location $location --output none

Write-Output "Creating App Service plan"
az appservice plan create --name "${appName}-plan" --resource-group $rg --sku B1 --is-linux --output none

Write-Output "Creating Web App: $appName"
az webapp create --resource-group $rg --plan "${appName}-plan" --name $appName --runtime "NODE|18-lts" --output none

# Zip deploy
$zip = "$env:TEMP\deploy.zip"
if (Test-Path $zip) { Remove-Item $zip }
Add-Type -Assembly "System.IO.Compression.FileSystem"
[IO.Compression.ZipFile]::CreateFromDirectory((Get-Location).Path, $zip)

Write-Output "Deploying zip to $appName"
az webapp deploy --resource-group $rg --name $appName --src-path $zip --type zip --output none

Write-Output "Retrieving publish profile (for GitHub secret)"
$profile = az webapp deployment list-publishing-profiles --name $appName --resource-group $rg --xml
$profile | Out-File -FilePath publish-profile.xml -Encoding utf8

Write-Output "Done. Web app URL: https://$appName.azurewebsites.net"
Write-Output "Saved publish profile to publish-profile.xml. Add its contents to GitHub secret AZURE_WEBAPP_PUBLISH_PROFILE and set AZURE_WEBAPP_NAME to $appName in GitHub Actions." 
