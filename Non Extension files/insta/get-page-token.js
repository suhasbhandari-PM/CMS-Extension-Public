/**
 * Get Page Access Token - Step by step guide
 */

const config = require('./config.json');

async function getPageToken() {
  console.log('='.repeat(60));
  console.log('Getting Page Access Token');
  console.log('='.repeat(60) + '\n');

  console.log('Current token info:\n');

  // Get current user info
  const meUrl = `https://graph.facebook.com/v21.0/me?access_token=${config.access_token}`;
  const meResponse = await fetch(meUrl);
  const meData = await meResponse.json();

  if (meData.error) {
    console.log('❌ Token error:', meData.error.message);
    return;
  }

  console.log(`User: ${meData.name} (ID: ${meData.id})\n`);

  // Try to get pages with more details
  console.log('Attempting to fetch pages with details...\n');
  const pagesUrl = `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account&access_token=${config.access_token}`;
  const pagesResponse = await fetch(pagesUrl);
  const pagesData = await pagesResponse.json();

  if (pagesData.error) {
    console.log('❌ Error:', pagesData.error.message);
    console.log('\nThis usually means:');
    console.log('1. You don\'t have a Facebook Page yet');
    console.log('2. Or you need to grant "pages_manage_metadata" permission\n');
    return;
  }

  if (!pagesData.data || pagesData.data.length === 0) {
    console.log('❌ No pages found for this user.\n');
    console.log('SOLUTION:\n');
    console.log('1. Create a Facebook Page at: https://www.facebook.com/pages/create');
    console.log('2. Make sure you are logged in as the user who will manage it');
    console.log('3. After creating, go to: https://developers.facebook.com/tools/explorer/');
    console.log('4. Select your app: 1621514218841253');
    console.log('5. Make sure "User Token" is selected (not "Page Token")');
    console.log('6. Add permissions: pages_show_list, pages_read_engagement, instagram_basic, instagram_content_publish');
    console.log('7. Generate Access Token');
    console.log('8. Run this script again\n');
    return;
  }

  console.log(`✓ Found ${pagesData.data.length} page(s)!\n`);

  for (const page of pagesData.data) {
    console.log('='.repeat(60));
    console.log(`Page: ${page.name}`);
    console.log(`Page ID: ${page.id}`);
    console.log(`Page Access Token: ${page.access_token.substring(0, 30)}...`);

    if (page.instagram_business_account) {
      console.log(`✓ Instagram Connected: ${page.instagram_business_account.id}`);

      // Get Instagram details
      const igUrl = `https://graph.facebook.com/v21.0/${page.instagram_business_account.id}?fields=username,followers_count,media_count&access_token=${page.access_token}`;
      const igResponse = await fetch(igUrl);
      const igData = await igResponse.json();

      if (igData.username) {
        console.log(`Instagram: @${igData.username}`);
        console.log(`Followers: ${igData.followers_count}`);
        console.log(`Posts: ${igData.media_count}`);
      }

      console.log('\n' + '='.repeat(60));
      console.log('✅ SUCCESS! Update your config.json:');
      console.log('='.repeat(60));
      console.log(`\n"instagram_account_id": "${page.instagram_business_account.id}",`);
      console.log(`"access_token": "${page.access_token}"\n`);

    } else {
      console.log('❌ No Instagram account connected to this page');
      console.log('\nTo connect:');
      console.log(`1. Go to: https://www.facebook.com/${page.id}`);
      console.log('2. Settings → Instagram');
      console.log('3. Connect your Instagram Business/Creator account\n');
    }
  }
}

getPageToken();
