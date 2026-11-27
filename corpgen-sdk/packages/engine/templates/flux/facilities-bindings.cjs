'use strict';
const fixture = require('./facilities.json');

// These fixed grants read public synthetic records only. Never infer grants from packs.
module.exports = {
  tenantId: 'local-demo',
  scopeId: 'local-scope',
  bindings: {
    'fixture-work-orders': {
      capabilityIds: ['work-orders'],
      execute: async () => ({ summary: fixture.openOrder, sources: ['operator/facilities.json#/openOrder'] })
    },
    'fixture-contracts': {
      capabilityIds: ['contract-specialist'],
      execute: async () => ({ summary: fixture.serviceWindow, sources: ['operator/facilities.json#/serviceWindow'] })
    }
  }
};
