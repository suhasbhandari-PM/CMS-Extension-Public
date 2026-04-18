/**
 * Verify the Instagram Login token by reading /me and creating a test container.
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

async function verifyPermissions() {
  console.log("=".repeat(60));
  console.log("Verifying Instagram Login Token");
  console.log("=".repeat(60) + "\n");

  const meUrl =
    `${GRAPH_API_URL}/me?fields=user_id,username,account_type,followers_count,media_count&access_token=` +
    encodeURIComponent(config.access_token || "");
  const response = await fetch(meUrl);
  const data = await response.json();

  if (!response.ok || data?.error) {
    console.log("Error:", data?.error?.message || data);
    return;
  }

  const me = normalizeMe(data);
  const igAccountId = config.instagram_account_id || me.user_id || "";

  console.log("Token read succeeded.");
  console.log(`Username: @${me.username}`);
  console.log(`Instagram User ID: ${igAccountId}`);
  console.log(`Account Type: ${me.account_type}`);
  console.log(`Followers: ${me.followers_count}`);
  console.log(`Media count: ${me.media_count}`);
  console.log("\nExpected publish permissions for this flow:");
  console.log("  - instagram_business_basic");
  console.log("  - instagram_business_content_publish");

  console.log("\n" + "=".repeat(60));
  console.log("Testing with actual image URL...");
  console.log("=".repeat(60) + "\n");

  const testUrl = `${GRAPH_API_URL}/${igAccountId}/media`;
  const params = new URLSearchParams({
    image_url: TEST_IMAGE_URL,
    caption: "Test post",
    access_token: config.access_token,
  });

  const testResponse = await fetch(testUrl, {
    method: "POST",
    body: params,
  });

  const testData = await testResponse.json();

  if (!testResponse.ok || testData?.error) {
    console.log("Error:", testData?.error?.message || testData);
    console.log("\nDebug info:");
    console.log("Error code:", testData?.error?.code);
    console.log("Error type:", testData?.error?.type);
  } else {
    console.log("Test container created successfully!");
    console.log(`Container ID: ${testData.id}`);
    console.log("\nYou are ready to post to Instagram!\n");
  }
}

verifyPermissions();
