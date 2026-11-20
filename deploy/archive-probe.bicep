targetScope = 'resourceGroup'
param location string = 'swedencentral'
param proofId string
@description('Use the digest currently verified on the public v3 app, not a mutable tag.')
param image string

resource env 'Microsoft.App/managedEnvironments@2026-07-01' existing = { name: 'cae-capstone-v3-archive' }
resource mi 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' existing = { name: 'id-capstone-v3' }
resource probes 'Microsoft.App/jobs@2025-01-01' = [for phase in ['write','read']: {
  name: 'job-cap3-archive-${phase}'
  location: location
  tags: { workload: 'capstone-v3', purpose: 'manual-archive-proof' }
  identity: { type: 'UserAssigned', userAssignedIdentities: { '${mi.id}': {} } }
  properties: {
    environmentId: env.id
    workloadProfileName: 'Consumption'
    configuration: {
      triggerType: 'Manual'
      replicaTimeout: 120
      replicaRetryLimit: 0
      manualTriggerConfig: { parallelism: 1, replicaCompletionCount: 1 }
      registries: [{ server: 'crcatalystdev943d.azurecr.io', identity: mi.id }]
    }
    template: {
      containers: [{
        name: 'probe'
        image: image
        command: ['node', '-e']
        args: [loadTextContent('archive-probe.cjs')]
        resources: { cpu: json('0.25'), memory: '0.5Gi' }
        env: [
          { name: 'CATALYST_PROBE_PHASE', value: phase }
          { name: 'CATALYST_PROBE_ID', value: proofId }
          { name: 'CATALYST_RECORDS_DIR', value: '/mnt/receipts' }
        ]
        volumeMounts: [{ volumeName: 'receipts', mountPath: '/mnt/receipts' }]
      }]
      volumes: [{ name: 'receipts', storageType: 'AzureFile', storageName: 'receipts', mountOptions: 'uid=1000,gid=1000,dir_mode=0700,file_mode=0600,cache=strict' }]
    }
  }
}]
