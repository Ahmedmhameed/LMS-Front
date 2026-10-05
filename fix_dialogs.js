const fs = require('fs');
const path = require('path');
const glob = require('glob');

const overlayRegex = /className="fixed inset-0 z-50 (?:bg-slate-900\/50|bg-black\/70|bg-black\/50) backdrop-blur-sm/g;
const overlayTarget = 'className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm';

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  if (overlayRegex.test(content)) {
    content = content.replace(overlayRegex, overlayTarget);
    changed = true;
  }
  
  // Also check if `fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50`
  const overlayRegex2 = /className="fixed inset-0 bg-black\/70 backdrop-blur-sm flex items-center justify-center p-4 z-50"/g;
  const overlayTarget2 = 'className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"';
  
  if (overlayRegex2.test(content)) {
    content = content.replace(overlayRegex2, overlayTarget2);
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, content);
    console.log('Fixed overlay in ' + filePath);
  }
}

const globPattern = 'src/**/*.tsx';
const files = glob.sync(globPattern, { absolute: true });
files.forEach(processFile);
