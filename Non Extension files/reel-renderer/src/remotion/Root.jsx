import React from "react";
import { Composition } from "remotion";
import { ReelComposition } from "./ReelComposition.jsx";
import { reelRenderCompositionSchema } from "./schema.js";
import { getReelMetadata, REEL_FPS, REEL_HEIGHT, REEL_WIDTH } from "./timing.js";

export const RemotionRoot = () => {
  return (
    <Composition
      id="ReelComposition"
      component={ReelComposition}
      width={REEL_WIDTH}
      height={REEL_HEIGHT}
      fps={REEL_FPS}
      durationInFrames={REEL_FPS * 6}
      defaultProps={{
        payloadVersion: 1,
        publication: "dh",
        format: "reel",
        scenes: [],
      }}
      schema={reelRenderCompositionSchema}
      calculateMetadata={({ props }) => getReelMetadata(props)}
    />
  );
};
