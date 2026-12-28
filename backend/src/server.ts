import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Pool } from 'pg';

const PORT = Number(process.env.PORT || 4000);
const DATABASE_URL = process.env.DATABASE_URL;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

if (!DATABASE_URL) {
  console.error('DATABASE_URL environment variable is required.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 10,
});

interface CertificateQrRow {
  participant_name: string;
  team_name: string | null;
  team_code: string | null;
  certificate_number: string;
  credential_id: string;
  verify_url: string;
  certificate_type: string | null;
  event_date: string | null;
  created_at: Date;
}

const app = express();
app.set('trust proxy', 1);
app.use(helmet());

const allowedOrigins = CORS_ORIGIN.split(',')
  .map((o: string) => o.trim())
  .filter((o: string) => o.length > 0);

app.use(
  cors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    methods: ['GET', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

const verifyLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 180,
  standardHeaders: true,
  legacyHeaders: false,
});

app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      ok: true,
      service: 'techxmas-certificate-verifier-api',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({
      ok: false,
      service: 'techxmas-certificate-verifier-api',
      database: 'unavailable',
      timestamp: new Date().toISOString(),
    });
  }
});

async function handleVerify(req: Request, res: Response, next: NextFunction) {
  try {
    const rawCode =
      (typeof req.params.code === 'string' && req.params.code) ||
      (typeof req.query.code === 'string' && req.query.code) ||
      (typeof req.query.credentialId === 'string' && req.query.credentialId) ||
      (typeof req.query.id === 'string' && req.query.id) ||
      '';

    const code = rawCode.trim().toUpperCase();
    if (!code || code.length < 5 || code.length > 64 || !/^[A-Z0-9-]+$/.test(code)) {
      res.status(400).json({
        verified: false,
        error: 'Please provide a valid Credential ID or Certificate Number.',
      });
      return;
    }

    const { rows } = await pool.query<CertificateQrRow>(
      `
      SELECT
        participant_name,
        team_name,
        team_code,
        certificate_number,
        credential_id,
        verify_url,
        certificate_type,
        event_date,
        created_at
      FROM certificate_qrs
      WHERE UPPER(credential_id) = $1
         OR UPPER(certificate_number) = $1
      LIMIT 1
      `,
      [code]
    );

    if (rows.length === 0) {
      res.status(404).json({
        verified: false,
        error: 'No certificate found matching this Credential ID or Certificate Number.',
      });
      return;
    }

    const cert = rows[0];
    res.json({
      verified: true,
      certificate: {
        participantName: cert.participant_name,
        teamName: cert.team_name,
        teamCode: cert.team_code,
        certificateNumber: cert.certificate_number,
        credentialId: cert.credential_id,
        verifyUrl: cert.verify_url,
        certificateType: cert.certificate_type || 'GENERAL_PARTICIPATION',
        eventName: 'TechXmas 2026',
        eventTagline: 'Help Santa and Save Christmas',
        eventDate: cert.event_date || 'December 20, 2026',
        eventVenue: 'KCE Campus',
        issuer: 'GDG on Campus · Karpagam College of Engineering',
        issuedAt: cert.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
}

app.get('/api/certificates/verify', verifyLimiter, handleVerify);
app.get('/api/certificates/verify/:code', verifyLimiter, handleVerify);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled API error:', err);
  res.status(500).json({
    verified: false,
    error: 'Verification service is temporarily unavailable.',
  });
});

app.listen(PORT, () => {
  console.log(`TechXmas Certificate Verifier API listening on port ${PORT}`);
});
