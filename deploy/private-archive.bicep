targetScope = 'resourceGroup'

@description('An isolated, unpeered network for the archive lane. Confirm the prefix before connecting it to any other network.')
param networkPrefix string = '10.245.80.0/24'
param location string = 'swedencentral'

var prefix = 'capstone-v3-archive'
var accountName = 'stc3${uniqueString(resourceGroup().id, prefix)}'
var tags = { workload: 'capstone-v3', purpose: 'synthetic-shift-archive' }

resource network 'Microsoft.Network/virtualNetworks@2024-05-01' = {
  name: 'vnet-${prefix}'
  location: location
  tags: tags
  properties: {
    addressSpace: { addressPrefixes: [networkPrefix] }
    subnets: [
      {
        name: 'workers'
        properties: {
          addressPrefix: cidrSubnet(networkPrefix, 27, 0)
          delegations: [
            { name: 'aca', properties: { serviceName: 'Microsoft.App/environments' } }
          ]
        }
      }
      { name: 'endpoints', properties: { addressPrefix: cidrSubnet(networkPrefix, 27, 1), privateEndpointNetworkPolicies: 'Disabled' } }
    ]
  }
}

resource archive 'Microsoft.Storage/storageAccounts@2026-04-01' = {
  name: accountName
  location: location
  tags: tags
  kind: 'StorageV2'
  sku: { name: 'Standard_LRS' }
  properties: {
    allowBlobPublicAccess: false
    allowSharedKeyAccess: false
    defaultToOAuthAuthentication: true
    supportsHttpsTrafficOnly: true
    minimumTlsVersion: 'TLS1_2'
    publicNetworkAccess: 'Disabled'
    networkAcls: { defaultAction: 'Deny', bypass: 'None' }
    azureFilesIdentityBasedAuthentication: {
      directoryServiceOptions: 'None'
      smbOAuthSettings: { isSmbOAuthEnabled: true }
    }
  }
}
resource files 'Microsoft.Storage/storageAccounts/fileServices@2025-06-01' = {
  parent: archive
  name: 'default'
  properties: {
    protocolSettings: { smb: { versions: 'SMB3.1.1', authenticationMethods: 'Kerberos', channelEncryption: 'AES-256-GCM;AES-128-GCM' } }
  }
}
resource share 'Microsoft.Storage/storageAccounts/fileServices/shares@2025-06-01' = {
  parent: files
  name: 'receipts'
  properties: { enabledProtocols: 'SMB', shareQuota: 5 }
}

resource zone 'Microsoft.Network/privateDnsZones@2024-06-01' = {
  name: 'privatelink.file.core.windows.net'
  location: 'global'
  tags: tags
}
resource dnsLink 'Microsoft.Network/privateDnsZones/virtualNetworkLinks@2024-06-01' = {
  parent: zone
  name: prefix
  location: 'global'
  properties: { virtualNetwork: { id: network.id }, registrationEnabled: false }
}
resource endpoint 'Microsoft.Network/privateEndpoints@2024-05-01' = {
  name: 'pe-${prefix}'
  location: location
  tags: tags
  properties: {
    subnet: { id: '${network.id}/subnets/endpoints' }
    privateLinkServiceConnections: [
      { name: 'files', properties: { privateLinkServiceId: archive.id, groupIds: ['file'] } }
    ]
  }
}
resource dnsGroup 'Microsoft.Network/privateEndpoints/privateDnsZoneGroups@2024-05-01' = {
  parent: endpoint
  name: 'files'
  properties: { privateDnsZoneConfigs: [{ name: 'files', properties: { privateDnsZoneId: zone.id } }] }
}

resource env 'Microsoft.App/managedEnvironments@2026-07-01' = {
  name: 'cae-${prefix}'
  location: location
  identity: { type: 'SystemAssigned' }
  tags: tags
  properties: {
    vnetConfiguration: { infrastructureSubnetId: '${network.id}/subnets/workers', internal: true }
    workloadProfiles: [{ name: 'Consumption', workloadProfileType: 'Consumption' }]
    appLogsConfiguration: { destination: 'azure-monitor' }
  }
}
var smbRole = subscriptionResourceId('Microsoft.Authorization/roleDefinitions', 'a235d3ee-5935-4cfb-8cc5-a3303ad5995e')
resource mountAccess 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  scope: archive
  name: guid(archive.id, env.id, smbRole)
  properties: { roleDefinitionId: smbRole, principalId: env.identity.principalId, principalType: 'ServicePrincipal' }
}
resource mount 'Microsoft.App/managedEnvironments/storages@2026-03-02-preview' = {
  parent: env
  name: 'receipts'
  properties: { azureFile: { accountName: archive.name, identity: 'system', shareName: share.name, accessMode: 'ReadWrite' } }
  dependsOn: [mountAccess, dnsGroup, dnsLink]
}

output archiveEnvironment string = env.name
output archiveMount string = mount.name
