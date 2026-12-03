import React from "react";
import { Composition, registerRoot } from "remotion";
import { CatSticker } from "./cat-sticker";

// 4 s seamless loop, 30 fps, 1080x1080 square
const RemotionRoot = () => (
  <Composition
    id="CatSticker"
    component={CatSticker}
    durationInFrames={120}
    fps={30}
    width={1080}
    height={1080}
  />
);

registerRoot(RemotionRoot);
