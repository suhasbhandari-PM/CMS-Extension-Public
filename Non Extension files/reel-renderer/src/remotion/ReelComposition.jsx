import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { getSceneDurations } from "./timing.js";

const SCENE_LAYER_ORDER = ["background", "chrome", "heading", "title", "body", "arrow"];
const POINT_LAYER_PATTERN = /^point-(\d+)$/;

function getPublicationProgressColors(publication) {
  return String(publication || "").toLowerCase() === "prajavani"
    ? {
        track: "rgba(184, 40, 49, 0.28)",
        fill: "#b82831",
        glow: "rgba(184, 40, 49, 0.42)",
      }
    : {
        track: "rgba(0, 145, 172, 0.24)",
        fill: "#0091ac",
        glow: "rgba(0, 145, 172, 0.40)",
      };
}

function getSceneExitOpacity(frame, durationInFrames) {
  return interpolate(
    frame,
    [0, 8, Math.max(0, durationInFrames - 10), durationInFrames],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
}

function getLayerStyle(layerId, frame, durationInFrames, pointLayerCount = 0) {
  const pointMatch = String(layerId || "").match(POINT_LAYER_PATTERN);
  const config = pointMatch
    ? {
        frames: (() => {
          const pointIndex = Math.max(0, Number(pointMatch[1]) - 1);
          const revealStart = 24;
          const revealEnd = Math.max(revealStart + 12, durationInFrames - 14);
          const availableFrames = Math.max(12, revealEnd - revealStart);
          const step = pointLayerCount > 1
            ? Math.max(10, Math.floor(availableFrames / pointLayerCount))
            : 12;
          const start = Math.min(revealEnd - 8, revealStart + pointIndex * step);
          return [start, start + 10];
        })(),
        translateY: 34,
        scale: 1,
      }
    : {
        background: {
          frames: [0, 8],
          translateY: 0,
          scale: interpolate(frame, [0, 90], [1.02, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        },
        chrome: { frames: [4, 14], translateY: 12, scale: 1 },
        heading: { frames: [14, 24], translateY: 26, scale: 1 },
        title: { frames: [24, 36], translateY: 32, scale: 1 },
        body: { frames: [36, 50], translateY: 42, scale: 1 },
        arrow: { frames: [50, 62], translateY: 18, scale: 1 },
      }[layerId] || {
        frames: [36, 50],
        translateY: 42,
        scale: 1,
      };
  const opacity = interpolate(frame, config.frames, [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateY = interpolate(frame, config.frames, [config.translateY, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = typeof config.scale === "number" ? config.scale : 1;
  return {
    opacity,
    transform: `translateY(${translateY}px) scale(${scale})`,
    transformOrigin: "center center",
  };
}

function getOrderedLayerIds(sceneLayers) {
  const pointLayers = sceneLayers
    .map((layer) => String(layer?.id || "").toLowerCase())
    .filter((id) => POINT_LAYER_PATTERN.test(id))
    .sort((left, right) => {
      const leftMatch = left.match(POINT_LAYER_PATTERN);
      const rightMatch = right.match(POINT_LAYER_PATTERN);
      return Number(leftMatch?.[1] || 0) - Number(rightMatch?.[1] || 0);
    });

  return SCENE_LAYER_ORDER.filter((layerId) =>
    sceneLayers.some((layer) => String(layer?.id || "").toLowerCase() === layerId)
  ).concat(pointLayers);
}

function SceneAsset({ asset, style, muted = true }) {
  if (!asset?.url || !asset?.type) {
    return null;
  }

  const sharedStyle = {
    position: "absolute",
    top: "50%",
    left: 0,
    width: "100%",
    height: "auto",
    transform: `${style?.transform || "translateY(0px) scale(1)"} translateY(-50%)`,
    transformOrigin: "center center",
    objectFit: "contain",
    opacity: style?.opacity ?? 1,
  };

  if (String(asset.type || "").toLowerCase() === "video") {
    return <OffthreadVideo src={asset.url} muted={muted} style={sharedStyle} />;
  }

  return <Img src={asset.url} style={sharedStyle} />;
}

function LayeredScene({ scene, durationInFrames }) {
  const frame = useCurrentFrame();
  const sceneOpacity = getSceneExitOpacity(frame, durationInFrames);
  const sceneLayers = Array.isArray(scene?.renderedLayers) ? scene.renderedLayers : [];
  const pointLayerCount = sceneLayers.filter((layer) =>
    POINT_LAYER_PATTERN.test(String(layer?.id || "").toLowerCase())
  ).length;
  const layerMap = new Map(
    sceneLayers
      .filter((layer) => layer && layer.id && layer.url && layer.type)
      .map((layer) => [String(layer.id).toLowerCase(), layer])
  );

  if (!layerMap.size) {
    return null;
  }

  return (
    <AbsoluteFill
      style={{
        background: "#000000",
        opacity: sceneOpacity,
      }}
    >
      {getOrderedLayerIds(sceneLayers).map((layerId) => {
        const asset = layerMap.get(layerId);
        if (!asset) return null;
        return (
          <SceneAsset
            key={layerId}
            asset={asset}
            style={getLayerStyle(layerId, frame, durationInFrames, pointLayerCount)}
            muted={layerId !== "background"}
          />
        );
      })}
    </AbsoluteFill>
  );
}

function FlattenedScene({ scene, durationInFrames }) {
  const frame = useCurrentFrame();
  const opacity = getSceneExitOpacity(frame, durationInFrames);

  if (!scene?.renderedAsset?.url || !scene?.renderedAsset?.type) {
    throw new Error(`Reel scene "${scene?.type || "unknown"}" is missing renderedAsset`);
  }

  const assetType = String(scene.renderedAsset.type || "").toLowerCase();
  const scale = interpolate(frame, [0, 100], [1.015, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        background: "#000000",
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: "center center",
      }}
    >
      {assetType === "video" ? (
        <OffthreadVideo
          src={scene.renderedAsset.url}
          muted={false}
          style={{
            position: "absolute",
            top: "50%",
            left: 0,
            width: "100%",
            height: "auto",
            transform: "translateY(-50%)",
            objectFit: "contain",
          }}
        />
      ) : (
        <Img
          src={scene.renderedAsset.url}
          style={{
            position: "absolute",
            top: "50%",
            left: 0,
            width: "100%",
            height: "auto",
            transform: "translateY(-50%)",
            objectFit: "contain",
          }}
        />
      )}
    </AbsoluteFill>
  );
}

function Scene({ scene, durationInFrames }) {
  const hasLayeredAssets = Array.isArray(scene?.renderedLayers) && scene.renderedLayers.length > 0;
  if (hasLayeredAssets) {
    return <LayeredScene scene={scene} durationInFrames={durationInFrames} />;
  }
  return <FlattenedScene scene={scene} durationInFrames={durationInFrames} />;
}

function GlobalProgressBar({ publication }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const colors = getPublicationProgressColors(publication);
  const progress = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 12,
          background: colors.track,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: `${progress * 100}%`,
          height: 12,
          background: colors.fill,
          boxShadow: `0 0 18px ${colors.glow}`,
        }}
      />
    </AbsoluteFill>
  );
}

export function ReelComposition({ publication, scenes, sceneDurations, timingHints }) {
  const safeScenes = Array.isArray(scenes) ? scenes : [];
  const computedDurations = Array.isArray(sceneDurations) && sceneDurations.length === safeScenes.length
    ? sceneDurations
    : getSceneDurations(safeScenes, 30, timingHints || {});
  let startFrame = 0;

  return (
    <AbsoluteFill style={{ background: "#000000" }}>
      {safeScenes.map((scene, index) => {
        const duration = computedDurations[index] || 120;
        const sequence = (
          <Sequence
            key={`${scene.type || "scene"}-${index}`}
            from={startFrame}
            durationInFrames={duration}
          >
            <Scene scene={scene} durationInFrames={duration} publication={publication} />
          </Sequence>
        );
        startFrame += duration;
        return sequence;
      })}
      <GlobalProgressBar publication={publication} />
    </AbsoluteFill>
  );
}
