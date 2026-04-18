export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;
export const REEL_FPS = 30;

function wordCount(text) {
  return String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function msToFrames(ms, fps) {
  return Math.max(1, Math.round((Number(ms || 0) / 1000) * fps));
}

function getSceneDurationFrames(scene, fps, timingHints) {
  const titleWords = Math.max(1, wordCount(scene.headline));
  const bodyWords = wordCount(scene.body);
  const titleRevealMs = Number(timingHints?.titleRevealSpeed || 220) * titleWords;
  const bodyRevealMs = Number(timingHints?.bodyRevealSpeed || 95) * bodyWords;
  const holdMs = Number(timingHints?.sceneHoldMs || 900);
  const minMs = 2600;
  return msToFrames(Math.max(minMs, titleRevealMs + bodyRevealMs + holdMs), fps);
}

export function getSceneDurations(scenes, fps = REEL_FPS, timingHints = {}) {
  return (Array.isArray(scenes) ? scenes : []).map((scene) =>
    getSceneDurationFrames(scene, fps, timingHints),
  );
}

export function getReelMetadata(props) {
  const fps = REEL_FPS;
  const sceneDurations = getSceneDurations(props.scenes || [], fps, props.timingHints || {});
  const durationInFrames = Math.max(fps * 2, sceneDurations.reduce((sum, value) => sum + value, 0));

  return {
    durationInFrames,
    fps,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    props: {
      ...props,
      sceneDurations,
    },
  };
}
