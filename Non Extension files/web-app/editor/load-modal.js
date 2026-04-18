(function initLoadModalModule(global) {
  function formatInfographicMeta(row) {
    const created = row?.created_at ? new Date(row.created_at) : null;
    if (!created) return "No date available";
    const date = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(created.getDate()).padStart(2, "0")}`;
    const time = `${String(created.getHours()).padStart(2, "0")}:${String(
      created.getMinutes()
    ).padStart(2, "0")}`;
    return `${date} ${time}`;
  }

  function createController(options = {}) {
    const elements = options.elements || {};
    const state = {
      list: [],
      filtered: [],
      query: "",
      autoOpened: false,
    };

    function renderInfographicList(list) {
      if (!elements.infographicList) return;
      elements.infographicList.innerHTML = "";
      if (!list.length) {
        const empty = document.createElement("div");
        empty.className = "status-line";
        empty.textContent = "No infographics found";
        elements.infographicList.appendChild(empty);
        return;
      }

      list.forEach((row) => {
        const item = document.createElement("div");
        item.className = "modal-item";
        item.dataset.id = row.id;

        const top = document.createElement("div");
        top.className = "modal-item-top";

        const text = document.createElement("div");
        text.className = "modal-item-text";

        const title = document.createElement("div");
        title.className = "modal-item-title";
        title.textContent = row?.headline || "Untitled";

        const articleId = document.createElement("div");
        articleId.className = "modal-item-article-id";
        articleId.textContent = `CMS Article ID: ${row?.article_id || "Not available"}`;

        const meta = document.createElement("div");
        meta.className = "modal-item-meta";
        meta.textContent = formatInfographicMeta(row);

        const loadButton = document.createElement("button");
        loadButton.type = "button";
        loadButton.className = "modal-item-load";
        loadButton.textContent = "Load";
        loadButton.addEventListener("click", async () => {
          try {
            await options.loadInfographicFromDb(row.id);
            closeInfographicModal();
          } catch (error) {
            options.setModalStatus?.(error.message || "Failed to load infographic", "error");
          }
        });

        text.appendChild(title);
        text.appendChild(articleId);
        text.appendChild(meta);
        top.appendChild(text);
        top.appendChild(loadButton);
        item.appendChild(top);
        elements.infographicList.appendChild(item);
      });
    }

    function applyInfographicFilter(query) {
      const cleaned = String(query || "").trim().toLowerCase();
      state.query = cleaned;
      if (!cleaned) {
        state.filtered = state.list.slice();
      } else {
        state.filtered = state.list.filter((row) => {
          const headline = String(row?.headline || "").toLowerCase();
          const id = String(row?.id || "").toLowerCase();
          const articleId = String(row?.article_id || "").toLowerCase();
          return headline.includes(cleaned) || id.includes(cleaned) || articleId.includes(cleaned);
        });
      }
      renderInfographicList(state.filtered);
    }

    async function refreshInfographicsList() {
      try {
        const list = await options.fetchInfographicsList();
        state.list = list;
        applyInfographicFilter(state.query);
      } catch (error) {
        options.setDbStatus?.(error.message || "Failed to load list", "error");
        options.setModalStatus?.(error.message || "Failed to load list", "error");
        renderInfographicList([]);
      }
    }

    function openInfographicModal() {
      if (!elements.infographicModal) return;
      elements.infographicModal.classList.add("is-open");
      elements.infographicModal.setAttribute("aria-hidden", "false");
      if (options.getActiveLoadTab?.() === "story") {
        elements.listicleUrlInput?.focus();
      } else {
        elements.infographicSearch?.focus();
      }
    }

    function closeInfographicModal() {
      if (!elements.infographicModal) return;
      elements.infographicModal.classList.remove("is-open");
      elements.infographicModal.setAttribute("aria-hidden", "true");
    }

    function init() {
      options.initLoadModalUi?.();

      if (elements.dbRefresh) {
        elements.dbRefresh.addEventListener("click", (event) => {
          if (event) event.preventDefault();
          refreshInfographicsList();
        });
      }

      elements.openInfographicModalButton?.addEventListener("click", () => {
        openInfographicModal();
      });

      elements.infographicModalClose?.addEventListener("click", () => {
        closeInfographicModal();
      });

      elements.infographicModal?.addEventListener("click", (event) => {
        const target = event.target;
        if (target && target.getAttribute("data-modal-close") === "true") {
          closeInfographicModal();
        }
      });

      elements.infographicSearch?.addEventListener("input", (event) => {
        applyInfographicFilter(event.target.value);
      });

      if (options.isPublicationReady?.()) {
        refreshInfographicsList();
      }
      if (!state.autoOpened) {
        options.setLoadModalTab?.("database");
        openInfographicModal();
        state.autoOpened = true;
      }
    }

    return {
      init,
      refreshInfographicsList,
      openInfographicModal,
      closeInfographicModal,
      applyInfographicFilter,
    };
  }

  global.EditorLoadModal = {
    createController,
  };
})(window);
