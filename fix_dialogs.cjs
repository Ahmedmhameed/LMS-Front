const fs = require('fs');
const path = require('path');

const overlayRegex = /className="fixed inset-0 z-50 (?:bg-slate-900\/50|bg-black\/70|bg-black\/50) backdrop-blur-sm/g;
const overlayTarget = 'className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm';

const overlayRegex2 = /className="fixed inset-0 bg-black\/70 backdrop-blur-sm flex items-center justify-center p-4 z-50"/g;
const overlayTarget2 = 'className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"';

const modalRegex1 = /className="bg-white rounded-2xl/g;
const modalTarget1 = 'className="bg-white dark:bg-surface-elevated border dark:border-border rounded-2xl';

const modalRegex2 = /className="bg-white rounded-xl/g;
const modalTarget2 = 'className="bg-white dark:bg-surface-elevated border dark:border-border rounded-2xl';

function walk(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) {
      walk(full);
    } else if (full.endsWith('.tsx')) {
      processFile(full);
    }
  }
}

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  if (overlayRegex.test(content)) {
    content = content.replace(overlayRegex, overlayTarget);
    changed = true;
  }
  if (overlayRegex2.test(content)) {
    content = content.replace(overlayRegex2, overlayTarget2);
    changed = true;
  }
  if (modalRegex1.test(content)) {
    content = content.replace(modalRegex1, modalTarget1);
    changed = true;
  }
  if (modalRegex2.test(content)) {
    content = content.replace(modalRegex2, modalTarget2);
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, content);
    console.log('Fixed dialog in ' + filePath);
  }
}

walk('src');
