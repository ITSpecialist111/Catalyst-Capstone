$ErrorActionPreference = 'Stop'
$tenant='4685bc10-12cd-485d-a7aa-bd31d387dda0'
$client='87d9dd9d-29f8-4ae7-8078-e7b53f4deb10'
$object='50fcc414-77f3-4f66-ab69-7b9e29280152'
$scope='8ff7c4c6-e475-42b8-abaa-b5440f67c840'
$hostName='ca-capstone-v3.thankfulstone-dd36c257.swedencentral.azurecontainerapps.io'
if ((az account show --query tenantId -o tsv) -ne $tenant){throw 'Wrong tenant'}
function Update-App($payload){
  $f=New-TemporaryFile
  try{
    $payload|ConvertTo-Json -Depth 9|Set-Content -LiteralPath $f.FullName -Encoding utf8
    az rest --method patch --url "https://graph.microsoft.com/v1.0/applications/$object" --headers Content-Type=application/json --body "@$($f.FullName)" -o none --only-show-errors
    if($LASTEXITCODE){throw 'v3 registration failed'}
  }finally{Remove-Item -LiteralPath $f.FullName}
}
$api=@{requestedAccessTokenVersion=2;oauth2PermissionScopes=@(@{id=$scope;value='Mission.Run';type='User';isEnabled=$true;adminConsentDisplayName='Use synthetic Mission Control';adminConsentDescription='Access the operator-authorised synthetic showcase.';userConsentDisplayName='Use Catalyst Mission Control';userConsentDescription='Access the showcase as yourself.'})}
$redirects=@(az ad app show --id $client --query 'spa.redirectUris[]' -o tsv --only-show-errors)
if($LASTEXITCODE){throw 'Unable to preserve existing SPA redirects'}
Update-App @{identifierUris=@("api://$client");spa=@{redirectUris=@($redirects+"https://$hostName/auth/complete"|Select-Object -Unique)};api=$api}
$api.preAuthorizedApplications=@(@{appId='04b07795-8ddb-461a-bbee-02f9e1bf7b46';delegatedPermissionIds=@($scope)})
Update-App @{api=$api}
