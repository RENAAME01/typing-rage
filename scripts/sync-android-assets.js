const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const targetDir = path.join(rootDir, 'android', 'app', 'src', 'main', 'assets', 'www');

const entriesToCopy = ['index.html', 'assets', 'css', 'dist', 'js'];

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

fs.rmSync(targetDir, { recursive: true, force: true });
fs.mkdirSync(targetDir, { recursive: true });

for (const entry of entriesToCopy) {
  const srcPath = path.join(rootDir, entry);
  const destPath = path.join(targetDir, entry);
  if (!fs.existsSync(srcPath)) {
    console.error(`Missing source entry: ${srcPath}`);
    process.exit(1);
  }
  copyRecursive(srcPath, destPath);
}

console.log(`Synced web assets to ${path.relative(rootDir, targetDir)}`);
