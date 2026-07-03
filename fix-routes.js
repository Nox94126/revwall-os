const fs = require('fs');
const path = require('path');

function findRouteFiles(dir, files = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findRouteFiles(fullPath, files);
    } else if (entry.name === 'route.ts') {
      files.push(fullPath);
    }
  }
  return files;
}

const apiDir = path.join(__dirname, 'src', 'app', 'api');
const routeFiles = findRouteFiles(apiDir);

let fixedCount = 0;
for (const file of routeFiles) {
  const content = fs.readFileSync(file, 'utf8');
  if (!content.includes('export const dynamic')) {
    const newContent = 'export const dynamic = "force-dynamic";\n\n' + content;
    fs.writeFileSync(file, newContent);
    fixedCount++;
    console.log('Fixed:', file);
  }
}
console.log(`Done. Fixed ${fixedCount} of ${routeFiles.length} route files.`);