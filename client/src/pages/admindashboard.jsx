import { useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  ArrowLeft,
  Bell,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ExternalLink,
  GitFork,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Minus,
  MoreHorizontal,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth.jsx'

/* -------------------------------------------------------------------------- */
/*  Aurora Free v1.0.0 — Theme Tokens & Static Demo Data                      */
/* -------------------------------------------------------------------------- */

const ANALYTIC_KPIS = [
  {
    title: 'Total Visitors',
    value: '5,921,649',
    icon: UserCheck,
    bg: 'bg-[#EAF3FD]',
    color: 'text-[#3385F0]',
    prefix: 'See in-depth',
    linkText: 'Traffic sources',
  },
  {
    title: 'Bounce Rate',
    value: '62.11%',
    icon: TrendingDown,
    bg: 'bg-[#FEEFE1]',
    color: 'text-[#F68D2A]',
    prefix: 'See page-wise',
    linkText: 'Performance',
  },
  {
    title: 'Conversion',
    value: '21.91%',
    icon: CreditCard,
    bg: 'bg-[#E6F5F0]',
    color: 'text-[#099F69]',
    prefix: "See last week's",
    linkText: 'Top Products',
  },
  {
    title: 'Active Referrals',
    value: '470',
    icon: GitFork,
    bg: 'bg-[#E0F3FA]',
    color: 'text-[#0DA6D6]',
    prefix: 'See all inbound',
    linkText: 'Referral links',
  },
]

const ENGAGEMENT_TABS = [
  { key: 'newUser', title: 'New Users', value: '275K' },
  { key: 'avgSession', title: 'Avg. Session', value: '3m 12s' },
  { key: 'subscribers', title: 'Subscribers', value: '3.72 M' },
  { key: 'pageViews', title: 'Page View', value: '523K' },
]

const ENGAGEMENT_DATA = {
  newUser: {
    actual: [
      48458, 59261, 53556, 68184, 34439, 45729, 30668, 33356, 58359, 46298, 40294, 55000, 50854,
      49839, 53560, 39428, 51885, 45606, 67112, 47288,
    ],
    projected: [
      60011, 76108, 62186, 76185, 55675, 55579, 41574, 70346, 30044, 41786, 30712, 63402, 45871,
      62857, 48390, 48801, 53452, 76411, 55450, 32191,
    ],
  },
  avgSession: {
    actual: [5, 4, 5, 4, 4, 4, 6, 3, 3, 3, 4, 3, 4, 5, 4, 3, 3, 3, 4, 2],
    projected: [5, 3, 6, 2, 3, 3, 3, 6, 3, 4, 4, 7, 6, 4, 6, 6, 5, 4, 2, 2],
  },
  subscribers: {
    actual: [
      673376, 1393866, 514229, 540505, 552731, 935344, 1009759, 1430342, 925869, 838345, 559880,
      1430771, 1082764, 1012778, 1230272, 1022238, 1308372, 1103138, 1109148, 834265,
    ],
    projected: [
      1382780, 744987, 955123, 630721, 552345, 1041834, 510343, 917766, 824350, 1427699, 692779,
      1011717, 832913, 1191009, 1067323, 1192070, 515341, 564620, 1471685, 692878,
    ],
  },
  pageViews: {
    actual: [
      130768, 229964, 247511, 275619, 220999, 251273, 285853, 239383, 257941, 145971, 154547,
      134104, 150520, 280825, 253793, 275212, 187087, 254150, 152188, 185579,
    ],
    projected: [
      120553, 227355, 181531, 235976, 247717, 299365, 214921, 267551, 121081, 118930, 272410,
      200217, 289031, 280382, 113487, 286664, 196646, 216526, 253414, 193437,
    ],
  },
}

const TOP_CAMPAIGNS_BY_PERIOD = {
  'this-week': [
    { campaign: 'Search', users: 112000 },
    { campaign: 'Direct', users: 82000 },
    { campaign: 'Referral', users: 58000 },
    { campaign: 'Unassigned', users: 42000 },
    { campaign: 'Social', users: 30000 },
    { campaign: 'Newsletter', users: 16000 },
  ],
  'last-week': [
    { campaign: 'Search', users: 98000 },
    { campaign: 'Direct', users: 74000 },
    { campaign: 'Referral', users: 51000 },
    { campaign: 'Unassigned', users: 39000 },
    { campaign: 'Social', users: 34000 },
    { campaign: 'Newsletter', users: 19000 },
  ],
  'this-month': [
    { campaign: 'Search', users: 420000 },
    { campaign: 'Direct', users: 315000 },
    { campaign: 'Referral', users: 210000 },
    { campaign: 'Unassigned', users: 168000 },
    { campaign: 'Social', users: 124000 },
    { campaign: 'Newsletter', users: 78000 },
  ],
}

const USERS_BY_COUNTRY_BASE = [
  { id: 1, country: 'Nepal', code: 'NP', totalUsers: 84694, newUsers: 9536, engagedSessions: 19536, growthRate: 2.9 },
  { id: 2, country: 'India', code: 'IN', totalUsers: 30612, newUsers: 7700, engagedSessions: 2900, growthRate: -4.31 },
  { id: 3, country: 'Australia', code: 'AU', totalUsers: 22112, newUsers: 2778, engagedSessions: 21778, growthRate: 0.05 },
  { id: 4, country: 'USA', code: 'US', totalUsers: 9928, newUsers: 2272, engagedSessions: 29272, growthRate: 11.31 },
  { id: 5, country: 'Egypt', code: 'EG', totalUsers: 9025, newUsers: 1374, engagedSessions: 10374, growthRate: 3.77 },
  { id: 6, country: 'France', code: 'FR', totalUsers: 5357, newUsers: 3374, engagedSessions: 3374, growthRate: -1.94 },
  { id: 7, country: 'Bangladesh', code: 'BD', totalUsers: 5271, newUsers: 1901, engagedSessions: 16901, growthRate: 2.01 },
]

const PERIOD_MULTIPLIERS = {
  weekly: 1,
  monthly: 3.8,
  yearly: 42.5,
}

const AURORA_USERS = [
  { id: 0, name: 'Yaga Masamichi', email: 'yaga.masamichi@gmail.com', status: 'online', role: 'Admin', department: 'Engineering', phone: '+1 202-555-0180', location: 'New York, USA', createdAt: '2022-01-14' },
  { id: 1, name: 'Manami Suda', email: 'manami.suda@gmail.com', status: 'online', role: 'User', department: 'Design', phone: '+44 20 7946 2233', location: 'London, UK', createdAt: '2023-02-07' },
  { id: 2, name: 'Okkotsu Yuta', email: 'okkotsu.yuta@gmail.com', status: 'offline', role: 'User', department: 'Support', phone: '+81 80-6543-8899', location: 'Kyoto, Japan', createdAt: '2023-06-21' },
  { id: 3, name: 'Kugisaki Nobara', email: 'kugisaki.nobara@gmail.com', status: 'online', role: 'Organizer', department: 'Marketing', phone: '+61 2 9374 4000', location: 'Sydney, Australia', createdAt: '2023-11-03' },
  { id: 4, name: 'Nanami Kento', email: 'nanami.kento@gmail.com', status: 'offline', role: 'Admin', department: 'Finance', phone: '+1 303-555-0134', location: 'Denver, USA', createdAt: '2021-08-30' },
  { id: 5, name: 'Fushiguro Megumi', email: 'fushiguro.megumi@gmail.com', status: 'online', role: 'User', department: 'Engineering', phone: '+49 30 901820', location: 'Berlin, Germany', createdAt: '2022-05-19' },
  { id: 6, name: 'Nitta Akari', email: 'nitta.akari@gmail.com', status: 'away', role: 'Organizer', department: 'Design', phone: '+33 1 4020 5000', location: 'Paris, France', createdAt: '2023-03-12' },
  { id: 7, name: 'Inumaki Toge', email: 'inumaki.toge@gmail.com', status: 'online', role: 'User', department: 'Support', phone: '+82 10-7788-5566', location: 'Seoul, South Korea', createdAt: '2023-07-28' },
  { id: 8, name: 'Todo Aoi', email: 'todo.aoi@gmail.com', status: 'offline', role: 'Organizer', department: 'Marketing', phone: '+34 91 123 4567', location: 'Madrid, Spain', createdAt: '2022-09-02' },
  { id: 9, name: 'Iori Utahime', email: 'iori.utahime@gmail.com', status: 'online', role: 'Admin', department: 'Human Resources', phone: '+65 8123 4567', location: 'Singapore', createdAt: '2021-04-11' },
  { id: 10, name: 'Tsukumo Yuki', email: 'tsukumo.yuki@gmail.com', status: 'away', role: 'User', department: 'Engineering', phone: '+46 8 123 456', location: 'Stockholm, Sweden', createdAt: '2022-12-06' },
  { id: 11, name: 'Sakurai Haruto', email: 'sakurai.haruto@gmail.com', status: 'online', role: 'User', department: 'Support', phone: '+55 11 91234-5678', location: 'São Paulo, Brazil', createdAt: '2023-10-08' },
]

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'organizers', label: 'Organizers', icon: UserCog },
  { id: 'account', label: 'Account', icon: ShieldCheck },
  { id: 'settings', label: 'Settings', icon: Settings },
]

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function formatCompact(value, activeTab) {
  if (activeTab === 'avgSession') {
    const mins = Math.floor(value)
    return `${mins}m`
  }
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${Math.round(value / 1_000)}K`
  return String(value)
}

function formatTooltipVal(value, activeTab) {
  if (activeTab === 'avgSession') {
    const mins = Math.floor(value)
    const secs = Math.round((value - mins) * 60)
    return `${mins}m ${secs}s`
  }
  return value.toLocaleString()
}

function getPastDateLabels(count) {
  const labels = []
  const today = new Date()
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    labels.push(d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' }))
  }
  return labels
}

function getInitials(name = 'A') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

/* -------------------------------------------------------------------------- */
/*  Aurora Brand Logo                                                         */
/* -------------------------------------------------------------------------- */

function AuroraLogo() {
  return (
    <Link
      to="/"
      className="flex shrink-0 items-center gap-2 text-primary-text transition-opacity hover:opacity-90"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-on-primary">
        <Ticket className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="text-lg font-bold tracking-tight">Eventora</span>
    </Link>
  )
}

/* -------------------------------------------------------------------------- */
/*  Aurora Analytics Charts (Zero-dependency SVG)                             */
/* -------------------------------------------------------------------------- */

function EngagementLineChart({ data, activeTab, showActual, showProjected }) {
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const dateLabels = useMemo(() => getPastDateLabels(data.actual.length), [data.actual.length])

  const width = 680
  const height = 260
  const padLeft = 46
  const padRight = 10
  const padTop = 12
  const padBottom = 14

  const visibleValues = [
    ...(showActual ? data.actual : []),
    ...(showProjected ? data.projected : []),
  ]
  const rawMax = visibleValues.length ? Math.max(...visibleValues) : 100
  const maxVal = Math.ceil(rawMax * 1.1) || 100
  const minVal = 0
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxVal * t))

  const chartW = width - padLeft - padRight
  const chartH = height - padTop - padBottom

  const toX = (i) => padLeft + (i / Math.max(data.actual.length - 1, 1)) * chartW
  const toY = (v) => padTop + chartH - ((v - minVal) / Math.max(maxVal - minVal, 1)) * chartH

  const actualCoords = data.actual.map((v, i) => ({ x: toX(i), y: toY(v), v }))
  const projectedCoords = data.projected.map((v, i) => ({ x: toX(i), y: toY(v), v }))

  const actualLine = actualCoords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const projectedLine = projectedCoords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const actualArea = `${actualLine} L ${toX(data.actual.length - 1)} ${padTop + chartH} L ${padLeft} ${padTop + chartH} Z`

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[240px] w-full overflow-visible sm:h-[280px]"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {ticks.map((tick) => {
          const y = toY(tick)
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#EBF2F5"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fill="#9CAEB8"
                fontSize="11"
                fontWeight="700"
              >
                {formatCompact(tick, activeTab)}
              </text>
            </g>
          )
        })}

        {showActual && (
          <>
            <path d={actualArea} fill="rgba(51, 133, 240, 0.08)" />
            <path
              d={actualLine}
              fill="none"
              stroke="#7DB1F5"
              strokeWidth="2.25"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </>
        )}

        {showProjected && (
          <path
            d={projectedLine}
            fill="none"
            stroke="#8ED3BA"
            strokeWidth="1.75"
            strokeDasharray="5 5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {hoveredIdx !== null && (
          <g>
            <line
              x1={toX(hoveredIdx)}
              x2={toX(hoveredIdx)}
              y1={padTop}
              y2={padTop + chartH}
              stroke="#DBE6EB"
              strokeWidth="1"
            />
            {showActual && (
              <circle
                cx={actualCoords[hoveredIdx].x}
                cy={actualCoords[hoveredIdx].y}
                r="4.5"
                fill="#3385F0"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            )}
            {showProjected && (
              <circle
                cx={projectedCoords[hoveredIdx].x}
                cy={projectedCoords[hoveredIdx].y}
                r="4"
                fill="#099F69"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            )}
          </g>
        )}

        {data.actual.map((_, i) => {
          const segW = chartW / Math.max(data.actual.length - 1, 1)
          return (
            <rect
              key={i}
              x={toX(i) - segW / 2}
              y={padTop}
              width={segW}
              height={chartH}
              fill="transparent"
              onMouseEnter={() => setHoveredIdx(i)}
            />
          )
        })}
      </svg>

      {hoveredIdx !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 min-w-[155px] rounded-xl border border-[#DBE6EB] bg-white px-3 py-2 shadow-lg"
          style={{
            left: hoveredIdx > data.actual.length / 2 ? 'auto' : '56px',
            right: hoveredIdx > data.actual.length / 2 ? '12px' : 'auto',
          }}
        >
          <p className="mb-1.5 text-[11px] font-semibold text-[#77878F]">
            {dateLabels[hoveredIdx]}
          </p>
          {showActual && (
            <div className="flex items-center justify-between gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-[#4D595E]">
                <span className="h-2 w-2 rounded-full bg-[#7DB1F5]" />
                Actual
              </span>
              <span className="font-semibold text-[#111417]">
                {formatTooltipVal(data.actual[hoveredIdx], activeTab)}
              </span>
            </div>
          )}
          {showProjected && (
            <div className="mt-1 flex items-center justify-between gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-[#4D595E]">
                <span className="h-2 w-2 rounded-full bg-[#8ED3BA]" />
                Projected
              </span>
              <span className="font-semibold text-[#111417]">
                {formatTooltipVal(data.projected[hoveredIdx], activeTab)}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function TopCampaignsBarChart({ data }) {
  const [hovered, setHovered] = useState(null)
  const maxVal = Math.max(...data.map((d) => d.users), 1)
  const niceMax = Math.ceil(maxVal / 20000) * 20000
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(niceMax * t))

  return (
    <div className="relative flex h-[280px] flex-col justify-end pt-4">
      <div className="relative flex flex-1 items-end gap-3 pl-10 pr-2 pb-1">
        {/* Y-axis grid */}
        <div className="pointer-events-none absolute inset-x-0 top-0 bottom-1 flex flex-col justify-between pl-10">
          {ticks
            .slice()
            .reverse()
            .map((tick) => (
              <div key={tick} className="relative flex items-center">
                <span className="absolute -left-10 w-8 text-right text-[11px] text-[#77878F]">
                  {tick === 0 ? '0k' : `${Math.round(tick / 1000)}k`}
                </span>
                <div className="h-px w-full bg-[#EBF2F5]" />
              </div>
            ))}
        </div>

        {data.map((item) => {
          const pct = (item.users / niceMax) * 100
          const isHovered = hovered?.campaign === item.campaign
          return (
            <div
              key={item.campaign}
              className="group relative z-10 flex h-full flex-1 flex-col items-center justify-end"
              onMouseEnter={() => setHovered(item)}
              onMouseLeave={() => setHovered(null)}
            >
              {isHovered && (
                <div className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-lg bg-[#111417] px-2.5 py-1 text-[11px] font-medium text-white shadow-md">
                  {item.campaign}: {item.users.toLocaleString()}
                </div>
              )}
              <div
                className={`w-full max-w-[40px] rounded-t-lg transition-all duration-200 ${
                  isHovered ? 'bg-[#3385F0]' : 'bg-[#A1C7F8]'
                }`}
                style={{ height: `${Math.max(pct, 4)}%` }}
              />
            </div>
          )
        })}
      </div>

      <div className="mt-2 flex gap-3 border-t border-[#EBF2F5] pl-10 pr-2 pt-2.5">
        {data.map((item) => (
          <div
            key={item.campaign}
            className="flex-1 truncate text-center text-[11px] font-medium text-[#4D595E]"
            title={item.campaign}
          >
            {item.campaign}
          </div>
        ))}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Sub-views inside AdminDashboard                                           */
/* -------------------------------------------------------------------------- */

function GrowthBadge({ rate }) {
  if (rate < 0) {
    return (
      <span className="inline-flex min-w-[78px] items-center justify-end gap-1 rounded-full bg-[#F9E2E6] px-2 py-0.5 text-xs font-semibold text-[#D02241]">
        {rate.toFixed(2)}%
        <TrendingDown className="h-3 w-3" />
      </span>
    )
  }
  if (rate <= 0.09) {
    return (
      <span className="inline-flex min-w-[78px] items-center justify-end gap-1 rounded-full bg-[#EBF2F5] px-2 py-0.5 text-xs font-semibold text-[#4D595E]">
        {rate.toFixed(2)}%
        <Minus className="h-3 w-3" />
      </span>
    )
  }
  return (
    <span className="inline-flex min-w-[78px] items-center justify-end gap-1 rounded-full bg-[#E6F5F0] px-2 py-0.5 text-xs font-semibold text-[#099F69]">
      {rate.toFixed(2)}%
      <TrendingUp className="h-3 w-3" />
    </span>
  )
}

function DashboardOverview() {
  const [tabIndex, setTabIndex] = useState(0)
  const [showActual, setShowActual] = useState(true)
  const [showProjected, setShowProjected] = useState(true)
  const [campaignPeriod, setCampaignPeriod] = useState('this-week')
  const [countryPeriod, setCountryPeriod] = useState('weekly')

  const currentTab = ENGAGEMENT_TABS[tabIndex]
  const currentChartData = ENGAGEMENT_DATA[currentTab.key]
  const campaignsData = TOP_CAMPAIGNS_BY_PERIOD[campaignPeriod]

  const countryRows = useMemo(() => {
    const mult = PERIOD_MULTIPLIERS[countryPeriod]
    return USERS_BY_COUNTRY_BASE.map((row) => ({
      ...row,
      totalUsers: Math.round(row.totalUsers * mult),
      newUsers: Math.round(row.newUsers * mult),
      engagedSessions: Math.round(row.engagedSessions * mult),
    }))
  }, [countryPeriod])

  const summary = useMemo(() => {
    const totals = countryRows.reduce(
      (acc, curr) => ({
        totalUsers: acc.totalUsers + curr.totalUsers,
        newUsers: acc.newUsers + curr.newUsers,
        engagedSessions: acc.engagedSessions + curr.engagedSessions,
        weightedGrowth: acc.weightedGrowth + curr.growthRate * curr.totalUsers,
      }),
      { totalUsers: 0, newUsers: 0, engagedSessions: 0, weightedGrowth: 0 },
    )
    return {
      ...totals,
      avgGrowth: totals.totalUsers ? totals.weightedGrowth / totals.totalUsers : 0,
    }
  }, [countryRows])

  return (
    <div className="space-y-0 overflow-hidden rounded-2xl border border-[#DBE6EB] bg-white shadow-xs">
      {/* Row 1: 2x2 KPI grid + User Engagement Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12">
        <div className="grid grid-cols-2 border-b border-[#EBF2F5] md:grid-cols-4 xl:col-span-5 xl:grid-cols-2 xl:border-r">
          {ANALYTIC_KPIS.map((kpi, idx) => {
            const Icon = kpi.icon
            const borderRight = idx % 2 === 0 ? 'border-r border-[#EBF2F5]' : 'xl:border-r-0 md:border-r md:border-[#EBF2F5]'
            const borderBottom = idx < 2 ? 'border-b border-[#EBF2F5] md:border-b-0 xl:border-b' : ''
            return (
              <div
                key={kpi.title}
                className={`flex flex-col justify-between p-5 lg:p-6 ${borderRight} ${borderBottom}`}
              >
                <p className="mb-4 text-sm font-bold text-[#77878F]">{kpi.title}</p>
                <div
                  className={`mb-2.5 flex h-12 w-12 items-center justify-center rounded-xl ${kpi.bg}`}
                >
                  <Icon className={`h-6 w-6 ${kpi.color}`} />
                </div>
                <p className="mb-4 text-[26px] font-medium leading-tight tracking-tight text-[#111417]">
                  {kpi.value}
                </p>
                <p className="flex flex-wrap gap-1 text-xs font-medium text-[#77878F]">
                  <span>{kpi.prefix}</span>
                  <button
                    type="button"
                    className="font-semibold text-[#3385F0] hover:underline"
                  >
                    {kpi.linkText}
                  </button>
                </p>
              </div>
            )
          })}
        </div>

        <div className="flex flex-col border-b border-[#EBF2F5] p-5 lg:p-7 xl:col-span-7">
          {/* Tabs */}
          <div className="flex gap-6 overflow-x-auto border-b border-[#EBF2F5]">
            {ENGAGEMENT_TABS.map((tab, idx) => {
              const active = idx === tabIndex
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTabIndex(idx)}
                  className={`shrink-0 border-b-2 pb-3 text-left transition-colors ${
                    active ? 'border-[#3385F0]' : 'border-transparent hover:border-[#DBE6EB]'
                  }`}
                >
                  <p className="text-xs font-bold text-[#77878F]">{tab.title}</p>
                  <p
                    className={`mt-1 text-xl font-medium ${
                      active ? 'text-[#111417]' : 'text-[#77878F]'
                    }`}
                  >
                    {tab.value}
                  </p>
                </button>
              )
            })}
          </div>

          {/* Legends */}
          <div className="my-5 flex flex-wrap items-center gap-6 md:ml-auto">
            <button
              type="button"
              onClick={() => setShowActual((prev) => !prev)}
              className={`flex items-center gap-2 text-xs font-bold text-[#77878F] transition-opacity ${
                showActual ? 'opacity-100' : 'opacity-45'
              }`}
            >
              <span className="h-1 w-4.5 rounded-full bg-[#7DB1F5]" />
              Actual Value
            </button>
            <button
              type="button"
              onClick={() => setShowProjected((prev) => !prev)}
              className={`flex items-center gap-2 text-xs font-bold text-[#77878F] transition-opacity ${
                showProjected ? 'opacity-100' : 'opacity-45'
              }`}
            >
              <span className="flex gap-0.5">
                <span className="h-1 w-2 rounded-full bg-[#8ED3BA]" />
                <span className="h-1 w-2 rounded-full bg-[#8ED3BA]" />
              </span>
              Projected Value
            </button>
          </div>

          <EngagementLineChart
            data={currentChartData}
            activeTab={currentTab.key}
            showActual={showActual}
            showProjected={showProjected}
          />
        </div>
      </div>

      {/* Row 2: Top Campaigns + Users by Country */}
      <div className="grid grid-cols-1 xl:grid-cols-12">
        <div className="flex flex-col border-b border-[#EBF2F5] p-5 lg:p-7 xl:col-span-5 xl:border-r">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#111417]">Top Campaigns</h2>
              <p className="mt-0.5 text-sm text-[#77878F]">Users across different sources</p>
            </div>
            <select
              value={campaignPeriod}
              onChange={(e) => setCampaignPeriod(e.target.value)}
              className="rounded-lg border border-[#DBE6EB] bg-[#F7FAFC] px-3 py-1.5 text-xs font-semibold text-[#262D30] outline-none focus:border-[#3385F0]"
            >
              <option value="this-week">This Week</option>
              <option value="last-week">Last Week</option>
              <option value="this-month">This Month</option>
            </select>
          </div>

          <div className="flex-1">
            <TopCampaignsBarChart data={campaignsData} />
          </div>

          <div className="mt-6 flex items-center justify-between">
            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3385F0] hover:underline"
            >
              All Countries
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3385F0] hover:underline"
            >
              See Report
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col border-b border-[#EBF2F5] p-5 lg:p-7 xl:col-span-7">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#111417]">Users by Country</h2>
              <p className="mt-0.5 text-sm text-[#77878F]">Detail information of users</p>
            </div>

            <div className="inline-flex self-start rounded-lg border border-[#DBE6EB] bg-[#F7FAFC] p-0.5">
              {['weekly', 'monthly', 'yearly'].map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setCountryPeriod(period)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    countryPeriod === period
                      ? 'bg-white text-[#3385F0] shadow-xs'
                      : 'text-[#4D595E] hover:text-[#111417]'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EBF2F5] bg-[#F7FAFC] text-xs font-semibold text-[#4D595E]">
                  <th className="py-2.5 pl-4 pr-2">#</th>
                  <th className="px-3 py-2.5">Country</th>
                  <th className="px-3 py-2.5 text-right">Total User</th>
                  <th className="px-3 py-2.5 text-right">vs. Last week</th>
                  <th className="px-3 py-2.5 text-right">New User</th>
                  <th className="px-3 py-2.5 text-right">Engaged Sessions</th>
                  <th className="py-2.5 pl-2 pr-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBF2F5] text-sm">
                <tr className="bg-[#F7FAFC]/60 font-medium text-[#262D30]">
                  <td className="py-3 pl-4 pr-2" />
                  <td className="px-3 py-3 text-xs font-bold uppercase tracking-wide text-[#77878F]">
                    Total
                  </td>
                  <td className="px-3 py-3 text-right">{summary.totalUsers.toLocaleString()}</td>
                  <td className="px-3 py-3 text-right">
                    <GrowthBadge rate={summary.avgGrowth} />
                  </td>
                  <td className="px-3 py-3 text-right">{summary.newUsers.toLocaleString()}</td>
                  <td className="px-3 py-3 text-right">
                    {summary.engagedSessions.toLocaleString()}
                  </td>
                  <td className="py-3 pl-2 pr-3" />
                </tr>

                {countryRows.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-[#F7FAFC]">
                    <td className="py-3 pl-4 pr-2 text-xs text-[#77878F]">{row.id}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-6 w-8 items-center justify-center rounded bg-[#EAF3FD] text-[10px] font-bold text-[#245DA8]">
                          {row.code}
                        </span>
                        <span className="text-[#111417]">{row.country}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right font-medium text-[#111417]">
                      {row.totalUsers.toLocaleString()}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <GrowthBadge rate={row.growthRate} />
                    </td>
                    <td className="px-3 py-3 text-right font-medium text-[#111417]">
                      {row.newUsers.toLocaleString()}
                    </td>
                    <td className="px-3 py-3 text-right font-medium text-[#111417]">
                      {row.engagedSessions.toLocaleString()}
                    </td>
                    <td className="py-3 pl-2 pr-3 text-right">
                      <button
                        type="button"
                        aria-label="Row actions"
                        className="rounded-lg p-1 text-[#77878F] hover:bg-[#EBF2F5] hover:text-[#111417]"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-[#77878F]">
            <span>Showing 1–{countryRows.length} of {countryRows.length} countries</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled
                className="rounded-lg border border-[#DBE6EB] p-1.5 opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="rounded-lg bg-[#EAF3FD] px-2.5 py-1 font-semibold text-[#3385F0]">
                1
              </span>
              <button
                type="button"
                disabled
                className="rounded-lg border border-[#DBE6EB] p-1.5 opacity-40"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Aurora Pro CTA Banner */}
      <div
        className="relative overflow-hidden px-6 py-10 text-center"
        style={{
          background:
            'radial-gradient(circle at 15% 50%, rgba(51,133,240,0.12), transparent 45%), radial-gradient(circle at 85% 35%, rgba(32,222,153,0.14), transparent 45%), #F7FAFC',
        }}
      >
        <h3 className="text-2xl font-semibold tracking-tight text-[#111417] sm:text-3xl">
          Aurora Admin Console Ready
        </h3>
        <p className="mt-1.5 text-sm text-[#4D595E]">
          Preview UI powered by static sample metrics — connect your{' '}
          <span className="font-semibold text-[#066F49]">/api/admin</span> endpoints when ready.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-[#1B2124] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#111417]"
          >
            Back to Eventora
          </Link>
          <Link
            to="/events"
            className="inline-flex items-center gap-2 rounded-lg bg-[#EBF2F5] px-5 py-2.5 text-sm font-semibold text-[#1B2124] transition-colors hover:bg-[#DBE6EB]"
          >
            Browse Events
          </Link>
        </div>
      </div>
    </div>
  )
}

function UsersDirectoryView({ filterRole }) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return AURORA_USERS.filter((u) => {
      if (filterRole && u.role.toLowerCase() !== filterRole.toLowerCase()) return false
      if (statusFilter !== 'all' && u.status !== statusFilter) return false
      if (!q) return true
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        u.location.toLowerCase().includes(q)
      )
    })
  }, [query, statusFilter, filterRole])

  const statusDot = {
    online: 'bg-[#099F69]',
    away: 'bg-[#F68D2A]',
    offline: 'bg-[#9CAEB8]',
  }

  const roleBadge = {
    Admin: 'bg-[#EAF3FD] text-[#245DA8]',
    Organizer: 'bg-[#F2E4FE] text-[#742DAF]',
    User: 'bg-[#EBF2F5] text-[#4D595E]',
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#111417]">
            {filterRole === 'Organizer' ? 'Organizers list' : 'User list'}
          </h1>
          <p className="mt-0.5 text-xs text-[#77878F]">
            Home <span className="mx-1">/</span>{' '}
            <span className="font-medium text-[#111417]">
              {filterRole === 'Organizer' ? 'Organizers' : 'Users'}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-lg bg-[#EBF2F5] px-4 py-2 text-xs font-semibold text-[#1B2124] hover:bg-[#DBE6EB]"
          >
            Export
          </button>
          <button
            type="button"
            className="rounded-lg bg-[#3385F0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2B71CC]"
          >
            + Add {filterRole === 'Organizer' ? 'Organizer' : 'User'}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#DBE6EB] bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#77878F]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, department..."
              className="w-full rounded-lg border border-[#DBE6EB] bg-[#F7FAFC] py-2 pr-3 pl-9 text-sm text-[#111417] outline-none focus:border-[#3385F0] focus:bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="self-start rounded-lg border border-[#DBE6EB] bg-[#F7FAFC] px-3 py-2 text-xs font-semibold text-[#262D30] outline-none focus:border-[#3385F0]"
          >
            <option value="all">All Status</option>
            <option value="online">Online</option>
            <option value="away">Away</option>
            <option value="offline">Offline</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EBF2F5] bg-[#F7FAFC] text-xs font-semibold text-[#4D595E]">
                <th className="py-3 pl-4 pr-3">User</th>
                <th className="px-3 py-3">Role</th>
                <th className="px-3 py-3">Department</th>
                <th className="px-3 py-3">Phone</th>
                <th className="px-3 py-3">Location</th>
                <th className="px-3 py-3">Joined</th>
                <th className="py-3 pl-2 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBF2F5]">
              {filtered.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-[#F7FAFC]">
                  <td className="py-3 pl-4 pr-3">
                    <div className="flex items-center gap-3">
                      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF3FD] text-xs font-bold text-[#245DA8]">
                        {getInitials(item.name)}
                        <span
                          className={`absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white ${
                            statusDot[item.status]
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#111417]">{item.name}</p>
                        <p className="truncate text-xs text-[#77878F]">{item.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        roleBadge[item.role] || roleBadge.User
                      }`}
                    >
                      {item.role}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-[#4D595E]">{item.department}</td>
                  <td className="px-3 py-3 text-[#4D595E]">{item.phone}</td>
                  <td className="px-3 py-3 text-[#4D595E]">{item.location}</td>
                  <td className="px-3 py-3 text-xs text-[#77878F]">{item.createdAt}</td>
                  <td className="py-3 pl-2 pr-4 text-right">
                    <button
                      type="button"
                      className="rounded-lg p-1.5 text-[#77878F] hover:bg-[#EBF2F5] hover:text-[#111417]"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-[#77878F]">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-[#77878F]">
          Showing {filtered.length} static sample records (replace with `/api/admin` data later).
        </p>
      </div>
    </div>
  )
}

function AdminAccountView({ user }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-[#111417]">Account</h1>
        <p className="mt-0.5 text-xs text-[#77878F]">
          Signed-in administrator profile from your live auth session
        </p>
      </div>

      <div className="rounded-2xl border border-[#DBE6EB] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center gap-4 border-b border-[#EBF2F5] pb-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF3FD] text-xl font-bold text-[#3385F0]">
            {getInitials(user?.name || 'Admin')}
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#111417]">{user?.name || 'Administrator'}</h2>
            <p className="text-sm text-[#77878F]">{user?.email}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F5F0] px-2.5 py-0.5 text-xs font-semibold text-[#099F69]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {user?.role}
              </span>
              <span className="inline-flex rounded-full bg-[#EAF3FD] px-2.5 py-0.5 text-xs font-semibold text-[#245DA8]">
                {user?.status || 'ACTIVE'}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: 'Full Name', value: user?.name || '—' },
            { label: 'Username', value: user?.username ? `@${user.username}` : '—' },
            { label: 'Email Address', value: user?.email || '—' },
            { label: 'Phone', value: user?.phone || 'Not set' },
            { label: 'Role', value: user?.role || '—' },
            { label: 'Account Status', value: user?.status || 'ACTIVE' },
          ].map((field) => (
            <div
              key={field.label}
              className="rounded-xl border border-[#EBF2F5] bg-[#F7FAFC] p-4"
            >
              <p className="text-xs font-semibold text-[#77878F]">{field.label}</p>
              <p className="mt-1 text-sm font-medium text-[#111417]">{field.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SettingsPlaceholderView() {
  return (
    <div className="rounded-2xl border border-[#DBE6EB] bg-white p-8 shadow-xs">
      <h1 className="text-2xl font-bold text-[#111417]">Settings</h1>
      <p className="mt-2 max-w-xl text-sm text-[#77878F]">
        Placeholder Aurora settings section. Once your backend `/api/admin` routes are wired up,
        you can manage platform preferences, admin security rules, and email settings here.
      </p>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Main Page Component (Protected: ADMIN only)                               */
/* -------------------------------------------------------------------------- */

export default function AdminDashboard() {
  const { user, isAuthenticated, isCheckingAuth, logout } = useAuth()
  const [activeNav, setActiveNav] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // 1. Wait for auth check before deciding access
  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F7FAFC]">
        <AuroraLogo />
        <p className="text-sm font-medium text-[#77878F]">Verifying admin access...</p>
      </div>
    )
  }

  // 2. Redirect guests to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // 3. Block non-admin authenticated users (ATTENDEE / ORGANIZER)
  if (user?.role !== 'ADMIN') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FAFC] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#DBE6EB] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F9E2E6]">
            <ShieldAlert className="h-7 w-7 text-[#D02241]" />
          </div>
          <h1 className="text-xl font-bold text-[#111417]">Access Denied</h1>
          <p className="mt-2 text-sm text-[#4D595E]">
            This admin dashboard is restricted to <span className="font-semibold">ADMIN</span>{' '}
            accounts. You are currently signed in as{' '}
            <span className="font-semibold">{user?.role || 'USER'}</span>.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#3385F0] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2B71CC]"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-[#F7FAFC] text-[#111417]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#06080A]/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Aurora Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[256px] shrink-0 flex-col border-r border-[#DBE6EB] bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#EBF2F5] px-5">
          <AuroraLogo />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#77878F] hover:bg-[#EBF2F5] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-[#9CAEB8]">
            Pages
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeNav === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id)
                  setSidebarOpen(false)
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#EAF3FD] font-semibold text-[#3385F0]'
                    : 'text-[#4D595E] hover:bg-[#F7FAFC] hover:text-[#111417]'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-[#EBF2F5] p-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#4D595E] transition-colors hover:bg-[#F7FAFC] hover:text-[#111417]"
          >
            <Home className="h-[18px] w-[18px]" />
            Back to Site
          </Link>
          <button
            type="button"
            onClick={logout}
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#D02241] transition-colors hover:bg-[#F9E2E6]"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#DBE6EB] bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#4D595E] hover:bg-[#EBF2F5] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="relative hidden w-full max-w-sm sm:block">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9CAEB8]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search analytics, users..."
                className="w-full rounded-xl border border-transparent bg-[#F7FAFC] py-2 pr-3 pl-9 text-sm text-[#111417] outline-none transition-colors focus:border-[#3385F0] focus:bg-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl p-2 text-[#4D595E] hover:bg-[#F7FAFC]"
            >
              <Bell className="h-[18px] w-[18px]" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#D02241]" />
            </button>

            <button
              type="button"
              onClick={() => setActiveNav('account')}
              className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2.5 transition-colors hover:bg-[#F7FAFC]"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF3FD] text-xs font-bold text-[#3385F0]">
                {getInitials(user?.name || 'Admin')}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold leading-tight text-[#111417]">
                  {user?.name || 'Admin'}
                </p>
                <p className="text-[11px] leading-tight text-[#099F69]">{user?.role}</p>
              </div>
            </button>
          </div>
        </header>

        {/* Active View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7">
          {activeNav === 'dashboard' && <DashboardOverview />}
          {activeNav === 'users' && <UsersDirectoryView />}
          {activeNav === 'organizers' && <UsersDirectoryView filterRole="Organizer" />}
          {activeNav === 'account' && <AdminAccountView user={user} />}
          {activeNav === 'settings' && <SettingsPlaceholderView />}
        </main>
      </div>
    </div>
  )
}
