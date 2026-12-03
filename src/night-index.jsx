import React from "react";
import { Composition, registerRoot } from "remotion";
import { NightScene } from "./night-scene";

// 4 s seamless loop, 30 fps, 3840x2160 (4K) landscape
const RemotionRoot = () => (
  <Composition
    id="NightScene"
    component={NightScene}
    durationInFrames={120}
    fps={30}
    width={3840}
    height={2160}
  />
);

registerRoot(RemotionRoot);
