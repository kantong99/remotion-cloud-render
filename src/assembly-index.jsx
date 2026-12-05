import React from "react";
import { Composition, registerRoot } from "remotion";
import { AssemblyScene } from "./assembly-lab";

// Five 4 s, 30 fps, 1080x1080 assembly motion graphics. Each id renders one scene.
const Cat = () => <AssemblyScene scene="cat" />;
const Moon = () => <AssemblyScene scene="moon" />;
const Pocong = () => <AssemblyScene scene="pocong" />;
const Kunti = () => <AssemblyScene scene="kunti" />;
const Heart = () => <AssemblyScene scene="heart" />;

const RemotionRoot = () => (
  <>
    <Composition id="AssemblyCat" component={Cat} durationInFrames={120} fps={30} width={1080} height={1080} />
    <Composition id="AssemblyMoon" component={Moon} durationInFrames={120} fps={30} width={1080} height={1080} />
    <Composition id="AssemblyPocong" component={Pocong} durationInFrames={120} fps={30} width={1080} height={1080} />
    <Composition id="AssemblyKunti" component={Kunti} durationInFrames={120} fps={30} width={1080} height={1080} />
    <Composition id="AssemblyHeart" component={Heart} durationInFrames={120} fps={30} width={1080} height={1080} />
  </>
);

registerRoot(RemotionRoot);
