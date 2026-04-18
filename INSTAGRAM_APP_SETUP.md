# Instagram App Publishing and Account Onboarding

Last updated: 2026-03-12

## Current App
- Meta app name: `CMS Story Publisher`
- Meta app ID: `1881529753249327`
- Instagram app name shown in Meta: `CMS Story Publisher-IG`
- Current publish status: `Published`
- Current login path used by this extension: `Instagram Login`

## What This Extension Expects

The extension currently routes Instagram posting by publication:
- DH live posting uses `IG_ACCOUNT_ID_DH` and `IG_ACCESS_TOKEN_DH`
- Prajavani live posting uses `IG_ACCOUNT_ID_PRAJAVANI` and `IG_ACCESS_TOKEN_PRAJAVANI`
- Test posting uses `IG_ACCOUNT_ID_TEST` and `IG_ACCESS_TOKEN_TEST`

The editor buttons currently behave like this:
- `Post to DH Insta` / `Post to PV Insta` post to the live publication-specific account
- `Test Post to IG` posts to the testing account

## Publish Checklist

Use this when setting up another app or confirming why Meta blocks publishing.

1. In Meta App Dashboard, go to `App settings > Basic`.
2. Fill the required app fields, especially:
   - privacy policy URL
   - app icon
   - contact email
3. Go to `Use cases > Instagram API`.
4. Confirm the app uses `API setup with Instagram login`.
5. Open `Publish` and verify Meta shows all required app settings as complete.
6. Click `Publish`.

For this app, the privacy policy URL blocker was the main issue before publishing.

## Where To Add Instagram Accounts

In Meta App Dashboard:

1. Open `Use cases`
2. Open `Instagram API`
3. Open `API setup with Instagram login`
4. In section `2. Generate access tokens`, click `Add account`

That screen lists all Instagram accounts currently connected to this app and lets you generate tokens for each one.

## Requirements For Each Instagram Account

Before onboarding an account:
- the account must be an Instagram `Professional` account
- the login must succeed through Meta's Instagram account connect flow
- the account should be one your organization owns or manages

If the app is unpublished, Meta may require the account to be added as an `Instagram Tester`. Since this app is already published, normal account onboarding through `Add account` is the primary path.

## Onboard Another Instagram Account

Do this once for each DH / Prajavani / future managed account.

1. Open `Use cases > Instagram API > API setup with Instagram login`
2. In `Generate access tokens`, click `Add account`
3. Log into the target Instagram account
4. Approve the requested permissions
5. Wait for the account to appear in the account list
6. Click `Generate token` next to that account
7. Copy the generated token

## Verify The Token And Get The Instagram User ID

Run:

```bash
curl.exe "https://graph.instagram.com/v25.0/me?fields=user_id,username,account_type&access_token=<TOKEN>"
```

Expected result:
- `user_id`: the Instagram account ID used by the posting API
- `username`: the connected Instagram handle
- `account_type`: should be a professional account type

Use the returned `user_id` as the corresponding `IG_ACCOUNT_ID_*` value.

## Supabase Secret Mapping

Set the tokens and IDs like this:

### DH live account
- `IG_ACCOUNT_ID_DH=<dh instagram user id>`
- `IG_ACCESS_TOKEN_DH=<dh token>`

### Prajavani live account
- `IG_ACCOUNT_ID_PRAJAVANI=<pv instagram user id>`
- `IG_ACCESS_TOKEN_PRAJAVANI=<pv token>`

### Testing account
- `IG_ACCOUNT_ID_TEST=<testing instagram user id>`
- `IG_ACCESS_TOKEN_TEST=<testing token>`

After updating secrets, redeploy the `instagram-post` edge function.

## Recommended Validation

### Verify the account token

```bash
curl.exe "https://graph.instagram.com/v25.0/me?fields=user_id,username,account_type&access_token=<TOKEN>"
```

### Create a media container manually

```bash
curl.exe -X POST "https://graph.instagram.com/v25.0/<IG_ACCOUNT_ID>/media" ^
  --data-urlencode "image_url=<PUBLIC_IMAGE_URL>" ^
  --data-urlencode "caption=Token test" ^
  --data-urlencode "access_token=<TOKEN>"
```

### Publish the container

```bash
curl.exe -X POST "https://graph.instagram.com/v25.0/<IG_ACCOUNT_ID>/media_publish" ^
  --data-urlencode "creation_id=<CREATION_ID>" ^
  --data-urlencode "access_token=<TOKEN>"
```

## Current Product Limits

- Direct API carousel posting supports `2-10` items
- `11-20` slides must use the QR/mobile-share flow
- the direct-post path requires public image URLs reachable by Instagram

## Token Validity and Refresh

- Dashboard-generated access tokens are long-lived and valid for `60 days`
- if a long-lived token expires, Instagram API calls using it will start failing
- expired long-lived tokens cannot be refreshed

You can refresh a valid long-lived token for another `60 days` if:
- the token is at least `24 hours` old
- the token is still valid and not expired
- the account has granted `instagram_business_basic`

Refresh command:

```bash
curl.exe "https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=<LONG_LIVED_TOKEN>"
```

Recommended operational rule:
- refresh tokens before day `60`
- in practice, refresh around day `45-50`
- if you miss the window, generate a new token from the Meta dashboard and update Supabase secrets

## Can Refresh Be Automatic?

Yes, but it is not automatic in the current extension.

Current setup limitation:
- live and test tokens are stored as Supabase secrets
- the extension and `instagram-post` function do not currently call the refresh endpoint

Current practical options:
- manual refresh every `45-50` days and then update Supabase secrets
- build automatic refresh by storing tokens in a database table and refreshing them from a scheduled backend job before expiry

For the current repo, token refresh is still a manual operation.

## App Review Note

This app is published, but Meta still shows the `Complete app review` section in the Instagram use case.

Current practical rule:
- for managed accounts that your organization owns or controls, you can add them through the dashboard and generate tokens there
- if you later want a full self-serve onboarding flow for external businesses, you will need a proper business-login onboarding page and likely App Review / advanced access work

## Operational Notes

- Dashboard-generated tokens should always be verified with `GET /me` before wiring them into Supabase
- keep DH, Prajavani, and testing tokens separate
- do not overwrite live publication secrets with the testing token
- if direct posting fails but token verification succeeds, check:
  - Supabase edge-function secrets
  - publication routing
  - image URL accessibility
  - carousel item count
