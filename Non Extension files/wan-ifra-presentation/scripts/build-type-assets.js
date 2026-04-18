/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..', '..');
const PRESENTATION_ROOT = path.resolve(__dirname, '..');
const EXAMPLES_DIR = path.resolve(PRESENTATION_ROOT, 'examples');
const OUTPUT_INFOGRAPHICS = path.resolve(PRESENTATION_ROOT, 'outputs', 'infographics');
const OUTPUT_INSTAGRAM = path.resolve(PRESENTATION_ROOT, 'outputs', 'instagram');
const OUTPUT_REPORT = path.resolve(PRESENTATION_ROOT, 'outputs', 'build-report.json');
const BACKGROUND_JS = path.resolve(ROOT, 'background.js');

const TYPE_ORDER = ['explainer', 'comparison', 'timeline', 'howto', 'brief', 'general'];

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function readJson(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw);
}

function readAllExamples() {
  const files = fs
    .readdirSync(EXAMPLES_DIR)
    .filter((name) => /^article-type-examples.*\.json$/i.test(name))
    .sort();

  if (!files.length) {
    throw new Error('No example files found in wan-ifra-presentation/examples');
  }

  const entries = [];
  files.forEach((fileName) => {
    const filePath = path.resolve(EXAMPLES_DIR, fileName);
    const data = readJson(filePath);
    if (!Array.isArray(data)) {
      throw new Error(`Expected array in ${fileName}`);
    }
    data.forEach((item) => {
      entries.push({
        ...item,
        __sourceFile: fileName
      });
    });
  });

  return entries;
}

function extractTitle(pointText) {
  const text = String(pointText || '').trim();
  if (!text) return '';
  const firstChunk = text.split(/[.:;-]/)[0].trim();
  if (!firstChunk) return text;
  return firstChunk.charAt(0).toUpperCase() + firstChunk.slice(1);
}

function toAnalysis(example) {
  const keyPoints = (example.points || []).map((point) => ({
    title: extractTitle(point),
    detail: String(point || '').trim()
  }));

  return {
    articleType: example.type,
    summary: example.summary || '',
    keyPoints,
    sectionTitles: Array.isArray(example.sectionTitles) ? example.sectionTitles : ['Side 1', 'Side 2'],
    statistics: Array.isArray(example.statistics) ? example.statistics : []
  };
}

function toArticle(example) {
  return {
    metadata: {
      headline: example.headline || '',
      subheadline: example.subheadline || ''
    },
    content: {
      fullText: example.fullText || ''
    }
  };
}

function buildInstagramPayload(example, analysis) {
  const publication = example.publication || 'dh';
  const shortPoints = (analysis.keyPoints || [])
    .slice(0, 4)
    .map((p) => `- ${p.detail}`)
    .join('\n');

  const captionLines = [
    example.headline || '',
    '',
    analysis.summary || '',
    '',
    'Key points:',
    shortPoints,
    '',
    '#News #Infographic #DigitalNewsroom'
  ].filter(Boolean);

  return {
    type: example.type,
    publication,
    headline: example.headline || '',
    caption: captionLines.join('\n'),
    imageUrls: [
      `https://example.com/${publication}/${example.type}/slide-1.jpg`,
      `https://example.com/${publication}/${example.type}/slide-2.jpg`,
      `https://example.com/${publication}/${example.type}/slide-3.jpg`,
      `https://example.com/${publication}/${example.type}/slide-4.jpg`,
      `https://example.com/${publication}/${example.type}/slide-5.jpg`
    ]
  };
}

function buildEditorPayload(example, analysis) {
  return {
    articleType: analysis.articleType,
    summary: analysis.summary,
    keyPoints: analysis.keyPoints,
    sectionTitles: analysis.sectionTitles,
    statistics: analysis.statistics,
    headline: example.headline || '',
    article: {
      headline: example.headline || '',
      subheadline: example.subheadline || '',
      heroImageUrl: example.heroImageUrl || '',
      source_url: example.sourceUrl || '',
      slug: example.slug || `${example.type}-demo`
    }
  };
}

function createBackgroundRenderer() {
  const source = fs.readFileSync(BACKGROUND_JS, 'utf8');
  const context = {
    console,
    setTimeout,
    clearTimeout,
    URL,
    URLSearchParams,
    fetch: async () => {
      throw new Error('Network calls are disabled in build-type-assets.js');
    },
    importScripts: () => {},
    self: {
      SUPABASE_URL: '',
      SUPABASE_ANON_KEY: ''
    },
    chrome: {
      runtime: {
        onMessage: {
          addListener: () => {}
        }
      },
      storage: {
        sync: {
          get: async () => ({}),
          set: async () => {}
        },
        local: {
          get: async () => ({}),
          set: async () => {},
          remove: async () => {}
        }
      }
    }
  };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(source, context, { filename: 'background.js' });
  if (typeof context.renderTemplateForTypeExtension !== 'function') {
    throw new Error('renderTemplateForTypeExtension not found after loading background.js');
  }
  return context.renderTemplateForTypeExtension;
}

function main() {
  ensureDir(OUTPUT_INFOGRAPHICS);
  ensureDir(OUTPUT_INSTAGRAM);

  const examples = readAllExamples();
  const renderTemplateForTypeExtension = createBackgroundRenderer();
  const publications = [...new Set(examples.map((item) => item.publication || 'dh'))].sort();
  const report = [];

  publications.forEach((publication) => {
    TYPE_ORDER.forEach((type) => {
      const example = examples.find(
        (item) => item.type === type && (item.publication || 'dh') === publication
      );
      if (!example) {
        throw new Error(`Missing example for publication/type: ${publication}/${type}`);
      }

      const article = toArticle(example);
      const analysis = toAnalysis(example);
      const html = renderTemplateForTypeExtension(article, analysis, publication);
      const instagramPayload = buildInstagramPayload(example, analysis);
      const editorPayload = buildEditorPayload(example, analysis);

      const baseName = `${publication}.${type}`;
      const htmlFile = path.resolve(OUTPUT_INFOGRAPHICS, `${baseName}.html`);
      const analysisFile = path.resolve(OUTPUT_INFOGRAPHICS, `${baseName}.analysis.json`);
      const editorFile = path.resolve(OUTPUT_INFOGRAPHICS, `${baseName}.editor.json`);
      const igFile = path.resolve(OUTPUT_INSTAGRAM, `${baseName}.post.json`);

      fs.writeFileSync(htmlFile, html, 'utf8');
      fs.writeFileSync(analysisFile, JSON.stringify(analysis, null, 2), 'utf8');
      fs.writeFileSync(editorFile, JSON.stringify(editorPayload, null, 2), 'utf8');
      fs.writeFileSync(igFile, JSON.stringify(instagramPayload, null, 2), 'utf8');

      // Backward-compatible DH aliases
      if (publication === 'dh') {
        fs.writeFileSync(path.resolve(OUTPUT_INFOGRAPHICS, `${type}.html`), html, 'utf8');
        fs.writeFileSync(
          path.resolve(OUTPUT_INFOGRAPHICS, `${type}.analysis.json`),
          JSON.stringify(analysis, null, 2),
          'utf8'
        );
        fs.writeFileSync(
          path.resolve(OUTPUT_INFOGRAPHICS, `${type}.editor.json`),
          JSON.stringify(editorPayload, null, 2),
          'utf8'
        );
        fs.writeFileSync(
          path.resolve(OUTPUT_INSTAGRAM, `${type}.post.json`),
          JSON.stringify(instagramPayload, null, 2),
          'utf8'
        );
      }

      report.push({
        type,
        publication,
        sourceFile: example.__sourceFile || '',
        files: {
          html: path.relative(PRESENTATION_ROOT, htmlFile),
          analysis: path.relative(PRESENTATION_ROOT, analysisFile),
          editor: path.relative(PRESENTATION_ROOT, editorFile),
          instagram: path.relative(PRESENTATION_ROOT, igFile)
        }
      });
    });
  });

  fs.writeFileSync(OUTPUT_REPORT, JSON.stringify(report, null, 2), 'utf8');
  console.log(
    `Generated assets for ${report.length} publication/type combinations across ${publications.length} publications.`
  );
}

main();
