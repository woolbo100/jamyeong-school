'use client';

import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import { bootQuietCreation } from './timeline';
import art from './paths.json';
import css from './QuietCreation.module.css';

const assetRoot = '/jamyeong-philosophy';
const layer = (name: string) => `${assetRoot}/${name}`;

const assets = {
  paper: layer('hanji-background.webp'),
  gold: layer('gold-brush-stroke.png'),
  landscape: layer('ink-landscape.png'),
  ink: layer('jamyeong-calligraphy.png'),
  atlas: layer('calligraphy-strokes.png'),
};
const mobileLandscape = layer('ink-landscape-mobile.webp');

function BrushMask({ id, path, width, brush, secondPath, height = 1536, canvasWidth = 1024 }: {
  id: string; path: string; width: number; brush: string; secondPath?: string; height?: number; canvasWidth?: number;
}) {
  return (
    <mask id={id} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse"
      x="0" y="0" width={canvasWidth} height={height}>
      <g fill="none" stroke="white" strokeLinejoin="round" strokeLinecap="butt" strokeWidth={width}>
        <path data-brush-edge={brush} d={path} pathLength="1" strokeDasharray="1 1"
          strokeDashoffset="1" opacity=".34" />
        <path data-brush={brush} d={path} pathLength="1" strokeDasharray="1 1" strokeDashoffset="1" />
        {secondPath && <path data-brush-return="" d={secondPath} pathLength="1"
          strokeWidth={86} strokeDasharray="1 1" strokeDashoffset="1" />}
      </g>
    </mask>
  );
}

function Artwork({ stage, prefix }: { stage: RefObject<HTMLDivElement | null>; prefix: string }) {
  const goldMask = `${prefix}-gold`;
  const atlasId = `${prefix}-atlas`;

  return (
    <div className={css.stage} ref={stage} data-quiet-state="poster">
      {/* The complete artwork is the server-rendered, low-motion, and failure presentation. */}
      {/* eslint-disable @next/next/no-img-element */}
      <img className={css.paper} src={assets.paper} alt="" width="1672" height="941" fetchPriority="high" />
      <div className={css.sunPlane} aria-hidden="true"><div className={css.sun} /></div>
      <div className={css.landscape} aria-hidden="true">
        <picture>
          <source media="(max-width: 720px)" srcSet={mobileLandscape} />
          <img data-landscape src={assets.landscape} alt="" width="1672" height="448" />
        </picture>
      </div>
      <div className={css.mistPlane} aria-hidden="true"><div className={css.mist} /></div>

      <div className={css.gold} aria-hidden="true">
        <svg viewBox="0 0 1774 887" width="1774" height="887" focusable="false">
          <defs>
            <BrushMask id={goldMask} path={art.goldPath} width={229} brush="gold" canvasWidth={1774} height={887} />
          </defs>
          <image className={css.goldPoster} href={assets.gold} width="1774" height="887" />
          <image className={css.goldDrawing} href={assets.gold} width="1774" height="887" mask={`url(#${goldMask})`} />
        </svg>
        <div className={css.goldGleam} />
      </div>

      <div className={css.ink} role="img" aria-label="자명, 세로로 쓴 自明 붓글씨">
        <svg width="631" height="1372" viewBox={art.inkBox.join(' ')} aria-hidden="true" focusable="false">
          <defs>
            <image id={atlasId} href={assets.atlas} width={art.atlasWidth} height={art.atlasHeight} />
            {art.strokes.map((stroke, index) => (
              <g key={index}>
                <clipPath id={`${prefix}-tile-${index}`} clipPathUnits="userSpaceOnUse">
                  <rect x={stroke.x} y={stroke.y} width={stroke.w} height={stroke.h} />
                </clipPath>
                <BrushMask id={`${prefix}-stroke-${index}`} path={stroke.d} width={stroke.width}
                  brush={String(index)} secondPath={stroke.returnPath} />
              </g>
            ))}
          </defs>
          <image className={css.inkPoster} href={assets.ink} width="1024" height="1536" />
          <g className={css.inkDrawing}>
            {art.strokes.map((stroke, index) => (
              <g key={index} data-stroke={index} mask={`url(#${prefix}-stroke-${index})`} opacity="0">
                <g clipPath={`url(#${prefix}-tile-${index})`}>
                  <use href={`#${atlasId}`} x={stroke.x - stroke.u} y={stroke.y - stroke.v} />
                </g>
              </g>
            ))}
          </g>
        </svg>
      </div>
      <p className={css.slogan}>마음에서 시작하는 AI</p>
    </div>
  );
}

export function QuietCreation({ previewControls = false }: { previewControls?: boolean }) {
  const prefix = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const stage = useRef<HTMLDivElement>(null);
  const timeline = useRef<ReturnType<typeof bootQuietCreation>>(null);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    if (!stage.current) return;
    const { landscape, ...writingAssets } = assets;
    const displayedLandscape = stage.current.querySelector<HTMLImageElement>('[data-landscape]')?.currentSrc
      || (matchMedia('(max-width: 720px)').matches ? mobileLandscape : landscape);
    const scene = bootQuietCreation(stage.current, [...Object.values(writingAssets), displayedLandscape], setInteractive);
    timeline.current = scene;
    return () => {
      scene?.dispose();
      timeline.current = null;
    };
  }, []);

  return (
    <section aria-label="자명스쿨 고요한 창조">
      {previewControls && (
        <header className={css.heading}>
          <div>
            <p className={css.identity}>자명스쿨 <span lang="en">Quiet Creation</span></p>
            <h1>고요한 창조</h1>
          </div>
          <div className={css.controls} role="group" aria-label="프리뷰 재생">
            <button type="button" onClick={() => timeline.current?.replay()} disabled={!interactive}>다시 재생</button>
            <button type="button" onClick={() => timeline.current?.finish()} disabled={!interactive}>완성 화면</button>
          </div>
        </header>
      )}
      <Artwork stage={stage} prefix={prefix} />
    </section>
  );
}
