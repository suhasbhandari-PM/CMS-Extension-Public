/**
 * Example usage of Instagram poster
 */

const { postSingleImage, postCarousel } = require('./instagram-poster');

// Example 1: Post a single image
async function exampleSinglePost() {
  try {
    await postSingleImage(
      'https://thumbor-stg.assettype.com/prajavani2/2026-01-22/jdj66782/Submitted-report-to-airline-police-over-assault-on-passenger-by-pilot-at-Delh-slide-01.png',
      'Your caption here #hashtag'
    );
  } catch (error) {
    console.error('Error:', error.message);
  }
}

// Example 2: Post a carousel with your 5 slides
async function exampleCarouselPost() {
  const imageUrls = [
    'https://thumbor-stg.assettype.com/prajavani2/2026-01-22/jdj66782/Submitted-report-to-airline-police-over-assault-on-passenger-by-pilot-at-Delh-slide-01.png',
    'https://thumbor-stg.assettype.com/prajavani2/2026-01-22/wi0ty9av/Submitted-report-to-airline-police-over-assault-on-passenger-by-pilot-at-Delh-slide-02.png',
    'https://thumbor-stg.assettype.com/prajavani2/2026-01-22/cx9ylan4/Submitted-report-to-airline-police-over-assault-on-passenger-by-pilot-at-Delh-slide-03.png',
    'https://thumbor-stg.assettype.com/prajavani2/2026-01-22/7sbed9py/Submitted-report-to-airline-police-over-assault-on-passenger-by-pilot-at-Delh-slide-04.png',
    'https://thumbor-stg.assettype.com/prajavani2/2026-01-22/axy7qo1e/Submitted-report-to-airline-police-over-assault-on-passenger-by-pilot-at-Delh-slide-05.png'
  ];

  try {
    await postCarousel(
      imageUrls,
      'Check out these slides! 📸 #carousel #instagram'
    );
  } catch (error) {
    console.error('Error:', error.message);
  }
}

// Run the example you want:
// Uncomment one of these lines:

// exampleSinglePost();
exampleCarouselPost();
