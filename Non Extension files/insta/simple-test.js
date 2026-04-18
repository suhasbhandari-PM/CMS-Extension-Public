/**
 * Simple posting test
 */

const config = require('./config.json');

async function simpleTest() {
  console.log('Testing Instagram posting...\n');

  // Test creating a media container
  const url = `https://graph.facebook.com/v21.0/${config.instagram_account_id}/media`;

  const params = new URLSearchParams({
    image_url: 'https://thumbor-stg.assettype.com/prajavani2/2026-01-22/jdj66782/Submitted-report-to-airline-police-over-assault-on-passenger-by-pilot-at-Delh-slide-01.png',
    caption: 'Test post from API',
    access_token: config.access_token
  });

  console.log('Creating media container...');

  const response = await fetch(url, {
    method: 'POST',
    body: params
  });

  const data = await response.json();

  if (data.error) {
    console.log('\n❌ Error:', data.error.message);
    console.log('Error code:', data.error.code);
    console.log('\nFull error:', JSON.stringify(data.error, null, 2));
  } else {
    console.log('\n✅ SUCCESS!');
    console.log('Container ID:', data.id);
    console.log('\nThis means you can post to Instagram!');
    console.log('The container is created but NOT published yet.');
    console.log('\nTo actually publish, you would call:');
    console.log(`POST /${config.instagram_account_id}/media_publish with creation_id=${data.id}`);
  }
}

simpleTest();
