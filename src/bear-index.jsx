import React from "react";
import { Composition, registerRoot } from "remotion";
import { BearMotion } from "./bear-motion";

// 5 s, 30 fps, 1080x1920 (YouTube Shorts vertical)
const RemotionRoot = () => (
  <Composition
    id="BearMotion"
    component={BearMotion}
    durationInFrames={150}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(RemotionRoot);
