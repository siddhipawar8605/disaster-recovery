// Seeds demo users + a few disaster reports. Run: npm run db:seed
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { pool } from '../config/db.js';
import { heuristicAnalysis } from '../utils/ai.js';

dotenv.config();

async function seed() {
  const pass = await bcrypt.hash('password123', 10);

  const users = [
    ['Admin Control', 'admin@disasterconnect.io', 'admin', null, null, null],
    ['Riya Sharma (Victim)', 'victim@disasterconnect.io', 'victim', null, null, null],
    ['Arjun Volunteer', 'volunteer@disasterconnect.io', 'volunteer', '+91 90000 11111', 19.0760, 72.8777],
    ['Meera Rescue', 'meera@disasterconnect.io', 'volunteer', '+91 90000 22222', 19.0825, 72.8900],
  ];

  const ids = {};
  for (const [name, email, role, phone, lat, lng] of users) {
    const [r] = await pool.query(
      `INSERT INTO users (name,email,password,role,phone,latitude,longitude)
       VALUES (?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      [name, email, pass, role, phone, lat, lng]
    );
    const [[row]] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    ids[email] = row.id;
  }

  const victimId = ids['victim@disasterconnect.io'];
  const reports = [
    {
      title: 'Building collapse in Andheri',
      description: 'A residential building partially collapsed, several people trapped under rubble.',
      location: 'Andheri West, Mumbai', latitude: 19.1197, longitude: 72.8468,
    },
    {
      title: 'Flooding near Dadar station',
      description: 'Severe waterlogging, people stranded on rooftops, need rescue boats.',
      location: 'Dadar, Mumbai', latitude: 19.0190, longitude: 72.8420,
    },
    {
      title: 'Power outage and road blocked',
      description: 'Fallen tree blocked the main road, power lines down. No injuries reported.',
      location: 'Bandra, Mumbai', latitude: 19.0596, longitude: 72.8295,
    },
  ];

  for (const rp of reports) {
    const ai = heuristicAnalysis(`${rp.title} ${rp.description}`);
    await pool.query(
      `INSERT INTO requests
        (victim_id,title,description,location,latitude,longitude,severity,ai_resources,ai_recommend)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [victimId, rp.title, rp.description, rp.location, rp.latitude, rp.longitude,
       ai.severity, JSON.stringify(ai.resources), ai.recommendation]
    );
  }

  console.log('✓ Seeded demo data');
  console.log('  Login with any of:');
  console.log('    admin@disasterconnect.io / password123');
  console.log('    victim@disasterconnect.io / password123');
  console.log('    volunteer@disasterconnect.io / password123');
  process.exit(0);
}

seed().catch((e) => { console.error(e); process.exit(1); });
