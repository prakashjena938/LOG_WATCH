import { useEffect, useState } from 'react';

const initialState = {
  ip: '',
  port: 22,
  filePath: '',
  userName: '',
  password: '',
};

export default function LogForm({ onSubmit, submitting, prefill }) {
  const [form, setForm] = useState(initialState);

  // When a saved connection is clicked, load its fields into the form.
  // The password is never sent back by the server, so it's always left
  // blank here — the user re-enters it before fetching.
  useEffect(() => {
    if (!prefill) return;
    setForm({
      ip: prefill.ip ?? '',
      port: prefill.port ?? 22,
      filePath: prefill.filePath ?? '',
      userName: prefill.userName ?? '',
      password: '',
    });
  }, [prefill]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onSubmit({ ...form, port: Number(form.port) });
    if (ok) {
      // Don't keep a credential sitting in state once it's done its job.
      setForm((prev) => ({ ...prev, password: '' }));
    }
  }

  return (
    <form className="card log-form" onSubmit={handleSubmit}>
      <h2>FILL SSH DETAILS </h2>
      <pre>--------</pre>
      

      {prefill && (
        <div className="alert alert-success prefill-note">
          Loaded <strong>{prefill.nickname}</strong> — enter the password to fetch.
        </div>
      )}

      <div className="form-grid">
        <label>
          Host / IP
          <input
            type="text"
            placeholder="192.168.1.10"
            value={form.ip}
            onChange={(e) => update('ip', e.target.value)}
            required
          />
        </label>

        <label>
          Port
          <input
            type="number"
            min="1"
            max="65535"
            value={form.port}
            onChange={(e) => update('port', e.target.value)}
            required
          />
        </label>

        <label className="span-2">
          Remote file path
          <input
            type="text"
            placeholder="/var/log/app/application.log"
            value={form.filePath}
            onChange={(e) => update('filePath', e.target.value)}
            required
          />
        </label>

        <label>
          SSH username
          <input
            type="text"
            value={form.userName}
            onChange={(e) => update('userName', e.target.value)}
            required
          />
        </label>

        <label>
          SSH password
          <input
            type="password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            required
          />
        </label>
      </div>

      <button type="submit" className="btn-primary" disabled={submitting}>
        {submitting && <span className="spinner" aria-hidden="true" />}
        {submitting ? 'Fetching…' : 'Fetch & Analyse'}
      </button>
    </form>
  );
}
