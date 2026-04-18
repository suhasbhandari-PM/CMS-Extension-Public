/**
 * Helper for uploading canvas images to your server before posting to Instagram
 */

/**
 * Upload a canvas blob to your image server and return public URL
 * @param {Blob} blob - Image blob from canvas
 * @param {string} filename - Filename for the upload
 * @returns {Promise<string>} - Public URL of uploaded image
 */
async function uploadToServer(blob, filename) {
  // TODO: Replace with your actual upload endpoint
  const UPLOAD_ENDPOINT = 'YOUR_UPLOAD_API_ENDPOINT';

  const formData = new FormData();
  formData.append('image', blob, filename);

  const response = await fetch(UPLOAD_ENDPOINT, {
    method: 'POST',
    body: formData,
    // Add auth headers if needed
    // headers: {
    //   'Authorization': 'Bearer YOUR_TOKEN'
    // }
  });

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.statusText}`);
  }

  const data = await response.json();

  // Adjust this based on your API response format
  return data.url; // Should return: https://thumbor-stg.assettype.com/.../image.png
}

/**
 * Upload all canvas slides for an article
 * @param {Canvas} canvas - Canvas element
 * @param {Object} article - Article with slides
 * @param {Function} drawSlide - Function to draw a specific slide
 * @returns {Promise<string[]>} - Array of public URLs
 */
async function uploadAllSlides(canvas, article, drawSlide) {
  const urls = [];

  for (let i = 0; i < article.slides.length; i++) {
    // Draw the slide on canvas
    await drawSlide(i);

    // Convert canvas to blob
    const blob = await new Promise(resolve =>
      canvas.toBlob(resolve, 'image/png', 1.0)
    );

    // Upload and get URL
    const filename = `${sanitizeFilename(article.title)}-slide-${i + 1}.png`;
    const url = await uploadToServer(blob, filename);

    urls.push(url);
    console.log(`Uploaded slide ${i + 1}/${article.slides.length}: ${url}`);
  }

  return urls;
}

function sanitizeFilename(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
}

/**
 * Complete flow: Upload slides and post to Instagram
 */
async function uploadAndPostToInstagram(canvas, article, drawSlide, caption) {
  console.log('Starting upload and post process...');

  // Step 1: Upload all slides
  console.log('Uploading slides...');
  const imageUrls = await uploadAllSlides(canvas, article, drawSlide);

  // Step 2: Post to Instagram
  console.log('Posting to Instagram...');
  const { postCarousel } = require('./instagram-poster');
  const mediaId = await postCarousel(imageUrls, caption);

  console.log(`✅ Successfully posted! Media ID: ${mediaId}`);
  return { mediaId, imageUrls };
}

module.exports = {
  uploadToServer,
  uploadAllSlides,
  uploadAndPostToInstagram
};
