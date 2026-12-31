import bcrypt from 'bcryptjs'
import { pool } from '../../src/config/db.js'

const DEFAULT_PASSWORD = process.env.SEED_ORGANIZER_PASSWORD || 'Organizer@123'

const ORGANIZERS = [
  {
    name: 'TechPulse India',
    username: 'techpulse_india',
    email: 'techpulse@eventora.test',
    phone: '9825012345',
    profile: {
      organizationName: 'TechPulse India',
      slug: 'techpulse-india',
      bio: 'Community-driven tech conferences, engineering workshops, and founder roundtables across India.',
      websiteUrl: 'https://techpulse.example.com',
      supportEmail: 'hello@techpulse.example.com',
      supportPhone: '9825012345',
      isVerified: true,
    },
    eventSlugs: [
      'ahmedabad-tech-cloud-summit-2026',
      'react-india-systems-summit-2026',
      'design-systems-accessibility-lab',
      'saas-founders-roundtable-ahmedabad',
      'postgresql-performance-clinic',
      'fullstack-typescript-express-workshop',
      'product-analytics-with-sql-online',
    ],
  },
  {
    name: 'SoundWave Live',
    username: 'soundwave_live',
    email: 'soundwave@eventora.test',
    phone: '9820098765',
    profile: {
      organizationName: 'SoundWave Live',
      slug: 'soundwave-live',
      bio: 'Curated indie music nights, classical fusion showcases, listening sessions, and cultural experiences.',
      websiteUrl: 'https://soundwavelive.example.com',
      supportEmail: 'tickets@soundwavelive.example.com',
      supportPhone: '9820098765',
      isVerified: true,
    },
    eventSlugs: [
      'indie-acoustic-night-lower-parel',
      'pune-classical-fusion-collective',
      'bandra-vinyl-coffee-listening-session',
      'sabarmati-heritage-photo-walk',
    ],
  },
  {
    name: 'LaughLane Live',
    username: 'laughlane_live',
    email: 'laughlane@eventora.test',
    phone: '9860054321',
    profile: {
      organizationName: 'LaughLane Live',
      slug: 'laughlane-live',
      bio: 'Stand-up showcases, open mics, and touring comedy specials across Pune and Mumbai.',
      websiteUrl: 'https://laughlane.example.com',
      supportEmail: 'shows@laughlane.example.com',
      supportPhone: '9860054321',
      isVerified: true,
    },
    eventSlugs: ['koregaon-park-standup-showcase'],
  },
  {
    name: 'StrideLife Events',
    username: 'stridelife_events',
    email: 'stridelife@eventora.test',
    phone: '9819067890',
    profile: {
      organizationName: 'StrideLife Events',
      slug: 'stridelife-events',
      bio: 'Timed city marathons, sunrise runs, and outdoor community fitness events.',
      websiteUrl: 'https://stridelife.example.com',
      supportEmail: 'run@stridelife.example.com',
      supportPhone: '9819067890',
      isVerified: false,
    },
    eventSlugs: ['marine-drive-sunrise-10k-run'],
  },
]

async function seedOrganizers() {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10)
    let updatedEvents = 0

    for (const org of ORGANIZERS) {
      // 1. Create or update organizer user
      const userResult = await client.query(
        `INSERT INTO users (
           name, username, email, password_hash, role, phone, email_verified_at, status
         )
         VALUES ($1, $2, $3, $4, 'ORGANIZER', $5, NOW(), 'ACTIVE')
         ON CONFLICT (email) DO UPDATE
           SET name = EXCLUDED.name,
               username = EXCLUDED.username,
               role = 'ORGANIZER',
               phone = COALESCE(EXCLUDED.phone, users.phone),
               email_verified_at = COALESCE(users.email_verified_at, NOW()),
               status = 'ACTIVE',
               updated_at = NOW()
         RETURNING id, name, email`,
        [org.name, org.username, org.email, passwordHash, org.phone],
      )

      const user = userResult.rows[0]

      // 2. Create or update organizer_profiles row
      await client.query(
        `INSERT INTO organizer_profiles (
           user_id, organizer_name, organization_name, slug, bio, website_url, support_email, support_phone, is_verified
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (user_id) DO UPDATE
           SET organizer_name = EXCLUDED.organizer_name,
               organization_name = EXCLUDED.organization_name,
               slug = EXCLUDED.slug,
               bio = EXCLUDED.bio,
               website_url = EXCLUDED.website_url,
               support_email = EXCLUDED.support_email,
               support_phone = EXCLUDED.support_phone,
               is_verified = EXCLUDED.is_verified,
               updated_at = NOW()`,
        [
          user.id,
          org.name,
          org.profile.organizationName,
          org.profile.slug,
          org.profile.bio,
          org.profile.websiteUrl,
          org.profile.supportEmail,
          org.profile.supportPhone,
          org.profile.isVerified,
        ],
      )

      // 3. Assign matching existing events to this organizer
      if (org.eventSlugs.length > 0) {
        const updateResult = await client.query(
          `UPDATE events
           SET organizer_id = $1, updated_at = NOW()
           WHERE slug = ANY($2::text[])`,
          [user.id, org.eventSlugs],
        )
        updatedEvents += updateResult.rowCount
        console.log(
          `Organizer ready: ${user.email} (${user.id}) — assigned ${updateResult.rowCount} event(s)`,
        )
      }
    }

    await client.query('COMMIT')
    console.log(
      `Seeded ${ORGANIZERS.length} organizers + profiles and reassigned ${updatedEvents} existing events.`,
    )
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
    await pool.end()
  }
}

seedOrganizers().catch((error) => {
  console.error('Organizer seeding failed:', error.message)
  process.exitCode = 1
})
