#!/usr/bin/env node

/**
 * Convert kbsnap-social.svg to PNG for social sharing
 * 
 * Requirements: sharp library (npm install sharp)
 * Usage: node scripts/generate-social-preview.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

// Try to import sharp - if not available, provide install instructions
let Sharp;
try {
  Sharp = (await import('sharp')).default;
} catch (e) {
  console.error('❌ sharp library not found. Install it with:');
  console.error('   npm install --save-dev sharp');
  console.error('\nThen run: npm run generate:social-preview');
  process.exit(1);
}

const inputSvg = path.join(projectRoot, 'public', 'kbsnap-social.svg');
const outputPng = path.join(projectRoot, 'public', 'kbsnap-social.png');

// Social media standard size: 1200x630px
const WIDTH = 1200;
const HEIGHT = 630;

async function convertSvgToPng() {
  try {
    // Read SVG file
    const svgContent = fs.readFileSync(inputSvg, 'utf8');

    // Convert SVG to PNG using sharp
    // This requires SVG rendering support
    console.log(`📸 Converting SVG to PNG (${WIDTH}×${HEIGHT})...`);
    
    // Note: Sharp's SVG support requires librsvg or resvg
    // If those aren't available, we need an alternative approach
    try {
      await Sharp(inputSvg, { density: 300 })
        .resize(WIDTH, HEIGHT, {
          fit: 'contain',
          background: { r: 255, g: 255, b: 255, alpha: 1 },
        })
        .png({ quality: 90 })
        .toFile(outputPng);

      console.log(`✅ Successfully created: ${path.relative(projectRoot, outputPng)}`);
      console.log(`   Size: ${WIDTH}×${HEIGHT}px`);
      
      // Get file size
      const stats = fs.statSync(outputPng);
      console.log(`   File size: ${(stats.size / 1024).toFixed(2)} KB`);
      
      return true;
    } catch (sharpError) {
      // Sharp SVG support not available, provide alternatives
      console.error('❌ Sharp SVG rendering failed. You can:');
      console.error('1. Install system SVG renderer: librsvg or resvg');
      console.error('   - macOS: brew install librsvg');
      console.error('   - Ubuntu: sudo apt-get install librsvg2-bin');
      console.error('   - Windows: Download from https://github.com/RazrFalcon/resvg/releases');
      console.error('');
      console.error('2. Or convert manually using an online tool:');
      console.error('   - Open: https://cloudconvert.com/svg-to-png');
      console.error('   - Upload: public/kbsnap-social.svg');
      console.error('   - Settings: 1200x630px, white background');
      console.error('   - Download and save to: public/kbsnap-social.png');
      console.error('');
      console.error('3. Or use Inkscape command line:');
      console.error('   inkscape --export-type=png --export-width=1200 --export-height=630 -o public/kbsnap-social.png public/kbsnap-social.svg');
      
      throw sharpError;
    }
  } catch (error) {
    console.error('Error during conversion:', error.message);
    process.exit(1);
  }
}

// Run conversion
await convertSvgToPng();
