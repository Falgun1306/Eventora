import { pool } from '../../src/config/db.js'

const CATEGORIES = [
  { name: 'Music', slug: 'music', description: 'Live concerts, acoustic nights, and festivals.' },
  { name: 'Technology', slug: 'technology', description: 'Conferences, hackathons, and dev meetups.' },
  { name: 'Business', slug: 'business', description: 'Founder roundtables, networking, and summits.' },
  { name: 'Sports', slug: 'sports', description: 'Marathons, tournaments, and fitness events.' },
  { name: 'Workshops', slug: 'workshops', description: 'Hands-on training sessions and intensives.' },
  { name: 'Comedy', slug: 'comedy', description: 'Stand-up showcases and open mic nights.' },
  { name: 'Arts & Culture', slug: 'arts', description: 'Exhibitions, theatre, and heritage walks.' },
  { name: 'Education', slug: 'education', description: 'Bootcamps, talks, and learning clinics.' },
]

const VENUES = [
  {
    key: 'mahatma-mandir',
    name: 'Mahatma Mandir',
    addressLine: 'Sector 13C, Gandhinagar Highway',
    city: 'Ahmedabad',
    state: 'Gujarat',
    postalCode: '382016',
    capacity: 2000,
  },
  {
    key: 'gift-city-club',
    name: 'GIFT City Club',
    addressLine: 'GIFT One Road',
    city: 'Ahmedabad',
    state: 'Gujarat',
    postalCode: '382355',
    capacity: 300,
  },
  {
    key: 'sabarmati-riverfront',
    name: 'Sabarmati Riverfront',
    addressLine: 'Ashram Road Promenade',
    city: 'Ahmedabad',
    state: 'Gujarat',
    postalCode: '380009',
    capacity: 500,
  },
  {
    key: 'nimhans-convention',
    name: 'NIMHANS Convention Centre',
    addressLine: 'Hosur Road, Lakkasandra',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560029',
    capacity: 1200,
  },
  {
    key: 'indiranagar-studio',
    name: 'Indiranagar Studio',
    addressLine: '100 Feet Road, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560038',
    capacity: 150,
  },
  {
    key: 'koramangala-hub',
    name: 'Koramangala Tech Hub',
    addressLine: '80 Feet Road, 4th Block',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560034',
    capacity: 200,
  },
  {
    key: 'antisocial-mumbai',
    name: 'antiSOCIAL Lower Parel',
    addressLine: 'Mathuradas Mill Compound',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400013',
    capacity: 600,
  },
  {
    key: 'nariman-point',
    name: 'Nariman Point Marine Drive',
    addressLine: 'Marine Drive Promenade',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400021',
    capacity: 3000,
  },
  {
    key: 'bandra-vinyl-cafe',
    name: 'Bandra Vinyl & Coffee House',
    addressLine: 'Chapel Road, Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400050',
    capacity: 120,
  },
  {
    key: 'comedy-clubhouse-pune',
    name: 'The Comedy Clubhouse',
    addressLine: 'Lane 6, Koregaon Park',
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: '411001',
    capacity: 250,
  },
  {
    key: 'balgandharva-pune',
    name: 'Balgandharva Rangmandir',
    addressLine: 'Jangli Maharaj Road, Shivajinagar',
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: '411004',
    capacity: 900,
  },
  {
    key: 'baner-workspace',
    name: 'Baner Engineering Loft',
    addressLine: 'High Street, Baner',
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: '411045',
    capacity: 180,
  },
]

function daysFromNow(days, hourIst = 10, minuteIst = 0) {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() + days)
  // Convert IST (UTC+5:30) wall time to UTC
  date.setUTCHours(hourIst - 5, minuteIst - 30, 0, 0)
  return date
}

function buildEvents() {
  return [
    {
      slug: 'ahmedabad-tech-cloud-summit-2026',
      title: 'Ahmedabad Tech & Cloud Summit 2026',
      categorySlug: 'technology',
      venueKey: 'mahatma-mandir',
      description:
        'A full-day conference covering cloud-native infrastructure, distributed databases, and modern web engineering with speakers from across India.',
      bannerUrl: '/images/event_ahmedabad_tech_conference.jpeg',
      startTime: daysFromNow(14, 9, 0),
      endTime: daysFromNow(14, 18, 0),
      capacity: 800,
      isFeatured: true,
      highlights: [
        '12 technical sessions across 2 tracks',
        'Lunch, filter coffee & networking',
        'GST-compliant invoice on checkout',
        'Session recordings included',
      ],
      tickets: [
        {
          name: 'Regular',
          description: 'Full access to both tracks, lunch & labs',
          pricePaise: 129900,
          total: 500,
          available: 320,
        },
        {
          name: 'Premium',
          description: 'Priority seating, lunch & workshop kit',
          pricePaise: 249900,
          total: 200,
          available: 110,
        },
        {
          name: 'VIP',
          description: 'Speaker dinner & front-row seating',
          pricePaise: 499900,
          total: 100,
          available: 0,
        },
      ],
      schedule: [
        {
          startTime: '09:00',
          endTime: '09:45',
          title: 'Registration & Morning Chai',
          description: 'Badge pickup at Main Foyer, Mahatma Mandir.',
        },
        {
          startTime: '10:00',
          endTime: '11:00',
          title: 'Keynote: Scaling Multi-Region UPI & Ledger Systems',
          description: 'Aarav Patel · Principal Cloud Architect, SkyScale Systems',
        },
        {
          startTime: '11:30',
          endTime: '12:30',
          title: 'Zero-Downtime PostgreSQL Migrations at Scale',
          description: 'Meera Shah · Staff Database Engineer, DataForge India',
        },
        {
          startTime: '14:00',
          endTime: '15:15',
          title: 'Building Resilient Payment Architectures',
          description: 'Rohan Desai · VP of Engineering, FinStack Labs',
        },
      ],
      speakers: [
        {
          name: 'Aarav Patel',
          title: 'Principal Cloud Architect',
          company: 'SkyScale Systems',
          bio: 'Leads Kubernetes and multi-region infrastructure engineering for high-traffic SaaS platforms.',
        },
        {
          name: 'Meera Shah',
          title: 'Staff Database Engineer',
          company: 'DataForge India',
          bio: 'Specializes in PostgreSQL internals, partitioning, and zero-downtime migrations.',
        },
        {
          name: 'Rohan Desai',
          title: 'VP of Engineering',
          company: 'FinStack Labs',
          bio: 'Builds resilient payment systems and mentors engineering teams across Gujarat.',
        },
      ],
    },
    {
      slug: 'react-india-systems-summit-2026',
      title: 'React India Systems Summit 2026',
      categorySlug: 'technology',
      venueKey: 'nimhans-convention',
      description:
        'Deep dives into React 19, server rendering, performance profiling, and scalable frontend design systems in Bengaluru.',
      bannerUrl: '/images/event_bengaluru_ai_cloud_summit.jpeg',
      startTime: daysFromNow(10, 9, 30),
      endTime: daysFromNow(10, 17, 30),
      capacity: 600,
      isFeatured: true,
      highlights: [
        'React 19 & Server Components deep dives',
        'Live performance profiling clinics',
        'Networking lunch & swag kit',
        'Access to all talk slides & repos',
      ],
      tickets: [
        {
          name: 'Regular',
          description: 'Full-day conference pass & lunch',
          pricePaise: 149900,
          total: 400,
          available: 42,
        },
        {
          name: 'VIP',
          description: 'Front-row access & speaker roundtable',
          pricePaise: 349900,
          total: 200,
          available: 18,
        },
      ],
      schedule: [
        {
          startTime: '09:30',
          endTime: '10:15',
          title: 'Check-in & Coffee',
          description: 'Collect your badge and connect with attendees.',
        },
        {
          startTime: '10:15',
          endTime: '11:15',
          title: 'Design Tokens & Accessible React Primitives',
          description: 'Ananya Rao · Staff Frontend Engineer, KiteUI',
        },
        {
          startTime: '11:45',
          endTime: '12:45',
          title: 'React Compiler & Core Web Vitals in Production',
          description: 'Vikram Nair · Performance Lead, FlipScale',
        },
      ],
      speakers: [
        {
          name: 'Ananya Rao',
          title: 'Staff Frontend Engineer',
          company: 'KiteUI',
          bio: 'Core contributor to accessible React component libraries and design token pipelines.',
        },
        {
          name: 'Vikram Nair',
          title: 'Performance Lead',
          company: 'FlipScale',
          bio: 'Focused on Core Web Vitals, bundle optimization, and React Compiler adoption.',
        },
      ],
    },
    {
      slug: 'indie-acoustic-night-lower-parel',
      title: 'Indie Acoustic Night — Lower Parel',
      categorySlug: 'music',
      venueKey: 'antisocial-mumbai',
      description:
        'An intimate live showcase featuring independent singer-songwriters and acoustic ensembles from Mumbai.',
      bannerUrl: '/images/event_mumbai_indie_music_night.jpeg',
      startTime: daysFromNow(18, 19, 0),
      endTime: daysFromNow(18, 22, 30),
      capacity: 350,
      isFeatured: true,
      highlights: [
        '2 live acoustic sets by indie artists',
        'Intimate venue sound & seating',
        'Food & beverage menu available at bar',
      ],
      tickets: [
        {
          name: 'General',
          description: 'Standing / open seating entry pass',
          pricePaise: 89900,
          total: 300,
          available: 14,
        },
        {
          name: 'Front Row',
          description: 'Reserved front-row acoustic seating',
          pricePaise: 149900,
          total: 50,
          available: 5,
        },
      ],
      schedule: [
        {
          startTime: '19:00',
          endTime: '19:30',
          title: 'Doors Open',
          description: 'Seating check-in and pre-show playlist.',
        },
        {
          startTime: '19:30',
          endTime: '20:45',
          title: 'Opening Set: Tara Kulkarni',
          description: 'Stripped-down guitar and original stories.',
        },
        {
          startTime: '21:00',
          endTime: '22:30',
          title: 'Headliner: The Coastline Trio',
          description: 'Acoustic folk & ambient live ensemble.',
        },
      ],
      speakers: [
        {
          name: 'Kabir Sen',
          title: 'Lead Vocalist & Songwriter',
          company: 'The Coastline Trio',
          bio: 'Mumbai-based indie musician blending acoustic folk with warm ambient textures.',
        },
        {
          name: 'Tara Kulkarni',
          title: 'Singer-Songwriter',
          company: 'Independent Artist',
          bio: 'Known for stripped-down guitar sets and storytelling-driven lyrics.',
        },
      ],
    },
    {
      slug: 'koregaon-park-standup-showcase',
      title: 'Koregaon Park Stand-Up Showcase',
      categorySlug: 'comedy',
      venueKey: 'comedy-clubhouse-pune',
      description:
        'A curated evening of stand-up comedy featuring headliners and rising voices from Pune and Mumbai.',
      bannerUrl: '/images/event_pune_stand_up_comedy.jpeg',
      startTime: daysFromNow(12, 20, 30),
      endTime: daysFromNow(12, 22, 30),
      capacity: 200,
      isFeatured: true,
      highlights: [
        '90+ minutes of live stand-up comedy',
        'Curated lineup from Pune & Mumbai',
        '18+ venue seating',
      ],
      tickets: [
        {
          name: 'Standard',
          description: 'General auditorium seating',
          pricePaise: 49900,
          total: 160,
          available: 95,
        },
        {
          name: 'VIP Table',
          description: 'Front-stage table seating with priority entry',
          pricePaise: 99900,
          total: 40,
          available: 20,
        },
      ],
      speakers: [
        {
          name: 'Siddharth Joshi',
          title: 'Headliner Comedian',
          company: 'Pune Comedy Circuit',
          bio: 'Observational comic known for sharp takes on tech life and Indian families.',
        },
        {
          name: 'Neha Bhat',
          title: 'Stand-Up Comic & Host',
          company: 'LaughLane Live',
          bio: 'Regularly hosts sold-out weekend showcases across Pune and Mumbai.',
        },
      ],
    },
    {
      slug: 'marine-drive-sunrise-10k-run',
      title: 'Marine Drive Sunrise 10K Run',
      categorySlug: 'sports',
      venueKey: 'nariman-point',
      description:
        'Timed coastal 10K and 5K run along Marine Drive with hydration stations, finisher medals, and warm-up sessions.',
      bannerUrl: '/images/event_mumbai_city_marathon.jpeg',
      startTime: daysFromNow(22, 6, 0),
      endTime: daysFromNow(22, 9, 30),
      capacity: 1500,
      isFeatured: false,
      tickets: [
        { name: '5K Fun Run', pricePaise: 49900, total: 700, available: 410 },
        { name: '10K Timed Run', pricePaise: 79900, total: 800, available: 380 },
      ],
    },
    {
      slug: 'design-systems-accessibility-lab',
      title: 'Design Systems & Accessibility Lab',
      categorySlug: 'workshops',
      venueKey: 'indiranagar-studio',
      description:
        'Hands-on workshop exploring design tokens, keyboard accessibility, and component API design for product teams.',
      bannerUrl: '/images/event_new_delhi_design_workshop.jpeg',
      startTime: daysFromNow(28, 11, 0),
      endTime: daysFromNow(28, 15, 0),
      capacity: 100,
      isFeatured: false,
      highlights: [
        'Hands-on Figma & Tailwind token lab',
        'WCAG keyboard & screen reader audits',
        'Starter repository & workbook included',
        'Free community refreshments',
      ],
      tickets: [
        {
          name: 'Free RSVP',
          description: 'Complimentary workshop seat — limited spots',
          pricePaise: 0,
          total: 100,
          available: 58,
        },
      ],
      schedule: [
        {
          startTime: '11:00',
          endTime: '12:30',
          title: 'Token Architecture & Component APIs',
          description: 'Priya Menon · Design Systems Lead, CraftFlow',
        },
        {
          startTime: '13:30',
          endTime: '15:00',
          title: 'Live Accessibility Testing Lab',
          description: 'Karan Kapoor · Accessibility Specialist, InclusiveWeb',
        },
      ],
      speakers: [
        {
          name: 'Priya Menon',
          title: 'Design Systems Lead',
          company: 'CraftFlow',
          bio: 'Helps product teams build accessible, scalable UI kits with Figma and Tailwind.',
        },
        {
          name: 'Karan Kapoor',
          title: 'Accessibility Specialist',
          company: 'InclusiveWeb',
          bio: 'Focuses on WCAG compliance, keyboard navigation, and screen reader testing.',
        },
      ],
    },
    {
      slug: 'saas-founders-roundtable-ahmedabad',
      title: 'SaaS Founders Roundtable',
      categorySlug: 'business',
      venueKey: 'gift-city-club',
      description:
        'An invite-style networking and peer-learning evening for B2B SaaS founders, operators, and early-stage investors.',
      bannerUrl: '/images/event_ahmedabad_tech_conference.jpeg',
      startTime: daysFromNow(16, 17, 30),
      endTime: daysFromNow(16, 20, 30),
      capacity: 80,
      isFeatured: false,
      tickets: [
        { name: 'Founder Pass', pricePaise: 99900, total: 80, available: 8 },
      ],
      speakers: [
        {
          name: 'Devansh Mehta',
          title: 'Co-Founder & CEO',
          company: 'MetricPulse',
          bio: 'Scaled a bootstrapped B2B analytics platform from Gujarat to global enterprise teams.',
        },
      ],
    },
    {
      slug: 'pune-classical-fusion-collective',
      title: 'Pune Classical & Fusion Collective',
      categorySlug: 'arts',
      venueKey: 'balgandharva-pune',
      description:
        'An evening uniting Hindustani classical instrumentalists with contemporary fusion percussion and strings.',
      bannerUrl: '/images/event_mumbai_indie_music_night.jpeg',
      startTime: daysFromNow(20, 18, 30),
      endTime: daysFromNow(20, 21, 30),
      capacity: 500,
      isFeatured: false,
      tickets: [
        { name: 'Balcony', pricePaise: 65000, total: 300, available: 190 },
        { name: 'Orchestra', pricePaise: 119900, total: 200, available: 84 },
      ],
    },
    {
      slug: 'postgresql-performance-clinic',
      title: 'PostgreSQL Performance Clinic',
      categorySlug: 'education',
      venueKey: 'koramangala-hub',
      description:
        'Practical clinic covering indexing strategies, EXPLAIN ANALYZE plans, connection pooling, and transaction isolation.',
      bannerUrl: '/images/event_bengaluru_ai_cloud_summit.jpeg',
      startTime: daysFromNow(3, 10, 0),
      endTime: daysFromNow(3, 13, 0),
      capacity: 120,
      isFeatured: false,
      tickets: [
        { name: 'Regular', pricePaise: 59900, total: 120, available: 65 },
      ],
      speakers: [
        {
          name: 'Nikhil Verma',
          title: 'Database Reliability Engineer',
          company: 'QueryCraft',
          bio: 'Specializes in high-throughput Postgres tuning and EXPLAIN plan diagnostics.',
        },
      ],
    },
    {
      slug: 'sabarmati-heritage-photo-walk',
      title: 'Sabarmati Heritage Photo Walk',
      categorySlug: 'arts',
      venueKey: 'sabarmati-riverfront',
      description:
        'Guided morning photography walk capturing historic architecture and sunrise light along the Sabarmati Riverfront.',
      bannerUrl: '/images/event_mumbai_city_marathon.jpeg',
      startTime: daysFromNow(4, 6, 30),
      endTime: daysFromNow(4, 9, 0),
      capacity: 60,
      isFeatured: false,
      tickets: [
        { name: 'Free RSVP', pricePaise: 0, total: 60, available: 27 },
      ],
    },
    {
      slug: 'bandra-vinyl-coffee-listening-session',
      title: 'Bandra Vinyl & Coffee Listening Session',
      categorySlug: 'music',
      venueKey: 'bandra-vinyl-cafe',
      description:
        'Slow Sunday vinyl listening session paired with single-origin pour-over coffee tasting.',
      bannerUrl: '/images/event_mumbai_indie_music_night.jpeg',
      startTime: daysFromNow(4, 16, 0),
      endTime: daysFromNow(4, 19, 0),
      capacity: 50,
      isFeatured: false,
      tickets: [
        { name: 'Entry + Coffee', pricePaise: 35000, total: 50, available: 19 },
      ],
    },
    {
      slug: 'fullstack-typescript-express-workshop',
      title: 'Full-Stack TypeScript & Express.js',
      categorySlug: 'workshops',
      venueKey: 'baner-workspace',
      description:
        'Weekend intensive building end-to-end typed REST APIs, validation layers, and React clients.',
      bannerUrl: '/images/event_new_delhi_design_workshop.jpeg',
      startTime: daysFromNow(11, 10, 0),
      endTime: daysFromNow(11, 17, 0),
      capacity: 60,
      isFeatured: false,
      tickets: [
        { name: 'Workshop Seat', pricePaise: 180000, total: 60, available: 24 },
      ],
    },
    {
      slug: 'product-analytics-with-sql-online',
      title: 'Product Analytics with SQL',
      categorySlug: 'education',
      venueKey: null, // Online event (tests optional venue_id FK)
      description:
        'Live online session covering retention cohorts, funnel queries, and window functions in PostgreSQL.',
      bannerUrl: '/images/hero_india_event_audience.jpeg',
      startTime: daysFromNow(7, 11, 0),
      endTime: daysFromNow(7, 13, 0),
      capacity: 500,
      isFeatured: false,
      highlights: [
        'Live Q&A with senior analysts',
        'Downloadable SQL practice dataset',
        'Recording sent to all registrants',
      ],
      tickets: [
        {
          name: 'Online Access',
          description: 'Live stream link, Q&A access & SQL workbook',
          pricePaise: 0,
          total: 500,
          available: 342,
        },
      ],
      schedule: [
        {
          startTime: '11:00',
          endTime: '11:50',
          title: 'Retention Cohorts & Funnel Queries',
          description: 'Aditi Iyer · Senior Product Analyst, GrowthLens',
        },
        {
          startTime: '12:00',
          endTime: '13:00',
          title: 'Window Functions & Live SQL Clinic',
          description: 'Harshil Gandhi · Analytics Engineer, DataCraft Studio',
        },
      ],
      speakers: [
        {
          name: 'Aditi Iyer',
          title: 'Senior Product Analyst',
          company: 'GrowthLens',
          bio: 'Teaches practical cohort, funnel, and retention SQL for product managers and analysts.',
        },
        {
          name: 'Harshil Gandhi',
          title: 'Analytics Engineer',
          company: 'DataCraft Studio',
          bio: 'Builds reliable event tracking pipelines and self-serve PostgreSQL reporting models.',
        },
      ],
    },
  ]
}

async function findOrganizerId(client) {
  const result = await client.query(
    `SELECT id, email, role
     FROM users
     WHERE status = 'ACTIVE' AND role IN ('ORGANIZER', 'ADMIN')
     ORDER BY CASE WHEN role = 'ORGANIZER' THEN 0 ELSE 1 END, created_at ASC
     LIMIT 1`,
  )
  if (result.rowCount === 0) {
    throw new Error(
      'No active ORGANIZER or ADMIN user found. Create one (e.g. npm run seed:admin) before seeding events.',
    )
  }
  return result.rows[0]
}

async function seedEvents() {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const organizer = await findOrganizerId(client)

    // 1. Seed categories (idempotent on slug)
    const categoryIdBySlug = new Map()
    for (const category of CATEGORIES) {
      const result = await client.query(
        `INSERT INTO categories (name, slug, description)
         VALUES ($1, $2, $3)
         ON CONFLICT (slug) DO UPDATE
           SET name = EXCLUDED.name,
               description = EXCLUDED.description,
               updated_at = NOW()
         RETURNING id, slug`,
        [category.name, category.slug, category.description],
      )
      categoryIdBySlug.set(result.rows[0].slug, result.rows[0].id)
    }

    // 2. Seed venues (idempotent on name + city lookup)
    const venueIdByKey = new Map()
    for (const venue of VENUES) {
      const existing = await client.query(
        `SELECT id FROM venues WHERE name = $1 AND city = $2 LIMIT 1`,
        [venue.name, venue.city],
      )
      if (existing.rowCount > 0) {
        venueIdByKey.set(venue.key, existing.rows[0].id)
        continue
      }
      const inserted = await client.query(
        `INSERT INTO venues (name, address_line, city, state, country, postal_code, capacity)
         VALUES ($1, $2, $3, $4, 'India', $5, $6)
         RETURNING id`,
        [venue.name, venue.addressLine, venue.city, venue.state, venue.postalCode, venue.capacity],
      )
      venueIdByKey.set(venue.key, inserted.rows[0].id)
    }

    // 3. Seed published events & ticket types (idempotent on event slug & ticket name)
    const events = buildEvents()
    let ticketCount = 0
    let speakerCount = 0
    let scheduleCount = 0

    for (const event of events) {
      const categoryId = categoryIdBySlug.get(event.categorySlug)
      const venueId = event.venueKey ? venueIdByKey.get(event.venueKey) : null
      const saleStart = new Date()
      const saleEnd = new Date(event.startTime.getTime() - 60 * 60 * 1000)

      const eventResult = await client.query(
        `INSERT INTO events (
           organizer_id, category_id, venue_id, title, slug, description, highlights,
           banner_url, start_time, end_time, timezone, capacity, status, is_featured
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'Asia/Kolkata', $11, 'PUBLISHED', $12)
         ON CONFLICT (slug) DO UPDATE
           SET category_id = EXCLUDED.category_id,
               venue_id = EXCLUDED.venue_id,
               title = EXCLUDED.title,
               description = EXCLUDED.description,
               highlights = EXCLUDED.highlights,
               banner_url = EXCLUDED.banner_url,
               start_time = EXCLUDED.start_time,
               end_time = EXCLUDED.end_time,
               capacity = EXCLUDED.capacity,
               status = EXCLUDED.status,
               is_featured = EXCLUDED.is_featured,
               updated_at = NOW()
         RETURNING id`,
        [
          organizer.id,
          categoryId,
          venueId,
          event.title,
          event.slug,
          event.description,
          event.highlights || [],
          event.bannerUrl,
          event.startTime,
          event.endTime,
          event.capacity,
          event.isFeatured,
        ],
      )

      const eventId = eventResult.rows[0].id
      for (const ticket of event.tickets) {
        await client.query(
          `INSERT INTO ticket_types (
             event_id, name, description, price_paise, total_quantity, available_quantity, sale_start, sale_end
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (event_id, name) DO UPDATE
             SET description = EXCLUDED.description,
                 price_paise = EXCLUDED.price_paise,
                 total_quantity = EXCLUDED.total_quantity,
                 available_quantity = EXCLUDED.available_quantity,
                 sale_start = EXCLUDED.sale_start,
                 sale_end = EXCLUDED.sale_end`,
          [
            eventId,
            ticket.name,
            ticket.description || null,
            ticket.pricePaise,
            ticket.total,
            ticket.available,
            saleStart,
            saleEnd,
          ],
        )
        ticketCount += 1
      }

      const speakers = event.speakers || []
      for (let i = 0; i < speakers.length; i += 1) {
        const speaker = speakers[i]
        await client.query(
          `INSERT INTO event_speakers (
             event_id, name, title, company, bio, avatar_url, sort_order
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (event_id, name) DO UPDATE
             SET title = EXCLUDED.title,
                 company = EXCLUDED.company,
                 bio = EXCLUDED.bio,
                 avatar_url = EXCLUDED.avatar_url,
                 sort_order = EXCLUDED.sort_order,
                 updated_at = NOW()`,
          [
            eventId,
            speaker.name,
            speaker.title || null,
            speaker.company || null,
            speaker.bio || null,
            speaker.avatarUrl || null,
            i,
          ],
        )
        speakerCount += 1
      }

      const schedule = event.schedule || []
      await client.query(`DELETE FROM event_schedule_items WHERE event_id = $1`, [eventId])
      for (let i = 0; i < schedule.length; i += 1) {
        const item = schedule[i]
        await client.query(
          `INSERT INTO event_schedule_items (
             event_id, start_time, end_time, title, description, sort_order
           )
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [eventId, item.startTime, item.endTime, item.title, item.description || null, i],
        )
        scheduleCount += 1
      }
    }

    await client.query('COMMIT')
    console.log(
      `Seeded ${CATEGORIES.length} categories, ${VENUES.length} venues, ${events.length} events (organizer: ${organizer.email}), ${ticketCount} ticket types, ${speakerCount} speakers, and ${scheduleCount} schedule items.`,
    )
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
    await pool.end()
  }
}

seedEvents().catch((error) => {
  console.error('Event seeding failed:', error.message)
  process.exitCode = 1
})
