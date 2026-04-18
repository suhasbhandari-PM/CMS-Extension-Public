/**
 * Diagnostic tool to check account setup
 */

const config = require('./config.json');

async function checkToken() {
  console.log('='.repeat(60));
  console.log('Instagram API Diagnostics');
  console.log('='.repeat(60) + '\n');

  // Check 1: Token info
  console.log('1. Checking access token...\n');
  try {
    const tokenUrl = `https://graph.facebook.com/v21.0/me?access_token=${config.access_token}`;
    const response = await fetch(tokenUrl);
    const data = await response.json();

    if (data.error) {
      console.log('❌ Token Error:', data.error.message);
      console.log('\nThe token might be expired or invalid.');
      console.log('Get a new token from: https://developers.facebook.com/tools/explorer/\n');
      return;
    }

    console.log('✓ Token is valid!');
    console.log(`   User: ${data.name} (ID: ${data.id})\n`);

    // Check 2: Token permissions
    console.log('2. Checking token permissions...\n');
    const permUrl = `https://graph.facebook.com/v21.0/me/permissions?access_token=${config.access_token}`;
    const permResponse = await fetch(permUrl);
    const permData = await permResponse.json();

    if (permData.data) {
      const grantedPerms = permData.data.filter(p => p.status === 'granted').map(p => p.permission);
      console.log('✓ Granted permissions:');
      grantedPerms.forEach(perm => console.log(`   - ${perm}`));

      const required = ['instagram_basic', 'instagram_content_publish', 'pages_read_engagement', 'pages_show_list'];
      const missing = required.filter(r => !grantedPerms.includes(r));

      if (missing.length > 0) {
        console.log('\n⚠️  Missing required permissions:');
        missing.forEach(perm => console.log(`   - ${perm}`));
        console.log('\nAdd these in Graph API Explorer and generate a new token.\n');
      } else {
        console.log('\n✓ All required permissions are granted!\n');
      }
    }

    // Check 3: Facebook Pages
    console.log('3. Checking Facebook Pages...\n');
    const pagesUrl = `https://graph.facebook.com/v21.0/me/accounts?access_token=${config.access_token}`;
    const pagesResponse = await fetch(pagesUrl);
    const pagesData = await pagesResponse.json();

    if (pagesData.error) {
      console.log('❌ Error fetching pages:', pagesData.error.message);
      return;
    }

    if (!pagesData.data || pagesData.data.length === 0) {
      console.log('❌ No Facebook Pages found.\n');
      console.log('Your Instagram Business account must be connected to a Facebook Page.');
      console.log('\nHow to fix:');
      console.log('1. Go to your Instagram app settings');
      console.log('2. Account → Account type and tools');
      console.log('3. Switch to Professional Account → Business');
      console.log('4. Connect to a Facebook Page\n');
      console.log('OR create a Facebook Page at: https://www.facebook.com/pages/create\n');
      return;
    }

    console.log(`✓ Found ${pagesData.data.length} Facebook Page(s):\n`);

    // Check each page for Instagram connection
    for (const page of pagesData.data) {
      console.log(`📄 Page: ${page.name} (ID: ${page.id})`);

      const igUrl = `https://graph.facebook.com/v21.0/${page.id}?fields=instagram_business_account&access_token=${page.access_token}`;
      const igResponse = await fetch(igUrl);
      const igData = await igResponse.json();

      if (igData.instagram_business_account) {
        console.log(`   ✓ Instagram Business Account: ${igData.instagram_business_account.id}`);

        // Get Instagram username
        const detailsUrl = `https://graph.facebook.com/v21.0/${igData.instagram_business_account.id}?fields=username,followers_count&access_token=${page.access_token}`;
        const detailsResponse = await fetch(detailsUrl);
        const detailsData = await detailsResponse.json();

        if (detailsData.username) {
          console.log(`   Username: @${detailsData.username}`);
          console.log(`   Followers: ${detailsData.followers_count}`);
        }

        console.log('\n' + '='.repeat(60));
        console.log('✅ FOUND YOUR INSTAGRAM ACCOUNT!');
        console.log('='.repeat(60));
        console.log('\nUpdate your config.json with:');
        console.log(`"instagram_account_id": "${igData.instagram_business_account.id}"\n`);

      } else {
        console.log('   ❌ No Instagram account connected to this page\n');
      }
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkToken();
