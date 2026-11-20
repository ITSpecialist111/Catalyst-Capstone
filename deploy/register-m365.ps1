$ErrorActionPreference='Stop'
$sub='52b1bd41-c8f7-4949-b6a5-62c99d3b64e6'
$tenant='4685bc10-12cd-485d-a7aa-bd31d387dda0'
$client='87d9dd9d-29f8-4ae7-8078-e7b53f4deb10'
$graph='00000003-0000-0000-c000-000000000000'
$redirect='https://ca-capstone-v3.thankfulstone-dd36c257.swedencentral.azurecontainerapps.io/auth/m365-complete'
if((az account show --subscription $sub --query tenantId -o tsv) -ne $tenant){throw 'Wrong tenant'}
$a=az ad app show --id $client --only-show-errors --query '{id:id,app:appId,name:displayName,spa:spa,permissions:requiredResourceAccess}' -o json |ConvertFrom-Json
if($a.app -ne $client -or $a.name -ne 'CapStone v3 Mission Control - Diamond'){throw 'Not the v3 SPA'}
$scopes=@(az ad sp show --id $graph --only-show-errors --query "oauth2PermissionScopes[?value=='Files.ReadWrite.AppFolder' || value=='User.Read'].{id:id,name:value,on:isEnabled}" -o json|ConvertFrom-Json)
if($scopes.Count -ne 2 -or @($scopes|Where-Object {!$_.on}).Count){throw 'Delegated scopes not available'}
$permissions=@($a.permissions |Where-Object {$_.resourceAppId -ne $graph})
$entries=@($a.permissions|Where-Object resourceAppId -eq $graph|ForEach-Object {$_.resourceAccess})
foreach($scope in $scopes){if(!@($entries|Where-Object {$_.id -eq $scope.id -and $_.type -eq 'Scope'}).Count){$entries+=@{id=$scope.id;type='Scope'}}}
$permissions+=@{resourceAppId=$graph;resourceAccess=$entries}
$redirects=@(@($a.spa.redirectUris)+$redirect|Select-Object -Unique)
$body=@{spa=@{redirectUris=$redirects};requiredResourceAccess=$permissions}
$f=New-TemporaryFile
try{
  $body|ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $f.FullName -Encoding utf8
  az rest --subscription $sub --method patch --url "https://graph.microsoft.com/v1.0/applications/$($a.id)" --headers Content-Type=application/json --body "@$($f.FullName)" -o none --only-show-errors
  if($LASTEXITCODE){throw 'Catalyst app registration was not updated'}
}finally{Remove-Item -LiteralPath $f.FullName}
$read=az ad app show --id $client --only-show-errors --query '{spa:spa.redirectUris,permissions:requiredResourceAccess}' -o json|ConvertFrom-Json
$declared=@($read.permissions|Where-Object resourceAppId -eq $graph|ForEach-Object {$_.resourceAccess}|Where-Object type -eq 'Scope'|ForEach-Object {$_.id})
if($redirect -notin $read.spa -or @($scopes|Where-Object {$_.id -notin $declared}).Count){throw 'Registration verification failed'}
'Catalyst redirect and delegated scopes verified. No admin consent or application permission granted.'
