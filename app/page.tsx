'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { uploadAndTrainDocument, getDocuments, deleteDocuments } from '@/lib/ragKnowledgeBase'
import type { RAGDocument } from '@/lib/ragKnowledgeBase'
import parseLLMJson from '@/lib/jsonParser'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  FiHome,
  FiPlusCircle,
  FiClock,
  FiDatabase,
  FiCompass,
  FiDownload,
  FiSend,
  FiTrash2,
  FiPlus,
  FiMinus,
  FiSearch,
  FiFile,
  FiUpload,
  FiX,
  FiCheck,
  FiAlertCircle,
  FiArrowLeft,
  FiChevronRight,
  FiEdit,
  FiEye,
  FiGrid,
  FiLayers,
  FiZap,
  FiDroplet,
  FiWind,
  FiSun,
  FiTarget,
  FiActivity,
  FiBookOpen,
  FiRefreshCw,
  FiCheckCircle,
  FiXCircle,
  FiInfo,
  FiChevronDown,
  FiNavigation,
} from 'react-icons/fi'

// ============================================================
// CONSTANTS
// ============================================================

const AGENT_ID = '69a111a0d3d2bd59cbfef2c8'
const RAG_ID = '69a11144f572c99c0ffb7874'
const STORAGE_KEY = 'vastuarch_projects'

// ============================================================
// TYPES
// ============================================================

interface ExecutiveSummary {
  project_name?: string
  project_type?: string
  plot_area?: string
  orientation?: string
  compliance_score?: number
  key_highlights?: string[]
}

interface ProjectSpecifications {
  plot_details?: string
  room_summary?: string
  budget_overview?: string
  constraints?: string
}

interface SectionScore {
  section?: string
  score?: number
  details?: string
}

interface VastuComplianceReport {
  overall_score?: number
  assessment?: string
  section_scores?: SectionScore[]
}

interface LayoutRecommendation {
  room_type?: string
  placement?: string
  direction?: string
  area_sqft?: string
  vastu_reasoning?: string
  compliance_status?: string
}

interface DirectionalAnalysis {
  north?: string
  south?: string
  east?: string
  west?: string
  northeast?: string
  northwest?: string
  southeast?: string
  southwest?: string
  center?: string
}

interface ElementBalance {
  earth?: string
  water?: string
  fire?: string
  air?: string
  space?: string
}

interface DosAndDonts {
  dos?: string[]
  donts?: string[]
}

interface Remedy {
  issue?: string
  remedy?: string
  priority?: string
}

interface DesignDocument {
  document_title?: string
  version?: string
  generated_date?: string
  executive_summary?: ExecutiveSummary
  project_specifications?: ProjectSpecifications
  vastu_compliance_report?: VastuComplianceReport
  layout_recommendations?: LayoutRecommendation[]
  directional_analysis?: DirectionalAnalysis
  element_balance?: ElementBalance
  dos_and_donts?: DosAndDonts
  remedies?: Remedy[]
  conclusion?: string
  next_steps?: string[]
  revision_notes?: string
}

interface RoomConfig {
  id: string
  type: string
}

interface ProjectVersion {
  version: string
  date: string
  data: DesignDocument
  pdfUrl?: string
  summary?: string
}

interface Project {
  id: string
  name: string
  type: string
  plotLength: number
  plotWidth: number
  orientation: string
  rooms: RoomConfig[]
  budgetMin: number
  budgetMax: number
  preferences: string
  versions: ProjectVersion[]
  createdAt: string
  updatedAt: string
  sessionId: string
}

// ============================================================
// SAMPLE DATA
// ============================================================

const SAMPLE_DOCUMENT: DesignDocument = {
  document_title: 'Vastu-Compliant Home Design Document - Sharma Residence',
  version: 'v1.0',
  generated_date: '2024-12-15',
  executive_summary: {
    project_name: 'Sharma Residence',
    project_type: 'Home',
    plot_area: '2400 sq ft (40ft x 60ft)',
    orientation: 'East-facing',
    compliance_score: 87,
    key_highlights: [
      'East-facing entrance ensures prosperity and positive energy flow',
      'Master bedroom placed in the auspicious Southwest zone',
      'Kitchen positioned in the Southeast (Agni corner) for optimal fire element balance',
      'Pooja room in the sacred Northeast corner (Ishan Kon)',
      'Open space maintained in the North and East for maximum light and ventilation'
    ]
  },
  project_specifications: {
    plot_details: 'Rectangular plot measuring 40ft (East-West) x 60ft (North-South), total area 2400 sq ft. The plot is located in a residential area with road access from the East side. Ground level is uniform with no significant slopes.',
    room_summary: '3 Bedrooms, 1 Kitchen, 1 Living Room, 1 Pooja Room, 2 Bathrooms, 1 Dining Room. Total built-up area: 1800 sq ft across ground floor with provision for first floor expansion.',
    budget_overview: 'Estimated budget range: 25,00,000 INR to 40,00,000 INR. Construction cost per sq ft: approximately 1,400 INR. Premium vastu-compliant materials and fixtures included in upper range.',
    constraints: 'Municipal setback requirements: 3ft on all sides. Height restriction: 2 floors maximum. Existing borewell in Northwest corner to be retained. Neighbor wall shared on South side.'
  },
  vastu_compliance_report: {
    overall_score: 87,
    assessment: 'The proposed design demonstrates strong vastu compliance with excellent placement of key rooms. The East-facing orientation is highly auspicious. Minor adjustments recommended for the staircase placement and water element positioning to achieve near-perfect compliance.',
    section_scores: [
      { section: 'Main Entrance', score: 95, details: 'East-facing entrance in the Purva direction is highly auspicious. Door placement slightly north of center for maximum positive energy.' },
      { section: 'Master Bedroom', score: 90, details: 'Southwest placement is ideal for stability and strength. Head direction during sleep will face South, which is recommended.' },
      { section: 'Kitchen', score: 92, details: 'Southeast placement in Agni corner is perfect. Cooking direction faces East, aligning with fire element.' },
      { section: 'Living Room', score: 85, details: 'Northeast to East placement allows maximum morning sunlight. Furniture arrangement supports positive energy flow.' },
      { section: 'Pooja Room', score: 98, details: 'Northeast corner (Ishan Kon) is the most sacred position. Idol faces West so devotees face East while praying.' },
      { section: 'Bathrooms', score: 78, details: 'Northwest placement is acceptable. Drainage flows towards North-Northeast for proper water element management.' },
      { section: 'Staircase', score: 72, details: 'Current Southwest placement needs adjustment. Recommend shifting to South or West side for better vastu alignment.' }
    ]
  },
  layout_recommendations: [
    { room_type: 'Master Bedroom', placement: 'Southwest corner, ground floor', direction: 'Southwest', area_sqft: '200', vastu_reasoning: 'Southwest is the zone of stability (Nairutya). Heavy rooms in this direction ground the energy of the house.', compliance_status: 'Compliant' },
    { room_type: 'Bedroom 2', placement: 'South side, adjacent to master', direction: 'South', area_sqft: '150', vastu_reasoning: 'South direction provides warmth and is suitable for bedrooms. Good for children or guests.', compliance_status: 'Compliant' },
    { room_type: 'Bedroom 3', placement: 'West side', direction: 'West', area_sqft: '140', vastu_reasoning: 'West direction is acceptable for bedrooms, associated with gains and prosperity.', compliance_status: 'Compliant' },
    { room_type: 'Kitchen', placement: 'Southeast corner', direction: 'Southeast', area_sqft: '120', vastu_reasoning: 'Southeast (Agni corner) is governed by the fire element, making it the ideal kitchen location.', compliance_status: 'Compliant' },
    { room_type: 'Living Room', placement: 'Northeast to East zone', direction: 'Northeast', area_sqft: '250', vastu_reasoning: 'Northeast is the zone of water and divinity. Open, well-lit living spaces here attract positive energy.', compliance_status: 'Compliant' },
    { room_type: 'Pooja Room', placement: 'Northeast corner', direction: 'Northeast', area_sqft: '50', vastu_reasoning: 'Northeast (Ishan Kon) is the most sacred direction, ideal for worship and meditation.', compliance_status: 'Compliant' },
    { room_type: 'Dining Room', placement: 'East side, near kitchen', direction: 'East', area_sqft: '100', vastu_reasoning: 'East direction promotes health and digestion. Proximity to kitchen ensures practical convenience.', compliance_status: 'Compliant' },
    { room_type: 'Bathroom 1', placement: 'Northwest', direction: 'Northwest', area_sqft: '60', vastu_reasoning: 'Northwest is governed by air element, suitable for water drainage and ventilation.', compliance_status: 'Needs Review' },
    { room_type: 'Bathroom 2', placement: 'West side (attached to master)', direction: 'West', area_sqft: '50', vastu_reasoning: 'Attached bathroom on the west side of master bedroom is acceptable with proper drainage.', compliance_status: 'Compliant' }
  ],
  directional_analysis: {
    north: 'Keep open and light. Ideal for living spaces, study areas, and financial activities. Ruled by Kubera (Lord of Wealth). Maintain lower height structures on this side.',
    south: 'Suitable for master bedroom and heavy storage. Ruled by Yama. Higher structures and walls recommended. Avoid main entrance on this side.',
    east: 'Main entrance direction. Promotes health, prosperity, and positive energy. Morning sunlight enters from here. Keep this side open with large windows.',
    west: 'Good for dining, children bedrooms, and study. Ruled by Varuna (Water God). Moderate height structures. Avoid kitchen and pooja room.',
    northeast: 'Most sacred direction (Ishan Kon). Ideal for pooja room, meditation, and water elements. Keep this corner clean, open, and at the lowest level. Never place toilets or heavy structures.',
    northwest: 'Air element zone (Vayavya). Suitable for guest rooms, garage, and storage. Good for bathroom placement with proper ventilation.',
    southeast: 'Fire element zone (Agneya). Perfect for kitchen and electrical installations. Avoid bedrooms and water storage in this corner.',
    southwest: 'Earth element zone (Nairutya). Heaviest and tallest part of the house. Master bedroom, overhead water tank, and main storage. Never leave this corner open or empty.',
    center: 'Brahma Sthana - the sacred center. Keep open and clutter-free. Ideally a courtyard or open hall. No pillars, walls, or heavy structures. This is the energy convergence point of the entire house.'
  },
  element_balance: {
    earth: 'Southwest zone is properly grounded with the master bedroom and heavy construction. Foundation depth is adequate. Use earthy tones (brown, beige, yellow) in Southwest rooms for enhanced stability.',
    water: 'Northeast corner features the pooja room and is kept open for water element flow. Underground water tank recommended in North or Northeast. Avoid water storage in Southeast.',
    fire: 'Kitchen perfectly placed in Southeast (Agni corner). Electrical panel and transformer can be placed in this zone. Use warm colors (red, orange) sparingly in kitchen decor.',
    air: 'Northwest zone has proper ventilation through bathroom windows and guest room. Cross-ventilation designed between Northeast and Northwest openings. Balcony on North side enhances air circulation.',
    space: 'Central area (Brahma Sthana) is kept open as a common hall. Adequate ceiling height of 10ft maintains space element. No beams crossing the center point.'
  },
  dos_and_donts: {
    dos: [
      'Place a water fountain or small water feature in the Northeast corner',
      'Use natural materials like wood, stone, and clay for construction',
      'Install main entrance door with an inward opening towards the right',
      'Keep the center of the house (Brahma Sthana) open and well-lit',
      'Plant tulsi (holy basil) in the North or Northeast garden area',
      'Use copper or brass utensils in the pooja room',
      'Ensure the main door is the largest door in the house',
      'Place mirrors on the North or East walls only',
      'Keep the Northeast corner at the lowest level of the plot',
      'Use warm lighting in the Southeast and cool lighting in the Northeast'
    ],
    donts: [
      'Do not place toilets or septic tanks in the Northeast corner',
      'Avoid placing the staircase in the center of the house',
      'Do not keep heavy furniture or storage in the Northeast',
      'Avoid irregular or L-shaped room designs',
      'Do not place the kitchen directly facing or adjacent to the pooja room',
      'Avoid dark colors on the North and East walls',
      'Do not block natural light from the East and North sides',
      'Avoid placing a mirror opposite the main entrance door',
      'Do not sleep with your head facing North direction',
      'Avoid placing cactus or thorny plants inside the house'
    ]
  },
  remedies: [
    { issue: 'Staircase in Southwest needs repositioning', remedy: 'If repositioning is not possible, install a vastu pyramid under the first step and place a Vastu Dosh Nivaran Yantra on the South wall near the staircase.', priority: 'High' },
    { issue: 'Existing borewell in Northwest (not ideal)', remedy: 'The borewell can remain but install a copper wire boundary around it. Place a small water feature in Northeast to balance the water element.', priority: 'Medium' },
    { issue: 'Shared South wall limits openings', remedy: 'Compensate by maximizing windows on East and North walls. Use light yellow paint on interior South wall to counterbalance the heaviness.', priority: 'Low' },
    { issue: 'Bathroom drainage alignment', remedy: 'Ensure all drainage pipes flow from South to North or West to East. Install drainage slope towards North-Northeast corner.', priority: 'Medium' }
  ],
  conclusion: 'The Sharma Residence design achieves an impressive 87% vastu compliance score, indicating strong alignment with traditional vastu shastra principles. The East-facing orientation provides an excellent foundation for prosperity and well-being. Key rooms including the master bedroom (Southwest), kitchen (Southeast), and pooja room (Northeast) are optimally placed. With the recommended remedies for the staircase and borewell positions, the compliance score can potentially reach 93-95%. The design successfully balances all five elements while maintaining modern functionality and aesthetics.',
  next_steps: [
    'Review and approve the layout recommendations with the architect',
    'Implement the high-priority remedy for staircase repositioning',
    'Consult with a structural engineer for Northeast level adjustments',
    'Select vastu-compliant materials and color palette for interiors',
    'Plan the water feature installation in the Northeast corner',
    'Schedule a follow-up vastu assessment after construction phase 1',
    'Consider first-floor expansion maintaining the same vastu principles'
  ],
  revision_notes: 'Initial version generated based on provided specifications. All recommendations follow classical vastu shastra principles adapted for modern residential construction. Compliance scoring based on directional alignment, element balance, and spatial harmony metrics.'
}

const SAMPLE_PROJECTS: Project[] = [
  {
    id: 'sample-1',
    name: 'Sharma Residence',
    type: 'Home',
    plotLength: 40,
    plotWidth: 60,
    orientation: 'East',
    rooms: [
      { id: '1', type: 'Bedroom' }, { id: '2', type: 'Bedroom' }, { id: '3', type: 'Bedroom' },
      { id: '4', type: 'Kitchen' }, { id: '5', type: 'Living Room' }, { id: '6', type: 'Pooja Room' },
      { id: '7', type: 'Bathroom' }, { id: '8', type: 'Bathroom' }, { id: '9', type: 'Dining' },
    ],
    budgetMin: 2500000,
    budgetMax: 4000000,
    preferences: 'East-facing main entrance, separate pooja room, open courtyard in center',
    versions: [{ version: 'v1.0', date: '2024-12-15', data: SAMPLE_DOCUMENT, summary: 'Initial design with 87% vastu compliance' }],
    createdAt: '2024-12-15T10:30:00Z',
    updatedAt: '2024-12-15T10:30:00Z',
    sessionId: 'sample-session-1'
  },
  {
    id: 'sample-2',
    name: 'Patel Villa',
    type: 'Villa',
    plotLength: 60,
    plotWidth: 80,
    orientation: 'North',
    rooms: [
      { id: '1', type: 'Bedroom' }, { id: '2', type: 'Bedroom' }, { id: '3', type: 'Bedroom' },
      { id: '4', type: 'Bedroom' }, { id: '5', type: 'Kitchen' }, { id: '6', type: 'Living Room' },
      { id: '7', type: 'Pooja Room' }, { id: '8', type: 'Bathroom' }, { id: '9', type: 'Bathroom' },
      { id: '10', type: 'Study' }, { id: '11', type: 'Garage' },
    ],
    budgetMin: 5000000,
    budgetMax: 8000000,
    preferences: 'Spacious living area, garden-facing rooms, modern amenities',
    versions: [],
    createdAt: '2024-12-10T08:00:00Z',
    updatedAt: '2024-12-10T08:00:00Z',
    sessionId: 'sample-session-2'
  }
]

// ============================================================
// HELPERS
// ============================================================

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 font-serif">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1 font-serif">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2 font-serif">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm font-sans">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm font-sans">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm font-sans">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return dateStr || 'Unknown'
  }
}

function formatCurrency(val: number): string {
  if (val >= 10000000) return `${(val / 10000000).toFixed(1)} Cr`
  if (val >= 100000) return `${(val / 100000).toFixed(1)} L`
  return val.toLocaleString('en-IN')
}

const ROOM_TYPES = ['Bedroom', 'Kitchen', 'Pooja Room', 'Living Room', 'Bathroom', 'Study', 'Dining', 'Store Room', 'Garage', 'Balcony']
const PROJECT_TYPES = ['Home', 'Apartment', 'Villa']
const ORIENTATIONS = ['North', 'South', 'East', 'West', 'Northeast', 'Northwest', 'Southeast', 'Southwest']

const DIRECTION_ICONS: Record<string, string> = {
  north: 'N', south: 'S', east: 'E', west: 'W',
  northeast: 'NE', northwest: 'NW', southeast: 'SE', southwest: 'SW', center: 'C',
}

const ELEMENT_COLORS: Record<string, string> = {
  earth: 'bg-amber-700', water: 'bg-blue-600', fire: 'bg-red-600', air: 'bg-cyan-500', space: 'bg-purple-600',
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2 font-serif">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm font-sans">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-sans">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// SUB-COMPONENTS
// ============================================================

function ComplianceScoreBadge({ score, size = 'md' }: { score: number; size?: 'sm' | 'md' | 'lg' }) {
  const radius = size === 'lg' ? 54 : size === 'md' ? 40 : 28
  const stroke = size === 'lg' ? 8 : size === 'md' ? 6 : 4
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const svgSize = (radius + stroke) * 2
  const color = score >= 80 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-red-600'
  const strokeColor = score >= 80 ? '#16a34a' : score >= 60 ? '#ca8a04' : '#dc2626'
  const fontSize = size === 'lg' ? 'text-2xl' : size === 'md' ? 'text-lg' : 'text-xs'

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={svgSize} height={svgSize} className="-rotate-90">
        <circle cx={radius + stroke} cy={radius + stroke} r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth={stroke} />
        <circle cx={radius + stroke} cy={radius + stroke} r={radius} fill="none" stroke={strokeColor} strokeWidth={stroke} strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-1000" />
      </svg>
      <span className={`absolute ${fontSize} font-bold ${color} font-sans`}>{score}</span>
    </div>
  )
}

function SkeletonDocument() {
  return (
    <div className="space-y-6 p-6">
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
      <Skeleton className="h-6 w-1/3" />
      <div className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
    </div>
  )
}

function VastuTip({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2 p-3 bg-accent/10 rounded-md border border-accent/20">
      <FiInfo className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
      <p className="text-xs text-muted-foreground font-sans">{text}</p>
    </div>
  )
}

function StatusMessage({ type, message }: { type: 'success' | 'error' | 'info'; message: string }) {
  if (!message) return null
  const styles = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  }
  const icons = {
    success: <FiCheckCircle className="w-4 h-4" />,
    error: <FiXCircle className="w-4 h-4" />,
    info: <FiInfo className="w-4 h-4" />,
  }
  return (
    <div className={`flex items-center gap-2 p-3 rounded-md border text-sm font-sans ${styles[type]}`}>
      {icons[type]}
      <span>{message}</span>
    </div>
  )
}

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================

export default function Page() {
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'input' | 'preview' | 'history' | 'kb'>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [currentProject, setCurrentProject] = useState<Project | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [showSampleData, setShowSampleData] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    type: 'Home',
    plotLength: 40,
    plotWidth: 60,
    orientation: 'East',
    rooms: [{ id: '___init1', type: 'Bedroom' }, { id: '___init2', type: 'Kitchen' }, { id: '___init3', type: 'Living Room' }] as RoomConfig[],
    budgetRange: [2500000, 5000000] as number[],
    preferences: '',
  })

  const [loading, setLoading] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [agentError, setAgentError] = useState('')
  const [agentStatus, setAgentStatus] = useState('')
  const [currentDocument, setCurrentDocument] = useState<DesignDocument | null>(null)
  const [currentPdfUrl, setCurrentPdfUrl] = useState<string | null>(null)
  const [selectedVersionIdx, setSelectedVersionIdx] = useState(0)
  const [revisionInput, setRevisionInput] = useState('')
  const [revisionHistory, setRevisionHistory] = useState<{ role: string; text: string }[]>([])
  const [kbDocuments, setKbDocuments] = useState<RAGDocument[]>([])
  const [kbLoading, setKbLoading] = useState(false)
  const [kbMessage, setKbMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [previewTab, setPreviewTab] = useState('summary')

  // Load projects from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setProjects(parsed)
      }
    } catch { /* ignore */ }
  }, [])

  // Save projects to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
    } catch { /* ignore */ }
  }, [projects])

  const getDisplayProjects = useCallback(() => {
    const base = showSampleData ? [...SAMPLE_PROJECTS, ...projects] : projects
    if (!searchQuery.trim()) return base
    const q = searchQuery.toLowerCase()
    return base.filter(p => p.name.toLowerCase().includes(q) || p.type.toLowerCase().includes(q))
  }, [showSampleData, projects, searchQuery])

  const handleCreateProject = () => {
    setFormData({
      name: '', type: 'Home', plotLength: 40, plotWidth: 60, orientation: 'East',
      rooms: [{ id: generateId(), type: 'Bedroom' }, { id: generateId(), type: 'Kitchen' }, { id: generateId(), type: 'Living Room' }],
      budgetRange: [2500000, 5000000], preferences: '',
    })
    setCurrentProject(null)
    setCurrentDocument(null)
    setAgentError('')
    setAgentStatus('')
    setActiveScreen('input')
  }

  const handleAddRoom = () => {
    setFormData(prev => ({ ...prev, rooms: [...prev.rooms, { id: generateId(), type: 'Bedroom' }] }))
  }

  const handleRemoveRoom = (roomId: string) => {
    setFormData(prev => ({ ...prev, rooms: prev.rooms.filter(r => r.id !== roomId) }))
  }

  const handleRoomTypeChange = (roomId: string, newType: string) => {
    setFormData(prev => ({ ...prev, rooms: prev.rooms.map(r => r.id === roomId ? { ...r, type: newType } : r) }))
  }

  const handleGenerateDocument = async () => {
    if (!formData.name.trim()) { setAgentError('Please enter a project name'); return }
    if (formData.rooms.length === 0) { setAgentError('Please add at least one room'); return }

    setLoading(true)
    setActiveAgentId(AGENT_ID)
    setAgentError('')
    setAgentStatus('Generating vastu-compliant design document...')

    const roomsList = formData.rooms.map(r => r.type).join(', ')
    const message = `Generate a vastu-compliant design document for:\nProject Name: ${formData.name}\nProject Type: ${formData.type}\nPlot Dimensions: ${formData.plotLength}ft x ${formData.plotWidth}ft\nPlot Orientation: ${formData.orientation}\nRooms: ${roomsList}\nBudget Range: ${formatCurrency(formData.budgetRange[0])} - ${formatCurrency(formData.budgetRange[1])} INR\nSpecial Requirements: ${formData.preferences || 'None specified'}`

    const sessionId = currentProject?.sessionId || generateId()

    try {
      const result = await callAIAgent(message, AGENT_ID, { session_id: sessionId })

      if (result.success) {
        const rawResult = result?.response?.result || {}
        const parsed: DesignDocument = typeof rawResult === 'string' ? parseLLMJson(rawResult) : rawResult

        let pdfUrl: string | undefined
        const files = result?.module_outputs?.artifact_files
        if (Array.isArray(files) && files.length > 0) {
          pdfUrl = files[0]?.file_url
        }

        setCurrentDocument(parsed)
        setCurrentPdfUrl(pdfUrl || null)

        const versionNum = currentProject ? `v${(currentProject?.versions?.length ?? 0) + 1}.0` : 'v1.0'
        const newVersion: ProjectVersion = {
          version: versionNum, date: new Date().toISOString(), data: parsed, pdfUrl,
          summary: `Generated with ${parsed?.vastu_compliance_report?.overall_score ?? parsed?.executive_summary?.compliance_score ?? 0}% compliance score`
        }

        if (currentProject) {
          const updatedProject = { ...currentProject, versions: [...(currentProject.versions || []), newVersion], updatedAt: new Date().toISOString() }
          setCurrentProject(updatedProject)
          setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p))
          setSelectedVersionIdx((currentProject.versions?.length ?? 0))
        } else {
          const newProject: Project = {
            id: generateId(), name: formData.name, type: formData.type,
            plotLength: formData.plotLength, plotWidth: formData.plotWidth, orientation: formData.orientation,
            rooms: formData.rooms, budgetMin: formData.budgetRange[0], budgetMax: formData.budgetRange[1],
            preferences: formData.preferences, versions: [newVersion],
            createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), sessionId,
          }
          setCurrentProject(newProject)
          setProjects(prev => [...prev, newProject])
          setSelectedVersionIdx(0)
        }

        setAgentStatus('Document generated successfully')
        setActiveScreen('preview')
        setPreviewTab('summary')
        setRevisionHistory([])
      } else {
        setAgentError(result?.error || 'Failed to generate document')
        setAgentStatus('')
      }
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : 'An unexpected error occurred')
      setAgentStatus('')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const handleRevision = async () => {
    if (!revisionInput.trim() || !currentProject) return

    setLoading(true)
    setActiveAgentId(AGENT_ID)
    setAgentError('')
    setAgentStatus('Processing revision request...')
    setRevisionHistory(prev => [...prev, { role: 'user', text: revisionInput }])
    const msg = revisionInput
    setRevisionInput('')

    try {
      const result = await callAIAgent(msg, AGENT_ID, { session_id: currentProject.sessionId })

      if (result.success) {
        const rawResult = result?.response?.result || {}
        const parsed: DesignDocument = typeof rawResult === 'string' ? parseLLMJson(rawResult) : rawResult

        let pdfUrl: string | undefined
        const files = result?.module_outputs?.artifact_files
        if (Array.isArray(files) && files.length > 0) { pdfUrl = files[0]?.file_url }

        setCurrentDocument(parsed)
        setCurrentPdfUrl(pdfUrl || null)

        const versionNum = `v${(currentProject?.versions?.length ?? 0) + 1}.0`
        const newVersion: ProjectVersion = {
          version: versionNum, date: new Date().toISOString(), data: parsed, pdfUrl,
          summary: `Revision: ${msg.substring(0, 80)}${msg.length > 80 ? '...' : ''}`
        }

        const updatedProject = { ...currentProject, versions: [...(currentProject.versions || []), newVersion], updatedAt: new Date().toISOString() }
        setCurrentProject(updatedProject)
        setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p))
        setSelectedVersionIdx((currentProject.versions?.length ?? 0))
        setRevisionHistory(prev => [...prev, { role: 'agent', text: `Document revised. New compliance score: ${parsed?.vastu_compliance_report?.overall_score ?? parsed?.executive_summary?.compliance_score ?? 'N/A'}%` }])
        setAgentStatus('Revision completed')
      } else {
        setRevisionHistory(prev => [...prev, { role: 'agent', text: `Error: ${result?.error || 'Failed to process revision'}` }])
        setAgentError(result?.error || 'Failed to process revision')
      }
    } catch (err) {
      setRevisionHistory(prev => [...prev, { role: 'agent', text: `Error: ${err instanceof Error ? err.message : 'An unexpected error occurred'}` }])
    } finally {
      setLoading(false)
      setActiveAgentId(null)
      setAgentStatus('')
    }
  }

  const handleViewProject = (project: Project) => {
    setCurrentProject(project)
    const versions = project?.versions || []
    if (versions.length > 0) {
      const lastIdx = versions.length - 1
      setCurrentDocument(versions[lastIdx]?.data || null)
      setCurrentPdfUrl(versions[lastIdx]?.pdfUrl || null)
      setSelectedVersionIdx(lastIdx)
      setActiveScreen('preview')
      setPreviewTab('summary')
    } else {
      setFormData({
        name: project.name, type: project.type, plotLength: project.plotLength,
        plotWidth: project.plotWidth, orientation: project.orientation, rooms: project.rooms,
        budgetRange: [project.budgetMin, project.budgetMax], preferences: project.preferences,
      })
      setActiveScreen('input')
    }
    setRevisionHistory([])
    setAgentError('')
    setAgentStatus('')
  }

  const handleDeleteProject = (projectId: string) => {
    setProjects(prev => prev.filter(p => p.id !== projectId))
    if (currentProject?.id === projectId) {
      setCurrentProject(null)
      setCurrentDocument(null)
      setActiveScreen('dashboard')
    }
  }

  const handleVersionSelect = (idx: number) => {
    if (!currentProject) return
    const versions = currentProject?.versions || []
    if (idx >= 0 && idx < versions.length) {
      setSelectedVersionIdx(idx)
      setCurrentDocument(versions[idx]?.data || null)
      setCurrentPdfUrl(versions[idx]?.pdfUrl || null)
    }
  }

  const handleDownloadPdf = () => {
    if (currentPdfUrl) window.open(currentPdfUrl, '_blank')
  }

  // Knowledge base handlers
  const handleLoadKbDocuments = useCallback(async () => {
    setKbLoading(true)
    setKbMessage(null)
    try {
      const result = await getDocuments(RAG_ID)
      if (result.success) {
        setKbDocuments(Array.isArray(result.documents) ? result.documents : [])
      } else {
        setKbMessage({ type: 'error', text: result?.error || 'Failed to load documents' })
      }
    } catch (err) {
      setKbMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to load documents' })
    } finally {
      setKbLoading(false)
    }
  }, [])

  const handleUploadKbDocument = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setKbLoading(true)
    setKbMessage(null)
    try {
      const result = await uploadAndTrainDocument(RAG_ID, file)
      if (result.success) {
        setKbMessage({ type: 'success', text: `"${file.name}" uploaded and training started` })
        await handleLoadKbDocuments()
      } else {
        setKbMessage({ type: 'error', text: result?.error || 'Upload failed' })
      }
    } catch (err) {
      setKbMessage({ type: 'error', text: err instanceof Error ? err.message : 'Upload failed' })
    } finally {
      setKbLoading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleDeleteKbDocument = async (fileName: string) => {
    setKbLoading(true)
    setKbMessage(null)
    try {
      const result = await deleteDocuments(RAG_ID, [fileName])
      if (result.success) {
        setKbMessage({ type: 'success', text: `"${fileName}" deleted` })
        setKbDocuments(prev => prev.filter(d => d.fileName !== fileName))
      } else {
        setKbMessage({ type: 'error', text: result?.error || 'Delete failed' })
      }
    } catch (err) {
      setKbMessage({ type: 'error', text: err instanceof Error ? err.message : 'Delete failed' })
    } finally {
      setKbLoading(false)
    }
  }

  useEffect(() => {
    if (activeScreen === 'kb') { handleLoadKbDocuments() }
  }, [activeScreen, handleLoadKbDocuments])

  // ============================================================
  // RENDER: Sidebar
  // ============================================================

  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: <FiHome className="w-5 h-5" /> },
    { id: 'input' as const, label: 'New Project', icon: <FiPlusCircle className="w-5 h-5" /> },
    { id: 'history' as const, label: 'Version History', icon: <FiClock className="w-5 h-5" /> },
    { id: 'kb' as const, label: 'Knowledge Base', icon: <FiDatabase className="w-5 h-5" /> },
  ]

  // ============================================================
  // RENDER: Dashboard
  // ============================================================

  function renderDashboard() {
    const displayProjects = getDisplayProjects()

    return (
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold font-serif text-foreground">Projects</h2>
              <p className="text-sm text-muted-foreground font-sans mt-1">Manage your vastu-compliant design projects</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground font-sans">Sample Data</Label>
                <Switch id="sample-toggle" checked={showSampleData} onCheckedChange={setShowSampleData} />
              </div>
              <Button onClick={handleCreateProject} className="font-sans">
                <FiPlusCircle className="w-4 h-4 mr-2" />
                New Project
              </Button>
            </div>
          </div>

          <div className="relative mb-6">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search projects by name or type..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 font-sans" />
          </div>

          {displayProjects.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mb-4">
                  <FiCompass className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold font-serif text-foreground mb-2">No projects yet</h3>
                <p className="text-sm text-muted-foreground font-sans mb-6 text-center max-w-sm">Create your first vastu-compliant design and harness the power of ancient architectural wisdom.</p>
                <Button onClick={handleCreateProject} className="font-sans">
                  <FiPlusCircle className="w-4 h-4 mr-2" />
                  Create First Project
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayProjects.map(project => {
                const latestVersion = Array.isArray(project?.versions) && project.versions.length > 0 ? project.versions[project.versions.length - 1] : null
                const score = latestVersion?.data?.executive_summary?.compliance_score ?? latestVersion?.data?.vastu_compliance_report?.overall_score ?? null

                return (
                  <Card key={project.id} className="hover:shadow-md transition-shadow cursor-pointer group" onClick={() => handleViewProject(project)}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-base font-serif truncate">{project.name}</CardTitle>
                          <CardDescription className="font-sans text-xs mt-1">{project.type} | {project.plotLength}ft x {project.plotWidth}ft | {project.orientation}</CardDescription>
                        </div>
                        {score !== null && score !== undefined && <ComplianceScoreBadge score={score} size="sm" />}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <Badge variant="secondary" className="text-[10px] font-sans">{project.orientation}-facing</Badge>
                        <Badge variant="outline" className="text-[10px] font-sans">{Array.isArray(project?.rooms) ? project.rooms.length : 0} rooms</Badge>
                        {Array.isArray(project?.versions) && project.versions.length > 0 && (
                          <Badge variant="outline" className="text-[10px] font-sans">{project.versions.length} version{project.versions.length !== 1 ? 's' : ''}</Badge>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground font-sans">{formatDate(project.updatedAt)}</span>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={(e) => { e.stopPropagation(); handleViewProject(project) }}>
                            <FiEye className="w-3.5 h-3.5" />
                          </Button>
                          {!project.id.startsWith('sample-') && (
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive" onClick={(e) => { e.stopPropagation(); handleDeleteProject(project.id) }}>
                              <FiTrash2 className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  // ============================================================
  // RENDER: Project Input
  // ============================================================

  function renderProjectInput() {
    const orientationTips: Record<string, string> = {
      East: 'East-facing plots are considered most auspicious in vastu. The morning sun brings positive energy and prosperity.',
      North: 'North-facing plots are associated with wealth and career growth. Lord Kubera, the god of wealth, resides in the North.',
      West: 'West-facing plots can be beneficial for people in business. Evening light brings warmth and contentment.',
      South: 'South-facing plots require careful vastu planning. With proper remedies, they can bring strength and determination.',
      Northeast: 'Northeast (Ishan) is the most sacred direction. Plots facing NE receive divine blessings and spiritual growth.',
      Northwest: 'Northwest plots are influenced by the air element. Good for those seeking change and social connections.',
      Southeast: 'Southeast is governed by the fire element. Suitable for energetic and ambitious individuals with proper planning.',
      Southwest: 'Southwest plots provide stability and grounding energy. Best for family-oriented households with careful design.',
    }

    return (
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Button variant="ghost" size="sm" onClick={() => setActiveScreen('dashboard')} className="font-sans">
              <FiArrowLeft className="w-4 h-4 mr-1" /> Back
            </Button>
            <div>
              <h2 className="text-2xl font-bold font-serif text-foreground">{currentProject ? 'Edit Project' : 'New Project'}</h2>
              <p className="text-sm text-muted-foreground font-sans">Configure your vastu design parameters</p>
            </div>
          </div>

          {agentError && <div className="mb-4"><StatusMessage type="error" message={agentError} /></div>}
          {agentStatus && !agentError && <div className="mb-4"><StatusMessage type="info" message={agentStatus} /></div>}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-serif flex items-center gap-2">
                    <FiGrid className="w-4 h-4 text-primary" /> Project Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="font-sans text-xs">Project Name *</Label>
                    <Input placeholder="e.g., Sharma Residence" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} className="font-sans mt-1" />
                  </div>
                  <div>
                    <Label className="font-sans text-xs">Project Type *</Label>
                    <Select value={formData.type} onValueChange={(v) => setFormData(prev => ({ ...prev, type: v }))}>
                      <SelectTrigger className="mt-1 font-sans"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {PROJECT_TYPES.map(t => <SelectItem key={t} value={t} className="font-sans">{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="font-sans text-xs">Plot Length (ft) *</Label>
                      <Input type="number" value={formData.plotLength} onChange={(e) => setFormData(prev => ({ ...prev, plotLength: Number(e.target.value) || 0 }))} className="font-sans mt-1" min={1} />
                    </div>
                    <div>
                      <Label className="font-sans text-xs">Plot Width (ft) *</Label>
                      <Input type="number" value={formData.plotWidth} onChange={(e) => setFormData(prev => ({ ...prev, plotWidth: Number(e.target.value) || 0 }))} className="font-sans mt-1" min={1} />
                    </div>
                  </div>
                  <div className="p-3 bg-secondary/50 rounded-lg">
                    <p className="text-xs text-muted-foreground font-sans">Total Plot Area: <strong className="text-foreground">{formData.plotLength * formData.plotWidth} sq ft</strong></p>
                  </div>
                  <div>
                    <Label className="font-sans text-xs mb-2 block">Plot Orientation *</Label>
                    <div className="grid grid-cols-4 gap-2">
                      {ORIENTATIONS.map(dir => (
                        <button key={dir} onClick={() => setFormData(prev => ({ ...prev, orientation: dir }))}
                          className={`px-3 py-2 rounded-lg text-xs font-sans transition-all ${formData.orientation === dir ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-secondary text-foreground hover:bg-secondary/80'}`}>
                          {dir}
                        </button>
                      ))}
                    </div>
                  </div>
                  <VastuTip text={orientationTips[formData.orientation] || 'Select an orientation to see vastu guidance'} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-serif flex items-center gap-2">
                    <FiTarget className="w-4 h-4 text-primary" /> Budget Range (INR)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-sans text-muted-foreground">{formatCurrency(formData.budgetRange[0])}</span>
                    <span className="text-sm font-sans text-muted-foreground">{formatCurrency(formData.budgetRange[1])}</span>
                  </div>
                  <Slider value={formData.budgetRange} onValueChange={(v) => setFormData(prev => ({ ...prev, budgetRange: v }))} min={500000} max={50000000} step={500000} className="my-2" />
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground font-sans">
                    <span>5 L</span><span>5 Cr</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-serif flex items-center gap-2">
                      <FiLayers className="w-4 h-4 text-primary" /> Room Configuration
                    </CardTitle>
                    <Button variant="outline" size="sm" onClick={handleAddRoom} className="font-sans text-xs">
                      <FiPlus className="w-3 h-3 mr-1" /> Add Room
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="max-h-[320px]">
                    <div className="space-y-2 pr-3">
                      {formData.rooms.map((room, idx) => (
                        <div key={room.id} className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground font-sans w-6">{idx + 1}.</span>
                          <Select value={room.type} onValueChange={(v) => handleRoomTypeChange(room.id, v)}>
                            <SelectTrigger className="flex-1 font-sans text-sm h-9"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {ROOM_TYPES.map(rt => <SelectItem key={rt} value={rt} className="font-sans text-sm">{rt}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <Button variant="ghost" size="sm" className="h-9 w-9 p-0 text-destructive/70 hover:text-destructive" onClick={() => handleRemoveRoom(room.id)}>
                            <FiMinus className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  {formData.rooms.length === 0 && <p className="text-sm text-muted-foreground text-center py-4 font-sans">No rooms added. Click &quot;Add Room&quot; to begin.</p>}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-serif flex items-center gap-2">
                    <FiEdit className="w-4 h-4 text-primary" /> Special Requirements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea placeholder="e.g., East-facing main entrance, separate pooja room, open courtyard in center, parking space for 2 cars..." value={formData.preferences} onChange={(e) => setFormData(prev => ({ ...prev, preferences: e.target.value }))} className="font-sans text-sm min-h-[120px]" />
                </CardContent>
              </Card>

              <Button onClick={handleGenerateDocument} disabled={loading || !formData.name.trim()} className="w-full font-sans h-12 text-base">
                {loading ? (<><FiRefreshCw className="w-5 h-5 mr-2 animate-spin" />Generating Design Document...</>) : (<><FiCompass className="w-5 h-5 mr-2" />Generate Design Document</>)}
              </Button>

              {loading && (
                <Card>
                  <CardContent className="py-4">
                    <div className="flex items-center gap-3">
                      <FiActivity className="w-4 h-4 text-accent animate-pulse" />
                      <div className="flex-1">
                        <p className="text-xs font-sans text-foreground">Design Document Coordinator is working...</p>
                        <p className="text-[10px] text-muted-foreground font-sans mt-0.5">Analyzing requirements, applying vastu principles, generating document</p>
                      </div>
                    </div>
                    <Progress value={45} className="mt-3 h-1" />
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ============================================================
  // RENDER: Document Preview
  // ============================================================

  function renderDocumentPreview() {
    const doc = showSampleData && !currentDocument ? SAMPLE_DOCUMENT : currentDocument
    const versions = currentProject?.versions || []

    if (!doc && !loading) {
      return (
        <div className="flex-1 flex items-center justify-center">
          <Card className="max-w-md">
            <CardContent className="py-8 text-center">
              <FiFile className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-serif text-lg mb-2">No Document</h3>
              <p className="text-sm text-muted-foreground font-sans mb-4">Generate a design document first.</p>
              <Button onClick={handleCreateProject} className="font-sans"><FiPlusCircle className="w-4 h-4 mr-2" />Create Project</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    return (
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border/50 flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => setActiveScreen('dashboard')} className="font-sans">
                <FiArrowLeft className="w-4 h-4 mr-1" /> Back
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div className="min-w-0">
                <h2 className="text-lg font-bold font-serif text-foreground truncate">{doc?.document_title || currentProject?.name || 'Document Preview'}</h2>
                <p className="text-xs text-muted-foreground font-sans">{doc?.version || ''} | {doc?.generated_date ? formatDate(doc.generated_date) : ''}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {versions.length > 1 && (
                <Select value={String(selectedVersionIdx)} onValueChange={(v) => handleVersionSelect(Number(v))}>
                  <SelectTrigger className="w-32 font-sans text-xs h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {versions.map((ver, idx) => <SelectItem key={idx} value={String(idx)} className="font-sans text-xs">{ver?.version || `v${idx + 1}`}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
              {currentPdfUrl && (
                <Button variant="outline" size="sm" onClick={handleDownloadPdf} className="font-sans text-xs">
                  <FiDownload className="w-3.5 h-3.5 mr-1" /> Download PDF
                </Button>
              )}
            </div>
          </div>

          {loading ? <SkeletonDocument /> : doc ? (
            <ScrollArea className="flex-1">
              <div className="p-6 max-w-4xl mx-auto">
                <Tabs value={previewTab} onValueChange={setPreviewTab}>
                  <TabsList className="mb-6 flex-wrap h-auto gap-1">
                    <TabsTrigger value="summary" className="font-sans text-xs">Summary</TabsTrigger>
                    <TabsTrigger value="compliance" className="font-sans text-xs">Compliance</TabsTrigger>
                    <TabsTrigger value="layout" className="font-sans text-xs">Layout</TabsTrigger>
                    <TabsTrigger value="directions" className="font-sans text-xs">Directions</TabsTrigger>
                    <TabsTrigger value="elements" className="font-sans text-xs">Elements</TabsTrigger>
                    <TabsTrigger value="guidance" className="font-sans text-xs">Guidance</TabsTrigger>
                    <TabsTrigger value="conclusion" className="font-sans text-xs">Conclusion</TabsTrigger>
                  </TabsList>

                  <TabsContent value="summary" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="font-serif text-xl">{doc?.executive_summary?.project_name || 'Project Summary'}</CardTitle>
                            <CardDescription className="font-sans mt-1">{doc?.executive_summary?.project_type || ''} | {doc?.executive_summary?.plot_area || ''} | {doc?.executive_summary?.orientation || ''}</CardDescription>
                          </div>
                          <ComplianceScoreBadge score={doc?.executive_summary?.compliance_score ?? doc?.vastu_compliance_report?.overall_score ?? 0} size="lg" />
                        </div>
                      </CardHeader>
                      <CardContent>
                        {Array.isArray(doc?.executive_summary?.key_highlights) && doc.executive_summary.key_highlights.length > 0 && (
                          <div>
                            <h4 className="text-sm font-semibold font-serif mb-3">Key Highlights</h4>
                            <ul className="space-y-2">
                              {doc.executive_summary.key_highlights.map((h, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm font-sans">
                                  <FiCheck className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                  <span>{h}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader><CardTitle className="font-serif text-base">Project Specifications</CardTitle></CardHeader>
                      <CardContent className="space-y-4">
                        {doc?.project_specifications?.plot_details && (
                          <div>
                            <h5 className="text-xs font-semibold text-muted-foreground font-sans uppercase tracking-wider mb-1">Plot Details</h5>
                            <p className="text-sm font-sans">{doc.project_specifications.plot_details}</p>
                          </div>
                        )}
                        {doc?.project_specifications?.room_summary && (
                          <div>
                            <h5 className="text-xs font-semibold text-muted-foreground font-sans uppercase tracking-wider mb-1">Room Summary</h5>
                            <p className="text-sm font-sans">{doc.project_specifications.room_summary}</p>
                          </div>
                        )}
                        {doc?.project_specifications?.budget_overview && (
                          <div>
                            <h5 className="text-xs font-semibold text-muted-foreground font-sans uppercase tracking-wider mb-1">Budget Overview</h5>
                            <p className="text-sm font-sans">{doc.project_specifications.budget_overview}</p>
                          </div>
                        )}
                        {doc?.project_specifications?.constraints && (
                          <div>
                            <h5 className="text-xs font-semibold text-muted-foreground font-sans uppercase tracking-wider mb-1">Constraints</h5>
                            <p className="text-sm font-sans">{doc.project_specifications.constraints}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="compliance" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="font-serif text-base">Vastu Compliance Report</CardTitle>
                          <Badge className="text-sm font-sans">Score: {doc?.vastu_compliance_report?.overall_score ?? 0}/100</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {doc?.vastu_compliance_report?.assessment && (
                          <div className="p-4 bg-secondary/50 rounded-lg">
                            {renderMarkdown(doc.vastu_compliance_report.assessment)}
                          </div>
                        )}
                        {Array.isArray(doc?.vastu_compliance_report?.section_scores) && doc.vastu_compliance_report.section_scores.length > 0 && (
                          <div className="space-y-3">
                            <h4 className="text-sm font-semibold font-serif">Section Scores</h4>
                            {doc.vastu_compliance_report.section_scores.map((s, i) => (
                              <div key={i} className="p-3 rounded-lg border border-border/50 bg-card">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm font-semibold font-sans">{s?.section || 'Section'}</span>
                                  <Badge variant={((s?.score ?? 0) >= 80) ? 'default' : ((s?.score ?? 0) >= 60) ? 'secondary' : 'destructive'} className="font-sans text-xs">{s?.score ?? 0}/100</Badge>
                                </div>
                                <Progress value={s?.score ?? 0} className="h-1.5 mb-2" />
                                {s?.details && <p className="text-xs text-muted-foreground font-sans">{s.details}</p>}
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="layout" className="space-y-4">
                    <h3 className="text-base font-semibold font-serif">Layout Recommendations</h3>
                    {Array.isArray(doc?.layout_recommendations) && doc.layout_recommendations.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {doc.layout_recommendations.map((rec, i) => (
                          <Card key={i}>
                            <CardHeader className="pb-2">
                              <div className="flex items-center justify-between">
                                <CardTitle className="text-sm font-serif">{rec?.room_type || 'Room'}</CardTitle>
                                <Badge variant={rec?.compliance_status === 'Compliant' ? 'default' : 'secondary'} className="text-[10px] font-sans">{rec?.compliance_status || 'Pending'}</Badge>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-2">
                              <div className="grid grid-cols-2 gap-2 text-xs font-sans">
                                <div><span className="text-muted-foreground">Direction:</span> <span className="font-medium">{rec?.direction || '-'}</span></div>
                                <div><span className="text-muted-foreground">Area:</span> <span className="font-medium">{rec?.area_sqft || '-'} sq ft</span></div>
                              </div>
                              {rec?.placement && <p className="text-xs font-sans text-muted-foreground"><strong>Placement:</strong> {rec.placement}</p>}
                              {rec?.vastu_reasoning && <p className="text-xs font-sans text-muted-foreground"><strong>Reasoning:</strong> {rec.vastu_reasoning}</p>}
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : <p className="text-sm text-muted-foreground font-sans">No layout recommendations available.</p>}
                  </TabsContent>

                  <TabsContent value="directions" className="space-y-6">
                    <h3 className="text-base font-semibold font-serif flex items-center gap-2">
                      <FiNavigation className="w-4 h-4 text-primary" /> Directional Analysis
                    </h3>
                    {doc?.directional_analysis && (
                      <div className="grid grid-cols-3 gap-3 max-w-2xl mx-auto">
                        {['northwest', 'north', 'northeast', 'west', 'center', 'east', 'southwest', 'south', 'southeast'].map(dir => (
                          <Card key={dir} className={dir === 'northeast' ? 'border-accent/50 bg-accent/5' : dir === 'center' ? 'border-primary/50 bg-primary/5' : dir === 'southeast' ? 'border-red-300/50' : dir === 'southwest' ? 'border-amber-300/50' : ''}>
                            <CardContent className="p-3">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-6 h-6 rounded bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-bold font-sans">{DIRECTION_ICONS[dir]}</div>
                                <span className="text-xs font-semibold font-serif capitalize">{dir}</span>
                              </div>
                              <p className="text-[11px] text-muted-foreground font-sans leading-relaxed">{(doc.directional_analysis as Record<string, string>)?.[dir] || '-'}</p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="elements" className="space-y-6">
                    <h3 className="text-base font-semibold font-serif">Five Element Balance (Pancha Bhuta)</h3>
                    {doc?.element_balance && (
                      <div className="space-y-4">
                        {(['earth', 'water', 'fire', 'air', 'space'] as const).map(el => {
                          const iconMap: Record<string, React.ReactNode> = {
                            earth: <FiTarget className="w-5 h-5" />, water: <FiDroplet className="w-5 h-5" />,
                            fire: <FiZap className="w-5 h-5" />, air: <FiWind className="w-5 h-5" />, space: <FiSun className="w-5 h-5" />,
                          }
                          return (
                            <Card key={el}>
                              <CardContent className="p-4">
                                <div className="flex items-start gap-3">
                                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white flex-shrink-0 ${ELEMENT_COLORS[el]}`}>{iconMap[el]}</div>
                                  <div>
                                    <h4 className="text-sm font-semibold font-serif capitalize mb-1">{el}</h4>
                                    <p className="text-xs text-muted-foreground font-sans leading-relaxed">{(doc.element_balance as Record<string, string>)?.[el] || '-'}</p>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          )
                        })}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="guidance" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base font-serif flex items-center gap-2 text-green-700">
                            <FiCheckCircle className="w-4 h-4" /> Do&apos;s
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {Array.isArray(doc?.dos_and_donts?.dos) ? doc.dos_and_donts.dos.map((d, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm font-sans">
                                <FiCheck className="w-3.5 h-3.5 text-green-600 mt-0.5 flex-shrink-0" /><span>{d}</span>
                              </li>
                            )) : <li className="text-sm text-muted-foreground font-sans">No recommendations available</li>}
                          </ul>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base font-serif flex items-center gap-2 text-red-700">
                            <FiXCircle className="w-4 h-4" /> Don&apos;ts
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {Array.isArray(doc?.dos_and_donts?.donts) ? doc.dos_and_donts.donts.map((d, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm font-sans">
                                <FiX className="w-3.5 h-3.5 text-red-600 mt-0.5 flex-shrink-0" /><span>{d}</span>
                              </li>
                            )) : <li className="text-sm text-muted-foreground font-sans">No restrictions listed</li>}
                          </ul>
                        </CardContent>
                      </Card>
                    </div>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base font-serif flex items-center gap-2">
                          <FiAlertCircle className="w-4 h-4 text-accent" /> Remedies
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {Array.isArray(doc?.remedies) && doc.remedies.length > 0 ? (
                          <div className="space-y-3">
                            {doc.remedies.map((r, i) => (
                              <div key={i} className="p-3 rounded-lg border border-border/50 bg-card">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm font-semibold font-sans">{r?.issue || 'Issue'}</span>
                                  <Badge variant={r?.priority === 'High' ? 'destructive' : r?.priority === 'Medium' ? 'secondary' : 'outline'} className="text-[10px] font-sans">{r?.priority || 'Normal'}</Badge>
                                </div>
                                <p className="text-xs text-muted-foreground font-sans">{r?.remedy || '-'}</p>
                              </div>
                            ))}
                          </div>
                        ) : <p className="text-sm text-muted-foreground font-sans">No remedies needed.</p>}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="conclusion" className="space-y-6">
                    {doc?.conclusion && (
                      <Card>
                        <CardHeader><CardTitle className="font-serif text-base">Conclusion</CardTitle></CardHeader>
                        <CardContent>{renderMarkdown(doc.conclusion)}</CardContent>
                      </Card>
                    )}
                    {Array.isArray(doc?.next_steps) && doc.next_steps.length > 0 && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="font-serif text-base flex items-center gap-2">
                            <FiChevronRight className="w-4 h-4 text-primary" /> Next Steps
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ol className="space-y-2">
                            {doc.next_steps.map((step, i) => (
                              <li key={i} className="flex items-start gap-3 text-sm font-sans">
                                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs flex-shrink-0 font-semibold">{i + 1}</span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </CardContent>
                      </Card>
                    )}
                    {doc?.revision_notes && (
                      <Card>
                        <CardHeader><CardTitle className="font-serif text-base">Revision Notes</CardTitle></CardHeader>
                        <CardContent>{renderMarkdown(doc.revision_notes)}</CardContent>
                      </Card>
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            </ScrollArea>
          ) : null}
        </div>

        {/* Revision chat panel */}
        <div className="w-80 border-l border-border/50 flex flex-col bg-card/50 hidden lg:flex">
          <div className="p-4 border-b border-border/50">
            <h3 className="text-sm font-semibold font-serif">Revision Chat</h3>
            <p className="text-[10px] text-muted-foreground font-sans mt-0.5">Request changes to your design document</p>
          </div>

          <ScrollArea className="flex-1 p-4">
            <div className="space-y-3">
              {revisionHistory.length === 0 && (
                <div className="text-center py-8">
                  <FiSend className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground font-sans">Send a message to request document revisions</p>
                </div>
              )}
              {revisionHistory.map((msg, i) => (
                <div key={i} className={`p-3 rounded-lg text-xs font-sans ${msg.role === 'user' ? 'bg-primary text-primary-foreground ml-4' : 'bg-secondary text-foreground mr-4'}`}>
                  {msg.text}
                </div>
              ))}
            </div>
          </ScrollArea>

          <div className="p-3 border-t border-border/50">
            <div className="flex gap-2">
              <Input placeholder="Request a revision..." value={revisionInput} onChange={(e) => setRevisionInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleRevision() } }}
                className="font-sans text-xs" disabled={loading} />
              <Button size="sm" onClick={handleRevision} disabled={loading || !revisionInput.trim()} className="px-3">
                {loading ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FiSend className="w-3.5 h-3.5" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ============================================================
  // RENDER: Version History
  // ============================================================

  function renderVersionHistory() {
    const allProjects = showSampleData ? [...SAMPLE_PROJECTS, ...projects] : projects
    const projectsWithVersions = allProjects.filter(p => Array.isArray(p?.versions) && p.versions.length > 0)

    return (
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold font-serif text-foreground">Version History</h2>
              <p className="text-sm text-muted-foreground font-sans mt-1">Track all document versions across projects</p>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-hist" className="text-xs text-muted-foreground font-sans">Sample Data</Label>
              <Switch id="sample-hist" checked={showSampleData} onCheckedChange={setShowSampleData} />
            </div>
          </div>

          {projectsWithVersions.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FiClock className="w-12 h-12 text-muted-foreground/40 mb-4" />
                <h3 className="font-serif text-lg mb-2">No version history</h3>
                <p className="text-sm text-muted-foreground font-sans">Generate your first design document to start tracking versions.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              {projectsWithVersions.map(project => (
                <Card key={project.id}>
                  <CardHeader>
                    <CardTitle className="font-serif text-base">{project.name}</CardTitle>
                    <CardDescription className="font-sans text-xs">{project.type} | {project.plotLength}ft x {project.plotWidth}ft | {project.orientation}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="relative">
                      <div className="absolute left-3 top-0 bottom-0 w-px bg-border/50" />
                      <div className="space-y-4">
                        {(project.versions || []).map((ver, vIdx) => {
                          const score = ver?.data?.vastu_compliance_report?.overall_score ?? ver?.data?.executive_summary?.compliance_score ?? null
                          return (
                            <div key={vIdx} className="relative pl-8">
                              <div className="absolute left-1 top-1.5 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[9px] font-bold font-sans">{vIdx + 1}</div>
                              <div className="p-3 rounded-lg border border-border/50 bg-card hover:shadow-sm transition-shadow">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-sm font-semibold font-sans">{ver?.version || `v${vIdx + 1}`}</span>
                                  <div className="flex items-center gap-2">
                                    {score !== null && score !== undefined && <Badge variant={score >= 80 ? 'default' : 'secondary'} className="text-[10px] font-sans">Score: {score}</Badge>}
                                    <span className="text-[10px] text-muted-foreground font-sans">{ver?.date ? formatDate(ver.date) : '-'}</span>
                                  </div>
                                </div>
                                {ver?.summary && <p className="text-xs text-muted-foreground font-sans mb-2">{ver.summary}</p>}
                                <div className="flex items-center gap-2">
                                  <Button variant="outline" size="sm" className="h-7 text-xs font-sans" onClick={() => {
                                    setCurrentProject(project); setCurrentDocument(ver?.data || null); setCurrentPdfUrl(ver?.pdfUrl || null)
                                    setSelectedVersionIdx(vIdx); setActiveScreen('preview'); setPreviewTab('summary'); setRevisionHistory([])
                                  }}>
                                    <FiEye className="w-3 h-3 mr-1" /> View
                                  </Button>
                                  {ver?.pdfUrl && (
                                    <Button variant="ghost" size="sm" className="h-7 text-xs font-sans" onClick={() => window.open(ver.pdfUrl, '_blank')}>
                                      <FiDownload className="w-3 h-3 mr-1" /> PDF
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  // ============================================================
  // RENDER: Knowledge Base
  // ============================================================

  function renderKnowledgeBase() {
    return (
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-bold font-serif text-foreground">Knowledge Base</h2>
            <p className="text-sm text-muted-foreground font-sans mt-1">Upload vastu shastra documents to enhance analysis accuracy</p>
          </div>

          {kbMessage && <div className="mb-4"><StatusMessage type={kbMessage.type} message={kbMessage.text} /></div>}

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="font-serif text-base flex items-center gap-2">
                <FiUpload className="w-4 h-4 text-primary" /> Upload Document
              </CardTitle>
              <CardDescription className="font-sans text-xs">Supported formats: PDF, DOCX, TXT</CardDescription>
            </CardHeader>
            <CardContent>
              <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt" onChange={handleUploadKbDocument} className="hidden" id="kb-upload" />
              <label htmlFor="kb-upload" className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-border/50 rounded-lg cursor-pointer hover:border-primary/50 hover:bg-secondary/30 transition-all">
                <FiUpload className="w-8 h-8 text-muted-foreground mb-2" />
                <p className="text-sm font-sans text-foreground">Click to upload or drag and drop</p>
                <p className="text-xs text-muted-foreground font-sans mt-1">Vastu shastra texts, guidelines, reference documents</p>
              </label>
              {kbLoading && (
                <div className="flex items-center gap-2 mt-3">
                  <FiRefreshCw className="w-4 h-4 animate-spin text-primary" />
                  <span className="text-xs font-sans text-muted-foreground">Processing...</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="font-serif text-base flex items-center gap-2">
                  <FiBookOpen className="w-4 h-4 text-primary" /> Uploaded Documents
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={handleLoadKbDocuments} disabled={kbLoading} className="font-sans text-xs">
                  <FiRefreshCw className={`w-3 h-3 mr-1 ${kbLoading ? 'animate-spin' : ''}`} /> Refresh
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {kbDocuments.length === 0 ? (
                <div className="text-center py-8">
                  <FiFile className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground font-sans">No documents uploaded yet</p>
                  <p className="text-xs text-muted-foreground font-sans mt-1">Upload vastu reference documents to enhance analysis</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {kbDocuments.map((doc, i) => (
                    <div key={doc?.id || i} className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-card hover:shadow-sm transition-shadow">
                      <div className="flex items-center gap-3 min-w-0">
                        <FiFile className="w-4 h-4 text-primary flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-sans truncate">{doc?.fileName || 'Unnamed document'}</p>
                          <p className="text-[10px] text-muted-foreground font-sans">{doc?.fileType?.toUpperCase() || 'File'} {doc?.status ? `| ${doc.status}` : ''}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive/70 hover:text-destructive flex-shrink-0"
                        onClick={() => doc?.fileName && handleDeleteKbDocument(doc.fileName)} disabled={kbLoading}>
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ============================================================
  // MAIN RENDER
  // ============================================================

  return (
    <ErrorBoundary>
      <div className="min-h-screen h-screen bg-background text-foreground flex overflow-hidden">
        {/* Sidebar */}
        <div className={`flex flex-col h-full bg-card border-r border-border/50 transition-all duration-300 flex-shrink-0 ${sidebarCollapsed ? 'w-16' : 'w-64'}`}>
          <div className="flex items-center gap-3 p-4 border-b border-border/50">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
              <FiCompass className="w-6 h-6 text-primary-foreground" />
            </div>
            {!sidebarCollapsed && (
              <div className="overflow-hidden">
                <h1 className="text-lg font-bold font-serif tracking-wide text-foreground">VastuArch</h1>
                <p className="text-[10px] text-muted-foreground font-sans uppercase tracking-widest">Design with Harmony</p>
              </div>
            )}
          </div>

          <nav className="flex-1 p-2 space-y-1">
            {navItems.map(item => (
              <button key={item.id} onClick={() => setActiveScreen(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-sans transition-all duration-200 ${activeScreen === item.id ? 'bg-primary text-primary-foreground shadow-sm' : 'text-foreground hover:bg-secondary'}`}>
                {item.icon}
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            ))}
          </nav>

          <div className="p-3 border-t border-border/50">
            <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs text-muted-foreground hover:bg-secondary transition-all font-sans">
              {sidebarCollapsed ? <FiChevronRight className="w-4 h-4" /> : <><FiChevronDown className="w-4 h-4" /><span>Collapse</span></>}
            </button>
          </div>

          {!sidebarCollapsed && (
            <div className="p-3 border-t border-border/50">
              <div className="p-3 rounded-lg bg-secondary/50">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-sans mb-2">Agent Status</p>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/40'}`} />
                  <span className="text-xs font-sans text-foreground truncate">Design Document Coordinator</span>
                </div>
                {activeAgentId && <p className="text-[10px] text-accent mt-1 font-sans">Processing...</p>}
              </div>
            </div>
          )}
        </div>

        {/* Main content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {activeScreen === 'dashboard' && renderDashboard()}
          {activeScreen === 'input' && renderProjectInput()}
          {activeScreen === 'preview' && renderDocumentPreview()}
          {activeScreen === 'history' && renderVersionHistory()}
          {activeScreen === 'kb' && renderKnowledgeBase()}
        </main>
      </div>
    </ErrorBoundary>
  )
}
