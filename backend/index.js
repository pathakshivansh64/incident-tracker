require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { Incident, connectDB } = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Constants ────────────────────────────────────────────────────────────────
const VALID_SEVERITIES = ['SEV1', 'SEV2', 'SEV3', 'SEV4'];
const VALID_STATUSES   = ['OPEN', 'MITIGATED', 'RESOLVED'];
const VALID_SORT_FIELDS = ['created_at', 'updated_at', 'severity', 'status', 'service', 'title'];

// ─── Helper: flatten Mongoose ValidationError into a plain string array ───────
const extractErrors = (err) => {
  if (err.name === 'ValidationError') {
    return Object.values(err.errors).map((e) => e.message);
  }
  return [err.message || 'Internal server error'];
};

// ─── POST /api/incidents ───────────────────────────────────────────────────────
// Create a new incident.
app.post('/api/incidents', async (req, res) => {
  try {
    const { title, service, severity, status, owner, summary } = req.body;

    const incident = await Incident.create({
      title,
      service,
      severity,
      status,
      owner:   owner   || null,
      summary: summary || null
    });

    return res.status(201).json(incident.toJSON());
  } catch (err) {
    const statusCode = err.name === 'ValidationError' ? 400 : 500;
    return res.status(statusCode).json({ errors: extractErrors(err) });
  }
});

// ─── GET /api/incidents ────────────────────────────────────────────────────────
// List incidents with server-side pagination, filtering, and sorting.
//
// Query params:
//   page        – page number (default 1)
//   limit       – results per page (default 10, max 100)
//   sortBy      – field name (default created_at)
//   sortOrder   – asc | desc (default desc)
//   search      – case-insensitive substring match across title/service/owner/summary
//   severity    – comma-separated e.g. SEV1,SEV2
//   status      – comma-separated e.g. OPEN,MITIGATED
//   service     – partial case-insensitive match
app.get('/api/incidents', async (req, res) => {
  try {
    // ── Pagination ────────────────────────────────────────────────────────────
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const skip  = (page - 1) * limit;

    // ── Sorting ───────────────────────────────────────────────────────────────
    const sortField = VALID_SORT_FIELDS.includes(req.query.sortBy)
      ? req.query.sortBy
      : 'created_at';
    const sortDir = req.query.sortOrder === 'asc' ? 1 : -1;

    // ── Filter object ─────────────────────────────────────────────────────────
    const filter = {};

    if (req.query.severity) {
      const sevs = req.query.severity.split(',').filter((s) => VALID_SEVERITIES.includes(s));
      if (sevs.length) filter.severity = { $in: sevs };
    }

    if (req.query.status) {
      const stats = req.query.status.split(',').filter((s) => VALID_STATUSES.includes(s));
      if (stats.length) filter.status = { $in: stats };
    }

    if (req.query.service) {
      filter.service = { $regex: req.query.service, $options: 'i' };
    }

    if (req.query.search) {
      const re = { $regex: req.query.search, $options: 'i' };
      filter.$or = [
        { title:   re },
        { service: re },
        { owner:   re },
        { summary: re }
      ];
    }

    // ── Execute query + count in parallel ─────────────────────────────────────
    const [docs, total] = await Promise.all([
      Incident.find(filter)
        .sort({ [sortField]: sortDir })
        .skip(skip)
        .limit(limit)
        .lean({ virtuals: true }),
      Incident.countDocuments(filter)
    ]);

    // Normalise _id → id for lean documents
    const incidents = docs.map(({ _id, __v, ...rest }) => ({
      id: _id.toString(),
      ...rest
    }));

    return res.json({
      incidents,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('GET /api/incidents:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ─── GET /api/incidents/:id ────────────────────────────────────────────────────
// Fetch a single incident by its MongoDB ObjectId.
app.get('/api/incidents/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ error: 'Incident not found' });

    return res.json(incident.toJSON());
  } catch (err) {
    console.error('GET /api/incidents/:id:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ─── PATCH /api/incidents/:id ──────────────────────────────────────────────────
// Partial update — only send the fields you want to change.
app.patch('/api/incidents/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const ALLOWED = ['title', 'service', 'severity', 'status', 'owner', 'summary'];
    const updates = {};
    for (const field of ALLOWED) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ errors: ['No valid fields to update'] });
    }

    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!incident) return res.status(404).json({ error: 'Incident not found' });

    return res.json(incident.toJSON());
  } catch (err) {
    const statusCode = err.name === 'ValidationError' ? 400 : 500;
    return res.status(statusCode).json({ errors: extractErrors(err) });
  }
});

// ─── GET /api/stats ────────────────────────────────────────────────────────────
// Aggregate incident counts grouped by status.
app.get('/api/stats', async (req, res) => {
  try {
    const stats = await Incident.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $project: { _id: 0, status: '$_id', count: 1 } },
      { $sort: { status: 1 } }
    ]);
    return res.json(stats);
  } catch (err) {
    console.error('GET /api/stats:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ─── Start server ──────────────────────────────────────────────────────────────
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });