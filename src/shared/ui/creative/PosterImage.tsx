const posters = {
  photo: { file: 'camera-cutout', width: 1536, height: 1024 },
  code: { file: 'coding-desk', width: 1448, height: 1086 },
};

/** Same approved artwork and dimensions; browsers select the smaller delivery format. */
export function PosterImage({ art, className }: { art: 'photo' | 'code'; className?: string }) {
  const poster = posters[art];
  const src = `/creative/round-2/${poster.file}`;
  return (
    <picture style={{ display: 'contents' }}>
      <source srcSet={`${src}.webp`} type="image/webp" />
      <img
        className={className}
        src={`${src}.png`}
        width={poster.width}
        height={poster.height}
        alt=""
      />
    </picture>
  );
}
