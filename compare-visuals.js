const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Paths
const baselineDir = path.join(__dirname, 'cypress', 'screenshots', 'baseline');
const currentDir = path.join(__dirname, 'cypress', 'screenshots', '05-visual-regression.cy.js');
const diffDir = path.join(__dirname, 'cypress', 'screenshots', 'diff');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m'
};

console.log(`${colors.blue}========================================${colors.reset}`);
console.log(`${colors.magenta}  Visual Regression Comparison Tool${colors.reset}`);
console.log(`${colors.blue}========================================${colors.reset}\n`);

// Check if baseline exists
if (!fs.existsSync(baselineDir)) {
  console.log(`${colors.red}Baseline folder not found!${colors.reset}`);
  console.log(`${colors.yellow}Please create baseline first:${colors.reset}`);
  console.log(`   1. Run: npm run cy:run:visual`);
  console.log(`   2. Copy screenshots to baseline folder`);
  console.log(`   3. Run this script again\n`);
  process.exit(1);
}

// Check if current screenshots exist
if (!fs.existsSync(currentDir)) {
  console.log(`${colors.red}Current screenshots not found!${colors.reset}`);
  console.log(`${colors.yellow}Please run tests first:${colors.reset}`);
  console.log(`   npm run cy:run:visual\n`);
  process.exit(1);
}

// Create diff directory
if (!fs.existsSync(diffDir)) {
  fs.mkdirSync(diffDir, { recursive: true });
  console.log(`${colors.green}✓ Created diff folder${colors.reset}\n`);
}

// Get all baseline files
const baselineFiles = fs.readdirSync(baselineDir).filter(file => file.endsWith('.png'));
console.log(`${colors.blue}📊 Found ${baselineFiles.length} baseline screenshots${colors.reset}\n`);

let totalCompared = 0;
let identical = 0;
let different = 0;
let missing = 0;

// Compare each file
baselineFiles.forEach(filename => {
  const baselinePath = path.join(baselineDir, filename);
  const currentPath = path.join(currentDir, filename);
  const diffPath = path.join(diffDir, `diff-${filename}`);

  // Check if current file exists
  if (!fs.existsSync(currentPath)) {
    console.log(`${colors.yellow}Missing: ${filename}${colors.reset}`);
    missing++;
    return;
  }

  totalCompared++;

  try {
    // Simple file size comparison first
    const baselineStats = fs.statSync(baselinePath);
    const currentStats = fs.statSync(currentPath);
    
    const sizeDiff = Math.abs(baselineStats.size - currentStats.size);
    const percentDiff = (sizeDiff / baselineStats.size) * 100;

    if (sizeDiff === 0) {
      console.log(`${colors.green}✓ Identical: ${filename}${colors.reset}`);
      identical++;
    } else if (percentDiff < 1) {
      console.log(`${colors.green}✓ Very similar: ${filename} (${percentDiff.toFixed(2)}% size diff)${colors.reset}`);
      identical++;
    } else {
      console.log(`${colors.red}✗ Different: ${filename} (${percentDiff.toFixed(2)}% size diff)${colors.reset}`);
      different++;
      
      // Try to create visual diff using ImageMagick (if available)
      try {
        execSync(`compare "${baselinePath}" "${currentPath}" "${diffPath}"`, { 
          stdio: 'ignore',
          timeout: 5000 
        });
        console.log(`  ${colors.magenta}→ Diff saved: diff-${filename}${colors.reset}`);
      } catch (err) {
        // ImageMagick not available, just note the difference
        console.log(`  ${colors.yellow}→ Install ImageMagick for visual diff${colors.reset}`);
      }
    }
  } catch (error) {
    console.log(`${colors.red}✗ Error comparing: ${filename}${colors.reset}`);
    console.log(`  ${error.message}`);
  }
});

// Summary
console.log(`\n${colors.blue}========================================${colors.reset}`);
console.log(`${colors.magenta}  Comparison Summary${colors.reset}`);
console.log(`${colors.blue}========================================${colors.reset}`);
console.log(`Total Compared: ${totalCompared}`);
console.log(`${colors.green}Identical: ${identical}${colors.reset}`);
console.log(`${colors.red}Different: ${different}${colors.reset}`);
console.log(`${colors.yellow}Missing: ${missing}${colors.reset}`);

if (different > 0) {
  console.log(`\n${colors.yellow}Check diff folder for comparison images${colors.reset}`);
  console.log(`   Location: cypress/screenshots/diff/`);
}

console.log(`\n${colors.blue}========================================${colors.reset}\n`);

// Exit with error code if differences found
process.exit(different > 0 ? 1 : 0);