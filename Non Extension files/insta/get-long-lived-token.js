const fs = require("fs");
const path = require("path");

const configPath = path.join(__dirname, "config.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf8"));

const apiVersion = config.api_version || "v25.0";
const accessToken = config.access_token || "";
const graphApiUrl = `https://graph.instagram.com/${apiVersion}`;

function normalizeMe(payload) {
  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    return payload;
  }
  if (Array.isArray(payload?.data) && payload.data[0]) {
    return payload.data[0];
  }
  return {};
}

async function main() {
  if (!accessToken) {
    console.error("Missing access_token in config.json");
    process.exit(1);
  }

  console.log("Instagram Login dashboard tokens are already long-lived (about 60 days).");
  console.log("No fb_exchange_token step is required.");
  console.log("");

  const url =
    `${graphApiUrl}/me?fields=user_id,username,account_type&access_token=` +
    encodeURIComponent(accessToken);
  const response = await fetch(url);
  const data = await response.json().catch(() => ({}));

  if (!response.ok || data?.error) {
    console.error("Token verification failed:", data?.error?.message || data);
    process.exit(1);
  }

  const me = normalizeMe(data);
  console.log("Token verified.");
  console.log(`Username: @${me.username || "unknown"}`);
  console.log(`Instagram User ID: ${me.user_id || config.instagram_account_id || "unknown"}`);
  console.log(`Account type: ${me.account_type || "unknown"}`);
  console.log("");
  console.log("Store this token in config.json and in the Supabase IG_ACCESS_TOKEN secret.");
}

main().catch((error) => {
  console.error("Request failed:", error?.message || String(error));
  process.exit(1);
});
