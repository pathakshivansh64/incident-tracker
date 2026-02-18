const mongoose = require('mongoose');

// ─── Schema ────────────────────────────────────────────────────────────────────
const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    service: {
      type: String,
      required: [true, 'Service is required'],
      trim: true
    },
    severity: {
      type: String,
      required: [true, 'Severity is required'],
      enum: {
        values: ['SEV1', 'SEV2', 'SEV3', 'SEV4'],
        message: 'Severity must be one of: SEV1, SEV2, SEV3, SEV4'
      }
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: ['OPEN', 'MITIGATED', 'RESOLVED'],
        message: 'Status must be one of: OPEN, MITIGATED, RESOLVED'
      }
    },
    owner: {
      type: String,
      trim: true,
      default: null
    },
    summary: {
      type: String,
      trim: true,
      default: null
    }
  },
  {
    // Store timestamps as created_at / updated_at (snake_case to match API contract)
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },

    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        // Expose _id as id and remove mongo internals
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// ─── Indexes ────────────────────────────────────────────────────────────────────
// Single-field indexes for common filter/sort queries
incidentSchema.index({ status: 1 });
incidentSchema.index({ severity: 1 });
incidentSchema.index({ service: 1 });
incidentSchema.index({ created_at: -1 });

// Compound text index for debounced search across multiple fields
incidentSchema.index(
  { title: 'text', service: 'text', owner: 'text', summary: 'text' },
  { name: 'incident_text_search' }
);

// ─── Model ─────────────────────────────────────────────────────────────────────
const Incident = mongoose.model('Incident', incidentSchema);

// ─── Connection helper ─────────────────────────────────────────────────────────
const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/incident_tracker';
  await mongoose.connect(uri);
  console.log(`MongoDB connected → ${uri}`);
};

module.exports = { Incident, connectDB };