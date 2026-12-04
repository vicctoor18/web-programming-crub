import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  createTask,
  getTask,
  STATUS_LABELS,
  updateTask,
  type TaskInput,
  type TaskStatus,
} from '../api/items';

type FormValues = { title: string; description: string; status: TaskStatus; dueDate: string };
type FormErrors = Partial<Record<keyof FormValues, string>>;

const empty: FormValues = { title: '', description: '', status: 'TODO', dueDate: '' };

// Same limits as the server-side Zod schema.
function validate(v: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (!v.title.trim()) errors.title = 'Title is required';
  else if (v.title.trim().length > 200) errors.title = 'Title is too long (max 200 characters)';
  if (v.description.trim().length > 2000)
    errors.description = 'Description is too long (max 2000 characters)';
  return errors;
}

function toInput(v: FormValues): TaskInput {
  return {
    title: v.title.trim(),
    description: v.description.trim() || null,
    status: v.status,
    dueDate: v.dueDate || null,
  };
}

/** Create (/tasks/new) and edit (/tasks/:id/edit) share this form. */
export function TaskFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [values, setValues] = useState<FormValues>(empty);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill the form when editing.
  useEffect(() => {
    if (!id) return;
    getTask(id)
      .then((t) =>
        setValues({
          title: t.title,
          description: t.description ?? '',
          status: t.status,
          dueDate: t.dueDate ? t.dueDate.slice(0, 10) : '',
        }),
      )
      .catch((e: Error) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  function setField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const saved = isEdit
        ? await updateTask(id!, toInput(values))
        : await createTask(toInput(values));
      navigate(`/tasks/${saved.id}`);
    } catch (err) {
      setSubmitError((err as Error).message);
      setSubmitting(false);
    }
  }

  if (loading) return <p>Loading…</p>;
  if (loadError)
    return (
      <>
        <p className="error">{loadError}</p>
        <Link to="/tasks">← Back to tasks</Link>
      </>
    );

  return (
    <div className="card">
      <h1>{isEdit ? 'Edit task' : 'New task'}</h1>
      <form onSubmit={handleSubmit} className="form" noValidate>
        <label>
          Title *
          <input
            value={values.title}
            onChange={(e) => setField('title', e.target.value)}
            aria-invalid={Boolean(errors.title)}
          />
          {errors.title && <span className="field-error">{errors.title}</span>}
        </label>
        <label>
          Description
          <textarea
            rows={4}
            value={values.description}
            onChange={(e) => setField('description', e.target.value)}
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description && <span className="field-error">{errors.description}</span>}
        </label>
        <div className="form-row">
          <label>
            Status
            <select
              value={values.status}
              onChange={(e) => setField('status', e.target.value as TaskStatus)}
            >
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Due date
            <input
              type="date"
              value={values.dueDate}
              onChange={(e) => setField('dueDate', e.target.value)}
            />
          </label>
        </div>
        {submitError && <p className="error">{submitError}</p>}
        <div className="actions">
          <Link to={isEdit ? `/tasks/${id}` : '/tasks'} className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn" disabled={submitting}>
            {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </div>
  );
}
