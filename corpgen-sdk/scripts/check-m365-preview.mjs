const packages = [
  '@microsoft/m365agentstoolkit-cli',
  '@microsoft/m365agentsplayground',
  '@microsoft/agents-hosting'
];

async function fetchPackage(name) {
  const encoded = encodeURIComponent(name).replace('%40', '@');
  const response = await fetch(`https://registry.npmjs.org/${encoded}/latest`);
  if (!response.ok) {
    throw new Error(`Failed to read ${name}: ${response.status} ${response.statusText}`);
  }
  const body = await response.json();
  return {
    name: body.name,
    version: body.version,
    description: body.description,
    bin: body.bin ?? null,
    engines: body.engines ?? null
  };
}

const results = [];
for (const packageName of packages) {
  results.push(await fetchPackage(packageName));
}

console.log(JSON.stringify({ reviewedAt: new Date().toISOString(), packages: results }, null, 2));
