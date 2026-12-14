import type { PosterArt } from './artwork';

const posters = {
  photo: { file: 'camera-cutout', width: 1536, height: 1024 },
  code: { file: 'coding-desk', width: 1448, height: 1086 },
  design: { file: 'design', width: 1536, height: 1024 },
  language: { file: 'language', width: 1536, height: 1024 },
  music: { file: 'music', width: 1536, height: 1024 },
  sports: { file: 'sports', width: 1536, height: 1024 },
  office: { file: 'office', width: 1536, height: 1024 },
  study: { file: 'study', width: 1536, height: 1024 },
  craft: { file: 'craft', width: 1536, height: 1024 },
  life: { file: 'life', width: 1536, height: 1024 },
};

/** Decorative category artwork with WebP delivery and PNG fallback. */
export function PosterImage({
  art,
  className,
  thumbnail = false,
}: {
  art: PosterArt;
  className?: string;
  thumbnail?: boolean;
}) {
  const poster = posters[art];
  const original = art === 'photo' || art === 'code';
  const src = `/creative/${original ? 'round-2' : 'category-themes'}/${poster.file}${thumbnail && !original ? '-thumb' : ''}`;
  return (
    <picture style={{ display: 'contents' }}>
      <source srcSet={`${src}.webp`} type="image/webp" />
      <img
        className={className}
        src={`${src}.png`}
        width={thumbnail && !original ? 320 : poster.width}
        height={thumbnail && !original ? 213 : poster.height}
        alt=""
        loading={thumbnail ? 'lazy' : undefined}
      />
    </picture>
  );
}
