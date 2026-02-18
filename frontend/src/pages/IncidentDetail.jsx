import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Badge       from '../components/Badge';
import Spinner     from '../components/Spinner';
import ErrorBanner from '../components/Errorbanner';
import '../styles/IncidentDetail.css';

const SEVERITIES = ['SEV1', 'SEV2', 'SEV3', 'SEV4'];
const STATUSES   = ['OPEN', 'MITIGATED', 'RESOLVED'];

const formatDate = (iso) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  }).format(new Date(iso));

export default function IncidentDetail() {
  const { id }    = useParams();
  const navigate  = useNavigate();

  const [incident, setIncident] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);


  const [editing,  setEditing]  = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [form,     setForm]     = useState({});
  const [formErr,  setFormErr]  = useState(null);

  
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/incidents/${id}`);
        if (res.status === 404) throw new Error('Incident not found');
        if (!res.ok)            throw new Error('Failed to load incident');
        const data = await res.json();
        setIncident(data);
        setForm(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  
  const startEdit  = () => { setForm(incident); setFormErr(null); setEditing(true); };
  const cancelEdit = () => { setEditing(false); setFormErr(null); };

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handleSave = async () => {
    setSaving(true);
    setFormErr(null);
    try {
     
      const FIELDS = ['title', 'service', 'severity', 'status', 'owner', 'summary'];
      const updates = {};
      for (const f of FIELDS) {
        if (form[f] !== incident[f]) updates[f] = form[f];
      }
      if (Object.keys(updates).length === 0) { setEditing(false); return; }

      const res  = await fetch(`/api/incidents/${id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(updates)
      });
      const data = await res.json();
      if (!res.ok) { setFormErr(data.errors ?? ['Update failed']); return; }

      setIncident(data);
      setForm(data);
      setEditing(false);
    } catch (err) {
      setFormErr([err.message]);
    } finally {
      setSaving(false);
    }
  };

 
  if (loading) {
    return (
      <div className="id-page">
        <div className="id-container">
          <div className="id-center"><Spinner /></div>
        </div>
      </div>
    );
  }

  if (error && !incident) {
    return (
      <div className="id-page">
        <div className="id-container">
          <div className="id-error-state">
            <span className="id-error-icon">⚠️</span>
            <h2>Could not load incident</h2>
            <p>{error}</p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>← Back to list</button>
          </div>
        </div>
      </div>
    );
  }

  
  return (
    <div className="id-page">
      <div className="id-container">

        {/* ── Toolbar ── */}
        <div className="id-toolbar">
          <button className="btn btn-secondary back-btn" onClick={() => navigate('/')}>
            ← Back to list
          </button>
          <div className="id-actions">
            {!editing ? (
              <button className="btn btn-primary" onClick={startEdit}>Edit Incident</button>
            ) : (
              <>
                <button className="btn btn-secondary" onClick={cancelEdit} disabled={saving}>Cancel</button>
                <button className="btn btn-primary"   onClick={handleSave}  disabled={saving}>
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </>
            )}
          </div>
        </div>

        <ErrorBanner errors={formErr} />

        {/* ── Card ── */}
        <div className="id-card">
          {/* Card accent bar */}
          <div className={`id-card-bar ${incident.severity.toLowerCase()}`} />

          {/* Header section */}
          <div className="id-card-header">
            {editing ? (
              <input
                className="id-title-input"
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
              />
            ) : (
              <h1 className="id-title">{incident.title}</h1>
            )}
            <code className="id-id">ID: {incident.id}</code>
          </div>

          {/* Fields grid */}
          <div className="id-fields">

            {/* Service */}
            <div className="id-field">
              <label className="id-label">Service</label>
              {editing ? (
                <input value={form.service} onChange={(e) => set('service', e.target.value)} />
              ) : (
                <span className="id-value id-service">{incident.service}</span>
              )}
            </div>

            {/* Severity */}
            <div className="id-field">
              <label className="id-label">Severity</label>
              {editing ? (
                <select value={form.severity} onChange={(e) => set('severity', e.target.value)}>
                  {SEVERITIES.map((s) => <option key={s}>{s}</option>)}
                </select>
              ) : (
                <Badge value={incident.severity} />
              )}
            </div>

            {/* Status */}
            <div className="id-field">
              <label className="id-label">Status</label>
              {editing ? (
                <select value={form.status} onChange={(e) => set('status', e.target.value)}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              ) : (
                <Badge value={incident.status} />
              )}
            </div>

            {/* Owner */}
            <div className="id-field">
              <label className="id-label">Owner</label>
              {editing ? (
                <input
                  placeholder="email@example.com (optional)"
                  value={form.owner ?? ''}
                  onChange={(e) => set('owner', e.target.value || null)}
                />
              ) : (
                <span className="id-value">
                  {incident.owner ?? <span className="muted">Unassigned</span>}
                </span>
              )}
            </div>

            {/* Created */}
            <div className="id-field">
              <label className="id-label">Created At</label>
              <span className="id-value id-ts">{formatDate(incident.created_at)}</span>
            </div>

            {/* Updated */}
            <div className="id-field">
              <label className="id-label">Last Updated</label>
              <span className="id-value id-ts">{formatDate(incident.updated_at)}</span>
            </div>

          </div>

          {/* Summary */}
          <div className="id-summary-section">
            <label className="id-label">Summary</label>
            {editing ? (
              <textarea
                rows={6}
                placeholder="Describe the incident, impact, and initial findings…"
                value={form.summary ?? ''}
                onChange={(e) => set('summary', e.target.value || null)}
              />
            ) : (
              <div className="id-summary-box">
                {incident.summary ?? <span className="muted">No summary provided.</span>}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}