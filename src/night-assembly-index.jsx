import React from "react";
import { Composition, registerRoot } from "remotion";
import { NightAssembly } from "./night-assembly";

// 4 s, 30 fps, 3840x2160 (4K) landscape. First 1.6 s assemble the characters, then they idle.
const RemotionRoot = () => (
  <Composition
    id="NightAssembly"
    component={NightAssembly}
    durationInFrames={120}
    fps={30}
    width={3840}
    height={2160}
  />
);

registerRoot(RemotionRoot);
