import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Badge       from '../components/Badge';
import Spinner     from '../components/Spinner';
import ErrorBanner from '../components/Errorbanner';
import '../styles/IncidentList.css';

const SEVERITIES = ['SEV1', 'SEV2', 'SEV3', 'SEV4'];
const STATUSES   = ['OPEN', 'MITIGATED', 'RESOLVED'];

const formatDate = (iso) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  }).format(new Date(iso));

export default function IncidentList() {
  const navigate = useNavigate();

  
  const [incidents,  setIncidents]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });


  const [searchInput,         setSearchInput]         = useState('');
  const [debouncedSearch,     setDebouncedSearch]     = useState('');
  const [selectedSeverities,  setSelectedSeverities]  = useState([]);
  const [selectedStatuses,    setSelectedStatuses]    = useState([]);
  const [sortBy,              setSortBy]              = useState('created_at');
  const [sortOrder,           setSortOrder]           = useState('desc');

 
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPagination((p) => ({ ...p, page: 1 }));
    }, 500);
    return () => clearTimeout(t);
  }, [searchInput]);


  const fetchIncidents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page:      String(pagination.page),
        limit:     String(pagination.limit),
        sortBy,
        sortOrder
      });
      if (debouncedSearch)           params.set('search',   debouncedSearch);
      if (selectedSeverities.length) params.set('severity', selectedSeverities.join(','));
      if (selectedStatuses.length)   params.set('status',   selectedStatuses.join(','));

      const res  = await fetch(`/api/incidents?${params}`);
      if (!res.ok) throw new Error('Failed to fetch incidents');
      const data = await res.json();

      setIncidents(data.incidents);
      setPagination((p) => ({ ...p, total: data.pagination.total, totalPages: data.pagination.totalPages }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, debouncedSearch, selectedSeverities, selectedStatuses, sortBy, sortOrder]);

  useEffect(() => { fetchIncidents(); }, [fetchIncidents]);

  
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
    setPagination((p) => ({ ...p, page: 1 }));
  };

  const toggleFilter = (value, list, setList) => {
    setList((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
    setPagination((p) => ({ ...p, page: 1 }));
  };

  const sortIcon = (field) => {
    if (sortBy !== field) return <span className="sort-icon neutral">⇅</span>;
    return <span className="sort-icon active">{sortOrder === 'asc' ? '↑' : '↓'}</span>;
  };

  const goToPage = (p) => setPagination((prev) => ({ ...prev, page: p }));

  
  const pageNumbers = () => {
    const total = pagination.totalPages;
    const cur   = pagination.page;
    const pages = [];
    for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || Math.abs(i - cur) <= 1) pages.push(i);
      else if (pages[pages.length - 1] !== '…') pages.push('…');
    }
    return pages;
  };

  
  return (
    <div className="il-page">
      <div className="il-container">

        {/* ── Header ── */}
        <header className="il-header">
          <div className="il-header-text">
            <h1><span className="accent">Incident</span> Tracker</h1>
            <p className="il-subtitle">Monitor and manage production incidents across all services</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/create')}>
            <span aria-hidden="true">＋</span> New Incident
          </button>
        </header>

        {/* ── Filters ── */}
        <section className="il-filters">
          <input
            className="il-search"
            type="text"
            placeholder="Search incidents, services, owners…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />

          <div className="il-filter-row">
            <div className="il-filter-group">
              <span className="il-filter-label">Severity</span>
              <div className="il-filter-pills">
                {SEVERITIES.map((s) => (
                  <button
                    key={s}
                    className={`badge badge-${s.toLowerCase()} filter-pill ${selectedSeverities.includes(s) ? 'pill-active' : ''}`}
                    onClick={() => toggleFilter(s, selectedSeverities, setSelectedSeverities)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="il-filter-group">
              <span className="il-filter-label">Status</span>
              <div className="il-filter-pills">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    className={`badge badge-${s.toLowerCase()} filter-pill ${selectedStatuses.includes(s) ? 'pill-active' : ''}`}
                    onClick={() => toggleFilter(s, selectedStatuses, setSelectedStatuses)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Table ── */}
        <section className="il-table-wrapper">
          {error && <ErrorBanner errors={error} />}

          {loading ? (
            <div className="il-loading"><Spinner /></div>
          ) : incidents.length === 0 ? (
            <div className="il-empty">
              <span className="il-empty-icon">📋</span>
              <h3>No incidents found</h3>
              <p>Try adjusting your filters or create a new incident.</p>
            </div>
          ) : (
            <>
              <table className="il-table">
                <thead>
                  <tr>
                    <th className="sortable" onClick={() => handleSort('title')}>
                      Title {sortIcon('title')}
                    </th>
                    <th className="sortable" onClick={() => handleSort('service')}>
                      Service {sortIcon('service')}
                    </th>
                    <th className="sortable" onClick={() => handleSort('severity')}>
                      Severity {sortIcon('severity')}
                    </th>
                    <th className="sortable" onClick={() => handleSort('status')}>
                      Status {sortIcon('status')}
                    </th>
                    <th>Owner</th>
                    <th className="sortable" onClick={() => handleSort('created_at')}>
                      Created {sortIcon('created_at')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {incidents.map((inc) => (
                    <tr
                      key={inc.id}
                      className="il-row"
                      onClick={() => navigate(`/incidents/${inc.id}`)}
                    >
                      <td className="td-title">{inc.title}</td>
                      <td className="td-mono">{inc.service}</td>
                      <td><Badge value={inc.severity} /></td>
                      <td><Badge value={inc.status} /></td>
                      <td className="td-owner">
                        {inc.owner ?? <span className="muted">Unassigned</span>}
                      </td>
                      <td className="td-mono td-date">{formatDate(inc.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* ── Pagination ── */}
              <div className="il-pagination">
                <span className="il-pag-info">
                  Showing{' '}
                  {(pagination.page - 1) * pagination.limit + 1}–
                  {Math.min(pagination.page * pagination.limit, pagination.total)}{' '}
                  of {pagination.total}
                </span>

                <div className="il-pag-controls">
                  <button
                    className="btn btn-secondary"
                    disabled={pagination.page === 1}
                    onClick={() => goToPage(pagination.page - 1)}
                  >
                    ‹ Prev
                  </button>

                  {pageNumbers().map((p, i) =>
                    p === '…' ? (
                      <span key={`ellipsis-${i}`} className="il-ellipsis">…</span>
                    ) : (
                      <button
                        key={p}
                        className={`il-page-btn ${p === pagination.page ? 'active' : ''}`}
                        onClick={() => goToPage(p)}
                      >
                        {p}
                      </button>
                    )
                  )}

                  <button
                    className="btn btn-secondary"
                    disabled={pagination.page === pagination.totalPages}
                    onClick={() => goToPage(pagination.page + 1)}
                  >
                    Next ›
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

      </div>
    </div>
  );
}