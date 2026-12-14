import { useId, useRef, useState } from 'react';
import type { ListingKind } from '../../shared/contracts';

const prompts = {
  offer: [
    ['适合谁', '适合人群', '例如，第一次接触这项技能的同学'],
    ['60 分钟能完成什么', '60 分钟目标', '写下这次能一起完成的一件事'],
    ['需要准备什么', '需要准备', '工具、材料或前期准备'],
  ],
  need: [
    ['我的基础', '我的基础', '已经试过什么，卡在哪一步'],
    ['60 分钟想解决什么', '60 分钟目标', '写下最想弄明白的一个问题'],
    ['我能准备什么', '我能准备', '已有的材料、设备或练习记录'],
  ],
};

export function DescriptionTemplate({
  kind,
  description,
  onInsert,
}: {
  kind: ListingKind;
  description: string;
  onInsert: (text: string) => void;
}) {
  const title = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [drafts, setDrafts] = useState<Record<ListingKind, string[]>>({ offer: [], need: [] });
  const lines = prompts[kind].flatMap(([, label], index) => {
    const value = drafts[kind][index]?.trim();
    return value ? [`${label}：${value}`] : [];
  });

  function insert() {
    if (!lines.length) return;
    dialog.current?.close();
    onInsert(
      description + (description && !description.endsWith('\n') ? '\n\n' : '') + lines.join('\n'),
    );
    setDrafts({ ...drafts, [kind]: [] });
  }

  return (
    <>
      <button
        className="creative-action is-secondary creative-template-trigger"
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <span className="creative-reset-icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="19"
            height="19"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="m5 14 10-10a3 3 0 0 1 4 4L9 18l-5 1 1-5ZM13 6l4 4M13 19h7" />
          </svg>
        </span>
        <span className="creative-action-label">用模板写说明</span>
      </button>
      <dialog ref={dialog} className="creative-template" aria-labelledby={title}>
        <header>
          <h3 id={title}>{kind === 'offer' ? '提供技能' : '寻求帮助'}</h3>
          <span aria-hidden="true">//</span>
        </header>
        {prompts[kind].map(([question, , hint], index) => (
          <label key={question}>
            <span aria-hidden="true">0{index + 1}</span>
            {question}
            <textarea
              rows={2}
              placeholder={hint}
              value={drafts[kind][index] ?? ''}
              onChange={(event) => {
                const next = [...drafts[kind]];
                next[index] = event.target.value;
                setDrafts({ ...drafts, [kind]: next });
              }}
            />
          </label>
        ))}
        <div className="listings-actions">
          <button
            type="button"
            className="creative-action is-secondary"
            onClick={() => dialog.current?.close()}
          >
            <span className="creative-action-label">取消</span>
          </button>
          <button
            type="button"
            className="creative-action is-primary"
            disabled={!lines.length}
            onClick={insert}
          >
            <span className="creative-action-label">{description ? '追加到说明' : '填入说明'}</span>
            <span aria-hidden="true" className="creative-action-icon">
              ↗
            </span>
          </button>
        </div>
      </dialog>
    </>
  );
}
