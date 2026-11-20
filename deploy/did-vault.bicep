targetScope = 'resourceGroup'

// Diamond only. The existing network and subnet are references, never deployment targets.
resource network 'Microsoft.Network/virtualNetworks@2024-05-01' existing = {
  name: 'vnet-capstone-v3-archive'
}
resource endpoints 'Microsoft.Network/virtualNetworks/subnets@2024-05-01' existing = {
  parent: network
  name: 'endpoints'
}

var tags = { workload: 'capstone-v3', purpose: 'did-secret-handoff' }

resource vault 'Microsoft.KeyVault/vaults@2024-11-01' = {
  name: 'kv-cap3-did-dia943d'
  location: 'swedencentral'
  tags: tags
  properties: {
    tenantId: '4685bc10-12cd-485d-a7aa-bd31d387dda0'
    sku: { family: 'A', name: 'standard' }
    enableRbacAuthorization: true
    accessPolicies: []
    enableSoftDelete: true
    softDeleteRetentionInDays: 90
    enablePurgeProtection: true
    enabledForDeployment: false
    enabledForDiskEncryption: false
    enabledForTemplateDeployment: false
    publicNetworkAccess: 'Disabled'
    networkAcls: { defaultAction: 'Deny', bypass: 'None', ipRules: [], virtualNetworkRules: [] }
  }
}

resource zone 'Microsoft.Network/privateDnsZones@2024-06-01' = {
  name: 'privatelink.vaultcore.azure.net'
  location: 'global'
  tags: tags
}
resource link 'Microsoft.Network/privateDnsZones/virtualNetworkLinks@2024-06-01' = {
  parent: zone
  name: 'cap3-did-archive'
  location: 'global'
  properties: { virtualNetwork: { id: network.id }, registrationEnabled: false }
}
resource endpoint 'Microsoft.Network/privateEndpoints@2024-05-01' = {
  name: 'pe-cap3-did'
  location: 'swedencentral'
  tags: tags
  properties: {
    customNetworkInterfaceName: 'nic-pe-cap3-did'
    subnet: { id: endpoints.id }
    privateLinkServiceConnections: [
      { name: 'did-vault', properties: { privateLinkServiceId: vault.id, groupIds: ['vault'] } }
    ]
  }
}
resource dnsGroup 'Microsoft.Network/privateEndpoints/privateDnsZoneGroups@2024-05-01' = {
  parent: endpoint
  name: 'vault'
  properties: {
    privateDnsZoneConfigs: [{ name: 'vault', properties: { privateDnsZoneId: zone.id } }]
  }
}
