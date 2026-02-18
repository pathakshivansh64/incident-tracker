import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ErrorBanner from '../components/Errorbanner';
import '../styles/CreateIncident.css';

const SEVERITIES = ['SEV1', 'SEV2', 'SEV3', 'SEV4'];
const STATUSES   = ['OPEN', 'MITIGATED', 'RESOLVED'];

const SEV_DESCRIPTIONS = {
  SEV1: 'Critical — full outage or data loss',
  SEV2: 'High — major feature broken',
  SEV3: 'Medium — partial degradation',
  SEV4: 'Low — minor issue or cosmetic bug'
};

export default function CreateIncident() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title:    '',
    service:  '',
    severity: 'SEV3',
    status:   'OPEN',
    owner:    '',
    summary:  ''
  });
  const [errors,     setErrors]     = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (field, value) => { setForm((f) => ({ ...f, [field]: value })); setErrors(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors(null);
    setSubmitting(true);

    try {
      const res  = await fetch('/api/incidents', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title:    form.title.trim(),
          service:  form.service.trim(),
          severity: form.severity,
          status:   form.status,
          owner:    form.owner.trim()   || null,
          summary:  form.summary.trim() || null
        })
      });
      const data = await res.json();
      if (!res.ok) { setErrors(data.errors ?? ['Failed to create incident']); return; }
      navigate(`/incidents/${data.id}`);
    } catch (err) {
      setErrors([err.message]);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ci-page">
      <div className="ci-container">

        {/* ── Header ── */}
        <div className="ci-header">
          <button className="btn btn-secondary back-btn" onClick={() => navigate('/')}>
            ← Back to list
          </button>
          <h1><span className="accent">Create</span> New Incident</h1>
        </div>

        <ErrorBanner errors={errors} />

        {/* ── Form ── */}
        <form className="ci-form" onSubmit={handleSubmit} noValidate>

          {/* ── Section: Basic Info ── */}
          <div className="ci-section">
            <h2 className="ci-section-title">Basic Information</h2>

            <div className="ci-field">
              <label htmlFor="title">
                Title <span className="required">*</span>
              </label>
              <input
                id="title"
                type="text"
                placeholder="e.g. High latency in API Gateway"
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                required
              />
            </div>

            <div className="ci-row">
              <div className="ci-field">
                <label htmlFor="service">
                  Service <span className="required">*</span>
                </label>
                <input
                  id="service"
                  type="text"
                  placeholder="e.g. Auth Service"
                  value={form.service}
                  onChange={(e) => set('service', e.target.value)}
                  required
                />
              </div>

              <div className="ci-field">
                <label htmlFor="owner">Owner <span className="optional">(optional)</span></label>
                <input
                  id="owner"
                  type="text"
                  placeholder="email@example.com"
                  value={form.owner}
                  onChange={(e) => set('owner', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* ── Section: Classification ── */}
          <div className="ci-section">
            <h2 className="ci-section-title">Classification</h2>

            <div className="ci-row">
              <div className="ci-field">
                <label htmlFor="severity">
                  Severity <span className="required">*</span>
                </label>
                <select
                  id="severity"
                  value={form.severity}
                  onChange={(e) => set('severity', e.target.value)}
                >
                  {SEVERITIES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <span className="ci-hint">{SEV_DESCRIPTIONS[form.severity]}</span>
              </div>

              <div className="ci-field">
                <label htmlFor="status">
                  Status <span className="required">*</span>
                </label>
                <select
                  id="status"
                  value={form.status}
                  onChange={(e) => set('status', e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* ── Section: Details ── */}
          <div className="ci-section">
            <h2 className="ci-section-title">Details</h2>

            <div className="ci-field">
              <label htmlFor="summary">Summary <span className="optional">(optional)</span></label>
              <textarea
                id="summary"
                rows={6}
                placeholder="Describe the incident — impact, affected users, initial findings…"
                value={form.summary}
                onChange={(e) => set('summary', e.target.value)}
              />
            </div>
          </div>

          {/* ── Actions ── */}
          <div className="ci-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/')}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <><span className="ci-spinner" /> Creating…</>
              ) : (
                <><span aria-hidden="true">＋</span> Create Incident</>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}