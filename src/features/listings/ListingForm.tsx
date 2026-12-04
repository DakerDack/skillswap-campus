import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { ApiResult, CreateListingInput, Listing, ListingKind } from '../../shared/contracts';
import { CreativeFeedback } from '../../shared/ui/creative/CreativeFeedback';
import { validateListing, type ListingErrors } from './form';
import './creative-listing-form.css';

export function ListingForm({
  initial,
  onSubmit,
  onSaved,
  onCancel,
}: {
  initial?: Listing;
  onSubmit: (input: CreateListingInput) => Promise<ApiResult<Listing>>;
  onSaved: (listing: Listing) => void;
  onCancel?: () => void;
}) {
  const id = useId();
  const [values, setValues] = useState<CreateListingInput>(() =>
    initial
      ? {
          kind: initial.kind,
          title: initial.title,
          category: initial.category,
          description: initial.description,
        }
      : { kind: 'offer', title: '', category: '', description: '' },
  );
  const [errors, setErrors] = useState<ListingErrors>({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const busy = useRef(false);
  const mounted = useRef(true);
  const summary = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (attempt) summary.current?.focus();
  }, [attempt]);

  function change(field: 'title' | 'category' | 'description', value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (errors[field])
      setErrors((previous) => ({ ...previous, [field]: validateListing(next)[field] }));
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy.current) return;
    const nextErrors = validateListing(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setAttempt((value) => value + 1);
      return;
    }
    busy.current = true;
    setSaving(true);
    setError('');
    const result = await onSubmit({
      kind: values.kind,
      title: values.title.trim(),
      category: values.category.trim(),
      description: values.description.trim(),
    });
    busy.current = false;
    if (!mounted.current) return;
    setSaving(false);
    if (result.ok) onSaved(result.data);
    else setError(result.error.message);
  }

  const fields = [
    ['title', '标题'],
    ['category', '分类'],
    ['description', '详细说明'],
  ] as const;
  return (
    <form
      ref={form}
      aria-label="帖子表单"
      className="listing-form creative-listing-form"
      data-saving={saving}
      onSubmit={submit}
      noValidate
    >
      {attempt > 0 && Object.values(errors).some(Boolean) && (
        <div ref={summary} className="listing-form-errors" role="alert" tabIndex={-1}>
          <h3>请检查以下内容</h3>
          <ul>
            {fields.map(
              ([field]) =>
                errors[field] && (
                  <li key={field}>
                    <a href={`#${id}-${field}`}>{errors[field]}</a>
                  </li>
                ),
            )}
          </ul>
        </div>
      )}
      {error && (
        <CreativeFeedback kind="error" onRetry={() => form.current?.requestSubmit()}>
          {error}
        </CreativeFeedback>
      )}
      <fieldset disabled={saving} className="listing-form-fields creative-form-fields">
        <legend className="creative-form-legend">
          <span className="creative-form-legend-mark" aria-hidden="true">
            01
          </span>
          <span>
            <span className="creative-form-kicker" aria-hidden="true">
              THE EXCHANGE NOTE
            </span>
            <strong>{initial ? '编辑帖子内容' : '填写帖子内容'}</strong>
          </span>
        </legend>
        <div className="creative-form-kind">
          <div className="creative-form-kind-note">
            <span aria-hidden="true">TYPE OF EXCHANGE</span>
            <p>{initial ? '这份帖子的互助方向' : '先确定这次互助的方向。'}</p>
          </div>
          {initial ? (
            <p className="creative-form-kind-value">
              帖子类型：{values.kind === 'offer' ? '提供技能' : '寻求帮助'}（发布后不可更改）
            </p>
          ) : (
            <div className="listings-field">
              <label htmlFor={`${id}-kind`}>帖子类型</label>
              <select
                id={`${id}-kind`}
                value={values.kind}
                onChange={(event) =>
                  setValues({ ...values, kind: event.target.value as ListingKind })
                }
              >
                <option value="offer">提供技能</option>
                <option value="need">寻求帮助</option>
              </select>
            </div>
          )}
        </div>
        {fields.map(([field, label]) => {
          const props = {
            id: `${id}-${field}`,
            value: values[field],
            required: true,
            autoFocus: Boolean(initial) && field === 'title',
            'aria-invalid': Boolean(errors[field]),
            'aria-describedby': errors[field] ? `${id}-${field}-error` : undefined,
            onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
              change(field, event.target.value),
          };
          return (
            <div className={`listings-field creative-form-field--${field}`} key={field}>
              <label htmlFor={props.id}>{label}（必填）</label>
              {field === 'description' ? (
                <textarea
                  {...props}
                  rows={6}
                  placeholder="写清你能提供的帮助或想解决的问题，以及适合的互助方式。"
                />
              ) : (
                <input
                  {...props}
                  type="text"
                  placeholder={
                    field === 'title' ? '给这次互助起一个清楚的标题' : '例如：摄影、编程、语言'
                  }
                />
              )}
              {errors[field] && (
                <p className="listing-field-error" id={`${id}-${field}-error`}>
                  {errors[field]}
                </p>
              )}
            </div>
          );
        })}
        <div className="listings-actions creative-form-actions">
          <button className="creative-action is-primary" type="submit">
            <span className="creative-action-label">
              {saving ? '正在保存…' : initial ? '保存修改' : '发布帖子'}
            </span>
            <span className="creative-action-icon" aria-hidden="true">
              {saving ? '…' : '↗'}
            </span>
          </button>
          {onCancel && (
            <button className="creative-action is-secondary" type="button" onClick={onCancel}>
              <span className="creative-reset-icon" aria-hidden="true">
                ↶
              </span>
              <span className="creative-action-label">取消编辑</span>
            </button>
          )}
        </div>
      </fieldset>
      <p className="listings-lead creative-form-footnote">
        演示数据在当前标签页内共享，刷新后恢复初始数据。
      </p>
    </form>
  );
}
