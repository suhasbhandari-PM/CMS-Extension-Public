// content.js - v3.5 - FINAL: One-Click SEO with Enhanced Scraping

// --- PATCH: Create a reliable 'browser' object ---
if (typeof browser === "undefined") {
    var browser = chrome;
}
// --- All code below will now use 'browser.*' safely ---


// ========================================================================
//                           CONSTANTS
// ========================================================================
const PASTE_BUTTON_ID = 'cms-seo-paste-button';
const COPY_BUTTON_ID = 'cms-content-copy-button';
const CREATE_SEO_BUTTON_ID = 'cms-create-seo-button';
const CREATE_INFOGRAPHIC_BUTTON_ID = 'cms-create-infographic-button';
const CMS_BUTTON_TOGGLE_ID = 'cms-tools-toggle-button';
const CMS_BUTTON_GROUP_ID = 'cms-tools-button-group';
const BUTTON_CONTAINER_ID = 'cms-tools-container';
const EDITING_URL_PATH_REGEX = /^\/story\/[^/]+\/manage\//i;

// Infographic sidebar constants
const INFOGRAPHIC_SIDEBAR_ID = 'cms-infographic-sidebar';
const INFOGRAPHIC_EDITABLE_ID = 'cms-infographic-editable';
const INFOGRAPHIC_COPY_EDITED_ID = 'cms-infographic-copy-edited';
const INFOGRAPHIC_RESET_ID = 'cms-infographic-reset';
const INFOGRAPHIC_REGENERATE_ID = 'cms-infographic-regenerate';
const INFOGRAPHIC_CLOSE_ID = 'cms-infographic-close';
const INFOGRAPHIC_TOAST_SLOT_ID = 'cms-infographic-toast-slot';


const BREAKPOINTS = {
    MOBILE: 768,
    TABLET: 1024,
    DESKTOP: 1200
};

const infographicSidebarState = {
    originalHtml: null,
    slug: null,
    analysis: null,
    infographicId: null,
    layoutMode: 'desktop',
    setOriginal(html, slug, analysis = null, infographicId = null) {
        this.originalHtml = html;
        this.slug = slug || (window.location && window.location.pathname) || null;
        this.analysis = analysis || null;
        this.infographicId = infographicId || null;
    },
    clear() {
        this.originalHtml = null;
        this.slug = null;
        this.analysis = null;
        this.infographicId = null;
    },
    getOriginal() {
        return this.originalHtml || '';
    }
};

let cmsButtonsCollapsed = false;


// ========================================================================
//      HELPER FUNCTIONS (Unchanged)
// ========================================================================
function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
async function setValueAndDispatchEvents(element, value) { if (!element) {console.warn("Paster: Target element is null for setting value.");return;} const tagName=element.tagName.toLowerCase(); const elementDesc=`${tagName}${element.id?'#'+element.id:''}${element.dataset.testId?'[data-test-id="'+element.dataset.testId+'"]':''}`; try { element.focus(); await sleep(30); element.value = value; element.dispatchEvent(new Event('input',{bubbles:true,cancelable:true})); element.dispatchEvent(new Event('change',{bubbles:true,cancelable:false})); await sleep(30); let prototype=window.HTMLInputElement.prototype; if(tagName==='textarea'){prototype=window.HTMLTextAreaElement.prototype;} const nativeInputValueSetter=Object.getOwnPropertyDescriptor(prototype,'value')?.set; if(nativeInputValueSetter){ nativeInputValueSetter.call(element,value); element.dispatchEvent(new Event('input',{bubbles:true,cancelable:true})); await sleep(30); } element.dispatchEvent(new KeyboardEvent('keyup',{bubbles:true,cancelable:true})); await sleep(30); element.dispatchEvent(new Event('blur',{bubbles:true,cancelable:false})); element.blur(); } catch(error){console.error(`Paster: Error setting value for ${elementDesc}:`,error);} }
function simulateEnter(element) { if (!element) return; try { element.focus(); element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true })); } catch (e) { console.error("Paster: Error simulating Enter:", e); } }
function findSlugTextareaByLabel(labelText = "Custom Slug", targetTagName = "textarea") { const allLabels = document.querySelectorAll('label'); let foundLabel = Array.from(allLabels).find(label => label.textContent.trim() === labelText); if (foundLabel) { if (foundLabel.htmlFor) { const el = document.getElementById(foundLabel.htmlFor); if (el && el.matches(targetTagName)) return el; } const container = foundLabel.closest('div, fieldset, p, span'); if (container) { const el = container.querySelector(targetTagName); if (el) return el; } let sibling = foundLabel.nextElementSibling; while(sibling) { if (sibling.matches(targetTagName)) return sibling; sibling = sibling.nextElementSibling; } return null; } return null; }
function uppercaseFirstLatinLetter(value) { const text = String(value || ""); for (let i = 0; i < text.length; i += 1) { const code = text.charCodeAt(i); if (code >= 65 && code <= 90) return text; if (code >= 97 && code <= 122) return `${text.slice(0, i)}${text[i].toUpperCase()}${text.slice(i + 1)}`; } return text; }

async function copyToClipboard(text, successMsg, fallbackMsg) {
    try {
        await navigator.clipboard.writeText(text);
        alert(successMsg || 'Copied to clipboard.');
    } catch (err) {
        try {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.top = '-9999px';
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            alert(fallbackMsg || 'Copied using fallback method.');
        } catch (e2) {
            alert('Failed to copy: ' + (e2 && e2.message ? e2.message : e2));
        }
    }
}

function isTrustedUserEvent(event, actionLabel) {
    if (!event || event.isTrusted !== true) {
        console.warn(`Blocked ${actionLabel || 'action'} from untrusted event.`);
        return false;
    }
    return true;
}

let toastTimer = null;
const LOGIN_ERROR_PATTERN = /(login required|login expired|please log in again|missing authorization|invalid jwt)/i;

function showToast(message, type = 'success', options = {}) {
    const existing = document.getElementById('cms-toast');
    if (existing) existing.remove();
    if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
    }

    const toast = document.createElement('div');
    toast.id = 'cms-toast';
    toast.style.display = 'inline-flex';
    toast.style.alignItems = 'center';
    toast.style.gap = '8px';
    toast.style.padding = '6px 10px';
    toast.style.borderRadius = '6px';
    toast.style.color = '#ffffff';
    toast.style.fontSize = '12px';
    toast.style.boxShadow = '0 6px 18px rgba(0,0,0,0.2)';
    toast.style.maxWidth = '280px';
    toast.style.lineHeight = '1.3';

    if (type === 'info') {
        toast.style.background = '#4c4c4c';
    } else if (type === 'warning') {
        toast.style.background = '#b45309';
    } else if (type === 'error') {
        toast.style.background = '#b91c1c';
    } else {
        toast.style.background = '#006a7e';
    }

    const text = document.createElement('span');
    text.textContent = message;
    text.style.wordBreak = 'break-word';
    toast.appendChild(text);

    if (options && typeof options.onAction === 'function' && options.actionLabel) {
        const action = document.createElement('button');
        action.type = 'button';
        action.textContent = options.actionLabel;
        action.style.border = '1px solid rgba(255,255,255,0.45)';
        action.style.background = 'transparent';
        action.style.color = '#ffffff';
        action.style.cursor = 'pointer';
        action.style.borderRadius = '4px';
        action.style.padding = '2px 6px';
        action.style.fontSize = '11px';
        action.style.fontWeight = '700';
        action.addEventListener('click', () => {
            try { options.onAction(); } catch (_) {}
        });
        toast.appendChild(action);
    }

    const isSticky = type === 'warning' || type === 'error' || Boolean(options && options.actionLabel);
    if (isSticky) {
        const close = document.createElement('button');
        close.type = 'button';
        close.textContent = 'x';
        close.style.border = 'none';
        close.style.background = 'transparent';
        close.style.color = '#ffffff';
        close.style.cursor = 'pointer';
        close.style.padding = '0';
        close.style.fontSize = '12px';
        close.style.fontWeight = '700';
        close.style.lineHeight = '1';
        close.addEventListener('click', () => toast.remove());
        toast.appendChild(close);
    }

    const toastSlot = document.getElementById(INFOGRAPHIC_TOAST_SLOT_ID);
    if (toastSlot) {
        toastSlot.innerHTML = '';
        toastSlot.appendChild(toast);
    } else {
        toast.style.position = 'fixed';
        toast.style.right = '16px';
        toast.style.bottom = '16px';
        toast.style.zIndex = '10000';
        document.body.appendChild(toast);
    }

    if (!isSticky) {
        toastTimer = setTimeout(() => {
            toast.remove();
            toastTimer = null;
        }, 3500);
    }
}

function isAuthErrorMessage(message) {
    return LOGIN_ERROR_PATTERN.test(String(message || ''));
}

function triggerHostedLoginFromCms(reason) {
    try {
        const result = browser.runtime.sendMessage({
            action: "openLoginPopup",
            reason: reason || "cms-auth-error"
        });
        if (result && typeof result.catch === 'function') {
            result.catch(() => {});
        }
    } catch (_) {}
}

function showAuthLoginToast(message, reason) {
    showToast(message, 'warning', {
        actionLabel: 'Log in',
        onAction: () => triggerHostedLoginFromCms(reason || "cms-auth-error")
    });
}

function handleAuthErrorToast(message, reason) {
    const text = String(message || '').trim();
    if (!isAuthErrorMessage(text)) return false;
    showAuthLoginToast(text, reason);
    return true;
}

function getStoryIdFromUrl(url) {
    if (!url) return '';
    const match = String(url).match(/\/story\/([^/?#]+)(?:[/?#]|$)/i);
    return match ? match[1] : '';
}

async function fetchHeroImageUrlForStory() {
    try {
        const storyId = getStoryIdFromUrl(window.location && window.location.pathname);
        if (!storyId) return '';
        const origin = window.location && window.location.origin ? window.location.origin : '';
        if (!origin) return '';
        const apiUrl = `${origin}/api/story/${storyId}?format=itsman-x`;
        const response = await fetch(apiUrl, { credentials: 'include' });
        if (!response.ok) return '';
        const data = await response.json().catch(() => ({}));
        const heroUrl = data?.story?.['hero-image']?.url;
        return heroUrl || '';
    } catch (_) {
        return '';
    }
}

async function getStoredSession() {
    try {
        const stored = await browser.storage.local.get("supabase_session");
        return stored?.supabase_session || null;
    } catch (_) {
        return null;
    }
}

function hasValidSession(session) {
    return Boolean(session && session.access_token);
}

async function ensureLoggedIn(featureName) {
    const session = await getStoredSession();
    if (hasValidSession(session)) return true;
    showAuthLoginToast('Login required. Please sign in to continue.', featureName || "cms-auth-required");
    try {
        await browser.runtime.sendMessage({
            action: "openLoginPopup",
            reason: featureName || ""
        });
    } catch (_) {}
    return false;
}

function getLayoutMode() {
    const width = window.innerWidth || document.documentElement.clientWidth || 0;
    if (width < BREAKPOINTS.MOBILE) return 'mobile';
    if (width < BREAKPOINTS.TABLET) return 'tablet';
    return 'desktop';
}

function adjustMainLayoutForSidebar(sidebar) {
    if (!sidebar) return;
    const mode = getLayoutMode();
    infographicSidebarState.layoutMode = mode;
    sidebar.classList.add('cms-infographic-sidebar-overlay');
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0;
    if (mode === 'mobile' || mode === 'tablet') {
        sidebar.style.width = '100%';
    } else {
        const sidebarWidth = Math.min(500, Math.round(viewportWidth * 0.35));
        sidebar.style.width = sidebarWidth + 'px';
    }
}

function restoreMainLayoutAfterSidebar() {
    document.body.style.overflow = '';
}

const EDITABLE_SELECTORS = [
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

const BULLET_TITLE_CLASSES_SIDEBAR = [
    'key-point-title',
    'comparison-point-title',
    'brief-title',
    'general-title'
];

const SIDEBAR_REPEATABLE_SELECTORS = [
    '.key-point-card',
    '.comparison-point',
    '.step-card',
    '.brief-card',
    '.general-card',
    '.timeline-item',
    '.stat-card'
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

function makeEmbedTextEditable(container) {
    EDITABLE_SELECTORS.forEach(function(sel) {
        container.querySelectorAll(sel).forEach(function(el) {
            let target = el;
            if (el.classList && BULLET_TITLE_CLASSES_SIDEBAR.some(function(cls) { return el.classList.contains(cls); })) {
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

function preventSummaryToggleWhileEditing(container) {
    if (!container) return;
    container.querySelectorAll('details.inf-collapsible > summary.inf-summary').forEach(function(summary) {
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

function renumberSidebarSequence(root) {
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

function attachSidebarDeleteControls(root) {
    if (!root) return;
    root.querySelectorAll('.inf-builder-control').forEach(function(el) { el.remove(); });
    SIDEBAR_REPEATABLE_SELECTORS.forEach(function(selector) {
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
            ctrl.innerHTML = '<button type="button" class="inf-builder-remove" title="Delete">x</button>';
            card.appendChild(ctrl);
        });
    });
}

function applySidebarPreviewEditing(root) {
    if (!root) return;
    expandInfographicDetailsForPreview(root);
    makeEmbedTextEditable(root);
    preventSummaryToggleWhileEditing(root);
    attachSidebarDeleteControls(root);
    renumberSidebarSequence(root);
}

function removeSidebarPreviewCard(target, root) {
    if (!target || !root) return false;
    const card = target.closest('.key-point-card, .comparison-point, .step-card, .brief-card, .general-card, .timeline-item, .stat-card');
    if (!card) return false;
    const control = target.closest('.inf-builder-control');
    const selector = control && control.getAttribute('data-selector');
    if (!selector) return false;

    if (selector === '.comparison-point') {
        const comparisonGrid = card.closest('.comparison-grid');
        if (!comparisonGrid) return false;
        const columns = Array.from(comparisonGrid.querySelectorAll('.comparison-column'));
        if (columns.length < 2) return false;
        const pointsInColumn = Array.from(card.parentNode.querySelectorAll('.comparison-point'));
        const rowIndex = pointsInColumn.indexOf(card);
        if (rowIndex < 0) return false;
        const columnPoints = columns.map(function(column) {
            return Array.from(column.querySelectorAll('.comparison-point'));
        });
        const canRemove = columnPoints.every(function(points) {
            return points.length > 1 && rowIndex < points.length;
        });
        if (!canRemove) return false;
        columnPoints.forEach(function(points) {
            points[rowIndex].remove();
        });
        applySidebarPreviewEditing(root);
        return true;
    }

    const siblings = card.parentNode ? card.parentNode.querySelectorAll(selector) : [];
    if (selector === '.stat-card' && siblings.length === 1) {
        const statsGrid = card.closest('.stats-grid');
        if (statsGrid) {
            const label = statsGrid.previousElementSibling;
            statsGrid.remove();
            if (label && label.classList && label.classList.contains('section-label') && label.classList.contains('stats-section')) {
                label.remove();
            }
            applySidebarPreviewEditing(root);
            return true;
        }
        return false;
    }

    if (siblings.length <= 1) return false;
    card.remove();
    applySidebarPreviewEditing(root);
    return true;
}

function createSidebarDOM() {
    const sidebar = document.createElement('div');
    sidebar.id = INFOGRAPHIC_SIDEBAR_ID;
    sidebar.className = 'cms-infographic-sidebar';
    sidebar.style.position = 'fixed';
    sidebar.style.top = '0';
    sidebar.style.right = '0';
    sidebar.style.height = '100vh';
    sidebar.style.display = 'none';
    sidebar.style.flexDirection = 'column';
    sidebar.style.backgroundColor = '#ffffff';
    sidebar.style.boxShadow = '0 0 10px rgba(0,0,0,0.25)';
    sidebar.style.zIndex = '2147483646';

    sidebar.innerHTML = ''
        + '<div class="cms-infographic-sidebar-header" style="padding:8px 12px;border-bottom:1px solid #ddd;display:flex;align-items:center;justify-content:space-between;gap:8px;">'
        +   '<div style="font-weight:bold;font-size:14px;">Infographic preview</div>'
        +   '<div style="display:flex;align-items:center;gap:8px;min-width:0;">'
        +     '<div id="' + INFOGRAPHIC_TOAST_SLOT_ID + '" style="display:flex;align-items:center;min-height:24px;max-width:320px;"></div>'
        +     '<button id="' + INFOGRAPHIC_CLOSE_ID + '" style="padding:4px 8px;font-size:12px;flex:0 0 auto;">Close</button>'
        +   '</div>'
        + '</div>'
        + '<div class="cms-infographic-sidebar-body" style="padding:8px 12px;font-size:12px;overflow-y:auto;flex:1 1 auto;">'
        +   '<div style="margin-bottom:8px;color:#555;">Edit text directly in the preview below. Only highlighted sections are editable. Use x on cards to delete elements.</div>'
        +   '<div id="' + INFOGRAPHIC_EDITABLE_ID + '" style="border:1px solid #ddd;border-radius:4px;padding:8px;max-height:100%;overflow:auto;"></div>'
        + '</div>'
        + '<div class="cms-infographic-sidebar-footer" style="padding:8px 12px;border-top:1px solid #ddd;display:flex;gap:8px;flex-shrink:0;">'
        +   '<button id="' + INFOGRAPHIC_COPY_EDITED_ID + '" style="flex:1 1 auto;padding:6px 8px;font-size:12px;">Copy edited embed</button>'
        +   '<button id="' + INFOGRAPHIC_REGENERATE_ID + '" style="flex:0 0 auto;padding:6px 8px;font-size:12px;">Regenerate</button>'
        +   '<button id="' + INFOGRAPHIC_RESET_ID + '" style="flex:0 0 auto;padding:6px 8px;font-size:12px;">Reset</button>'
        + '</div>';

    return sidebar;
}

function ensureInfographicSidebar() {
    let sidebar = document.getElementById(INFOGRAPHIC_SIDEBAR_ID);
    if (sidebar) return sidebar;
    sidebar = createSidebarDOM();
    document.body.appendChild(sidebar);
    sidebar.addEventListener('click', function(e) {
        if (!isTrustedUserEvent(e, 'infographic-sidebar')) return;
        const removeBtn = e.target && e.target.closest ? e.target.closest('.inf-builder-remove') : null;
        if (removeBtn) {
            e.preventDefault();
            e.stopPropagation();
            const editable = sidebar.querySelector('#' + INFOGRAPHIC_EDITABLE_ID);
            if (!editable) return;
            const removed = removeSidebarPreviewCard(removeBtn, editable);
            if (!removed) showToast('Cannot delete the last item in this section.', 'info');
            return;
        }
        const id = e.target && e.target.id;
        if (id === INFOGRAPHIC_CLOSE_ID) {
            hideInfographicSidebar();
        } else if (id === INFOGRAPHIC_COPY_EDITED_ID) {
            copyEditedInfographicEmbed();
        } else if (id === INFOGRAPHIC_REGENERATE_ID) {
            generateInfographicForCurrentStory({ forceRegenerate: true });
        } else if (id === INFOGRAPHIC_RESET_ID) {
            resetInfographicEmbedToOriginal();
        }
    });
    return sidebar;
}

function handleSidebarEscapeKey(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
        hideInfographicSidebar();
    }
}

function showInfographicSidebar() {
    const sidebar = ensureInfographicSidebar();
    sidebar.style.display = 'flex';
    sidebar.setAttribute('role', 'dialog');
    sidebar.setAttribute('aria-label', 'Infographic editor');
    adjustMainLayoutForSidebar(sidebar);
    const firstFocusable = sidebar.querySelector('button, [contenteditable="true"], input, textarea, a[href]');
    if (firstFocusable && typeof firstFocusable.focus === 'function') {
        firstFocusable.focus();
    }
    document.addEventListener('keydown', handleSidebarEscapeKey);
}

function hideInfographicSidebar() {
    const sidebar = document.getElementById(INFOGRAPHIC_SIDEBAR_ID);
    if (sidebar) {
        const editable = sidebar.querySelector('#' + INFOGRAPHIC_EDITABLE_ID);
        if (editable) {
            editable.innerHTML = '';
        }
        const toastSlot = sidebar.querySelector('#' + INFOGRAPHIC_TOAST_SLOT_ID);
        if (toastSlot) {
            toastSlot.innerHTML = '';
        }
        sidebar.style.display = 'none';
    }
    infographicSidebarState.clear();
    restoreMainLayoutAfterSidebar();
    document.removeEventListener('keydown', handleSidebarEscapeKey);
}

function setCmsButtonsCollapsed(collapsed) {
    cmsButtonsCollapsed = collapsed === true;
    const buttonGroup = document.getElementById(CMS_BUTTON_GROUP_ID);
    if (buttonGroup) {
        buttonGroup.style.display = cmsButtonsCollapsed ? 'none' : 'flex';
    }
    const toggleButton = document.getElementById(CMS_BUTTON_TOGGLE_ID);
    if (toggleButton) {
        toggleButton.textContent = cmsButtonsCollapsed ? '\u2039' : '\u203A';
        toggleButton.title = cmsButtonsCollapsed ? 'Show CMS tools' : 'Hide CMS tools';
    }
}

function toggleCmsButtonsCollapsed() {
    setCmsButtonsCollapsed(!cmsButtonsCollapsed);
}

function normalizeEditableText(text) {
    if (!text) return '';
    return String(text)
        .replace(/\s+/g, ' ')
        .replace(/^\s*[\u2022\u25CF\u25E6\-Â·]+/, '')
        .trim();
}

function buildKeyPointsFromSelectors(root, titleSelector, bodySelector) {
    const titles = Array.from(root.querySelectorAll(titleSelector));
    const bodies = Array.from(root.querySelectorAll(bodySelector));
    const count = Math.max(titles.length, bodies.length);
    const points = [];
    for (let i = 0; i < count; i += 1) {
        const titleText = normalizeEditableText(titles[i]?.textContent || '');
        const bodyText = normalizeEditableText(bodies[i]?.textContent || '');
        if (!titleText && !bodyText) continue;
        points.push({ title: titleText, detail: bodyText });
    }
    return points;
}

function buildStatsFromSelectors(root) {
    return Array.from(root.querySelectorAll('.stat-card')).map(card => {
        const value = normalizeEditableText(card.querySelector('.stat-value')?.textContent || '');
        const label = normalizeEditableText(card.querySelector('.stat-label')?.textContent || '');
        if (!value && !label) return null;
        return { value, label };
    }).filter(Boolean);
}

function updateAnalysisFromEditable(analysis, root) {
    if (!analysis || !root) return null;
    const updated = { ...analysis };
    const summary = normalizeEditableText(root.querySelector('.main-concept-text')?.textContent || '');
    if (summary) updated.summary = summary;

    if (root.querySelector('.comparison-point-title')) {
        updated.keyPoints = buildKeyPointsFromSelectors(root, '.comparison-point-title', '.comparison-point-body');
        const headers = Array.from(root.querySelectorAll('.comparison-column-header')).map(h => normalizeEditableText(h.textContent || '')).filter(Boolean);
        if (headers.length >= 2) updated.sectionTitles = headers.slice(0, 2);
    } else if (root.querySelector('.timeline-title')) {
        updated.keyPoints = buildKeyPointsFromSelectors(root, '.timeline-title', '.timeline-body');
    } else if (root.querySelector('.step-title')) {
        updated.keyPoints = buildKeyPointsFromSelectors(root, '.step-title', '.step-body');
    } else if (root.querySelector('.brief-title')) {
        updated.keyPoints = buildKeyPointsFromSelectors(root, '.brief-title', '.brief-body');
    } else if (root.querySelector('.general-title')) {
        updated.keyPoints = buildKeyPointsFromSelectors(root, '.general-title', '.general-body');
    } else if (root.querySelector('.key-point-title')) {
        updated.keyPoints = buildKeyPointsFromSelectors(root, '.key-point-title', '.key-point-body');
    }

    const stats = buildStatsFromSelectors(root);
    updated.statistics = stats;
    return updated;
}

async function saveEditedInfographicToDb(editedAnalysis) {
    if (!infographicSidebarState.infographicId || !editedAnalysis) return;
    try {
        const response = await sendMessageWithRetry({
            action: "updateInfographicResponse",
            infographicId: infographicSidebarState.infographicId,
            responseJson: editedAnalysis
        });
        if (response && response.success) {
            showToast('Saved edits to DB');
        } else {
            if (!handleAuthErrorToast(response && response.error, "update-infographic-response")) {
                showToast('DB update failed', 'warning');
            }
        }
    } catch (error) {
        console.error("Update Infographic DB Error:", error);
        if (!handleAuthErrorToast(error && error.message, "update-infographic-response")) {
            showToast('DB update failed', 'warning');
        }
    }
}

function expandInfographicDetailsForPreview(root) {
    if (!root) return;
    const detailsNodes = root.querySelectorAll('details.inf-collapsible');
    detailsNodes.forEach(node => {
        node.open = true;
    });
}

function showInfographicPreview(html, analysis = null, infographicId = null) {
    const sidebar = ensureInfographicSidebar();
    const editable = sidebar.querySelector('#' + INFOGRAPHIC_EDITABLE_ID);
    if (!editable) return;

    const slug = (window.location && window.location.pathname) || null;
    infographicSidebarState.setOriginal(html || '', slug, analysis, infographicId);
    editable.innerHTML = html || '';
    applySidebarPreviewEditing(editable);
    showInfographicSidebar();
}

async function copyEditedInfographicEmbed() {
    const editable = document.getElementById(INFOGRAPHIC_EDITABLE_ID);
    if (!editable) {
        alert('No infographic preview to copy.');
        return;
    }
    const firstChild = editable.firstElementChild;
    const originalRoot = firstChild || editable;
    const embedRoot = originalRoot.cloneNode(true);
    // Strip any editing-only attributes/styles before copying
    self.SeoExtensionShared.cleanupEditableAttributes(embedRoot);
    const htmlToCopy = embedRoot.outerHTML || '';
    await copyToClipboard(
        htmlToCopy,
        'Edited infographic embed HTML copied to clipboard.',
        'Edited embed copied using fallback method.'
    );
    if (infographicSidebarState.analysis && infographicSidebarState.infographicId) {
        const editedAnalysis = updateAnalysisFromEditable(
            infographicSidebarState.analysis,
            editable
        );
        if (editedAnalysis) {
            infographicSidebarState.analysis = editedAnalysis;
            await saveEditedInfographicToDb(editedAnalysis);
        }
    }
}

function resetInfographicEmbedToOriginal() {
    const editable = document.getElementById(INFOGRAPHIC_EDITABLE_ID);
    if (!editable) return;
    const originalHtml = infographicSidebarState.getOriginal();
    if (!originalHtml) return;
    editable.innerHTML = originalHtml;
    applySidebarPreviewEditing(editable);
}

// ========================================================================
//                      CORE LOGIC FUNCTIONS
// ========================================================================

// Checks if an element is currently visible in the browser's viewport.
const isElementInViewport = (el) => { if (!el) return false; const rect = el.getBoundingClientRect(); return (rect.top >= 0 && rect.left >= 0 && rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) && rect.right <= (window.innerWidth || document.documentElement.clientWidth)); };

// CMS scrape helpers: API-first extraction with DOM fallback.
function htmlToPlainText(value) {
    if (!value) return "";
    const temp = document.createElement("div");
    temp.innerHTML = String(value);
    return (temp.textContent || temp.innerText || "").trim();
}

function normalizeScrapedText(value) {
    return String(value || "")
        .replace(/\r\n?/g, "\n")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .replace(/[ \t]{2,}/g, " ")
        .trim();
}

function collectStoryElementText(element, output, depth = 0) {
    if (!element || typeof element !== "object" || depth > 6) return;

    const type = String(element.type || "").toLowerCase();
    const pushText = (raw) => {
        const cleaned = normalizeScrapedText(htmlToPlainText(raw));
        if (cleaned) output.push(cleaned);
    };

    if (type === "title" || type === "text" || type === "summary" || type === "quote" || type === "blockquote" || type === "blurb") {
        pushText(element.text || element.title || element.content || "");
    } else if (type === "image") {
        pushText(element.title || element.caption || element["alt-text"] || "");
    } else if (type === "jsembed") {
        pushText(element.title || element.description || element["embed-title"] || "");
    } else {
        if (typeof element.title === "string") pushText(element.title);
        if (typeof element.text === "string") pushText(element.text);
    }

    const nestedCollections = [
        element["story-elements"],
        element.elements,
        element.items,
        element.children
    ];
    nestedCollections.forEach((collection) => {
        if (!Array.isArray(collection)) return;
        collection.forEach((child) => collectStoryElementText(child, output, depth + 1));
    });
}

function getOrderedStoryElementsFromCmsShape(story) {
    const storyElementsMap = story?.["story-elements"];
    if (!storyElementsMap || Array.isArray(storyElementsMap) || typeof storyElementsMap !== "object") {
        return [];
    }

    const cardsMap = story?.cards && !Array.isArray(story.cards) ? story.cards : {};
    const allElements = Object.values(storyElementsMap).filter((el) => el && typeof el === "object");
    const ordered = [];
    const seen = new Set();

    const pushById = (id) => {
        const key = String(id || "");
        if (!key || seen.has(key)) return;
        const el = storyElementsMap[key];
        if (el && typeof el === "object") {
            ordered.push(el);
            seen.add(key);
        }
    };

    const tree = Array.isArray(story?.tree) ? story.tree : [];
    tree.forEach((node) => {
        const contentType = String(node?.["content-type"] || "").toLowerCase();
        const contentId = String(node?.["content-id"] || "");
        if (!contentId) return;

        if (contentType === "story-element" || contentType === "element") {
            pushById(contentId);
            return;
        }

        if (contentType === "card") {
            const card = cardsMap?.[contentId];
            const cardTree = Array.isArray(card?.tree) ? card.tree : [];
            if (cardTree.length) {
                cardTree.forEach((elementId) => pushById(elementId));
                return;
            }
            allElements.forEach((el) => {
                if (String(el?.["card-id"] || "") === contentId) {
                    const id = String(el?.id || "");
                    if (id) pushById(id);
                }
            });
        }
    });

    if (ordered.length) return ordered;
    return allElements;
}

function extractBodyTextFromStory(story) {
    const output = [];
    const pushText = (raw) => {
        const cleaned = normalizeScrapedText(htmlToPlainText(raw));
        if (cleaned) output.push(cleaned);
    };

    pushText(story?.subheadline || "");

    const cards = Array.isArray(story?.cards) ? story.cards : [];
    cards.forEach((card) => {
        pushText(card?.["card-title"] || card?.title || "");
        const elements = Array.isArray(card?.["story-elements"]) ? card["story-elements"] : [];
        elements.forEach((element) => collectStoryElementText(element, output, 0));
    });

    const rootElements = Array.isArray(story?.["story-elements"]) ? story["story-elements"] : [];
    rootElements.forEach((element) => collectStoryElementText(element, output, 0));

    const cmsOrderedElements = getOrderedStoryElementsFromCmsShape(story);
    cmsOrderedElements.forEach((element) => collectStoryElementText(element, output, 0));

    const deduped = output.filter((item, idx) => idx === 0 || item !== output[idx - 1]);
    return deduped.join("\n\n").trim();
}

function looksLikeUuid(value) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value || ""));
}

function extractUuidFromText(value) {
    const match = String(value || "").match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    return match ? match[0] : "";
}

async function fetchStoryPayloadFromEndpoints(candidateEndpoints) {
    let lastError = "";
    for (const endpoint of candidateEndpoints) {
        try {
            const response = await fetch(endpoint, { credentials: "include" });
            if (!response.ok) {
                lastError = `HTTP ${response.status} for ${endpoint}`;
                continue;
            }
            const data = await response.json().catch(() => ({}));
            const story = data?.story || data;
            if (story && typeof story === "object") {
                return { story, endpoint };
            }
            lastError = `No story object in response for ${endpoint}`;
        } catch (error) {
            lastError = `${endpoint}: ${error?.message || error}`;
        }
    }
    throw new Error(lastError || "All story endpoints failed.");
}

async function fetchStoryContentFromCmsApi() {
    const pathname = window.location && window.location.pathname ? window.location.pathname : "";
    const storyPathToken = getStoryIdFromUrl(pathname);
    if (!storyPathToken) throw new Error("Could not extract story identifier from URL.");

    const origin = window.location && window.location.origin ? window.location.origin : "";
    if (!origin) throw new Error("Could not resolve CMS origin.");

    const uuidFromPath = looksLikeUuid(storyPathToken)
        ? storyPathToken
        : extractUuidFromText(pathname);
    const slug = looksLikeUuid(storyPathToken) ? "" : storyPathToken;

    const candidateEndpoints = [];
    if (uuidFromPath) {
        candidateEndpoints.push(`${origin}/api/story/${uuidFromPath}?format=itsman-x`);
        candidateEndpoints.push(`${origin}/api/v1/stories/${uuidFromPath}`);
    }
    if (slug) {
        candidateEndpoints.push(`${origin}/api/v1/stories-by-slug?slug=${encodeURIComponent(slug)}`);
        candidateEndpoints.push(`${origin}/api/story/${slug}?format=itsman-x`);
    }
    if (!candidateEndpoints.length) {
        throw new Error("No candidate story endpoints resolved from URL.");
    }

    const { story } = await fetchStoryPayloadFromEndpoints(candidateEndpoints);

    const headline = normalizeScrapedText(story.headline || "");
    const body = extractBodyTextFromStory(story);
    if (!headline || !body) {
        throw new Error("Story API response did not contain enough headline/body text.");
    }

    return `[HEADLINE]\n${headline}\n\n[BODY]\n${body}`;
}

async function scrapeStoryContentFromDomFallback() {
    const mainLayout = document.querySelector("#main-layout");
    if (!mainLayout) throw new Error("Could not find #main-layout to scroll.");

    for (let i = 0; i < 50; i++) {
        const currentScrollHeight = mainLayout.scrollHeight;
        mainLayout.scrollTop = currentScrollHeight;
        await sleep(300);
        const newScrollHeight = mainLayout.scrollHeight;
        const targetElement = document.querySelector('[data-test-id="insert-card-bar"]');
        if (newScrollHeight === currentScrollHeight && targetElement && targetElement.getBoundingClientRect().top < window.innerHeight) {
            await sleep(300);
            break;
        }
    }

    const titleTextarea = document.querySelector('[data-test-id="story-title-text-area"] textarea');
    if (!titleTextarea) throw new Error("Could not find title textarea.");

    const paragraphSelector = ".story-element.story-element-text:not(.story-element-also-read) p";
    const paragraphElements = document.querySelectorAll(paragraphSelector);
    if (!paragraphElements || paragraphElements.length === 0) {
        throw new Error("No paragraph tags found.");
    }

    const headlineText = normalizeScrapedText(titleTextarea.value || "");
    const bodyText = Array.from(paragraphElements)
        .map((p) => normalizeScrapedText(p.innerText || ""))
        .filter((line) => line.length > 0)
        .join("\n\n");

    if (!headlineText || !bodyText) {
        throw new Error("Headline or body is empty after fallback extraction.");
    }

    return `[HEADLINE]\n${headlineText}\n\n[BODY]\n${bodyText}`;
}

async function scrapeStoryContentForApi() {
    try {
        return await fetchStoryContentFromCmsApi();
    } catch (_) {
        return await scrapeStoryContentFromDomFallback();
    }
}

function parseSeoJsonPayload(rawText) {
    const text = String(rawText || "").trim();
    if (!text) return null;
    const candidates = [text];
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/ig) || [];
    for (const block of fenced) {
        const cleaned = block.replace(/```(?:json)?/i, "").replace(/```$/, "").trim();
        if (cleaned) candidates.push(cleaned);
    }
    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        candidates.push(text.slice(firstBrace, lastBrace + 1).trim());
    }

    for (const candidate of candidates) {
        try {
            const parsed = JSON.parse(candidate);
            if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) continue;
            const title = (parsed.seoTitle ?? parsed.title ?? parsed["SEO Title"] ?? "").toString().trim();
            const description = (parsed.seoDescription ?? parsed.description ?? parsed["SEO Description"] ?? "").toString().trim();
            const slug = (parsed.slug ?? parsed["Slug"] ?? "").toString().trim();
            let keywords = parsed.keywords ?? parsed["Keywords"] ?? "";
            if (Array.isArray(keywords)) {
                keywords = keywords.map(k => String(k || "").trim()).filter(Boolean).join(", ");
            } else {
                keywords = String(keywords || "").trim();
            }
            return { title, description, keywords, slug };
        } catch (_) {}
    }
    return null;
}

function parseSeoKeyValuePayload(rawText) {
    const lines = String(rawText || "").split('\n');
    const seoData = {};
    const fieldMap = { 'seo title': 'title', 'seo description': 'description', 'keywords': 'keywords', 'slug': 'slug' };
    let pendingField = null;
    for (const line of lines) {
        const trimmedLine = line.trim();
        if (!trimmedLine) continue;
        const match = trimmedLine.match(/^(seo title|seo description|keywords|slug)\s*:\s*(.*)$/i);
        if (match) {
            const field = fieldMap[match[1].toLowerCase()];
            const value = (match[2] || "").trim();
            if (value) {
                seoData[field] = value;
                pendingField = null;
            } else {
                pendingField = field;
            }
            continue;
        }
        if (pendingField) {
            const existing = seoData[pendingField] || "";
            seoData[pendingField] = existing ? `${existing} ${trimmedLine}` : trimmedLine;
            pendingField = null;
        }
    }
    return seoData;
}

async function getActivePublicationForPaste() {
    try {
        const stored = await chrome.storage.sync.get(['activePublication']);
        const publication = (stored && stored.activePublication) || 'dh';
        return publication === 'prajavani' ? 'prajavani' : 'dh';
    } catch (_) {
        return 'dh';
    }
}

function findSlugField() {
    const byLabelTextarea = findSlugTextareaByLabel("Custom Slug", "textarea");
    if (byLabelTextarea) return byLabelTextarea;
    const byLabelInput = findSlugTextareaByLabel("Custom Slug", "input");
    if (byLabelInput) return byLabelInput;
    return (
        document.querySelector('textarea[name="slug"]') ||
        document.querySelector('input[name="slug"]') ||
        document.querySelector('textarea[id*="slug" i]') ||
        document.querySelector('input[id*="slug" i]') ||
        document.querySelector('textarea[data-test-id*="slug" i]') ||
        document.querySelector('input[data-test-id*="slug" i]') ||
        null
    );
}

async function pasteSeoData(seoText) {
    console.log("Paster: Parsing and pasting SEO data.");
    let seoData = parseSeoJsonPayload(seoText);
    if (!seoData) seoData = parseSeoKeyValuePayload(seoText);
    seoData = seoData || {};
    seoData.title = uppercaseFirstLatinLetter(seoData.title || "");
    seoData.description = uppercaseFirstLatinLetter(seoData.description || "");
    console.log("Paster: Parsed data:", seoData);
    let fieldsUpdated = 0;
    const activePublication = await getActivePublicationForPaste();
    if (seoData.title) { const el = document.getElementById('text-field-Meta Title'); if (el) { await setValueAndDispatchEvents(el, seoData.title); fieldsUpdated++; } }
    if (seoData.description) { const el = document.getElementById('text-field-Meta Description'); if (el) { await setValueAndDispatchEvents(el, seoData.description); fieldsUpdated++; } }
    if (activePublication === 'prajavani' && seoData.slug) {
        const slugField = findSlugField();
        if (slugField) {
            await setValueAndDispatchEvents(slugField, seoData.slug);
            fieldsUpdated++;
        }
    }
    if (seoData.keywords) {
        let keywordsInput = null;
        const keywordLabel = Array.from(document.querySelectorAll('label')).find(l => l.textContent.trim() === 'Meta Keywords');
        if (keywordLabel) { const container = keywordLabel.closest('.select_select-container__3guFS,.form-group,.field-wrapper'); if (container) { keywordsInput = container.querySelector('input[id^="react-select-"][type="text"][aria-autocomplete="list"]'); } }
        if (!keywordsInput) { keywordsInput = document.querySelector('.react-select__input input[id^="react-select-"]'); }
        if (keywordsInput) { const keywordsArray = seoData.keywords.split(',').map(k => k.trim()).filter(Boolean); for (const keyword of keywordsArray) { keywordsInput.focus(); keywordsInput.value = keyword; keywordsInput.dispatchEvent(new Event('input', { bubbles: true, cancelable: true })); await sleep(150); simulateEnter(keywordsInput); await sleep(300); } fieldsUpdated++; }
    }
    alert(`Pasting complete! ${fieldsUpdated} field(s) were updated. Please verify.`);
}

// ========================================================================
//                      BUTTON CLICK HANDLERS
// ========================================================================

// *** THIS IS THE HANDLER FOR THE ONE-CLICK SEO BUTTON ***
async function handleCreateSeoClick(event) {
    if (!isTrustedUserEvent(event, 'create-seo')) return;
    const button = document.getElementById(CREATE_SEO_BUTTON_ID);
    button.disabled = true;
    button.textContent = "Generating...";
    try {
        if (!(await ensureLoggedIn("create-seo"))) return;
        const articleContent = await scrapeStoryContentForApi(); // Uses the new logic
        console.log("Create SEO: Input article content:", articleContent);
        // Send content to background script and wait for AI response
        const response = await sendMessageWithRetry({ action: "generateSeo", content: articleContent });
        if (response && response.success) {
            // Log prompt details in the page console
            if (response.meta) {
                try {
                    console.log("Create SEO: Prompt version:", response.meta.promptVersion || "unspecified");
                    console.log("Create SEO: Model:", response.meta.model || "openai/gpt-4o");
                    console.log("Create SEO: Prompt template used:\n", response.meta.promptTemplate || "");
                    console.log("Create SEO: Full prompt sent:\n", response.meta.fullPrompt || "");
                } catch(_) {}
            }
            // Paste the AI response directly
            console.log("Create SEO: Output from background:", response.seoData);
            await pasteSeoData(response.seoData);
        } else {
            throw new Error(response.error || "Unknown background script error.");
        }
    } catch (error) {
        console.error("Create SEO Error:", error);
        const authHandled = handleAuthErrorToast(error && error.message, "create-seo");
        if (!authHandled) {
            alert(`Failed to create SEO: ${error.message}`);
        }
    } finally {
        button.disabled = false;
        button.textContent = "Create SEO";
    }
}

// Handler for the manual "Copy Content" button
async function handleCopyContentClick(event) {
    if (!isTrustedUserEvent(event, 'copy-content')) return;
    const button = document.getElementById(COPY_BUTTON_ID);
    button.disabled = true;
    try {
        if (!(await ensureLoggedIn("copy-content"))) return;
        const textToCopy = await scrapeStoryContentForApi(); // Also uses the new logic
        await navigator.clipboard.writeText(textToCopy);
        alert("✅ Content copied to clipboard.");
    } catch (e) {
        const authHandled = handleAuthErrorToast(e && e.message, "copy-content");
        if (!authHandled) {
            alert(`Failed to copy: ${e.message}`);
        }
    } finally {
        button.disabled = false;
    }
}

async function generateInfographicForCurrentStory(options = {}) {
    const isRegenerate = options.forceRegenerate === true;
    const triggerButton = document.getElementById(isRegenerate ? INFOGRAPHIC_REGENERATE_ID : CREATE_INFOGRAPHIC_BUTTON_ID);
    const createButton = document.getElementById(CREATE_INFOGRAPHIC_BUTTON_ID);
    const regenerateButton = document.getElementById(INFOGRAPHIC_REGENERATE_ID);
    if (createButton) createButton.disabled = true;
    if (regenerateButton) regenerateButton.disabled = true;
    if (triggerButton) {
        triggerButton.textContent = isRegenerate ? "Regenerating..." : "Generating infographic...";
    }
    try {
        if (!(await ensureLoggedIn(isRegenerate ? "regenerate-infographic" : "create-infographic"))) return;
        const textContent = await scrapeStoryContentForApi();

        // Prefer the same selector used by the scraper for the story title
        const headlineEl =
            document.querySelector('[data-test-id="story-title-text-area"] textarea') ||
            document.querySelector('textarea[id^="text-field-Headline"], input[id^="text-field-Headline"]');
        const subheadlineEl = document.querySelector('textarea[id^="text-field-Subheadline"], input[id^="text-field-Subheadline"]');

        const headline = headlineEl ? headlineEl.value.trim() : '';
        const subheadline = subheadlineEl ? subheadlineEl.value.trim() : '';
        const heroImageUrl = await fetchHeroImageUrlForStory();

        const article = {
            metadata: {
                headline,
                subheadline,
                slug: window.location.pathname || '',
                author: { name: '' },
                heroImageUrl
            },
            content: {
                fullText: textContent
            }
        };

        const response = await sendMessageWithRetry({
            action: "generateInfographic",
            article,
            forceRegenerate: isRegenerate
        });

        if (!response || !response.success) {
            throw new Error(response && response.error ? response.error : "Unknown error generating infographic.");
        }

        if (response.html) {
            const copySuccessMessage = response.loadedExisting
                ? "Loaded saved infographic and copied embed HTML to clipboard."
                : isRegenerate
                    ? "Regenerated infographic embed HTML copied to clipboard."
                    : "Infographic embed HTML copied to clipboard.";
            await copyToClipboard(
                response.html,
                copySuccessMessage,
                "Infographic embed copied using fallback method."
            );
            showInfographicPreview(response.html, response.analysis || null, response.infographicId || null);
            if (response.loadedExisting) {
                showToast('Loaded saved infographic');
            } else if (isRegenerate && response.infographicId) {
                showToast('Regenerated infographic');
            } else if (response.infographicId) {
                showToast('Saved to DB');
            } else if (response.dbInsertError) {
                showToast(`Not saved to DB (${response.dbInsertError})`, 'warning');
            } else if (response.fromCache) {
                showToast('From cache (no DB save)', 'info');
            } else {
                showAuthLoginToast('Not saved to DB (login required)', "create-infographic-db-save");
            }
        } else {
            alert("Infographic generation succeeded but returned empty HTML.");
        }
    } catch (error) {
        console.error(`${isRegenerate ? "Regenerate" : "Create"} Infographic Error:`, error);
        const authHandled = handleAuthErrorToast(
            error && error.message,
            isRegenerate ? "regenerate-infographic" : "create-infographic"
        );
        if (!authHandled) {
            alert(`Failed to ${isRegenerate ? "regenerate" : "create"} infographic: ${error.message}`);
        }
    } finally {
        if (createButton) {
            createButton.disabled = false;
            createButton.textContent = "Create Infographic";
        }
        if (regenerateButton) {
            regenerateButton.disabled = false;
            regenerateButton.textContent = "Regenerate";
        }
    }
}

// Generate infographic embed for the current story
async function handleCreateInfographicClick(event) {
    if (!isTrustedUserEvent(event, 'create-infographic')) return;
    await generateInfographicForCurrentStory({ forceRegenerate: false });
}

// Handler for the manual "Paste SEO" button
async function handlePasteSeoClick(event) {
    if (!isTrustedUserEvent(event, 'paste-seo')) return;
    const button = document.getElementById(PASTE_BUTTON_ID);
    button.disabled = true;
    try {
        if (!(await ensureLoggedIn("paste-seo"))) return;
        const clipboardText = await navigator.clipboard.readText();
        if (!clipboardText) {
            alert("Clipboard is empty.");
            return;
        }
        await pasteSeoData(clipboardText);
    } catch(e) {
        const authHandled = handleAuthErrorToast(e && e.message, "paste-seo");
        if (!authHandled) {
            alert(`Failed to paste: ${e.message}`);
        }
    } finally {
        button.disabled = false;
    }
}

// ========================================================================
//         UI & INITIALIZATION (Restored to include all 3 buttons)
// ========================================================================
function ensureButtonsAndContainerExist() {
    if (document.getElementById(BUTTON_CONTAINER_ID)) return document.getElementById(BUTTON_CONTAINER_ID);
    const container = document.createElement('div');
    container.id = BUTTON_CONTAINER_ID;
    container.style.position = 'fixed';
    container.style.top = '50%';
    container.style.right = '0';
    container.style.transform = 'translateY(calc(-50% + 100px))';
    container.style.zIndex = '2147483647';
    container.style.width = '40px';
    container.style.height = '44px';
    container.style.fontFamily = 'Arial, sans-serif';

    const buttonGroup = document.createElement('div');
    buttonGroup.id = CMS_BUTTON_GROUP_ID;
    buttonGroup.style.display = 'flex';
    buttonGroup.style.flexDirection = 'column';
    buttonGroup.style.gap = '8px';
    buttonGroup.style.padding = '8px 0 0 0';
    buttonGroup.style.position = 'absolute';
    buttonGroup.style.right = '0';
    buttonGroup.style.top = '52px';
    buttonGroup.style.minWidth = '176px';

    // Defines all buttons
    const buttons = [
        { id: CREATE_INFOGRAPHIC_BUTTON_ID, text: 'Create Infographic', handler: handleCreateInfographicClick, title: 'Generate infographic embed HTML for this story' },
        { id: CREATE_SEO_BUTTON_ID, text: 'Create SEO', handler: handleCreateSeoClick, title: 'Automatically generate and paste SEO data (One-Click)' },
        { id: COPY_BUTTON_ID, text: 'Copy Content', handler: handleCopyContentClick, title: 'Copy Headline & Body to Clipboard (Manual)' },
        { id: PASTE_BUTTON_ID, text: 'Paste SEO', handler: handlePasteSeoClick, title: 'Paste SEO Data from Clipboard (Manual)' }
    ];

    buttons.forEach(btnInfo => {
        const button = document.createElement('button');
        button.id = btnInfo.id;
        button.className = 'cms-tool-button';
        button.setAttribute('data-cms-action-button', 'true');
        button.textContent = btnInfo.text;
        button.title = btnInfo.title || btnInfo.text;
        button.addEventListener('click', btnInfo.handler);
        buttonGroup.appendChild(button);
    });
    const toggleButton = document.createElement('button');
    toggleButton.id = CMS_BUTTON_TOGGLE_ID;
    toggleButton.textContent = '\u203A';
    toggleButton.title = 'Hide CMS tools';
    toggleButton.style.position = 'absolute';
    toggleButton.style.right = '0';
    toggleButton.style.top = '0';
    toggleButton.style.border = '1px solid rgba(255,255,255,0.18)';
    toggleButton.style.borderRight = 'none';
    toggleButton.style.borderRadius = '10px 0 0 10px';
    toggleButton.style.background = '#006a7e';
    toggleButton.style.color = '#ffffff';
    toggleButton.style.padding = '10px 9px';
    toggleButton.style.width = '40px';
    toggleButton.style.height = '44px';
    toggleButton.style.fontSize = '18px';
    toggleButton.style.fontWeight = '700';
    toggleButton.style.lineHeight = '1';
    toggleButton.style.cursor = 'pointer';
    toggleButton.style.boxShadow = '0 6px 18px rgba(0, 106, 126, 0.24)';
    toggleButton.style.display = 'flex';
    toggleButton.style.alignItems = 'center';
    toggleButton.style.justifyContent = 'center';
    toggleButton.addEventListener('click', (event) => {
        if (!isTrustedUserEvent(event, 'toggle-cms-tools')) return;
        toggleCmsButtonsCollapsed();
    });
    container.appendChild(buttonGroup);
    container.appendChild(toggleButton);

    document.body.appendChild(container);
    setCmsButtonsCollapsed(false);
    return container;
}

function updateButtonVisibility(source = "unknown") {
    const containerElement = ensureButtonsAndContainerExist();
    if (!containerElement) return;
    const shouldBeVisible = EDITING_URL_PATH_REGEX.test(window.location.pathname);
    containerElement.style.display = shouldBeVisible ? '' : 'none';
}

function initialCheck() {
    requestAnimationFrame(() => updateButtonVisibility("initial load"));
}

if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', initialCheck); }
else { initialCheck(); }

const observer = new MutationObserver(() => updateButtonVisibility("MutationObserver"));
function startObserver() {
    if (document.body) { observer.observe(document.body, { childList: true, subtree: true }); }
    else { document.addEventListener('DOMContentLoaded', () => { if (document.body) startObserver(); }, { once: true }); }
}
startObserver();

window.addEventListener('popstate', () => setTimeout(() => updateButtonVisibility("popstate"), 50));
window.addEventListener('hashchange', () => setTimeout(() => updateButtonVisibility("hashchange"), 50));
const originalPushState = history.pushState;
history.pushState = function(...args) { originalPushState.apply(history, args); setTimeout(() => updateButtonVisibility("pushState"), 50); };
const originalReplaceState = history.replaceState;
history.replaceState = function(...args) { originalReplaceState.apply(history, args); setTimeout(() => updateButtonVisibility("replaceState"), 50); };

// Log extension name and version dynamically
try {
    const manifest = chrome.runtime.getManifest();
    console.log(`${manifest.name} (v${manifest.version}) loaded: One-Click SEO with enhanced scraping is active.`);
} catch (_) {
    console.log("SEO extension loaded: One-Click SEO with enhanced scraping is active.");
}

// Robust messaging with retry to handle MV3 service worker restarts
async function sendMessageWithRetry(payload, { retries = 2, delayMs = 250 } = {}) {
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            // Wake up service worker with a ping first (best-effort)
            try { await browser.runtime.sendMessage({ action: 'ping' }); } catch (_) {}
            const res = await browser.runtime.sendMessage(payload);
            return res;
        } catch (err) {
            const msg = String(err && err.message || err || '').toLowerCase();
            const isCtx = msg.includes('context invalidated') || msg.includes('disconnected') || msg.includes('extension context invalidated');
            if (attempt < retries && isCtx) {
                await sleep(delayMs * (attempt + 1));
                continue;
            }
            throw err;
        }
    }
}


