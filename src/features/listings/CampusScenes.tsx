import type { Listing } from '../../shared/contracts';
import './campus-scenes.css';

const scenes = [
  {
    key: 'study',
    label: '期末备考',
    categories: ['学习方法', '办公效率'],
    drawing: (
      <>
        <path className="scene-spot" d="m5 14 17-4 3 5 15-6 2 23-19 6-17-2z" />
        <path d="M23 34Q14 29 3 32V9q11-2 20 3 9-5 20-3v23q-11-3-20 2Zm0-22v22M9 16q5-.5 9 1m-9 6q5-.5 9 1m11-6 3 3 6-7" />
      </>
    ),
  },
  {
    key: 'creative',
    label: '社团创作',
    categories: ['摄影', '视觉设计', '音乐'],
    drawing: (
      <>
        <path className="scene-spot" d="M9 14 36 5l6 25-27 8z" />
        <path d="M5 13h9l3-5h11l3 5h10v21H5zM30 23a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM35 18h1M38 3v6m-3-3h6" />
      </>
    ),
  },
  {
    key: 'practice',
    label: '课外进阶',
    categories: ['编程', '语言交流'],
    drawing: (
      <>
        <path className="scene-spot" d="m6 11 15-7L41 8l-2 21-9 5-20-2z" />
        <path d="M11 8h24q5 0 5 5v13q0 5-5 5H21l-9 6v-6H9q-4 0-4-5V13q0-5 6-5Zm5 8-4 4 4 4m13-8 4 4-4 4m-5-10-4 12" />
      </>
    ),
  },
  {
    key: 'life',
    label: '校园生活',
    categories: ['运动', '手作', '生活技能'],
    drawing: (
      <>
        <path className="scene-spot" d="m10 14 26-4 3 20-8 7-23-4z" />
        <path d="M5 14h28v8q0 8-9 11H14q-9-3-9-11Zm28 3h4q5 0 4 5t-9 5M3 36h35M15 10q-4-4 1-7m7 7q-4-4 1-7" />
      </>
    ),
  },
];

export function readScene(search: string) {
  const key = new URLSearchParams(search).get('scene');
  return scenes.find((scene) => scene.key === key);
}

export function CampusScenes({
  listings,
  active,
  onChoose,
}: {
  listings: Listing[];
  active: ReturnType<typeof readScene>;
  onChoose: (key: string) => void;
}) {
  const available = scenes
    .map((scene) => ({
      ...scene,
      count: listings.filter((item) => scene.categories.includes(item.category)).length,
    }))
    .filter(({ count }) => count > 0);
  if (!active && (!available.length || available[0].count === listings.length)) return null;
  return (
    <div className="campus-scenes" role="group" aria-label="校园场景">
      <button type="button" aria-pressed={!active} onClick={() => onChoose('')}>
        <svg viewBox="0 0 46 42" aria-hidden="true">
          <circle className="scene-spot" cx="24" cy="21" r="17" />
          <path d="M6 13h32M6 21h32M6 29h32" />
        </svg>
        全部场景
      </button>
      {available.map(({ key, label, drawing, count }) => (
        <button
          type="button"
          key={key}
          aria-pressed={active?.key === key}
          onClick={() => onChoose(key)}
        >
          <svg viewBox="0 0 46 42" aria-hidden="true">
            {drawing}
          </svg>
          {label}
          <span aria-hidden="true">{count}</span>
        </button>
      ))}
    </div>
  );
}
