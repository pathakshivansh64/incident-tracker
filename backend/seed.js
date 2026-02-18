require('dotenv').config();
const { Incident, connectDB } = require('./database');

// ─── Sample data pools ─────────────────────────────────────────────────────────
const SERVICES = [
  'Auth Service',    'Payment Gateway', 'API Gateway',     'User Service',
  'Database Cluster','CDN',             'Email Service',   'Analytics Engine',
  'Search Service',  'Cache Layer',     'Frontend App',    'Backend API',
  'Message Queue',   'Storage Service', 'Logging System'
];

const SEVERITIES = ['SEV1', 'SEV2', 'SEV3', 'SEV4'];
const STATUSES   = ['OPEN', 'MITIGATED', 'RESOLVED'];

const TITLE_PREFIXES = [
  'High latency in',
  'Memory leak detected in',
  'API timeout for',
  'Database connection pool exhausted in',
  'Increased error rate in',
  'Service degradation in',
  'SSL certificate expiring for',
  'Disk space critical on',
  'CPU spike detected in',
  'Failed deployment to',
  'Login failures in',
  'Data sync issue with',
  'Rate limiting triggered for',
  'Cache invalidation failure in',
  'Network connectivity issues with'
];

const OWNERS = [
  'alice@example.com',  'bob@example.com',   'carol@example.com',
  'dave@example.com',   'eve@example.com',    'frank@example.com',
  null, null  // ~25 % of incidents left unassigned
];

const SUMMARIES = [
  (sev) => `Users are experiencing ${sev} level errors when attempting to access the service. On-call engineer paged.`,
  (sev) => `Monitoring alert triggered: ${sev} threshold breached. Automated runbook executed but issue persists.`,
  ()    => `System automatically scaled but degradation continues. Root cause investigation in progress.`,
  ()    => `Initial mitigation applied. Metrics stabilising — continuing to monitor for the next 30 minutes.`,
  (sev) => `Customer-facing impact confirmed at ${sev} level. Communications team notified.`,
  ()    => `Automated health checks are failing. Manual intervention required from on-call team.`,
  ()    => `Performance degradation observed during peak traffic hours. Suspect upstream dependency.`,
  null, null  // ~22 % of incidents have no summary
];

// ─── Helpers ───────────────────────────────────────────────────────────────────
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const randomDate = (maxDaysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * maxDaysAgo));
  d.setHours(Math.floor(Math.random() * 24));
  d.setMinutes(Math.floor(Math.random() * 60));
  d.setSeconds(Math.floor(Math.random() * 60));
  return d;
};

// ─── Seed ──────────────────────────────────────────────────────────────────────
async function seed() {
  await connectDB();

  // Clear existing data so re-running is idempotent
  const deleted = await Incident.deleteMany({});
  console.log(`Cleared ${deleted.deletedCount} existing incident(s).`);

  const docs = Array.from({ length: 200 }, () => {
    const service    = pick(SERVICES);
    const severity   = pick(SEVERITIES);
    const summaryFn  = pick(SUMMARIES);
    const createdAt  = randomDate(90);                           // within last 90 days
    const updatedAt  = new Date(
      createdAt.getTime() + Math.floor(Math.random() * 172_800_000) // +0–48 h
    );

    return {
      title:      `${pick(TITLE_PREFIXES)} ${service}`,
      service,
      severity,
      status:     pick(STATUSES),
      owner:      pick(OWNERS),
      summary:    summaryFn ? summaryFn(severity) : null,
      created_at: createdAt,
      updated_at: updatedAt
    };
  });

  await Incident.insertMany(docs);
  console.log(`✓ Seeded 200 incidents into MongoDB.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});