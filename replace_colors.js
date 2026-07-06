const fs = require('fs');
const path = require('path');

const walkSync = (dir, filelist = []) => {
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    if (fs.statSync(dirFile).isDirectory()) {
      filelist = walkSync(dirFile, filelist);
    } else if (dirFile.endsWith('.tsx') || dirFile.endsWith('.ts')) {
      filelist.push(dirFile);
    }
  });
  return filelist;
};

const files = walkSync('c:/studies/e-com/frontend/src');

const replacements = [
  [/from-purple-900 via-purple-800 to-pink-800/g, 'hero-overlay'],
  [/from-purple-600 to-pink-600/g, 'from-primary to-accent'],
  [/hover:from-purple-700 hover:to-pink-700/g, 'hover:from-primary/90 hover:to-accent/90'],
  [/bg-purple-600/g, 'bg-primary'],
  [/text-purple-600/g, 'text-primary'],
  [/hover:text-purple-600/g, 'hover:text-primary'],
  [/text-purple-700/g, 'text-primary'],
  [/hover:text-purple-700/g, 'hover:text-primary'],
  [/text-purple-100/g, 'text-primary-foreground/80'],
  [/text-purple-200/g, 'text-primary-foreground/60'],
  [/bg-purple-100/g, 'bg-primary/10'],
  [/bg-purple-50/g, 'bg-primary/5'],
  [/dark:bg-purple-900\/20/g, 'dark:bg-primary/20'],
  [/text-purple-400/g, 'text-primary'],
  [/border-purple-600/g, 'border-primary'],
  [/bg-pink-100/g, 'bg-accent/10'],
  [/text-pink-600/g, 'text-accent'],
  [/dark:bg-pink-900\/20/g, 'dark:bg-accent/20'],
  [/hover:to-pink-700/g, 'hover:to-accent/90'],
  [/bg-pink-500\/10/g, 'bg-accent/10'],
  [/bg-purple-500\/10/g, 'bg-primary/10']
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;
  replacements.forEach(([regex, replacement]) => {
    if (regex.test(content)) {
      content = content.replace(regex, replacement);
      changed = true;
    }
  });
  if (changed) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Updated', file);
  }
});
