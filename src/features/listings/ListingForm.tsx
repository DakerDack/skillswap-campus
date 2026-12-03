import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { ApiResult, CreateListingInput, Listing, ListingKind } from '../../shared/contracts';
import { Feedback } from '../../shared/ui/Feedback';
import { validateListing, type ListingErrors } from './form';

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
    <form ref={form} aria-label="帖子表单" className="listing-form" onSubmit={submit} noValidate>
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
        <Feedback kind="error" onRetry={() => form.current?.requestSubmit()}>
          {error}
        </Feedback>
      )}
      <fieldset disabled={saving} className="listing-form-fields">
        <legend>{initial ? '编辑帖子内容' : '填写帖子内容'}</legend>
        {initial ? (
          <p>帖子类型：{values.kind === 'offer' ? '提供技能' : '寻求帮助'}（发布后不可更改）</p>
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
            <div className="listings-field" key={field}>
              <label htmlFor={props.id}>{label}（必填）</label>
              {field === 'description' ? (
                <textarea {...props} rows={6} />
              ) : (
                <input {...props} type="text" />
              )}
              {errors[field] && (
                <p className="listing-field-error" id={`${id}-${field}-error`}>
                  {errors[field]}
                </p>
              )}
            </div>
          );
        })}
        <div className="listings-actions">
          <button className="listings-button" type="submit">
            {saving ? '正在保存…' : initial ? '保存修改' : '发布帖子'}
          </button>
          {onCancel && (
            <button className="listings-button is-secondary" type="button" onClick={onCancel}>
              取消编辑
            </button>
          )}
        </div>
      </fieldset>
      <p className="listings-lead">演示数据在当前标签页内共享，刷新后恢复初始数据。</p>
    </form>
  );
}
