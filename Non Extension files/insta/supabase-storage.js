/**
 * Supabase Storage helper for temporary Instagram image hosting
 * Uploads canvas images, gets public URLs, and manages cleanup
 */

// Import your Supabase config
// const { SUPABASE_URL, SUPABASE_ANON_KEY } = require('../supabase-config');

const BUCKET_NAME = 'instagram-temp'; // Create this bucket in Supabase

/**
 * Upload a canvas blob to Supabase Storage
 * @param {Blob} blob - Image blob from canvas
 * @param {string} filename - Filename for the upload
 * @param {string} supabaseUrl - Your Supabase URL
 * @param {string} supabaseKey - Your Supabase anon key
 * @returns {Promise<string>} - Public URL of uploaded image
 */
async function uploadToSupabase(blob, filename, supabaseUrl, supabaseKey) {
  const filePath = `${getTodayFolder()}/${filename}`;

  // Upload to Supabase Storage
  const response = await fetch(
    `${supabaseUrl}/storage/v1/object/${BUCKET_NAME}/${filePath}`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': blob.type || 'image/png',
      },
      body: blob
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Upload failed: ${error.message || response.statusText}`);
  }

  // Get public URL
  const publicUrl = `${supabaseUrl}/storage/v1/object/public/${BUCKET_NAME}/${filePath}`;

  return publicUrl;
}

/**
 * Upload all canvas slides to Supabase
 * @param {Canvas} canvas - Canvas element
 * @param {Object} article - Article with slides
 * @param {Function} drawSlide - Function to draw specific slide on canvas
 * @param {string} supabaseUrl - Supabase URL
 * @param {string} supabaseKey - Supabase key
 * @returns {Promise<string[]>} - Array of public URLs
 */
async function uploadSlidesToSupabase(canvas, article, drawSlide, supabaseUrl, supabaseKey) {
  const urls = [];
  const timestamp = Date.now();

  for (let i = 0; i < article.slides.length; i++) {
    // Draw the slide on canvas
    await drawSlide(i);

    // Convert canvas to blob
    const blob = await new Promise(resolve =>
      canvas.toBlob(resolve, 'image/png', 1.0)
    );

    // Generate unique filename
    const filename = `${sanitizeFilename(article.title)}-slide-${i + 1}-${timestamp}.png`;

    // Upload to Supabase
    const url = await uploadToSupabase(blob, filename, supabaseUrl, supabaseKey);

    urls.push(url);
    console.log(`Uploaded slide ${i + 1}/${article.slides.length}: ${url}`);
  }

  return urls;
}

/**
 * Delete a specific image from Supabase Storage
 * @param {string} filePath - Path to file (without bucket name)
 * @param {string} supabaseUrl - Supabase URL
 * @param {string} supabaseKey - Supabase key
 */
async function deleteFromSupabase(filePath, supabaseUrl, supabaseKey) {
  const response = await fetch(
    `${supabaseUrl}/storage/v1/object/${BUCKET_NAME}/${filePath}`,
    {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  if (!response.ok && response.status !== 404) {
    throw new Error(`Delete failed: ${response.statusText}`);
  }

  return true;
}

/**
 * Delete all files in today's folder (EOD cleanup)
 * @param {string} supabaseUrl - Supabase URL
 * @param {string} supabaseKey - Supabase key
 */
async function deleteTodaysImages(supabaseUrl, supabaseKey) {
  const todayFolder = getTodayFolder();

  // List all files in today's folder
  const response = await fetch(
    `${supabaseUrl}/storage/v1/object/list/${BUCKET_NAME}?prefix=${todayFolder}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  if (!response.ok) {
    throw new Error(`List failed: ${response.statusText}`);
  }

  const files = await response.json();

  // Delete each file
  const filePaths = files.map(file => `${todayFolder}/${file.name}`);

  if (filePaths.length === 0) {
    console.log('No files to delete today');
    return 0;
  }

  const deleteResponse = await fetch(
    `${supabaseUrl}/storage/v1/object/${BUCKET_NAME}`,
    {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prefixes: filePaths })
    }
  );

  if (!deleteResponse.ok) {
    throw new Error(`Batch delete failed: ${deleteResponse.statusText}`);
  }

  console.log(`Deleted ${filePaths.length} files from ${todayFolder}`);
  return filePaths.length;
}

/**
 * Delete old images (older than X days)
 * @param {number} daysOld - Delete images older than this many days
 * @param {string} supabaseUrl - Supabase URL
 * @param {string} supabaseKey - Supabase key
 */
async function deleteOldImages(daysOld, supabaseUrl, supabaseKey) {
  // List all folders
  const response = await fetch(
    `${supabaseUrl}/storage/v1/object/list/${BUCKET_NAME}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
      }
    }
  );

  if (!response.ok) {
    throw new Error(`List failed: ${response.statusText}`);
  }

  const folders = await response.json();
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);

  let totalDeleted = 0;

  for (const folder of folders) {
    // Folder name format: YYYY-MM-DD
    const folderDate = new Date(folder.name);

    if (folderDate < cutoffDate) {
      // Delete all files in this old folder
      const deleteResponse = await fetch(
        `${supabaseUrl}/storage/v1/object/${BUCKET_NAME}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${supabaseKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ prefixes: [folder.name] })
        }
      );

      if (deleteResponse.ok) {
        console.log(`Deleted folder: ${folder.name}`);
        totalDeleted++;
      }
    }
  }

  console.log(`Deleted ${totalDeleted} old folders`);
  return totalDeleted;
}

/**
 * Get today's folder name (YYYY-MM-DD format)
 */
function getTodayFolder() {
  const today = new Date();
  return today.toISOString().split('T')[0]; // YYYY-MM-DD
}

/**
 * Sanitize filename
 */
function sanitizeFilename(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
}

/**
 * Complete workflow: Upload slides, post to Instagram, optionally cleanup
 */
async function uploadPostAndCleanup(canvas, article, drawSlide, caption, supabaseUrl, supabaseKey, cleanupAfter = false) {
  console.log('Starting upload and post workflow...');

  // Step 1: Upload slides to Supabase
  const imageUrls = await uploadSlidesToSupabase(canvas, article, drawSlide, supabaseUrl, supabaseKey);

  console.log(`Uploaded ${imageUrls.length} slides`);

  // Step 2: Post to Instagram
  const { postCarousel } = require('./instagram-poster');
  const mediaId = await postCarousel(imageUrls, caption);

  console.log(`✅ Posted to Instagram! Media ID: ${mediaId}`);

  // Step 3: Optional cleanup (if cleanupAfter is true)
  if (cleanupAfter) {
    // Wait a bit to ensure Instagram has downloaded the images
    console.log('Waiting 30 seconds before cleanup...');
    await new Promise(resolve => setTimeout(resolve, 30000));

    // Delete the images we just uploaded
    for (const url of imageUrls) {
      const filePath = url.split(`${BUCKET_NAME}/`)[1];
      await deleteFromSupabase(filePath, supabaseUrl, supabaseKey);
    }

    console.log('Cleanup complete');
  }

  return { mediaId, imageUrls };
}

module.exports = {
  uploadToSupabase,
  uploadSlidesToSupabase,
  deleteFromSupabase,
  deleteTodaysImages,
  deleteOldImages,
  uploadPostAndCleanup,
  BUCKET_NAME
};
