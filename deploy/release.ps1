[CmdletBinding()]param([string]$Tag=('v3-'+[DateTime]::UtcNow.ToString('yyyyMMddHHmmss')),[switch]$UseBuiltTag,[switch]$EnableLiveVoice)
$ErrorActionPreference='Stop'
$sub='52b1bd41-c8f7-4949-b6a5-62c99d3b64e6';$tenant='4685bc10-12cd-485d-a7aa-bd31d387dda0'
$rg='rg-capstone-v3-diamond';$upstream='rg-catalyst-dev-943d';$app='ca-capstone-v3';$reg='crcatalystdev943d'
if((az account show --subscription $sub --query tenantId -o tsv) -ne $tenant){throw 'Wrong tenant'}
if($Tag -notmatch '^v3-[a-z0-9-]+$'){throw 'Invalid release tag'}
$root=(Get-Item (Join-Path $PSScriptRoot '..')).FullName
if($UseBuiltTag){
  $digest=az acr repository show --subscription $sub -n $reg --image "capstone-v3:$Tag" --query digest -o tsv
  if($LASTEXITCODE -or $digest -notmatch '^sha256:[a-f0-9]{64}$'){throw 'Cannot resolve the built image'}
  $build=@{digest=$digest;run="existing:$Tag"}
}else{
$stage=[IO.Directory]::CreateTempSubdirectory('catalyst-image-').FullName
try{
  foreach($name in 'package.json','package-lock.json','Dockerfile','.dockerignore','src','public','core','operator'){
    Copy-Item -LiteralPath (Join-Path $root $name) -Destination $stage -Recurse
  }
  Push-Location $stage
  try{
    $build=az acr build --subscription $sub -r $reg -t "capstone-v3:$Tag" --platform linux/amd64 --file Dockerfile --no-logs --only-show-errors --query '{run:runId,digest:outputImages[0].digest,state:status}' -o json . | ConvertFrom-Json
    if($LASTEXITCODE -or $build.state -ne 'Succeeded' -or $build.digest -notmatch '^sha256:[a-f0-9]{64}$'){throw 'ACR build failed'}
  }finally{Pop-Location}
}finally{[Environment]::CurrentDirectory=$root; [IO.Directory]::Delete($stage,$true)}
}
$image="$reg.azurecr.io/capstone-v3@$($build.digest)"
$mi=az identity show --subscription $sub -g $rg -n id-capstone-v3 --query '{id:id,client:clientId}' -o json | ConvertFrom-Json
$envId=az containerapp env show --subscription $sub -g $upstream -n cae-catalyst-dev-943d --query id -o tsv
$oid=az ad signed-in-user show --query id -o tsv
if(!$mi.client -or !$envId -or $oid -notmatch '^[a-f0-9-]{36}$'){throw 'Cannot resolve release identities'}
$settings=@("CATALYST_TENANT_ID=$tenant","CATALYST_CLIENT_ID=87d9dd9d-29f8-4ae7-8078-e7b53f4deb10","CATALYST_OPERATOR_OIDS=$oid","AZURE_CLIENT_ID=$($mi.client)",'AZURE_SPEECH_ENDPOINT=https://ais-catalyst-dev-943d.cognitiveservices.azure.com/','CAPSTONE_CALL_MODE=off')
$names=az containerapp list --subscription $sub -g $rg --query '[].name' -o tsv
if($LASTEXITCODE){throw 'Cannot check target ownership'}
if($names -contains $app){
  $voiceArgs=@()
  if($EnableLiveVoice){
    $hostName=az containerapp show --subscription $sub -g $rg -n $app --query properties.configuration.ingress.fqdn -o tsv
    if($hostName -ne 'ca-capstone-v3.thankfulstone-dd36c257.swedencentral.azurecontainerapps.io'){throw 'Voice origin does not match the v3 operator host'}
    $voiceArgs=@('--set-env-vars','CATALYST_VOICE_MODE=supervised',"CATALYST_VOICE_ORIGIN=https://$hostName")
  }
  az containerapp update --subscription $sub -g $rg -n $app --image $image @voiceArgs --only-show-errors -o none
}else{
  az containerapp create --subscription $sub -g $rg -n $app --environment $envId --image $image --user-assigned $mi.id --registry-server "$reg.azurecr.io" --registry-identity $mi.id --ingress external --target-port 8080 --min-replicas 0 --max-replicas 1 --cpu 0.5 --memory 1Gi --env-vars @settings --only-show-errors -o none
}
if($LASTEXITCODE){throw 'v3 deployment failed'}
az containerapp show --subscription $sub -g $rg -n $app --query '{host:properties.configuration.ingress.fqdn,revision:properties.latestReadyRevisionName,image:properties.template.containers[0].image}' -o json --only-show-errors
Write-Output "ACR run $($build.run)"
