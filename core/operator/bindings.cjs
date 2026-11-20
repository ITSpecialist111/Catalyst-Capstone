'use strict';
// Operator-owned. A pack can name a connection but cannot grant access to it.
const {tenantId,scopeId,bindings}=require('../../src/supervisor.cjs');
module.exports={tenantId,scopeId,bindings:bindings('pressure')};
