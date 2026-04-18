/**
 * Instagram API Poster
 * Handles posting single images and carousels to Instagram
 */

const config = require('./config.json');

const GRAPH_API_URL = `https://graph.instagram.com/${config.api_version || 'v25.0'}`;

/**
 * Step 1: Create a media container
 * @param {string} imageUrl - Publicly accessible image URL
 * @param {string} caption - Post caption
 * @returns {Promise<string>} - Container ID
 */
async function createMediaContainer(imageUrl, caption) {
  const url = `${GRAPH_API_URL}/${config.instagram_account_id}/media`;

  const params = new URLSearchParams({
    image_url: imageUrl,
    caption: caption,
    access_token: config.access_token
  });

  const response = await fetch(url, {
    method: 'POST',
    body: params
  });

  const data = await response.json();

  if (data.error) {
    throw new Error(`Failed to create container: ${data.error.message}`);
  }

  return data.id;
}

/**
 * Step 2: Publish the media container
 * @param {string} containerId - Container ID from step 1
 * @returns {Promise<string>} - Media ID
 */
async function publishMedia(containerId) {
  const url = `${GRAPH_API_URL}/${config.instagram_account_id}/media_publish`;

  const params = new URLSearchParams({
    creation_id: containerId,
    access_token: config.access_token
  });

  const response = await fetch(url, {
    method: 'POST',
    body: params
  });

  const data = await response.json();

  if (data.error) {
    throw new Error(`Failed to publish: ${data.error.message}`);
  }

  return data.id;
}

/**
 * Post a single image to Instagram
 * @param {string} imageUrl - Publicly accessible image URL
 * @param {string} caption - Post caption
 */
async function postSingleImage(imageUrl, caption) {
  console.log('Creating media container...');
  const containerId = await createMediaContainer(imageUrl, caption);

  console.log(`Container created: ${containerId}`);
  console.log('Waiting for processing...');

  // Wait a bit for Instagram to process the image
  await new Promise(resolve => setTimeout(resolve, 5000));

  console.log('Publishing media...');
  const mediaId = await publishMedia(containerId);

  console.log(`✓ Posted successfully! Media ID: ${mediaId}`);
  return mediaId;
}

/**
 * Create a carousel container (for multiple images)
 * @param {string[]} imageUrls - Array of image URLs
 * @param {string} caption - Post caption
 */
async function postCarousel(imageUrls, caption) {
  console.log(`Creating carousel with ${imageUrls.length} images...`);

  // Step 1: Create containers for each image
  const childContainerIds = [];
  for (let i = 0; i < imageUrls.length; i++) {
    console.log(`Creating container ${i + 1}/${imageUrls.length}...`);
    const url = `${GRAPH_API_URL}/${config.instagram_account_id}/media`;

    const params = new URLSearchParams({
      image_url: imageUrls[i],
      is_carousel_item: 'true',
      access_token: config.access_token
    });

    const response = await fetch(url, {
      method: 'POST',
      body: params
    });

    const data = await response.json();

    if (data.error) {
      throw new Error(`Failed to create child container ${i + 1}: ${data.error.message}`);
    }

    childContainerIds.push(data.id);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('All child containers created:', childContainerIds);

  // Step 2: Create carousel container
  console.log('Creating carousel container...');
  const carouselUrl = `${GRAPH_API_URL}/${config.instagram_account_id}/media`;

  const carouselParams = new URLSearchParams({
    media_type: 'CAROUSEL',
    children: childContainerIds.join(','),
    caption: caption,
    access_token: config.access_token
  });

  const carouselResponse = await fetch(carouselUrl, {
    method: 'POST',
    body: carouselParams
  });

  const carouselData = await carouselResponse.json();

  if (carouselData.error) {
    throw new Error(`Failed to create carousel: ${carouselData.error.message}`);
  }

  console.log(`Carousel container created: ${carouselData.id}`);
  console.log('Waiting for processing...');

  // Wait for Instagram to process
  await new Promise(resolve => setTimeout(resolve, 10000));

  // Step 3: Publish carousel
  console.log('Publishing carousel...');
  const mediaId = await publishMedia(carouselData.id);

  console.log(`✓ Carousel posted successfully! Media ID: ${mediaId}`);
  return mediaId;
}

module.exports = {
  postSingleImage,
  postCarousel
};
