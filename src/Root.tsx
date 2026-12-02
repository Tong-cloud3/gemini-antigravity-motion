import React from 'react';
import { Composition } from 'remotion';
import './font.css';
import { Film } from './Film';
import { FPS, FRAMES, HEIGHT, WIDTH } from './timeline';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="GeminiAntigravity"
    component={Film}
    durationInFrames={FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
