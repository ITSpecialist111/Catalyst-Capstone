// Registers the gate as the site's one API function. staticwebapp.config.json rewrites every path that is not public
// to /api/paper, signed in only, and the platform passes the path the reader asked for in x-ms-original-url.
'use strict';
const { app } = require('@azure/functions');
const { createGate } = require('./gate');

const gate = createGate();

app.http('paper', {
  methods: ['GET', 'HEAD'],
  authLevel: 'anonymous',
  route: 'paper/{*path}',
  handler: async (request) => gate.handle({
    method: request.method,
    url: request.headers.get('x-ms-original-url') || request.url,
    principal: request.headers.get('x-ms-client-principal'),
    range: request.headers.get('range'),
    ifNoneMatch: request.headers.get('if-none-match'),
  }),
});
