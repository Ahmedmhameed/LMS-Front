const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'src/pages/HomePage.tsx');
let content = fs.readFileSync(file, 'utf8');

// 1. max-w-6xl -> max-w-7xl
content = content.replace(/max-w-6xl/g, 'max-w-7xl');

// 2. Physical to logical
content = content.replace(/text-left/g, 'text-start');
content = content.replace(/text-right/g, 'text-end');
content = content.replace(/md:pr-10/g, 'md:pe-10');
content = content.replace(/md:pl-10/g, 'md:ps-10');
content = content.replace(/lg:pl-8/g, 'lg:ps-8');

// 3. Hero Typography
content = content.replace(
  'className="text-4xl md:text-5xl font-bold leading-tight mb-6"',
  'className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6"'
);

// 4. Hero CTA buttons
content = content.replace(
  'className="flex flex-wrap items-center gap-4"',
  'className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full"'
);
content = content.replace(
  'className="bg-lp-primary text-lp-on-primary hover:bg-lp-primary-hover px-6 py-3 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2"',
  'className="bg-lp-primary text-lp-on-primary hover:bg-lp-primary-hover px-6 py-3 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 w-full sm:w-auto text-center flex items-center justify-center min-h-[44px]"'
);
content = content.replace(
  'className="border border-lp-border-strong bg-lp-surface text-lp-text hover:bg-lp-surface-2 px-6 py-3 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2"',
  'className="border border-lp-border-strong bg-lp-surface text-lp-text hover:bg-lp-surface-2 px-6 py-3 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 w-full sm:w-auto text-center flex items-center justify-center min-h-[44px]"'
);

// 5. Final CTA buttons
content = content.replace(
  'className="flex flex-wrap items-center justify-center gap-4"',
  'className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 w-full"'
);
content = content.replace(
  'className="bg-lp-primary text-lp-on-primary hover:bg-lp-primary-hover px-8 py-3 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2"',
  'className="bg-lp-primary text-lp-on-primary hover:bg-lp-primary-hover px-8 py-3 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 w-full sm:w-auto text-center flex items-center justify-center min-h-[44px]"'
);
content = content.replace(
  'className="border border-lp-border-strong bg-lp-surface text-lp-text hover:bg-lp-surface-2 px-8 py-3 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2"',
  'className="border border-lp-border-strong bg-lp-surface text-lp-text hover:bg-lp-surface-2 px-8 py-3 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 w-full sm:w-auto text-center flex items-center justify-center min-h-[44px]"'
);

// 6. AI Grading Card CTA
content = content.replace(
  '<div className="flex gap-3">',
  '<div className="flex flex-col sm:flex-row gap-3">'
);
content = content.replace(
  '<button className="bg-lp-primary text-lp-on-primary px-4 py-2 rounded font-medium text-sm w-full transition-colors hover:bg-lp-primary-hover focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2">Approve</button>',
  '<button className="bg-lp-primary text-lp-on-primary px-4 py-2 rounded font-medium text-sm w-full transition-colors hover:bg-lp-primary-hover focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 min-h-[44px]">Approve</button>'
);
content = content.replace(
  '<button className="border border-lp-border-strong bg-lp-surface px-4 py-2 rounded font-medium text-sm w-full transition-colors hover:bg-lp-surface-2 focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2">Override score</button>',
  '<button className="border border-lp-border-strong bg-lp-surface px-4 py-2 rounded font-medium text-sm w-full transition-colors hover:bg-lp-surface-2 focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 min-h-[44px]">Override score</button>'
);

// 7. Grid Columns (Features)
content = content.replace(
  'className="border-t border-lp-border pt-16 grid sm:grid-cols-2 gap-x-12 gap-y-10"',
  'className="border-t border-lp-border pt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-10"'
);

// 8. Grid Columns (Footer)
content = content.replace(
  'className="grid md:grid-cols-4 gap-8 mb-12"',
  'className="grid sm:grid-cols-2 md:grid-cols-4 gap-8 mb-12"'
);

// 9. Touch targets for Header
content = content.replace(
  'className="p-2 text-lp-muted hover:text-lp-text hover:bg-lp-surface-2 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary"',
  'className="p-2 text-lp-muted hover:text-lp-text hover:bg-lp-surface-2 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary min-h-[44px] min-w-[44px] flex items-center justify-center"'
);
content = content.replace(
  'className="md:hidden p-2 text-lp-muted"',
  'className="md:hidden p-2 text-lp-muted min-h-[44px] min-w-[44px] flex items-center justify-center"'
);

fs.writeFileSync(file, content, 'utf8');
console.log('HomePage updated.');
