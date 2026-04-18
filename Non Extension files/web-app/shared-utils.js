(function initSeoExtensionShared(root) {
  if (!root || root.SeoExtensionShared) return;

  function getPublicationKey(publication) {
    const pub = String(publication || "dh").trim().toLowerCase();
    return pub === "prajavani" || pub === "pv" ? "prajavani" : "dh";
  }

  function getSeoStorageKeys(publication) {
    const pub = getPublicationKey(publication);
    return {
      prompt: `seoPrompt_${pub}`,
      version: `seoPromptVersion_${pub}`,
      model: `seoModel_${pub}`,
    };
  }

  function getInfographicStorageKeys(publication) {
    const pub = getPublicationKey(publication);
    return {
      prompt: `infPrompt_${pub}`,
      version: `infPromptVersion_${pub}`,
      model: `infModel_${pub}`,
    };
  }

  const INFOGRAPHIC_LABELS = {
    dh: {
      inOneLine: "In one line",
      keyPoints: "Key points",
      keyStatistics: "Key statistics",
      keyDifferences: "Key differences",
      timeline: "Timeline",
      stepByStep: "Step-by-step",
      keyFacts: "Key facts",
      keyHighlights: "Key highlights",
    },
    prajavani: {
      inOneLine: "ಒಂದು ಸಾಲಿನಲ್ಲಿ",
      keyPoints: "ಪ್ರಮುಖ ಅಂಶಗಳು",
      keyStatistics: "ಪ್ರಮುಖ ಅಂಕಿಅಂಶಗಳು",
      keyDifferences: "ಪ್ರಮುಖ ವ್ಯತ್ಯಾಸಗಳು",
      timeline: "ಕ್ಷಣ ಕ್ಷಣದ ಮಾಹಿತಿ",
      stepByStep: "ಪ್ರತಿ ಹಂತದ ಮಾಹಿತಿ",
      keyFacts: "ಪ್ರಮುಖ ಸಂಗತಿಗಳು",
      keyHighlights: "ಪ್ರಮುಖ ಮುಖ್ಯಾಂಶಗಳು",
    },
  };

  function getInfographicLabels(publication) {
    const pub = getPublicationKey(publication);
    return INFOGRAPHIC_LABELS[pub] || INFOGRAPHIC_LABELS.dh;
  }

  function getDefaultPrompt(publication) {
    return "";
  }

  function normalizeInstagramPostingRole(role) {
    const value = String(role || "").trim().toLowerCase();
    if (value === "test" || value === "dh_edit" || value === "pv_edit") return value;
    return "";
  }

  function getInstagramPostingPermissions(role, publication) {
    const normalizedRole = normalizeInstagramPostingRole(role);
    const pub = getPublicationKey(publication);
    if (normalizedRole === "test") {
      return {
        role: normalizedRole,
        canTest: true,
        canLive: false,
        canPostToPublication: false,
      };
    }
    if (normalizedRole === "dh_edit") {
      return {
        role: normalizedRole,
        canTest: true,
        canLive: true,
        canPostToPublication: pub === "dh",
      };
    }
    if (normalizedRole === "pv_edit") {
      return {
        role: normalizedRole,
        canTest: true,
        canLive: true,
        canPostToPublication: pub === "prajavani",
      };
    }
    return {
      role: "",
      canTest: false,
      canLive: false,
      canPostToPublication: false,
    };
  }

  function canAccessReelExport(role) {
    return Boolean(normalizeInstagramPostingRole(role));
  }

  function canAccessTesterOnlyFeatures(role) {
    return Boolean(normalizeInstagramPostingRole(role));
  }

  function getReelAccessErrorMessage(role) {
    const normalizedRole = normalizeInstagramPostingRole(role);
    if (!normalizedRole) {
      return "No Instagram posting role assigned for this user.";
    }
    return `Role "${normalizedRole}" cannot access Reel export.`;
  }

  function getInstagramRoleErrorMessage(role, publication, target) {
    const normalizedRole = normalizeInstagramPostingRole(role);
    const pub = getPublicationKey(publication);
    if (!normalizedRole) {
      return "No Instagram posting role assigned for this user.";
    }
    if (String(target || "").toLowerCase() === "testing") {
      return `Role "${normalizedRole}" cannot post to the Instagram test account.`;
    }
    const publicationLabel = pub === "prajavani" ? "Prajavani" : "Deccan Herald";
    return `Role "${normalizedRole}" cannot post to the ${publicationLabel} Instagram account.`;
  }

  function getMissingSeoPromptMessage(publication) {
    const pub = getPublicationKey(publication);
    const publicationName = pub === "prajavani" ? "Prajavani" : "Deccan Herald";
    return `No SEO prompt configured for ${publicationName}. Refresh Prompt from Google Sheet in Settings before generating SEO.`;
  }

  function getMissingInfographicPromptMessage(publication) {
    const pub = getPublicationKey(publication);
    const publicationName = pub === "prajavani" ? "Prajavani" : "Deccan Herald";
    return `No infographic prompt configured for ${publicationName}. Refresh Prompt from Google Sheet in Settings before generating an infographic.`;
  }

  function getDefaultInfographicPromptBody() {
    return `TASK:
Provide a JSON object with the following structure:
{
  "summary": "A single, concise 'in one line' sentence (no more than 25 words) capturing the core concept of the article. This will be used as the main tagline in the infographic.",
  "keyPoints": [
    {
      "title": "Short 3-6 word micro-heading for this point (no trailing punctuation)",
      "detail": "One or two sentences explaining this key point in more detail"
    }
  ] (3-5 objects, one per key point),
  "articleType": "explainer|comparison|timeline|howto|brief|general",
  "sectionTitles": ["title 1", "title 2", ...] (3-4 engaging section titles based on content),
  "statistics": [
    {
      "label": "Brief description of what this stat represents",
      "value": "The actual number/percentage/date exactly as it appears in the article",
      "type": "number|percentage|date|metric"
    }
  ] (0-5 objects, only if quantitative data exists in the article)
}

Type-specific guidance (very important):
- If articleType is "explainer":
  - keyPoints should cover the core ideas (what it is, why it matters, who/what is involved, impact/risks).
  - sectionTitles should be strong, high-level buckets for these ideas.
- If articleType is "comparison":
  - sectionTitles[0] and sectionTitles[1] must be the two sides being compared.
  - keyPoints[i] should each describe a clear difference or contrast between those two sides.
- If articleType is "timeline":
  - keyPoints should be ordered chronological events or phases (each with a short title + explanation).
  - sectionTitles should group related phases or eras, not repeat the keyPoints titles.
- If articleType is "howto":
  - keyPoints should read like concrete steps or actions in order (step 1, step 2, etc.).
  - sectionTitles should group steps into broader phases (e.g. "Preparation", "Execution", "Follow-up").
- If articleType is "brief":
  - keyPoints should be very concise facts (who/what/when/where/why) with minimal detail.
  - sectionTitles should stay short and newsy, reflecting the main angles.
- If articleType is "general":
  - keyPoints should capture the main facts, context, and implications without assuming a specific layout.
  - sectionTitles should be flexible, usable as section headers in a generic layout.

STATISTICS EXTRACTION (CONDITIONAL):
- Carefully scan ARTICLE CONTENT for quantitative data:
  * Numbers & percentages (e.g., "45%", "2.5 million users")
  * Dates & timeframes (e.g., "Since 2020", "Q3 2024", "in 2023")
  * Comparisons (e.g., "up 30% from last year", "doubled since 2023")
  * Key metrics (e.g., "Revenue: $5B", "100M downloads", "reached 1 billion")
- ONLY include statistics that are explicitly stated in the article
- Do NOT infer, calculate, or estimate numbers
- If no clear statistics exist, return an empty array: "statistics": []
- Limit to the 3-5 most impactful statistics
- Each statistic must have:
  * "label": Short context (e.g., "Market growth", "User base", "Revenue increase")
  * "value": Exact number/text from article (e.g., "45%", "$2.5B", "Since 2020")
  * "type": One of "number", "percentage", "date", or "metric"

Return ONLY valid JSON, no other text or markdown.`;
  }

  function getSupabaseConfig() {
    const url = root.SUPABASE_URL;
    const key = root.SUPABASE_ANON_KEY;
    const ok = Boolean(url && key);
    return { url, key, ok };
  }

  function loadActivePublication() {
    return new Promise((resolve) => {
      try {
        chrome.storage.sync.get(["activePublication"], (result) => {
          resolve(getPublicationKey(result?.activePublication || "dh"));
        });
      } catch (_) {
        resolve("dh");
      }
    });
  }

  function saveActivePublication(publication) {
    const normalized = getPublicationKey(publication);
    return new Promise((resolve) => {
      try {
        chrome.storage.sync.set({ activePublication: normalized }, () => resolve(normalized));
      } catch (_) {
        resolve(normalized);
      }
    });
  }

  function cleanupEditableAttributes(rootNode) {
    if (!rootNode) return;
    const clean = (el) => {
      if (el.classList && el.classList.contains("inf-builder-control")) {
        el.remove();
        return;
      }
      if (el.removeAttribute) {
        el.removeAttribute("contenteditable");
        el.removeAttribute("data-editable");
        el.removeAttribute("data-original-text");
        el.removeAttribute("data-cleared");
        el.removeAttribute("data-summary-key-guard");
        el.removeAttribute("data-plain-paste-guard");
        if (el.matches && el.matches("details.inf-collapsible")) {
          el.removeAttribute("open");
        }
      }
      if (el.style) {
        el.style.outline = "";
        el.style.outlineOffset = "";
      }
    };
    clean(rootNode);
    const all = rootNode.querySelectorAll ? rootNode.querySelectorAll("*") : [];
    all.forEach(clean);
  }

  async function refreshSupabaseSessionWithToken({
    url,
    key,
    refreshToken,
    errorFallback = "Token refresh failed",
  }) {
    if (!refreshToken) throw new Error("Missing refresh token");
    const response = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        apikey: key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const msg = data?.error_description || data?.error || errorFallback;
      throw new Error(msg);
    }
    await chrome.storage.local.set({ supabase_session: data });
    return data;
  }

  root.SeoExtensionShared = {
    cleanupEditableAttributes,
    getDefaultInfographicPromptBody,
    getInfographicLabels,
    getDefaultPrompt,
    getInfographicStorageKeys,
    getMissingInfographicPromptMessage,
    getMissingSeoPromptMessage,
    getInstagramPostingPermissions,
    getInstagramRoleErrorMessage,
    getReelAccessErrorMessage,
    getPublicationKey,
    getSeoStorageKeys,
    getSupabaseConfig,
    loadActivePublication,
    canAccessTesterOnlyFeatures,
    canAccessReelExport,
    normalizeInstagramPostingRole,
    refreshSupabaseSessionWithToken,
    saveActivePublication,
  };
})(typeof globalThis !== "undefined" ? globalThis : self);
