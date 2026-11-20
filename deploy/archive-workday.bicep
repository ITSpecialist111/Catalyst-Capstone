targetScope = 'resourceGroup'
param location string = 'swedencentral'
@secure()
param operatorId string
param tenantId string
param clientId string
param image string

resource networkEnv 'Microsoft.App/managedEnvironments@2026-07-01' existing = { name: 'cae-capstone-v3-archive' }
resource mi 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' existing = { name: 'id-capstone-v3' }
var azureIdentity = { type: 'UserAssigned', userAssignedIdentities: { '${mi.id}': {} } }
var registry = [{ server: 'crcatalystdev943d.azurecr.io', identity: mi.id }]
var mount = [{ volumeName: 'receipts', mountPath: '/mnt/receipts' }]
var volume = [{ name: 'receipts', storageType: 'AzureFile', storageName: 'receipts', mountOptions: 'uid=1000,gid=1000,dir_mode=0700,file_mode=0600,cache=strict' }]
var settings = [
  { name: 'CATALYST_RECORDS_DIR', value: '/mnt/receipts' }
  { name: 'CATALYST_OPERATOR_OIDS', secretRef: 'operator-id' }
  { name: 'CATALYST_CLIENT_ID', value: clientId }
  { name: 'CATALYST_TENANT_ID', value: tenantId }
  { name: 'AZURE_CLIENT_ID', value: mi.properties.clientId }
  { name: 'CAPSTONE_CALL_MODE', value: 'off' }
]
resource archiveWeb 'Microsoft.App/containerApps@2025-01-01' = {
  name: 'ca-cap3-archive-web'
  location: location
  tags: { workload: 'capstone-v3', purpose: 'private-operator-surface' }
  identity: { type: 'SystemAssigned, UserAssigned', userAssignedIdentities: { '${mi.id}': {} } }
  properties: {
    environmentId: networkEnv.id
    workloadProfileName: 'Consumption'
    configuration: {
      activeRevisionsMode: 'Single'
      registries: registry
      secrets: [{ name: 'operator-id', value: operatorId }]
      ingress: { external: false, targetPort: 8080, allowInsecure: false, transport: 'auto' }
    }
    template: {
      scale: { minReplicas: 0, maxReplicas: 1 }
      containers: [{
        name: 'web'
        image: image
        env: concat(settings,[{ name: 'AZURE_SPEECH_ENDPOINT', value: 'https://ais-catalyst-dev-943d.cognitiveservices.azure.com/' }])
        resources: { cpu: json('0.5'), memory: '1Gi' }
        volumeMounts: mount
        probes: [{ type: 'Readiness', httpGet: { path: '/healthz', port: 8080 }, periodSeconds: 10 }]
      }]
      volumes: volume
    }
  }
}
resource daily 'Microsoft.App/jobs@2025-01-01' = {
  name: 'job-cap3-site-workday'
  location: location
  tags: { workload: 'capstone-v3', purpose: 'synthetic-only-weekday' }
  identity: azureIdentity
  properties: {
    environmentId: networkEnv.id
    workloadProfileName: 'Consumption'
    configuration: {
      triggerType: 'Schedule'
      scheduleTriggerConfig: { cronExpression: '0 8 * * 1-5', parallelism: 1, replicaCompletionCount: 1 }
      replicaRetryLimit: 0
      replicaTimeout: 120
      registries: registry
      secrets: [{ name: 'operator-id', value: operatorId }]
    }
    template: {
      containers: [{
        name: 'workday'
        image: image
        command: ['node']
        args: ['src/daily-shift.cjs']
        env: concat(settings,[
          { name: 'CATALYST_DAILY_OWNER', secretRef: 'operator-id' }
          { name: 'CATALYST_DAILY_SITE', value: 'BE-01' }
          { name: 'CATALYST_DAILY_MODE', value: 'synthetic-only' }
        ])
        resources: { cpu: json('0.25'), memory: '0.5Gi' }
        volumeMounts: mount
      }]
      volumes: volume
    }
  }
}
