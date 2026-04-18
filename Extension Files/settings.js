document.addEventListener('DOMContentLoaded', function() {
    const templateButtons = document.querySelectorAll('.inf-template-button');
    const previewInner = document.getElementById('infographicPreviewInner');
    const copyInfographicEmbedButton = document.getElementById('copyInfographicEmbedButton');

    const promptContentElement = document.getElementById('promptContent');
    const promptMissingAlert = document.getElementById('promptMissingAlert');
    const promptVersionElement = document.getElementById('promptVersion');
    const extVersionElement = document.getElementById('extVersion');
    const promptSourceLink = document.getElementById('promptSource');
    const activeModelElement = document.getElementById('activeModel');
    const refreshButton = document.getElementById('refreshButton');
    const statusMessage = document.getElementById('statusMessage');
    const infPromptContentElement = document.getElementById('infPromptContent');
    const infPromptMissingAlert = document.getElementById('infPromptMissingAlert');
    const infPromptVersionElement = document.getElementById('infPromptVersion');
    const infPromptSourceLink = document.getElementById('infPromptSource');
    const infPromptPrefixElement = document.getElementById('infPromptPrefix');
    const infActiveModelElement = document.getElementById('infActiveModel');
    const infRefreshButton = document.getElementById('infRefreshButton');
    const infStatusMessage = document.getElementById('infStatusMessage');
    const viewLogsButton = document.getElementById('viewLogsButton');
    const clearLogsButton = document.getElementById('clearLogsButton');
    const logContentElement = document.getElementById('logContent');

    const publicationDH = document.getElementById('publicationDH');
    const publicationPrajavani = document.getElementById('publicationPrajavani');
    let statusMessageTimer = null;
    let infStatusMessageTimer = null;

    let currentTemplateType = 'explainer';
    let currentPublication = 'dh';
    const {
        cleanupEditableAttributes,
        getInfographicStorageKeys,
        getMissingInfographicPromptMessage,
        getMissingSeoPromptMessage,
        getPublicationKey,
        getSeoStorageKeys,
        loadActivePublication,
        saveActivePublication
    } = self.SeoExtensionShared;

    const EDITABLE_SELECTORS_BUILDER = [
        '.main-concept-text',
        '.embed-header h2',
        '.key-point-title',
        '.key-point-body',
        '.comparison-column-header',
        '.comparison-point-title',
        '.comparison-point-body',
        '.step-title',
        '.step-body',
        '.brief-title',
        '.brief-body',
        '.general-title',
        '.general-body',
        '.timeline-title',
        '.timeline-body',
        '.stat-value',
        '.stat-label'
    ];

    const REPEATABLE_SELECTORS = [
        '.key-point-card',
        '.comparison-point',
        '.step-card',
        '.brief-card',
        '.general-card',
        '.timeline-item',
        '.stat-card'
    ];

    const BULLET_TITLE_CLASSES = [
        'key-point-title',
        'comparison-point-title',
        'brief-title',
        'general-title'
    ];

    function insertPlainTextAtSelection(text, fallbackTarget) {
        const plainText = String(text || '').replace(/\r\n?/g, '\n');
        const selection = window.getSelection && window.getSelection();
        if (!selection || selection.rangeCount < 1) {
            if (fallbackTarget && typeof fallbackTarget.textContent === 'string') {
                fallbackTarget.textContent += plainText;
            }
            return;
        }
        const range = selection.getRangeAt(0);
        range.deleteContents();
        const fragment = document.createDocumentFragment();
        const lines = plainText.split('\n');
        lines.forEach(function(line, idx) {
            fragment.appendChild(document.createTextNode(line));
            if (idx < lines.length - 1) {
                fragment.appendChild(document.createElement('br'));
            }
        });
        const lastNode = fragment.lastChild;
        range.insertNode(fragment);
        if (lastNode) {
            range.setStartAfter(lastNode);
            range.collapse(true);
            selection.removeAllRanges();
            selection.addRange(range);
        }
    }

    function handleEditablePlainTextPaste(e) {
        const clipboard = e && (e.clipboardData || window.clipboardData);
        if (!clipboard || typeof clipboard.getData !== 'function') return;
        const plainText = clipboard.getData('text/plain');
        if (typeof plainText !== 'string') return;
        e.preventDefault();
        const normalized = plainText.replace(/\r\n?/g, '\n');
        try {
            if (document.execCommand && document.execCommand('insertText', false, normalized)) {
                return;
            }
        } catch (_) {
            // Falls back to Selection API insertion below.
        }
        insertPlainTextAtSelection(normalized, e.currentTarget || e.target);
    }

    function handleEditableFocus(e) {
        const el = e.target;
        if (!el || !el.getAttribute) return;
        const original = el.getAttribute('data-original-text');
        if (!original) return;
        if (el.getAttribute('data-cleared') === 'true') return;
        const current = el.textContent || '';
        if (String(current || '').trim() !== String(original || '').trim()) return;
        el.textContent = '';
        el.setAttribute('data-cleared', 'true');
    }
    
    // Load the current prompt when the page loads
    loadCurrentPrompt();
    loadCurrentInfographicPrompt();
    loadExtensionVersion();
    loadPromptSource();
    loadInfographicPromptSource();
    loadPublicationSetting();

    setupInfographicBuilder();

    // Add event listener to the refresh button
    refreshButton.addEventListener('click', refreshPromptFromSheet);
    infRefreshButton?.addEventListener('click', refreshInfographicPromptFromSheet);
    viewLogsButton.addEventListener('click', loadExtensionLogs);
    clearLogsButton.addEventListener('click', clearExtensionLogs);

    // Publication selector event listeners (if present)
    publicationDH?.addEventListener('change', function() {
        if (this.checked) {
            savePublicationSetting('dh');
        }
    });
    publicationPrajavani?.addEventListener('change', function() {
        if (this.checked) {
            savePublicationSetting('prajavani');
        }
    });
    
    function renderCurrentPromptState(rawPrompt, version, model) {
        const promptText = String(rawPrompt || '').trim();
        const promptMissing = !promptText;
        promptContentElement.textContent = promptMissing
            ? 'No SEO prompt available. Refresh Prompt from Google Sheet to enable SEO generation.'
            : sanitizeForDisplay(promptText);
        promptVersionElement.textContent = promptMissing ? 'missing' : (version || 'unspecified');
        activeModelElement.textContent = model || 'openai/gpt-4o';
        if (promptMissingAlert) {
            if (promptMissing) {
                promptMissingAlert.hidden = false;
                promptMissingAlert.textContent = getMissingSeoPromptMessage(currentPublication);
                promptMissingAlert.setAttribute('data-variant', 'danger');
            } else {
                promptMissingAlert.hidden = true;
                promptMissingAlert.textContent = '';
                promptMissingAlert.removeAttribute('data-variant');
            }
        }
    }

    function loadCurrentPrompt() {
        const keys = getSeoStorageKeys(currentPublication);
        return new Promise(function(resolve) {
            chrome.storage.sync.get([keys.prompt, keys.version, keys.model, 'seoPrompt', 'seoPromptVersion', 'seoModel'], function(result) {
                const raw = String(result[keys.prompt] || result.seoPrompt || '').trim();
                const version = result[keys.version] || result.seoPromptVersion || '';
                const model = result[keys.model] || result.seoModel || 'openai/gpt-4o';
                renderCurrentPromptState(raw, version, model);
                resolve();
            });
        });
    }

    function renderCurrentInfographicPromptState(rawPrompt, version, model) {
        const promptText = String(rawPrompt || '').trim();
        const promptMissing = !promptText;
        if (infPromptContentElement) {
            infPromptContentElement.textContent = promptMissing
                ? 'No infographic prompt available. Refresh Prompt from Google Sheet to enable infographic generation.'
                : sanitizeForDisplay(promptText);
        }
        updateInfographicPromptPrefix(promptText);
        if (infPromptVersionElement) {
            infPromptVersionElement.textContent = promptMissing ? 'missing' : (version || 'unspecified');
        }
        if (infActiveModelElement) {
            infActiveModelElement.textContent = model || 'openai/gpt-4o';
        }
        if (infPromptMissingAlert) {
            if (promptMissing) {
                infPromptMissingAlert.hidden = false;
                infPromptMissingAlert.textContent = getMissingInfographicPromptMessage(currentPublication);
                infPromptMissingAlert.setAttribute('data-variant', 'danger');
            } else {
                infPromptMissingAlert.hidden = true;
                infPromptMissingAlert.textContent = '';
                infPromptMissingAlert.removeAttribute('data-variant');
            }
        }
    }

    function loadCurrentInfographicPrompt() {
        const keys = getInfographicStorageKeys(currentPublication);
        return new Promise(function(resolve) {
            chrome.storage.sync.get([
                keys.prompt,
                keys.version,
                keys.model,
                'infPrompt',
                'infPromptVersion',
                'infModel',
                'seoModel'
            ], function(result) {
                const raw = String(result[keys.prompt] || result.infPrompt || '').trim();
                const version = result[keys.version] || result.infPromptVersion || '';
                const model = result[keys.model] || result.infModel || result.seoModel || 'openai/gpt-4o';
                renderCurrentInfographicPromptState(raw, version, model);
                resolve();
            });
        });
    }

    function loadExtensionVersion() {
        try {
            const manifest = chrome.runtime.getManifest();
            extVersionElement.textContent = manifest?.version || '-';
        } catch (e) {
            extVersionElement.textContent = '-';
        }
    }

    function loadPromptSource() {
        try {
            chrome.runtime.sendMessage({ action: 'getPromptSource' }, (res) => {
                if (res && res.success && (res.viewUrl || res.url)) {
                    promptSourceLink.href = res.viewUrl || res.url;
                    promptSourceLink.textContent = 'Google Sheet';
                } else {
                    promptSourceLink.removeAttribute('href');
                    promptSourceLink.textContent = 'Not configured';
                }
            });
        } catch (e) {
            promptSourceLink.textContent = 'Not configured';
        }
    }

    function loadInfographicPromptSource() {
        if (!infPromptSourceLink) return;
        try {
            chrome.runtime.sendMessage({ action: 'getInfographicPromptSource' }, (res) => {
                if (res && res.success && (res.viewUrl || res.url)) {
                    infPromptSourceLink.href = res.viewUrl || res.url;
                    infPromptSourceLink.textContent = 'Google Sheet';
                } else {
                    infPromptSourceLink.removeAttribute('href');
                    infPromptSourceLink.textContent = 'Not configured';
                }
            });
        } catch (e) {
            infPromptSourceLink.textContent = 'Not configured';
        }
    }

    function loadPublicationSetting() {
        loadActivePublication().then(function(publication) {
            currentPublication = publication;

            // Update radio buttons
            if (publicationPrajavani && publicationDH) {
                if (publication === 'prajavani') {
                    publicationPrajavani.checked = true;
                } else {
                    publicationDH.checked = true;
                }
            }

            // Update the preview with the loaded publication
            if (typeof renderInfographicPreview === 'function') {
                renderInfographicPreview();
            }
            loadCurrentPrompt();
            loadCurrentInfographicPrompt();
            loadPromptSource();
            loadInfographicPromptSource();
        });
    }

    function savePublicationSetting(publication) {
        currentPublication = getPublicationKey(publication);
        saveActivePublication(currentPublication).then(function() {
            // Update the preview immediately
            if (typeof renderInfographicPreview === 'function') {
                renderInfographicPreview();
            }
            loadCurrentPrompt();
            loadCurrentInfographicPrompt();
            loadPromptSource();
            loadInfographicPromptSource();
        });
    }

    // Sync publication changes made elsewhere (e.g., popup toggle)
    chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== 'sync') return;
        if (!changes.activePublication) return;
        const next = changes.activePublication.newValue || 'dh';
        if (next === currentPublication) return;
        currentPublication = next;
        if (publicationPrajavani && publicationDH) {
            if (next === 'prajavani') {
                publicationPrajavani.checked = true;
            } else {
                publicationDH.checked = true;
            }
        }
        if (typeof renderInfographicPreview === 'function') {
            renderInfographicPreview();
        }
        loadCurrentPrompt();
        loadCurrentInfographicPrompt();
        loadPromptSource();
        loadInfographicPromptSource();
    });

    function getInfographicPromptPrefix(publication) {
        const pub = publication === 'prajavani' ? 'prajavani' : 'dh';
        const kannadaInstructions =
            "\u0C88 \u0CB2\u0CC7\u0C96\u0CA8\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB5\u0CBF\u0CB6\u0CCD\u0CB2\u0CC7\u0CB7\u0CBF\u0CB8\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C95\u0CA8\u0CCD\u0CA8\u0CA1\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CB0\u0C9A\u0CA8\u0CBE\u0CA4\u0CCD\u0CAE\u0C95 \u0CB5\u0CBF\u0CB6\u0CCD\u0CB2\u0CC7\u0CB7\u0CA3\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0C92\u0CA6\u0C97\u0CBF\u0CB8\u0CBF.";
        const instructions =
            pub === 'prajavani'
                ? `${kannadaInstructions} (Analyze this article and provide a structured analysis in Kannada. All output including summary, keyPoints, and section titles should be in Kannada language.)`
                : "Analyze this article and provide a structured analysis in English.";
        const languageNote =
            pub === 'prajavani'
                ? "\n\nIMPORTANT: All output must be in Kannada language. The summary, keyPoints (titles and details), sectionTitles, and statistics labels should all be in Kannada script (\u0C95\u0CA8\u0CCD\u0CA8\u0CA1)."
                : "";
        const metadataBlock =
            "ARTICLE METADATA:\n" +
            "Title: {{HEADLINE}}\n" +
            "Subtitle: {{SUBHEADLINE}}\n" +
            "Author: {{AUTHOR}}\n\n" +
            "ARTICLE CONTENT:\n" +
            "{{FULL_TEXT}}\n\n";
        return `${instructions}${languageNote}\n\n${metadataBlock}`;
    }

    function updateInfographicPromptPrefix(promptBody) {
        if (!infPromptPrefixElement) return;
        const body = String(promptBody || '').trim().toLowerCase();
        const includesMetadata = body.includes('article metadata:') || body.includes('article content:');
        if (includesMetadata) {
            infPromptPrefixElement.textContent = 'Prefix already included in sheet prompt.';
            return;
        }
        infPromptPrefixElement.textContent = getInfographicPromptPrefix(currentPublication);
    }
    
    async function refreshPromptFromSheet() {
        refreshButton.disabled = true;
        showStatus('Refreshing prompt from Google Sheet...', 'info');
        
        try {
            // Send a message to the background script to fetch the prompt from Google Sheet
            const response = await chrome.runtime.sendMessage({ action: 'getPromptFromSheet' });
            
            if (response.success) {
                if (response.fromSheet) {
                    // Update the displayed prompt with sheet value
                    // Save to storage (background already saved, but keep in sync here)
                    const keys = getSeoStorageKeys(currentPublication);
                    await chrome.storage.sync.set({
                        [keys.prompt]: response.prompt,
                        [keys.version]: response.version,
                        [keys.model]: response.model || undefined,
                        seoPrompt: response.prompt,
                        seoPromptVersion: response.version,
                        seoModel: response.model || undefined
                    });
                    renderCurrentPromptState(
                        response.prompt,
                        response.version || 'unspecified',
                        response.model || activeModelElement.textContent
                    );
                    showStatus('Prompt refreshed from Sheet (flag = Yes).', 'success');
                } else {
                    // Keep current prompt; show info
                    await loadCurrentPrompt();
                    showStatus('Sheet flag not enabled. Kept existing prompt.', 'success');
                }
            } else {
                throw new Error(response.error || 'Unknown error occurred');
            }
        } catch (error) {
            console.error('Error refreshing prompt:', error);
            await loadCurrentPrompt();
            showStatus(`Error: ${error.message}`, 'error');
        } finally {
            refreshButton.disabled = false;
        }
    }

    async function refreshInfographicPromptFromSheet() {
        if (!infRefreshButton) return;
        infRefreshButton.disabled = true;
        showInfStatus('Refreshing infographic prompt from Google Sheet...', 'info');

        try {
            const response = await chrome.runtime.sendMessage({ action: 'getInfographicPromptFromSheet' });

            if (response.success) {
                if (response.fromSheet) {
                    const keys = getInfographicStorageKeys(currentPublication);
                    await chrome.storage.sync.set({
                        [keys.prompt]: response.prompt,
                        [keys.version]: response.version,
                        [keys.model]: response.model || undefined,
                        infPrompt: response.prompt,
                        infPromptVersion: response.version,
                        infModel: response.model || undefined
                    });
                    renderCurrentInfographicPromptState(
                        response.prompt,
                        response.version || 'unspecified',
                        response.model || (infActiveModelElement ? infActiveModelElement.textContent : 'openai/gpt-4o')
                    );
                    showInfStatus('Prompt refreshed from Sheet (flag = Yes).', 'success');
                } else {
                    await loadCurrentInfographicPrompt();
                    showInfStatus('Sheet flag not enabled. Kept existing prompt.', 'success');
                }
            } else {
                throw new Error(response.error || 'Unknown error occurred');
            }
        } catch (error) {
            console.error('Error refreshing infographic prompt:', error);
            await loadCurrentInfographicPrompt();
            showInfStatus(`Error: ${error.message}`, 'error');
        } finally {
            infRefreshButton.disabled = false;
        }
    }
    
    function sanitizeForDisplay(text) {
        // Remove the ARTICLE CONTENT placeholder section from display only
        try {
            let t = String(text || '');
            t = t.replace(/\n?\s*ARTICLE CONTENT TO ANALYZE:\s*\n\s*\[ARTICLE CONTENT HERE\]\s*/i, '\n');
            return t.trim();
        } catch (_) {
            return text;
        }
    }
    
    function showStatus(message, type) {
        renderStatus(statusMessage, message, type, 'seo');
    }

    function showInfStatus(message, type) {
        renderStatus(infStatusMessage, message, type, 'infographic');
    }

    function renderStatus(element, message, type, scope) {
        if (!element) return;
        const variant = mapStatusVariant(type);
        if (scope === 'seo' && statusMessageTimer) {
            clearTimeout(statusMessageTimer);
            statusMessageTimer = null;
        }
        if (scope === 'infographic' && infStatusMessageTimer) {
            clearTimeout(infStatusMessageTimer);
            infStatusMessageTimer = null;
        }
        element.hidden = false;
        element.textContent = message;
        element.setAttribute('data-variant', variant);
        showToast(message, type, scope === 'infographic' ? 'Infographic Prompt' : 'SEO Prompt');
        if (type === 'success') {
            const timer = setTimeout(() => {
                element.hidden = true;
            }, 5000);
            if (scope === 'seo') {
                statusMessageTimer = timer;
            } else {
                infStatusMessageTimer = timer;
            }
        }
    }

    function mapStatusVariant(type) {
        if (type === 'error') return 'danger';
        if (type === 'success') return 'success';
        if (type === 'warning') return 'warning';
        return 'secondary';
    }

    function showToast(message, type, title) {
        const variant = mapStatusVariant(type);
        if (window.ot && typeof window.ot.toast === 'function') {
            if (window.ot.clear && (type === 'info' || type === 'success')) {
                window.ot.clear('top-right');
            }
            window.ot.toast(message, title, {
                variant: variant,
                placement: 'top-right',
                duration: type === 'error' || type === 'warning' ? 0 : 4000
            });
        }
    }

    async function loadExtensionLogs() {
        try {
            const res = await chrome.runtime.sendMessage({ action: 'getExtensionLogs' });
            if (!res || !res.success) {
                throw new Error(res && res.error ? res.error : 'Unknown error while loading logs');
            }
            const logs = Array.isArray(res.logs) ? res.logs : [];
            if (logs.length === 0) {
                logContentElement.textContent = 'No logs yet.';
                return;
            }
            const lines = logs.map(entry => {
                const ts = entry.ts || '';
                const type = entry.type || 'info';
                const message = entry.message || '';
                const extra = entry.extra ? JSON.stringify(entry.extra) : '';
                return `${ts} [${type}] ${message}${extra ? ' ' + extra : ''}`;
            });
            logContentElement.textContent = lines.join('\n');
        } catch (e) {
            logContentElement.textContent = `Error loading logs: ${e.message}`;
        }
    }

    async function clearExtensionLogs() {
        try {
            const res = await chrome.runtime.sendMessage({ action: 'clearExtensionLogs' });
            if (!res || !res.success) {
                throw new Error(res && res.error ? res.error : 'Unknown error while clearing logs');
            }
            logContentElement.textContent = 'Logs cleared.';
        } catch (e) {
            logContentElement.textContent = `Error clearing logs: ${e.message}`;
        }
    }

    function setupInfographicBuilder() {
        if (!previewInner) return;
        templateButtons.forEach(function(btn) {
            btn.addEventListener('click', function() {
                const type = btn.getAttribute('data-template-type') || 'general';
                currentTemplateType = type;
                templateButtons.forEach(function(b) { b.classList.remove('active'); });
                btn.classList.add('active');
                loadInfographicTemplatePreview(type);
            });
        });

        if (copyInfographicEmbedButton) {
            copyInfographicEmbedButton.addEventListener('click', copyInfographicEmbedFromBuilder);
        }

        previewInner.addEventListener('click', function(e) {
            const target = e.target;
            if (!target) return;
            if (target.classList.contains('inf-builder-add') || target.classList.contains('inf-builder-remove')) {
                e.preventDefault();
                e.stopPropagation();
                const card = target.closest('.key-point-card, .comparison-point, .step-card, .brief-card, .general-card, .timeline-item, .stat-card');
                if (!card) return;
                const control = target.closest('.inf-builder-control');
                const selector = control && control.getAttribute('data-selector');
                if (!selector) return;
                if (selector === '.comparison-point') {
                    const comparisonGrid = card.closest('.comparison-grid');
                    if (!comparisonGrid) return;
                    const columns = Array.from(comparisonGrid.querySelectorAll('.comparison-column'));
                    if (columns.length < 2) return;
                    const pointsInColumn = Array.from(card.parentNode.querySelectorAll('.comparison-point'));
                    const rowIndex = pointsInColumn.indexOf(card);
                    if (rowIndex < 0) return;

                    if (target.classList.contains('inf-builder-add')) {
                        columns.forEach(function(column) {
                            const points = Array.from(column.querySelectorAll('.comparison-point'));
                            const sourcePoint = points[rowIndex] || points[points.length - 1];
                            if (!sourcePoint) return;
                            const clone = sourcePoint.cloneNode(true);
                            resetClonedCardForBuilder(clone);
                            if (sourcePoint.nextSibling) {
                                column.insertBefore(clone, sourcePoint.nextSibling);
                            } else {
                                column.appendChild(clone);
                            }
                        });
                    } else if (target.classList.contains('inf-builder-remove')) {
                        const columnPoints = columns.map(function(column) {
                            return Array.from(column.querySelectorAll('.comparison-point'));
                        });
                        const canRemove = columnPoints.every(function(points) {
                            return points.length > 1 && rowIndex < points.length;
                        });
                        if (canRemove) {
                            columnPoints.forEach(function(points) {
                                points[rowIndex].remove();
                            });
                        }
                    }
                    attachBuilderControls(previewInner);
                    makeBuilderEmbedEditable(previewInner);
                    expandInfographicDetailsForBuilder(previewInner);
                    preventSummaryToggleWhileBuilderEditing(previewInner);
                    renumberBuilderSequence(previewInner);
                    return;
                }
                if (target.classList.contains('inf-builder-add')) {
                    const clone = card.cloneNode(true);
                    resetClonedCardForBuilder(clone);
                    card.parentNode.insertBefore(clone, card.nextSibling);
                } else if (target.classList.contains('inf-builder-remove')) {
                    const siblings = card.parentNode.querySelectorAll(selector);
                    if (selector === '.stat-card' && siblings.length === 1) {
                        const statsGrid = card.closest('.stats-grid');
                        if (statsGrid) {
                            const label = statsGrid.previousElementSibling;
                            statsGrid.remove();
                            if (label && label.classList && label.classList.contains('section-label') && label.classList.contains('stats-section')) {
                                label.remove();
                            }
                        }
                    } else if (siblings.length > 1) {
                        card.remove();
                    }
                }
                attachBuilderControls(previewInner);
                makeBuilderEmbedEditable(previewInner);
                expandInfographicDetailsForBuilder(previewInner);
                preventSummaryToggleWhileBuilderEditing(previewInner);
                renumberBuilderSequence(previewInner);
            }
        });

        // Load default template preview
        loadInfographicTemplatePreview(currentTemplateType);
    }

    function resetClonedCardForBuilder(clone) {
        if (!clone) return;
        clone.querySelectorAll('.inf-builder-control').forEach(function(el) { el.remove(); });
        clone.querySelectorAll('[data-editable=\"true\"]').forEach(function(el) {
            el.textContent = '';
            el.removeAttribute('contenteditable');
            el.removeAttribute('data-original-text');
            el.removeAttribute('data-cleared');
        });
    }

    async function loadInfographicTemplatePreview(templateType) {
        if (!previewInner) return;
        previewInner.textContent = 'Loading preview...';
        try {
            const res = await chrome.runtime.sendMessage({
                action: 'renderInfographicTemplatePreview',
                templateType: templateType,
                publication: currentPublication
            });
            if (!res || !res.success || !res.html) {
                previewInner.textContent = res && res.error ? ('Error: ' + res.error) : 'Failed to load preview.';
                return;
            }
            previewInner.innerHTML = res.html;
            makeBuilderEmbedEditable(previewInner);
            attachBuilderControls(previewInner);
            expandInfographicDetailsForBuilder(previewInner);
            preventSummaryToggleWhileBuilderEditing(previewInner);
            renumberBuilderSequence(previewInner);
        } catch (e) {
            previewInner.textContent = 'Error: ' + (e && e.message ? e.message : e);
        }
    }

    // Helper function for external calls
    function renderInfographicPreview() {
        loadInfographicTemplatePreview(currentTemplateType);
    }

    function makeBuilderEmbedEditable(root) {
        if (!root) return;
        EDITABLE_SELECTORS_BUILDER.forEach(function(sel) {
            root.querySelectorAll(sel).forEach(function(el) {
                let target = el;
                if (el.classList && BULLET_TITLE_CLASSES.some(function(cls) { return el.classList.contains(cls); })) {
                    let editableSpan = el.querySelector('.inf-editable-text');
                    if (!editableSpan) {
                        const fullText = el.textContent || '';
                        const m = fullText.match(/^(\s*[\u2022\u25CF\u25E6\-·]\s+)([\s\S]*)$/);
                        let prefix = '';
                        let rest = fullText;
                        if (m) {
                            prefix = m[1];
                            rest = m[2];
                        }
                        while (el.firstChild) el.removeChild(el.firstChild);
                        if (prefix) {
                            const bulletSpan = document.createElement('span');
                            bulletSpan.className = 'inf-bullet';
                            bulletSpan.textContent = prefix;
                            el.appendChild(bulletSpan);
                        }
                        editableSpan = document.createElement('span');
                        editableSpan.className = 'inf-editable-text';
                        editableSpan.textContent = rest;
                        el.appendChild(editableSpan);
                    }
                    target = editableSpan;
                }
                target.contentEditable = 'true';
                target.setAttribute('data-editable', 'true');
                target.style.outline = '1px dashed #cccccc';
                target.style.outlineOffset = '2px';
                if (!target.hasAttribute('data-original-text')) {
                    target.setAttribute('data-original-text', target.textContent || '');
                }
                target.addEventListener('focus', handleEditableFocus);
                if (target.getAttribute('data-plain-paste-guard') !== 'true') {
                    target.addEventListener('paste', handleEditablePlainTextPaste);
                    target.setAttribute('data-plain-paste-guard', 'true');
                }
                if (target.closest && target.closest('summary.inf-summary') && target.getAttribute('data-summary-key-guard') !== 'true') {
                    const stopSummaryKeyToggle = function(e) {
                        if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
                            e.stopPropagation();
                        }
                    };
                    target.addEventListener('keydown', stopSummaryKeyToggle);
                    target.addEventListener('keypress', stopSummaryKeyToggle);
                    target.addEventListener('keyup', stopSummaryKeyToggle);
                    target.setAttribute('data-summary-key-guard', 'true');
                }
            });
        });
    }

    function expandInfographicDetailsForBuilder(root) {
        if (!root) return;
        const detailsNodes = root.querySelectorAll('details.inf-collapsible');
        detailsNodes.forEach(function(node) {
            node.open = true;
        });
    }

    function preventSummaryToggleWhileBuilderEditing(root) {
        if (!root) return;
        root.querySelectorAll('details.inf-collapsible > summary.inf-summary').forEach(function(summary) {
            if (summary.getAttribute('data-edit-guard') === 'true') return;
            summary.setAttribute('data-edit-guard', 'true');
            summary.addEventListener('click', function(e) {
                const targetEl = e.target instanceof Element ? e.target : null;
                const editableEl = targetEl ? targetEl.closest('[data-editable="true"], [contenteditable="true"]') : null;
                const activeEl = document.activeElement instanceof Element ? document.activeElement : null;
                const activeEditable = activeEl ? activeEl.closest('[data-editable="true"], [contenteditable="true"]') : null;
                if (!editableEl && !(activeEditable && summary.contains(activeEditable))) return;
                e.preventDefault();
                const focusTarget = editableEl || activeEditable;
                if (focusTarget && typeof focusTarget.focus === 'function') focusTarget.focus();
            });
            summary.addEventListener('keydown', function(e) {
                const targetEl = e.target instanceof Element ? e.target : null;
                if (!targetEl) return;
                const editableEl = targetEl.closest('[data-editable="true"], [contenteditable="true"]');
                if (!editableEl) return;
                if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
                    e.stopPropagation();
                }
            });
        });
    }

    function renumberBuilderSequence(root) {
        if (!root) return;
        const stepCards = root.querySelectorAll('.step-card');
        stepCards.forEach(function(card, index) {
            const badge = card.querySelector('.step-badge');
            if (badge) badge.textContent = String(index + 1);
        });
        const timelineItems = root.querySelectorAll('.timeline-item');
        timelineItems.forEach(function(item, index) {
            const dot = item.querySelector('.timeline-dot');
            if (dot) dot.textContent = String(index + 1);
        });
    }

    function attachBuilderControls(root) {
        if (!root) return;
        root.querySelectorAll('.inf-builder-control').forEach(function(el) { el.remove(); });
        REPEATABLE_SELECTORS.forEach(function(selector) {
            root.querySelectorAll(selector).forEach(function(card) {
                if (!card) return;
                const style = window.getComputedStyle(card);
                if (style.position === 'static') {
                    card.style.position = 'relative';
                }
                const ctrl = document.createElement('div');
                ctrl.className = 'inf-builder-control';
                ctrl.setAttribute('data-selector', selector);
                ctrl.style.position = 'absolute';
                ctrl.style.top = '4px';
                ctrl.style.right = '4px';
                ctrl.style.display = 'flex';
                ctrl.style.gap = '4px';
                ctrl.style.fontSize = '10px';
                ctrl.style.zIndex = '10';
                ctrl.innerHTML = '<button type=\"button\" class=\"inf-builder-add\" title=\"Duplicate\">+</button>' +
                    '<button type=\"button\" class=\"inf-builder-remove\" title=\"Remove\">x</button>';
                card.appendChild(ctrl);
            });
        });
    }

    async function copyInfographicEmbedFromBuilder() {
        if (!previewInner) return;
        const originalRoot = previewInner.querySelector('.dh-inline-infographic');
        if (!originalRoot) {
            alert('No infographic preview to copy.');
            return;
        }
        const embedRoot = originalRoot.cloneNode(true);
        cleanupEditableAttributes(embedRoot);
        const html = embedRoot.outerHTML;
        try {
            await navigator.clipboard.writeText(html);
            alert('Infographic embed HTML copied to clipboard.');
        } catch (err) {
            try {
                const textarea = document.createElement('textarea');
                textarea.value = html;
                textarea.style.position = 'fixed';
                textarea.style.top = '-9999px';
                document.body.appendChild(textarea);
                textarea.focus();
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                alert('Infographic embed HTML copied (fallback).');
            } catch (e2) {
                alert('Failed to copy: ' + (e2 && e2.message ? e2.message : e2));
            }
        }
    }

}); 
