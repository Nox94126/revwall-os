const fs = require('fs');
const path = require('path');

function findPageFiles(dir, files = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'api' && entry.name !== 'node_modules') {
      findPageFiles(fullPath, files);
    } else if (entry.name === 'page.tsx') {
      files.push(fullPath);
    }
  }
  return files;
}

const appDir = path.join(__dirname, 'src', 'app');
const pageFiles = findPageFiles(appDir);

let fixedCount = 0;
for (const file of pageFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const usesPrisma = content.includes('prisma') || content.includes('getCurrentUser') || content.includes('getSessionUserId');
  if (usesPrisma && !content.includes('export const dynamic')) {
    const newContent = 'export const dynamic = "force-dynamic";\n\n' + content;
    fs.writeFileSync(file, newContent);
    fixedCount++;
    console.log('Fixed:', file);
  }
}
console.log(`Done. Fixed ${fixedCount} of ${pageFiles.length} page files checked.`);