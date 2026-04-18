/**
 * Instagram API setup helper for the Instagram Login flow.
 * Verifies the dashboard token, prints the Instagram user ID, and tests /media.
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

async function getMe() {
  const url =
    `${GRAPH_API_URL}/me?fields=user_id,username,account_type,followers_count,media_count&access_token=` +
    encodeURIComponent(config.access_token || "");
  const response = await fetch(url);
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data?.error) {
    throw new Error(data?.error?.message || "Failed to fetch /me");
  }
  return normalizeMe(data);
}

async function testPermissions(igAccountId, accessToken) {
  const url = `${GRAPH_API_URL}/${igAccountId}/media`;
  const params = new URLSearchParams({
    image_url: TEST_IMAGE_URL,
    caption: "Test container only - do not publish",
    access_token: accessToken,
  });

  const response = await fetch(url, {
    method: "POST",
    body: params,
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok || data?.error) {
    throw new Error(data?.error?.message || "Failed to create test container");
  }
  return data.id;
}

async function runSetup() {
  console.log("=".repeat(60));
  console.log("Instagram Login Setup Helper");
  console.log("=".repeat(60));
  console.log("");
  console.log("Dashboard-generated tokens are already long-lived (about 60 days).");
  console.log("No Page token exchange is required.");
  console.log("");

  const me = await getMe();
  const igAccountId = config.instagram_account_id || me.user_id || "";

  console.log(`Username: @${me.username || "unknown"}`);
  console.log(`Instagram User ID: ${igAccountId || "unknown"}`);
  console.log(`Account type: ${me.account_type || "unknown"}`);
  if (typeof me.followers_count !== "undefined") {
    console.log(`Followers: ${me.followers_count}`);
  }
  if (typeof me.media_count !== "undefined") {
    console.log(`Media count: ${me.media_count}`);
  }
  console.log("");

  if (!igAccountId) {
    throw new Error("Missing instagram_account_id and token did not return user_id");
  }

  const containerId = await testPermissions(igAccountId, config.access_token || "");
  console.log("Posting permissions verified.");
  console.log(`Test container created: ${containerId}`);
  console.log("");
  console.log("Recommended config.json values:");
  console.log(
    JSON.stringify(
      {
        instagram_account_id: igAccountId,
        access_token: config.access_token,
        api_version: config.api_version || "v25.0",
      },
      null,
      2
    )
  );
}

if (require.main === module) {
  runSetup().catch((error) => {
    console.error("Setup failed:", error?.message || String(error));
    process.exit(1);
  });
}

module.exports = {
  getMe,
  testPermissions,
  runSetup,
};
