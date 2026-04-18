/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const PRESENTATION_ROOT = path.resolve(__dirname, '..');
const INSTAGRAM_OUTPUT_DIR = path.resolve(PRESENTATION_ROOT, 'outputs', 'instagram');
const POSTER_MODULE = path.resolve(__dirname, '..', '..', 'Non Extension files', 'insta', 'instagram-poster.js');

const dryRun = !process.argv.includes('--post');

function readPostFiles() {
  if (!fs.existsSync(INSTAGRAM_OUTPUT_DIR)) return [];
  return fs
    .readdirSync(INSTAGRAM_OUTPUT_DIR)
    .filter((name) => name.endsWith('.post.json'))
    .map((name) => path.resolve(INSTAGRAM_OUTPUT_DIR, name));
}

async function main() {
  const files = readPostFiles();
  if (!files.length) {
    console.log('No Instagram payload files found. Run build-type-assets.js first.');
    process.exit(1);
  }

  if (dryRun) {
    console.log('Dry run mode (no live posting). Files prepared:');
    files.forEach((file) => console.log(`- ${path.basename(file)}`));
    console.log('Run with --post to publish via configured Instagram API credentials.');
    return;
  }

  const { postCarousel } = require(POSTER_MODULE);
  for (const file of files) {
    const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
    console.log(`Posting ${payload.type}...`);
    const mediaId = await postCarousel(payload.imageUrls, payload.caption);
    console.log(`Posted ${payload.type} with media ID: ${mediaId}`);
  }
}

main().catch((err) => {
  console.error(err && err.message ? err.message : err);
  process.exit(1);
});
