import * as fs from 'fs';
import * as path from 'path';

function walk(dir: string, callback: (filepath: string) => void) {
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    const filepath = path.join(dir, file);
    const stat = fs.statSync(filepath);
    if (stat && stat.isDirectory()) {
      walk(filepath, callback);
    } else {
      callback(filepath);
    }
  });
}

let replacedCount = 0;

walk(path.join(__dirname, '../src'), (filepath) => {
  if (filepath.endsWith('.tsx') || filepath.endsWith('.ts')) {
    const content = fs.readFileSync(filepath, 'utf8');
    if (content.includes('[#d4af37]')) {
      const newContent = content.replace(/\[#d4af37\]/g, 'gold');
      fs.writeFileSync(filepath, newContent, 'utf8');
      replacedCount++;
      console.log(`Updated ${filepath}`);
    }
  }
});

console.log(`Replaced in ${replacedCount} files.`);
