import React from "react";
import { Composition, registerRoot } from "remotion";
import { BucinCouple } from "./bucin-couple";

// 4 s seamless loop, 30 fps, 2160x2160 (4K) square
const RemotionRoot = () => (
  <Composition
    id="BucinCouple"
    component={BucinCouple}
    durationInFrames={120}
    fps={30}
    width={2160}
    height={2160}
  />
);

registerRoot(RemotionRoot);
