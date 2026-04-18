/**
 * Test Instagram API connection
 */

const config = require("./config.json");

const GRAPH_API_URL = `https://graph.instagram.com/${config.api_version || "v25.0"}`;
const TEST_IMAGE_URL =
  "https://thumbor-stg.assettype.com/prajavani2/2026-01-22/jdj66782/Submitted-report-to-airline-police-over-assault-on-passenger-by-pilot-at-Delh-slide-01.png";

function normalizeMe(payload) {
  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    return payload;
  }
  if (Array.isArray(payload?.data) && payload.data[0]) {
    return payload.data[0];
  }
  return {};
}

async function testConnection() {
  console.log("=".repeat(60));
  console.log("Testing Instagram API Connection");
  console.log("=".repeat(60) + "\n");

  console.log("1. Getting account details from /me...\n");
  const url =
    `${GRAPH_API_URL}/me?fields=user_id,username,account_type,followers_count,media_count&access_token=` +
    encodeURIComponent(config.access_token || "");
  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok || data?.error) {
    console.log("Error:", data?.error?.message || data);
    console.log("\nPossible issues:");
    console.log("- Access token is missing or expired");
    console.log("- instagram_account_id does not match the token owner");
    console.log("- Token was generated for the old Facebook/Page flow instead of Instagram Login\n");
    return false;
  }

  const me = normalizeMe(data);
  const igAccountId = config.instagram_account_id || me.user_id || "";

  console.log("Connection successful!\n");
  console.log("Account Details:");
  console.log(`  Username: @${me.username}`);
  console.log(`  Instagram User ID: ${igAccountId}`);
  console.log(`  Account Type: ${me.account_type}`);
  console.log(`  Followers: ${me.followers_count}`);
  console.log(`  Posts: ${me.media_count}\n`);

  console.log("2. Testing posting permissions...\n");

  const testUrl = `${GRAPH_API_URL}/${igAccountId}/media`;
  const params = new URLSearchParams({
    image_url: TEST_IMAGE_URL,
    caption: "Test post - will not be published",
    access_token: config.access_token,
  });

  const testResponse = await fetch(testUrl, {
    method: "POST",
    body: params,
  });

  const testData = await testResponse.json();

  if (!testResponse.ok || testData?.error) {
    console.log("Posting permission error:", testData?.error?.message || testData);
    console.log("\nYou can view account info but cannot post.");
    console.log('Make sure your token has "instagram_business_content_publish".\n');
    return false;
  }

  console.log("Posting permissions confirmed!\n");
  console.log(`Test container created: ${testData.id}`);
  console.log("(Not published - just testing)\n");

  console.log("=".repeat(60));
  console.log("ALL TESTS PASSED");
  console.log("=".repeat(60));
  console.log("\nYou are ready to post to Instagram!");
  console.log("Try: node example-usage.js\n");

  return true;
}

testConnection();
