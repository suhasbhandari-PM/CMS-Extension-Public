/**
 * Check specific page/profile ID
 */

const config = require('./config.json');

const PAGE_ID = '61587069754923'; // From the URL

async function checkPage() {
  console.log('='.repeat(60));
  console.log('Checking Page/Profile: ' + PAGE_ID);
  console.log('='.repeat(60) + '\n');

  // Try to get page info
  const pageUrl = `https://graph.facebook.com/v21.0/${PAGE_ID}?fields=id,name,instagram_business_account&access_token=${config.access_token}`;

  console.log('Fetching page information...\n');

  const response = await fetch(pageUrl);
  const data = await response.json();

  if (data.error) {
    console.log('❌ Error:', data.error.message);
    console.log('\nThis could mean:');
    console.log('1. This is a personal profile, not a Page');
    console.log('2. Your token doesn\'t have access to this page');
    console.log('3. You need to be an admin of this page\n');
    return;
  }

  console.log('✓ Found:');
  console.log(`Name: ${data.name}`);
  console.log(`ID: ${data.id}\n`);

  // Check for Instagram connection
  if (data.instagram_business_account) {
    console.log('✓ Instagram account connected!');
    console.log(`Instagram ID: ${data.instagram_business_account.id}\n`);

    // Get Instagram details using page access token
    // First, get the page access token
    const pagesUrl = `https://graph.facebook.com/v21.0/me/accounts?fields=id,access_token&access_token=${config.access_token}`;
    const pagesResponse = await fetch(pagesUrl);
    const pagesData = await pagesResponse.json();

    let pageAccessToken = config.access_token;

    if (pagesData.data) {
      const thisPage = pagesData.data.find(p => p.id === PAGE_ID);
      if (thisPage) {
        pageAccessToken = thisPage.access_token;
        console.log('✓ Got page access token\n');
      }
    }

    // Get Instagram username
    const igUrl = `https://graph.facebook.com/v21.0/${data.instagram_business_account.id}?fields=username,followers_count,media_count&access_token=${pageAccessToken}`;
    const igResponse = await fetch(igUrl);
    const igData = await igResponse.json();

    if (igData.username) {
      console.log('Instagram Details:');
      console.log(`Username: @${igData.username}`);
      console.log(`Followers: ${igData.followers_count}`);
      console.log(`Posts: ${igData.media_count}\n`);

      console.log('='.repeat(60));
      console.log('✅ SUCCESS! Update your config.json:');
      console.log('='.repeat(60));
      console.log(`\n"instagram_account_id": "${data.instagram_business_account.id}",`);

      if (pagesData.data && pagesData.data.find(p => p.id === PAGE_ID)) {
        console.log(`"access_token": "${pagesData.data.find(p => p.id === PAGE_ID).access_token}"\n`);
      } else {
        console.log(`"access_token": "${config.access_token}"\n`);
      }
    } else if (igData.error) {
      console.log('❌ Error getting Instagram details:', igData.error.message);
    }

  } else {
    console.log('❌ No Instagram account connected to this page\n');
    console.log('To connect:');
    console.log('1. Go to: https://www.facebook.com/' + PAGE_ID);
    console.log('2. Settings → Instagram');
    console.log('3. Connect your Instagram account (dhtestinginsta)\n');
  }
}

checkPage();
