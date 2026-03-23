import { randomBytes } from 'crypto';
import { hash } from 'bcryptjs';
import { writeFileSync } from 'fs';

const key = randomBytes(32).toString('hex');
const pepper = randomBytes(32).toString('hex');
const session = randomBytes(32).toString('hex');
const adminHash = await hash('admin123', 12);

const content = `DATABASE_URL=""
DIRECT_URL=""
AADHAAR_ENCRYPTION_KEY="${key}"
AADHAAR_HASH_PEPPER="${pepper}"
ADMIN_PASSWORD_HASH="${adminHash}"
SESSION_SECRET="${session}"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
`;

writeFileSync('.env.local', content);
console.log('✓ .env.local created');
console.log('  Default admin password: admin123');
