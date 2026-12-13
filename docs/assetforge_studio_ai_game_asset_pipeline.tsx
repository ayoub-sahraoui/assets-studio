import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  FileText,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Upload,
  Download,
  Play,
  Eye,
  Box,
  Image as ImageIcon,
  Code2,
  Plus,
  Trash2,
  ShieldCheck,
  Cpu,
  Palette,
  Wand2,
  X,
  ChevronRight,
  Check,
  Lock,
  Unlock,
  Terminal,
  ZoomIn,
  Copy,
  Scissors,
  LayoutGrid,
  Info,
  RotateCcw,
  Search,
  Film,
  ArrowRight,
  Compass,
  Send,
  ThumbsUp,
  ThumbsDown,
  Gamepad2,
  XCircle,
  Crop,
  Database,
  Package,
  Smartphone,
  History,
  Star,
  Link2,
  Archive,
  RotateCw,
  Globe,
} from 'lucide-react';

// ============================================================================
// 1. INITIAL DATA: SUNNY CAFÉ RUSH HOUR (9 DESIGN DOCS + COMPILED STATE)
// ============================================================================

const INITIAL_DOCS = {
  'ADD.md': `# Art Direction Document (ADD) — Sunny Café Rush Hour
## Core Visual Identity
- **Art Style:** Cozy stylized low-poly 3D diorama aesthetic (inspired by Animal Crossing, Overcooked, and charming mobile tycoon games).
- **Proportions:** Chunky, toy-like rounded silhouettes with friendly bevels and slightly exaggerated chibi character proportions (large round heads, simplified hands, expressive warmth).
- **Lighting & Mood:** Golden-hour warm sunlight pouring from top-left (45° azimuth). Soft pastel bounce light, warm peach ambient occlusion, NO harsh black shadows, NO gritty realism, NO dark horror tones.
- **Materials & Shading:** Smooth matte/clay PBR look with subtle hand-painted gradient warmth. Ceramic cups and brass espresso fixtures have gentle soft specular highlights; wood surfaces show warm honey-oak softness.
- **Color Palette:**
  - Warm Terracotta Wall: #F4B37E
  - Cream Stone Tile: #F6E6D4
  - Sage Teal Umbrella: #6CA593
  - Honey Wood Counter: #B67443
  - Matcha Accent Green: #7CB342
  - Strawberry Frosting Pink: #F396B1
  - Espresso Dark UI Brown: #6A4426
  - Golden Hour Glow: #FFD97D`,

  'ARD.md': `# Asset Requirements Document (ARD)
## Priority Asset Breakdown — Level 5-1 (Courtyard Rush)
### 3D-Prep Track (Generate clean reference sheets for Image-to-3D)
1. **Hero Countertop Espresso Machine** — Dual-group retro-cozy chrome & charcoal espresso maker with stacked white mugs on top.
2. **Patio Umbrella & Bistro Table Set** — Round warm oak table with striped sage-teal and cream scalloped sun umbrella and wooden café chairs.
3. **Sunny Café Barista (Hero Character)** — Friendly chibi barista wearing a warm brown flat cap, cream shirt, and espresso-brown apron.
4. **Glass Pastry Display Case** — Compact wooden-base curved glass bakery case displaying pink and glazed donuts on two shelves.
5. **Chibi Café Customer (Variant A)** — Casual sunny-day customer with rounded stylized hair, cozy sweater, and friendly proportions.

### 2D Direct Track (Game-Ready UI Icons & Graphics)
1. **Paper To-Go Coffee Cup Icon** — Tall insulated kraft-brown café cup with white lid and sleeve.
2. **Ceramic Latte Art Mug Icon** — Rounded cream ceramic mug showing heart/tulip foam latte art from a slight top-3/4 angle.
3. **Iced Matcha Frappé Icon** — Clear tall cup filled with vibrant green matcha, swirl of white whipped cream, and green straw.
4. **Strawberry Frosted Donut Icon** — Plump golden-fried donut topped with glossy pastel pink icing and tiny colorful sprinkles.
5. **Sunny Café Wooden Signboard** — Scalloped cream wooden plaque with dark brown steaming coffee emblem and friendly rounded lettering.`,

  'CDD.md': `# Character Design Document (CDD)
## Cast Overview
- **Leo (Barista):** Chibi proportions (1:2.2 head-to-body ratio). Warm peach skin, rosy cheeks, brown baker-boy cap, dark brown waist apron over short-sleeved cream shirt. Always positioned behind the service counter.
- **Customers (Queue & Seated):** Diverse cozy silhouettes differentiated primarily by bold hair shapes (purple bob, blonde pageboy, navy short crop, straw sunhat) and solid pastel-to-midtone shirts so players read queue flow instantly.
- **3D Rigging Constraint:** All character concept sheets for 3D-Prep MUST be generated in a clean standing A-pose, front-facing slight 3/4 or orthographic front view, arms slightly away from torso, feet planted flat, with zero props obstructing limbs.`,

  'GDD.md': `# Game Design Document (GDD) — Sunny Café Rush Hour
## Core Loop
Fast-paced cozy mobile time-management game (Portrait/Landscape tablet & mobile).
- **Level 5-1 Goal:** Reach Target Score 120 within 01:45 timer to earn 3 Gold Stars.
- **Queue Plan Mechanic:** Players see upcoming drink/pastry combos (To-Go Coffee -> Pink Donut -> Matcha Frappé) and prep stations in sequence.
- **Gameplay Readability Rule:** Interactive props (food items, order bubbles, stations) MUST have higher saturation and crisp silhouettes compared to the warm pastel terracotta/stone architectural background so players can tap accurately at high speed.`,

  'LDD.md': `# Level Design Document (LDD)
## Scene: Level 5-1 — Sunny Café Courtyard Terrace
- **Layout:** Cutaway L-shaped open-wall café kitchen at upper-center; paved warm stone courtyard patio filling center-left; velvet-rope brass stanchion queue lane at lower-right leading to the counter.
- **Zones:**
  - *Prep Counter:* Grinder, Espresso Machine, Cash Register, Syrups, Glass Pastry Display.
  - *Seating Patio:* 3 round oak tables (1 shaded by teal/cream umbrella, 2 sunlit open tables).
  - *Perimeter Dressing:* Stone planters with low-poly bushes & pastel pink/yellow flowers, vintage iron streetlamp, park bench, parked purple bicycle, arched wooden side door.`,

  'NDD.md': `# Narrative Design Document (NDD)
## Tone & World Story
"Sunny Café" is a neighborhood corner hideaway tucked beside a blooming European-inspired town park. Every rush hour feels joyful and bustling rather than stressful—sunbeams filter through leafy low-poly park trees while regulars stop by for matcha frappés and fresh strawberry donuts.`,

  'TAD.md': `# Technical Art Document (TAD)
## Pipeline Constraints (Mobile Unity / Godot Target)
- **Camera Projection (In-Game):** Isometric 3/4 diorama camera (~35° pitch, 45° yaw).
- **2D Direct Track Rules:**
  - Solid pure white (#FFFFFF) isolated background for clean automatic alpha cutout.
  - Crisp, centered silhouette with 12% safety padding around edges (never cropped).
  - Soft warm top-left key light matching the game HUD; stylized glossy-matte vector/3D-rendered mobile icon finish.
  - No text labels, no watermarks, no drop shadows touching frame borders.
- **3D-Prep Track Rules (Image-to-3D Input Spec):**
  - Strictly neutral, even, soft studio lighting (NO harsh directional shadows, NO baked ground cast shadow, NO dramatic sunset tint that corrupts albedo texture extraction).
  - Single isolated object/character centered on solid pure white (#FFFFFF) seamless studio backdrop.
  - Full uncropped silhouette with clean 3/4 hero angle (props) or standing A-pose (characters).
  - Solid watertight toy-like low-poly geometry; avoid thin floating wires or translucent smoke that breaks Image-to-3D meshes.`,

  'UI-UX.md': `# UI/UX Design Document
## HUD & Icon Language
- **Panels:** Warm cream rounded cards (#FFF5E8) with soft tan borders (#E4C3A3), gentle elevation shadow, and rich espresso brown typography (#6A4426).
- **Order Bubbles:** Square-rounded white speech bubbles hovering above customers displaying high-contrast food/drink icons.
- **Primary CTA:** Glossy matcha-green pill button ("Start Rush") with cream border and crisp white icon/text.
- **Icon Readability:** Every menu icon must remain instantly recognizable down to 48x48px on mobile screens.`,

  'WDD.md': `# World Design Document (WDD)
## Biome: Sunlit Town Square & Café District
- **Architecture:** Low pastel-peach stucco walls with flat terracotta coping trims, arched dark-plum wooden doors, striped blue-and-white storefront awnings on neighboring town buildings.
- **Foliage:** Faceted low-poly deciduous trees and rounded hedges in fresh sunlit lime-to-forest greens, accented with tiny star-shaped coral, pink, and buttercup blossoms.`,
};

const INITIAL_BIBLE = {
  projectName: 'Sunny Café Rush Hour',
  genre: 'Cozy 3D Isometric Mobile Time-Management',
  artStyleSummary:
    'Cozy stylized low-poly 3D diorama aesthetic with chunky toy-like rounded silhouettes, smooth matte-clay shading, and warm golden-hour charm.',
  cameraAndComposition: 'Isometric 3/4 diorama view (~35° pitch) for 2D/scene; clean centered 3/4 or orthographic A-pose for 3D-prep assets.',
  lightingDirection: 'Warm golden-hour top-left key light (45°) with pastel bounce light for 2D/scenes; neutral even soft studio lighting for 3D-prep albedo extraction.',
  colorPalette: [
    { name: 'Terracotta Wall', hex: '#F4B37E', usage: 'Architecture & trim' },
    { name: 'Cream Stone', hex: '#F6E6D4', usage: 'Courtyard tiles & UI base' },
    { name: 'Sage Umbrella', hex: '#6CA593', usage: 'Accent props & awnings' },
    { name: 'Honey Oak', hex: '#B67443', usage: 'Counters, tables & chairs' },
    { name: 'Matcha Green', hex: '#7CB342', usage: 'Foliage, drinks & CTA' },
    { name: 'Strawberry Pink', hex: '#F396B1', usage: 'Donuts & flowers' },
    { name: 'Espresso Brown', hex: '#6A4426', usage: 'Typography & dark accents' },
    { name: 'Golden Glow', hex: '#FFD97D', usage: 'Lamps, stars & sunlight' },
  ],
  track2DRules:
    'Isolated centered game UI icon or 2D asset on pure solid #FFFFFF background, 12% margin padding, stylized chunky 3D-rendered cozy mobile game icon look, crisp readable silhouette at 48px, warm soft highlights, no text or frames.',
  track3DPrepRules:
    'Isolated single 3D-ready stylized low-poly game asset centered on pure solid #FFFFFF seamless studio background, strictly neutral flat even lighting with ZERO cast floor shadows, completely uncropped watertight toy-like geometry, ideal for Image-to-3D reconstruction.',
  negativeRules: [
    'photorealistic textures',
    'gritty dirt or grunge',
    'harsh black ink outlines',
    'cropped edges',
    'cast ground shadows on 3D-prep',
    'floating disconnected parts',
    'text labels or watermarks',
    'busy cluttered backgrounds',
  ],
  scenes: [
    {
      id: 'scene-5-1',
      name: 'Level 5-1: Sunny Café Courtyard',
      mood: 'Golden-hour cozy bustling afternoon',
      description: 'Open-wall cutaway café counter with warm stone patio terrace, umbrella tables, and velvet-rope queue.',
    },
  ],
};

const INITIAL_SCENES = [
  {
    id: 'scene-5-1',
    name: 'Level 5-1: Sunny Café Courtyard',
    mood: 'Golden-hour cozy bustling afternoon',
    cameraAngle: 'Isometric 3/4 diorama (~35° pitch, 45° yaw)',
    gameplayFocus:
      'Active rush hour gameplay: Leo the barista serving behind the counter, seated guests drinking lattes, queue of chibi customers with floating drink/donut order speech bubbles, Level 5-1 star target card (top-left), top recipe progress icons, timer 01:45 (top-right), Queue Plan strip (bottom-left), and green Start Rush button (bottom-right).',
    description:
      'Cutaway L-shaped open-wall terracotta café kitchen at upper-center with espresso machine, pastry display, and chalkboard menu; warm cream stone patio terrace at center-left with sage-teal striped umbrella table and sunlit oak bistro tables; brass velvet-rope queue lane at lower-right surrounded by low-poly park trees, flower planters, vintage streetlamp, and parked lavender bicycle.',
    keyElements: [
      'L-shaped terracotta cutaway café counter',
      'Dual-group espresso machine & glass donut display',
      'Striped sage-teal patio umbrella & bistro seating',
      'Brass velvet-rope customer queue lane',
      'Flower planters, iron streetlamp & park trees',
    ],
    conceptImageUrl: null,
    status: 'draft', // 'draft' | 'generating' | 'awaiting_validation' | 'approved'
    validationNote: '',
    revisionCount: 0,
  },
  {
    id: 'scene-5-2',
    name: 'Level 5-2: Rooftop Bakery Terrace',
    mood: 'Warm late-afternoon breeze overlooking pastel rooftops',
    cameraAngle: 'Isometric 3/4 diorama (~35° pitch, 45° yaw)',
    gameplayFocus:
      'Active bakery rush gameplay: barista baking warm croissants and strawberry tarts at the brick oven, chibi customers seated under striped awnings with floating pastry & latte order bubbles, Level 5-2 star target card, top recipe progress bar, countdown timer, Queue Plan bar, and Start Rush CTA.',
    description:
      'Sun-drenched rooftop café terrace bordered by low terracotta parapet walls and wooden pergola beams draped with blooming vines and warm string lights; brick pastry oven, wooden bakery counter stacked with croissants and strawberry tarts, striped blue-and-cream sun awnings, and cozy outdoor lounge tables.',
    keyElements: [
      'Brick bakery oven & wooden pastry counter',
      'Vine-draped pergola with warm string lights',
      'Terracotta rooftop parapet & potted lemon trees',
      'Striped blue-and-cream shade awnings',
      'Round rooftop café tables & woven chairs',
    ],
    conceptImageUrl: null,
    status: 'draft',
    validationNote: '',
    revisionCount: 0,
  },
  {
    id: 'scene-5-3',
    name: 'Level 5-3: Twilight Garden Espresso Bar',
    mood: 'Cozy golden-blue dusk with glowing warm lanterns',
    cameraAngle: 'Isometric 3/4 diorama (~35° pitch, 45° yaw)',
    gameplayFocus:
      'Active twilight rush gameplay: glowing outdoor espresso kiosk serving iced matcha and evening desserts, chibi regulars waiting by warm lanterns with floating drink order bubbles, Level 5-3 star target HUD, top drink progress cards, timer, Queue Plan strip, and Start Rush button.',
    description:
      'Charming evening courtyard garden café glowing with warm amber hanging lanterns, vintage streetlamps, and illuminated dessert showcase; compact outdoor espresso kiosk cart, stone fountain planter, cozy heated patio tables, and lush low-poly flower hedges.',
    keyElements: [
      'Glowing outdoor wooden espresso kiosk',
      'Warm amber hanging lanterns & iron streetlamps',
      'Illuminated evening dessert & matcha counter',
      'Low-poly stone garden fountain & flower beds',
      'Cozy patio tables with glowing table candles',
    ],
    conceptImageUrl: null,
    status: 'draft',
    validationNote: '',
    revisionCount: 0,
  },
];

const INITIAL_ASSETS = [
  // --- ARCHITECTURE & MODULAR KIT ---
  {
    id: 'asset-wall-module',
    name: 'Terracotta Cutaway Café Wall',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Architecture',
    category: 'Modular Kit',
    spec: 'Stylized low-poly L-shaped warm peach-terracotta (#F4B37E) plaster café wall section with chunky beveled terracotta coping trim along the top edge and warm recessed interior trim.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-arched-door',
    name: 'Arched Plum Wooden Café Door',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Architecture',
    category: 'Modular Kit',
    spec: 'Cozy stylized low-poly rounded-arch dark plum-brown wooden side door set inside a soft cream stone arch frame with a chunky brass round doorknob.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-courtyard-tile',
    name: 'Courtyard Warm Stone Tile Texture',
    sceneId: 'scene-5-1',
    track: '2D-DIRECT',
    layer: 'Architecture',
    category: 'Tileable Ground',
    spec: 'Top-down flat seamless tileable cozy stylized patio stone paving pattern in warm cream (#F6E6D4) and soft sandy peach rectangular flagstones with subtle soft beveled grout lines, no shadows.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-townhouse-awning',
    name: 'Townhouse Striped Awning Facade',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Architecture',
    category: 'Background Building',
    spec: 'Cute stylized low-poly pastel peach European townhouse corner building prop with a scalloped blue-and-white striped storefront awning and tiny framed upper windows.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-courtyard-fence',
    name: 'Low Terracotta Patio Wall & Pillar',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Architecture',
    category: 'Modular Kit',
    spec: 'Modular stylized low-poly waist-high warm peach plaster perimeter wall segment capped with flat terracotta trim and a chunky square corner pillar.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },

  // --- KITCHEN & SERVICE COUNTER STATIONS ---
  {
    id: 'asset-service-counter',
    name: 'Honey-Oak L-Shaped Café Counter',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Kitchen & Counter',
    category: 'Hero Station',
    spec: 'Chunky stylized low-poly warm honey-oak (#B67443) wooden café service counter with clean paneled front, lighter cream-wood countertop slab, and subtle rounded bevel edges.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-espresso',
    name: 'Dual-Group Espresso Machine',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Kitchen & Counter',
    category: 'Hero Station',
    spec: 'Compact cozy stylized low-poly chrome and charcoal dual-group countertop espresso machine with two portafilters, subtle warm pressure gauges, and three neat white ceramic mugs stacked on the top warming tray.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-grinder',
    name: 'Countertop Coffee Bean Grinder',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Kitchen & Counter',
    category: 'Kitchen Prop',
    spec: 'Chunky stylized low-poly charcoal-gray commercial coffee grinder with a rounded translucent tinted bean hopper on top and compact dosing chute.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-pastry-case',
    name: 'Curved Glass Pastry Display Case',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Kitchen & Counter',
    category: 'Interactive Station',
    spec: 'Cozy low-poly wooden-base countertop bakery display case with clean rounded transparent glass front and two neat wooden trays holding colorful pink strawberry frosted and golden glazed donuts.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-cash-register',
    name: 'Compact Café POS Cash Register',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Kitchen & Counter',
    category: 'Kitchen Prop',
    spec: 'Cute chunky low-poly charcoal countertop cash register with tilted rounded screen and crisp drawer base, stylized toy-like proportions.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-syrup-rack',
    name: 'Flavor Syrup Bottles Set',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Kitchen & Counter',
    category: 'Kitchen Clutter',
    spec: 'Neat small cluster of three stylized low-poly café flavor syrup bottles (caramel amber, vanilla cream, berry blue) with white pump tops standing side-by-side on a tiny wooden tray.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-chalkboard-menu',
    name: 'Framed Café Chalkboard Menu',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Kitchen & Counter',
    category: 'Wall Decor',
    spec: 'Chunky honey-oak wooden framed dark slate chalkboard wall sign featuring a cute minimal white chalk drawing of a steaming coffee cup and simple horizontal menu lines.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-pendant-lamp',
    name: 'Hanging Café Pendant Lamp',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Kitchen & Counter',
    category: 'Lighting Prop',
    spec: 'Stylized low-poly matte dark espresso dome pendant ceiling light with a short hanging cord and glowing warm golden-cream (#FFD97D) bulb dome underneath.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-wall-shelves',
    name: 'Floating Wooden Wall Shelves & Pots',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Kitchen & Counter',
    category: 'Wall Decor',
    spec: 'Pair of chunky warm honey-oak floating wooden wall shelves holding two tiny white ceramic potted leafy herbs and two miniature amber coffee canisters.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-side-cabinet',
    name: 'Wooden Side Storage Cabinet',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Kitchen & Counter',
    category: 'Furniture',
    spec: 'Compact stylized low-poly warm oak two-drawer sideboard cabinet with rounded wooden knobs and chunky stubby legs.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-sunny-signboard',
    name: 'Sunny Café Wooden Signboard',
    sceneId: 'scene-5-1',
    track: '2D-DIRECT',
    layer: 'Kitchen & Counter',
    category: 'Wall Sign',
    spec: 'Charming scalloped warm cream (#FFF5E8) wooden wall plaque with a crisp espresso-brown (#6A4426) steaming coffee cup emblem and friendly rounded bold lettering reading "Sunny Café".',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },

  // --- PATIO SEATING & STREET PROPS ---
  {
    id: 'asset-umbrella-table',
    name: 'Patio Umbrella Bistro Table Set',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Patio & Street',
    category: 'Seating Prop',
    spec: 'Stylized low-poly round honey-oak wooden café bistro table with a scalloped sage-teal (#6CA593) and warm cream (#F6E6D4) striped sun umbrella rising from the center and two matching rounded wooden café chairs.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-bistro-table',
    name: 'Open Sunlit Round Bistro Table',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Patio & Street',
    category: 'Seating Prop',
    spec: 'Stylized low-poly round honey-oak wooden patio café table on a single pedestal leg paired with two chunky wooden café chairs and a tiny white coffee mug on top.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-queue-stanchion',
    name: 'Brass Queue Rope Stanchion Set',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Patio & Street',
    category: 'Gameplay Prop',
    spec: 'Two chunky stylized low-poly warm brass metal queue stanchion posts with ball finials and round bases connected by a gently draping cream-gold barrier rope.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-streetlamp',
    name: 'Vintage Iron Courtyard Streetlamp',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Patio & Street',
    category: 'Street Furniture',
    spec: 'Chunky stylized low-poly matte dark charcoal-iron vintage park lamp post with hexagonal lantern top glowing softly warm golden-yellow (#FFD97D).',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-park-bench',
    name: 'Wooden Town Park Bench',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Patio & Street',
    category: 'Street Furniture',
    spec: 'Cozy stylized low-poly slatted honey-oak wooden park bench with dark iron armrests and rounded beveled wood planks.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-purple-bicycle',
    name: 'Parked Vintage Lavender Bicycle',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Patio & Street',
    category: 'Street Clutter',
    spec: 'Cute chunky stylized low-poly pastel lavender-purple town bicycle with tan leather seat, chunky tires, and curved handlebars, watertight toy-like thickness for 3D.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },

  // --- FOLIAGE & NATURE ---
  {
    id: 'asset-flower-planter',
    name: 'Terracotta Flower Bed Planter',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Foliage & Nature',
    category: 'Nature Prop',
    spec: 'Stylized low-poly rectangular terracotta-brown wooden planter box overflowing with faceted bright green leaves and cheerful pastel pink (#F396B1) and buttercup yellow tiny blossoms.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-potted-bush',
    name: 'Tall Potted Courtyard Ficus',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Foliage & Nature',
    category: 'Nature Prop',
    spec: 'Chunky faceted low-poly lush green leafy shrub potted inside a rounded warm terracotta clay pot, soft matte clay shading.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-park-tree',
    name: 'Faceted Low-Poly Park Tree',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Foliage & Nature',
    category: 'Nature Prop',
    spec: 'Charming stylized low-poly deciduous park tree with chunky warm brown trunk and puffed multi-cluster faceted foliage canopy in sunlit matcha and meadow greens (#7CB342).',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },

  // --- CHARACTERS (3D-PREP A-POSE) ---
  {
    id: 'asset-barista',
    name: 'Leo the Café Barista',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Characters',
    category: 'Hero Character',
    spec: 'Adorable stylized chibi 3D mobile game barista character standing in a clean symmetrical front-facing A-pose, wearing a warm brown flat cap, cream short-sleeve shirt, dark espresso apron, rounded simplified hands and boots, cheerful rosy cheeks.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-customer-purple',
    name: 'Customer A — Lavender Bob & Sweater',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Characters',
    category: 'NPC Character',
    spec: 'Cute stylized chibi mobile game customer standing in clean front-facing A-pose, chunky lavender-purple rounded bob haircut, cozy warm peach-orange sweater, slate blue pants, simplified rounded boots.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-customer-blonde',
    name: 'Customer B — Blonde Hair & Coral Top',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Characters',
    category: 'NPC Character',
    spec: 'Cute stylized chibi mobile game customer standing in clean front-facing A-pose, bright warm blonde rounded pageboy hair, soft coral-pink short-sleeve shirt, cozy jeans, simplified shoes.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-customer-sunhat',
    name: 'Customer C — Straw Sunhat Visitor',
    sceneId: 'scene-5-1',
    track: '3D-PREP',
    layer: 'Characters',
    category: 'NPC Character',
    spec: 'Cute stylized chibi mobile game customer standing in clean front-facing A-pose, wearing a wide-brim golden straw sunhat with coral ribbon, white summer tunic, and warm tan shoes.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },

  // --- 2D UI & HUD ICONS ---
  {
    id: 'asset-togo-cup-icon',
    name: 'Paper To-Go Coffee Cup Icon',
    sceneId: 'scene-5-1',
    track: '2D-DIRECT',
    layer: '2D UI & HUD',
    category: 'UI Order Icon',
    spec: 'Clean chunky mobile game UI icon of a tall kraft-brown paper coffee cup with a crisp white snap-on lid and warm tan cardboard sleeve, soft rounded shading.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-latte-icon',
    name: 'Latte Art Ceramic Mug Icon',
    sceneId: 'scene-5-1',
    track: '2D-DIRECT',
    layer: '2D UI & HUD',
    category: 'UI Order Icon',
    spec: 'Cozy rounded cream ceramic coffee mug tilted slightly forward to clearly display rich caramel coffee with crisp white heart-tulip latte foam art, chunky handle, warm mobile game icon finish.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-matcha-icon',
    name: 'Iced Matcha Frappé Icon',
    sceneId: 'scene-5-1',
    track: '2D-DIRECT',
    layer: '2D UI & HUD',
    category: 'UI Order Icon',
    spec: 'Cute stylized mobile game UI order icon of a tall clear domed cup filled with vibrant matcha green iced drink (#7CB342), topped with a chunky swirl of glossy white whipped cream and a cute green straw.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-donut-icon',
    name: 'Strawberry Frosted Donut Icon',
    sceneId: 'scene-5-1',
    track: '2D-DIRECT',
    layer: '2D UI & HUD',
    category: 'UI Order Icon',
    spec: 'Plump, delicious cozy mobile game UI icon of a round golden-brown donut dipped in smooth glossy pastel strawberry pink frosting (#F396B1) with tiny pastel yellow, cream, and coral sprinkles, slight 3/4 tilt.',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
  {
    id: 'asset-start-button',
    name: 'Glossy Matcha "Start Rush" Button',
    sceneId: 'scene-5-1',
    track: '2D-DIRECT',
    layer: '2D UI & HUD',
    category: 'HUD Control',
    spec: 'Cozy mobile game glossy rounded pill button in vibrant matcha green (#7CB342) with warm cream border, subtle top highlight sheen, crisp white play triangle icon and bold rounded white text "Start Rush".',
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
  },
];

// ============================================================================
// 1B. PROJECT SWITCHBACK CASE-STUDY PRESET & SMART ART-DOC FILTER
// ============================================================================

const SWITCHBACK_PRESET = {
  docs: {
    'ADD.md': `# Art Direction Document (ADD) — Project Switchback
## Core Visual Identity
- **Art Style:** Detailed low-poly party-brawler aesthetic for mobile. Mature, edgy dark-comedy chaos — NEVER kiddy or childish.
- **Character Proportions:** Adult athletic/heroic proportions with clear, faceted low-poly silhouettes (4K-12K tris). Simplified anatomy, clean geometric planes, layered streetwear (varsity jackets, punk crop tops, heavy cargo pants, masked hoodies).
- **Lighting & Mood:** Moody atmospheric baked/stylized lighting with strong rim highlights, warm amber/gold focal lights against deep charcoal and moonlit slate-blue shadows.
- **Materials:** Matte Stone, Painted Wood, Worn Metal, Leather/Fabric, Hoodie Cloth, and Soft Emissive UI Glow. Subtle texture detail, not photorealistic and not ultra-flat.
- **Color Palette:**
  - Charcoal: #0F1422
  - Slate Blue: #29344F
  - Stone Gray: #8A94A5
  - Muted Purple: #6B557E
  - Dirty Gold: #D9A441
  - Warning Amber: #FFB433
  - Blood Red: #C23A3A
  - Olive Green: #6B8F4E
- **STRICT DON'TS:** NO kiddy cartoon look, NO chibi or oversized heads, NO hyper-real AAA rendering, NO blocky voxel style, NO cluttered UI.`,
    'GDD.md': `# Game Design Document (GDD) — Project Switchback
## Core Loop
4-player mobile board-game + chaotic brawler minigame hybrid. Players roll 1-6 on readable glowing hexagonal board paths (Graveyard Board Path, Board-Game Bridge Route) to trigger chaos items (firecracker, spring trap, boxing glove), then brawl in fast 60-second arena minigames (Industrial Knockout Arena) for trophies and coins.`,
    'CDD.md': `# Character Design Document (CDD) — Project Switchback
## Playable Fighters (Adult Proportions — NO Chibi)
1. **Varsity Brawler:** Red-and-white letterman jacket with 'R' patch, dark trousers, sneakers, sharp faceted jaw & swept brown hair.
2. **Punk Striker:** Magenta spiky ponytail, black cropped tank with skull icon, utility belt, black cargo pants, combat boots.
3. **Heavy Tank:** Bald bearded muscular bruiser, black tank top, olive-tan cargo pants, fingerless fighting gloves, heavy boots.
4. **Masked Hoodie Rogue:** Bright warning-amber hoodie, white skull mask, dark backpack, dark urban trousers.`,
    'LDD.md': `# Level Design Document (LDD) — Project Switchback
## Core Scenes
1. **Graveyard Board Path:** Moonlit gothic chapel with glowing warm windows, mossy tombstones, flickering candles, wooden bridge over dark water, and vibrant glowing hexagonal board spaces (gift, skull, fast-forward, target, mystery) with oversized white die and gold trophy.
2. **Industrial Knockout Arena:** Moody steel-beam warehouse boxing/brawler ring lit by overhead warm amber floodlights, chain-link perimeter, painted skull emblem in center mat, wooden crates and metal barrels.
3. **Board-Game Bridge Route:** Atmospheric riverside wooden dock and bridge illuminated by warm hanging lantern posts carrying a crisp readable sequence of glowing hexagonal board tiles.`,
    'TAD.md': `# Technical Art Document (TAD) — Project Switchback
- **Target:** 60 FPS mobile (Unity/Godot). Characters 4K-12K tris; environments 10K-50K tris per area.
- **3D-PREP Track:** Adult proportions, faceted detailed low-poly surfaces, pure #FFFFFF seamless studio backdrop, strictly neutral flat even lighting, ZERO ground shadow, symmetrical A-pose for characters.
- **2D-DIRECT Track:** High-contrast crisp icons readable at 48x48px on dark modern mobile UI cards, pure #FFFFFF isolated background for clean alpha cutout.`,
    'UI-UX.md': `# UI/UX Design Document — Project Switchback
## Minimal Modern Dark-Theme Mobile HUD
- **Theme:** Dark charcoal translucent HUD bars (#0F1422 / #29344F) with crisp high-contrast touch targets and warning-amber (#FFB433) primary action accents.
- **Board Mode HUD:** Compact top-left 1st-4th player leaderboard pills (portrait, trophy count, coin count), bottom-center bold yellow "ROLL 1-6" pill button with die icon, and 3 dark square item slots (firecracker, spring, boxing glove).
- **Minigame Mode HUD:** Top-center dark pill banner ("Minigame: Knockout Arena") + countdown timer ("00:53"), bottom-left dark circular virtual D-pad, bottom-right dark punch-fist action button.`,
  },
  bible: {
    projectName: 'Project Switchback',
    genre: 'Detailed Low-Poly Mobile Party-Brawler & Board Game',
    uiTheme: 'dark',
    artStyleSummary:
      'Detailed faceted low-poly 3D mobile party-brawler style with mature dark-comedy edge, adult character proportions, clean geometric planes, baked atmospheric lighting, and subtle stylized textures.',
    cameraAndComposition:
      'Gameplay-first elevated 3/4 isometric/angled camera showing clear board paths or arena floor readability; clean centered 3/4 or standing A-pose for 3D-Prep assets.',
    lightingDirection:
      'Moody atmospheric moonlit/industrial lighting with warm amber focal lights and crisp rim highlights for scenes; strictly neutral even flat studio lighting for 3D-Prep albedo extraction.',
    colorPalette: [
      { name: 'Charcoal', hex: '#0F1422', usage: 'Dark UI base & deep shadows' },
      { name: 'Slate Blue', hex: '#29344F', usage: 'Night atmosphere & architecture' },
      { name: 'Stone Gray', hex: '#8A94A5', usage: 'Tombstones, concrete & metal' },
      { name: 'Muted Purple', hex: '#6B557E', usage: 'Night sky & board accents' },
      { name: 'Dirty Gold', hex: '#D9A441', usage: 'Trophies, leather & trim' },
      { name: 'Warning Amber', hex: '#FFB433', usage: 'Primary CTA, lanterns & glow' },
      { name: 'Blood Red', hex: '#C23A3A', usage: 'Hazard tiles, varsity & boxing' },
      { name: 'Olive Green', hex: '#6B8F4E', usage: 'Cargo gear & gift tiles' },
    ],
    track2DRules:
      'Isolated centered game UI icon or 2D asset on pure solid #FFFFFF background, 12% padding, bold dark-comedy stylized low-poly mobile icon look, instantly readable at 48x48px on dark HUD cards, no text or borders.',
    track3DPrepRules:
      'Isolated single 3D-ready detailed low-poly game asset (adult proportions for characters, faceted geometric bevels, 4K-12K tri look) centered on pure solid #FFFFFF studio background, strictly neutral flat even lighting with ZERO cast floor shadows, uncropped watertight silhouette.',
    negativeRules: [
      'kiddy cartoon look',
      'chibi or oversized heads',
      'hyper-real AAA photorealism',
      'blocky voxel cubes',
      'cluttered UI',
      'art style sheet poster layout or text headers',
      'color palette swatch bars or DO/DONT boxes',
      'cast ground shadows on 3D-prep',
    ],
    scenes: [
      {
        id: 'sb-scene-1',
        name: 'Board: Graveyard Board Path',
        mood: 'Moonlit gothic dark-comedy night with warm glowing amber candles & neon hex tiles',
        description:
          'Elevated 3/4 gameplay view of a moonlit graveyard board-game route passing a gothic chapel with glowing amber windows, mossy tombstones, wooden bridge over dark water, oversized white 6-sided die, golden trophy, and glowing hexagonal tiles with 4 adult-proportioned low-poly fighters.',
      },
    ],
  },
  scenes: [
    {
      id: 'sb-scene-1',
      name: 'Board: Graveyard Board Path',
      mood: 'Moonlit gothic dark-comedy night with warm amber candle glow & vibrant emissive hex tiles',
      cameraAngle: 'Gameplay-first elevated 3/4 angled camera (~30° pitch)',
      gameplayFocus:
        'Active board-game turn: 4 adult-proportioned low-poly fighters (varsity jacket, punk striker, heavy bruiser, yellow masked hoodie) standing on glowing hexagonal board spaces, large 3D die on path, compact dark-theme 1st-4th leaderboard top-left, yellow "ROLL 1-6" button + 3 item icons bottom-left/center.',
      description:
        'Atmospheric moonlit graveyard board path featuring a detailed low-poly gothic chapel with warm glowing arched windows, weathered stone tombstones, iron cemetery fence, flickering candle clusters, wooden bridge crossing dark slate-blue water, glowing lantern post, and high-contrast glowing hexagonal tiles (blue, green gift, red skull, amber target, purple mystery) leading to a golden trophy.',
      keyElements: [
        'Gothic low-poly chapel with amber windows',
        'Glowing hexagonal board-game tiles (skull, gift, arrow, target)',
        '4 adult-proportioned low-poly fighters on tiles',
        'Wooden bridge, glowing iron lantern & mossy tombstones',
        'Dark minimal leaderboard & yellow ROLL 1-6 HUD',
      ],
      conceptImageUrl: null,
      status: 'draft',
      validationNote: '',
      revisionCount: 0,
    },
    {
      id: 'sb-scene-2',
      name: 'Minigame: Industrial Knockout Arena',
      mood: 'Gritty warm-amber overhead floodlights cutting through deep slate-blue warehouse haze',
      cameraAngle: 'Gameplay-first elevated 3/4 arena brawler camera (~35° pitch)',
      gameplayFocus:
        'Active 4-player brawler clash inside the raised skull boxing ring: adult-proportioned fighters dodging and brawling, compact dark top-center "Minigame: Knockout Arena" pill + "00:53" timer, dark virtual D-pad bottom-left, dark fist punch button bottom-right.',
      description:
        'Detailed low-poly industrial warehouse fighting arena centered around a raised weathered canvas knockout ring with a bold painted skull emblem on the mat, glowing amber stadium floodlights rigged to steel ceiling trusses, red/amber corner posts, stacked painted wooden crates, metal barrels, and dark iron railings.',
      keyElements: [
        'Raised knockout boxing ring with painted center skull mat',
        'Overhead warm amber warehouse floodlights & steel trusses',
        '4 adult-proportioned low-poly fighters brawling',
        'Weathered wood crates, metal barrels & rope turnbuckles',
        'Dark minimal minigame timer pill, D-pad & fist action HUD',
      ],
      conceptImageUrl: null,
      status: 'draft',
      validationNote: '',
      revisionCount: 0,
    },
    {
      id: 'sb-scene-3',
      name: 'Board: Riverside Dock Route',
      mood: 'Moody midnight slate-blue river mist lit by warm hanging lantern posts & emissive tiles',
      cameraAngle: 'Gameplay-first elevated 3/4 angled camera (~30° pitch)',
      gameplayFocus:
        'Active board turn along the wooden bridge route: adult-proportioned low-poly fighters advancing across glowing hex spaces toward a trap tile, compact dark 1st-4th leaderboard HUD top-left, yellow ROLL 1-6 button & dark item slots at bottom.',
      description:
        'Readable detailed low-poly wooden riverside bridge and dock curving over dark stylized blue water, lined with timber railings, glowing warm-amber hanging iron lanterns, mossy shoreline rocks, pine silhouettes in mist, and a clear path of glowing green gift, red skull, blue fast-forward, and purple mystery hex tiles.',
      keyElements: [
        'Weathered low-poly timber dock & bridge over dark water',
        'Warm glowing iron lantern posts & wooden railings',
        'Readable glowing hexagonal board tile path',
        'Adult-proportioned low-poly fighters & trap props',
        'Minimal dark-theme board HUD & yellow ROLL button',
      ],
      conceptImageUrl: null,
      status: 'draft',
      validationNote: '',
      revisionCount: 0,
    },
  ],
  assets: [
    {
      id: 'sb-asset-varsity',
      name: 'Varsity Jacket Brawler',
      sceneId: 'sb-scene-1',
      sceneIds: ['sb-scene-1', 'sb-scene-2', 'sb-scene-3'],
      isShared: true,
      track: '3D-PREP',
      layer: 'Characters & Units',
      category: 'Hero Fighter',
      spec: 'Detailed low-poly mobile game fighter with adult athletic proportions (NO chibi, NO oversized head), sharp faceted hair and jaw, red-and-white letterman jacket with white "R" chest patch, dark charcoal cargo pants, sneakers, standing in a clean symmetrical front-facing A-pose.',
      status: 'idle',
      imageUrl: null,
      cutoutUrl: null,
      promptUsed: '',
      retries: 0,
      qaReport: null,
      history: [],
      takes: [],
    },
    {
      id: 'sb-asset-hoodie',
      name: 'Masked Yellow Hoodie Rogue',
      sceneId: 'sb-scene-1',
      sceneIds: ['sb-scene-1', 'sb-scene-2', 'sb-scene-3'],
      isShared: true,
      track: '3D-PREP',
      layer: 'Characters & Units',
      category: 'Hero Fighter',
      spec: 'Detailed low-poly mobile game fighter with adult lean proportions (NO chibi), wearing a faceted warning-amber (#FFB433) hooded jacket, dark backpack straps, stylized white skull mask, dark charcoal trousers and boots, standing in symmetrical front-facing A-pose.',
      status: 'idle',
      imageUrl: null,
      cutoutUrl: null,
      promptUsed: '',
      retries: 0,
      qaReport: null,
      history: [],
      takes: [],
    },
    {
      id: 'sb-asset-hextile',
      name: 'Glowing Skull Hazard Hex Tile',
      sceneId: 'sb-scene-1',
      sceneIds: ['sb-scene-1', 'sb-scene-3'],
      isShared: true,
      track: '3D-PREP',
      layer: 'Hero Props & Stations',
      category: 'Board Module',
      spec: 'Detailed low-poly beveled hexagonal board-game floor tile with weathered dark stone base, blood-red (#C23A3A) glowing rim trim, and crisp white faceted skull emblem embossed in the center, 3/4 view.',
      status: 'idle',
      imageUrl: null,
      cutoutUrl: null,
      promptUsed: '',
      retries: 0,
      qaReport: null,
      history: [],
      takes: [],
    },
    {
      id: 'sb-asset-chapel',
      name: 'Gothic Graveyard Chapel',
      sceneId: 'sb-scene-1',
      sceneIds: ['sb-scene-1'],
      isShared: false,
      track: '3D-PREP',
      layer: 'Architecture & Arena',
      category: 'Landmark Building',
      spec: 'Detailed low-poly gothic stone cemetery chapel with faceted slate-blue pitched roof, stone buttresses, warm amber glowing arched stained-glass window, and weathered wood door, watertight modular game landmark.',
      status: 'idle',
      imageUrl: null,
      cutoutUrl: null,
      promptUsed: '',
      retries: 0,
      qaReport: null,
      history: [],
      takes: [],
    },
    {
      id: 'sb-asset-ring',
      name: 'Industrial Knockout Boxing Ring',
      sceneId: 'sb-scene-2',
      sceneIds: ['sb-scene-2'],
      isShared: false,
      track: '3D-PREP',
      layer: 'Architecture & Arena',
      category: 'Arena Centerpiece',
      spec: 'Detailed low-poly raised square warehouse brawler ring with worn canvas mat painted with a stylized skull emblem, sturdy metal corner posts, red and amber turnbuckles, and taut ring ropes.',
      status: 'idle',
      imageUrl: null,
      cutoutUrl: null,
      promptUsed: '',
      retries: 0,
      qaReport: null,
      history: [],
      takes: [],
    },
    {
      id: 'sb-asset-icon-glove',
      name: 'Chaos Boxing Glove Item Icon',
      sceneId: 'sb-scene-1',
      sceneIds: ['sb-scene-1', 'sb-scene-2', 'sb-scene-3'],
      isShared: true,
      track: '2D-DIRECT',
      layer: '2D UI & HUD',
      category: 'HUD Item Icon',
      spec: 'Crisp bold mobile game item icon of a stylized faceted blood-red (#C23A3A) boxing glove with white wrist wrap, strong silhouette and specular rim designed to pop at 48x48px on dark UI slots.',
      status: 'idle',
      imageUrl: null,
      cutoutUrl: null,
      promptUsed: '',
      retries: 0,
      qaReport: null,
      history: [],
      takes: [],
    },
  ],
};

// Filter out non-visual production/QA/research docs so art prompts stay sharp and never exceed token focus
const NON_ART_DOC_PATTERN = /^(qa|production|research|changelog|license|todo|roadmap|schedule|budget|marketing)\b/i;

function filterArtRelevantDocs(docsMap, maxCharsPerDoc = 4200) {
  const entries = Object.entries(docsMap || {});
  const prioritized = entries.filter(([name]) => !NON_ART_DOC_PATTERN.test(name.replace(/\.[^.]+$/, '')));
  const activeList = prioritized.length > 0 ? prioritized : entries;
  return {
    includedNames: activeList.map(([n]) => n),
    excludedNames: entries.filter(([n]) => !activeList.some(([an]) => an === n)).map(([n]) => n),
    combinedText: activeList
      .map(([name, content]) => {
        const trimmed = String(content || '').trim();
        const body =
          trimmed.length > maxCharsPerDoc
            ? `${trimmed.slice(0, maxCharsPerDoc)}\n...[truncated ${trimmed.length - maxCharsPerDoc} chars]`
            : trimmed;
        return `=== FILE: ${name} ===\n${body}`;
      })
      .join('\n\n'),
  };
}

// ============================================================================
// 2. GEMINI API CLIENT WITH EXPONENTIAL BACKOFF
// ============================================================================

const apiKey = ''; // Automatically injected by Canvas runtime

async function fetchWithBackoff(url, payload, maxAttempts = 4) {
  let delay = 1000;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        return await response.json();
      }

      if ((response.status === 429 || response.status >= 500) && attempt < maxAttempts - 1) {
        await new Promise((res) => setTimeout(res, delay));
        delay *= 2;
        continue;
      }

      const errText = await response.text();
      throw new Error(`API ${response.status}: ${errText.slice(0, 240)}`);
    } catch (err) {
      if (attempt < maxAttempts - 1) {
        await new Promise((res) => setTimeout(res, delay));
        delay *= 2;
      } else {
        throw err;
      }
    }
  }
}

function dataUrlToInlineData(dataUrl) {
  if (!dataUrl || !dataUrl.includes(',')) return null;
  const [header, data] = dataUrl.split(',');
  const mimeMatch = header.match(/data:(.*?);base64/);
  return {
    mimeType: mimeMatch ? mimeMatch[1] : 'image/png',
    data,
  };
}

// Node 0: Multimodal Reference Image Classifier & Safe DO-Zone Extractor
// Prevents Art Style Sheets (with text, swatches & red DON'T panels) from corrupting 16:9 gameplay generation!
async function runReferenceClassifierNode(imageUrl) {
  const inline = dataUrlToInlineData(imageUrl);
  if (!inline) return null;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `You are a Technical Art Pipeline Gatekeeper. Inspect the attached visual reference image and classify it accurately:
1. referenceType:
   - "STYLE_SHEET" if it is a multi-panel art style guide, moodboard, concept poster, or sheet containing section headers, text bullets, color swatch bars, character lineups, or DO/DON'T panels.
   - "GAMEPLAY_SCREENSHOT" if it is ONE single full-bleed in-game gameplay frame showing a playable level/scene (with or without HUD).
   - "SINGLE_ASSET" if it is a single isolated character or prop on a plain background.
2. hasDontExamples (boolean): true if the image contains any "DON'T" / forbidden art examples (e.g. a red X panel showing chibi/voxel/wrong styles that MUST NEVER be copied!).
3. hasPosterTextOrPanels (boolean): true if the image has multi-panel framing, infographic text headers, or swatch strips.
4. uiTheme: "dark" if the game's UI/HUD uses a dark theme (#0F1422 / charcoal / dark glass), or "light" if it uses light/cream/pastel panels.
5. safeHeroCropBbox: If referenceType is "STYLE_SHEET", return a tight normalized [ymin, xmin, ymax, xmax] bounding box (0 to 1000 integers) covering ONLY the single cleanest, widest hero gameplay/environment artwork banner on the sheet — STRICTLY EXCLUDING all title banners, text bullets, color swatches, and any red "DON'T" panels! Otherwise return [].
6. extractedDontRules: Array of any visual "DON'T" rules explicitly shown or written on the sheet (e.g. "No chibi / oversized heads", "No voxel cubes").
7. summary: Concise 1-sentence visual analysis.`,
          },
          { inlineData: inline },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          referenceType: { type: 'STRING', enum: ['STYLE_SHEET', 'GAMEPLAY_SCREENSHOT', 'SINGLE_ASSET'] },
          hasDontExamples: { type: 'BOOLEAN' },
          hasPosterTextOrPanels: { type: 'BOOLEAN' },
          uiTheme: { type: 'STRING', enum: ['dark', 'light'] },
          safeHeroCropBbox: { type: 'ARRAY', items: { type: 'INTEGER' } },
          extractedDontRules: { type: 'ARRAY', items: { type: 'STRING' } },
          summary: { type: 'STRING' },
        },
        required: [
          'referenceType',
          'hasDontExamples',
          'hasPosterTextOrPanels',
          'uiTheme',
          'safeHeroCropBbox',
          'extractedDontRules',
          'summary',
        ],
      },
    },
  };

  const result = await fetchWithBackoff(url, payload);
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;
  return JSON.parse(text);
}

// Node 1: Doc Compiler -> Structured JSON Project Bible (Multimodal: Reads Filtered Art Docs + Visual Style Sheet!)
async function runDocCompilerNode(docsMap, referenceImageUrl = null) {
  const { combinedText } = filterArtRelevantDocs(docsMap, 4500);
  const refInline = dataUrlToInlineData(referenceImageUrl);

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
  const userParts = [
    {
      text: `${combinedText}\n\n${
        refInline
          ? 'ATTACHED VISUAL REFERENCE / ART STYLE SHEET: Extract exact visual pillars, adult vs chibi proportion rules, hex color tokens, material definitions, dark vs light UI theme, and ALL explicit DO/DON\'T rules shown on the sheet into the JSON Project Bible!'
          : ''
      }`,
    },
  ];
  if (refInline) userParts.push({ inlineData: refInline });

  const payload = {
    systemInstruction: {
      parts: [
        {
          text: 'You are a Lead Technical Art Director and LangGraph Doc Compiler. Distill the provided game design Markdown files (and optional attached Art Style Sheet) into a strict, actionable JSON Project Bible that enforces visual style consistency for both 2D Direct game assets and 3D-Prep (Image-to-3D) reference sheets. Capture ALL explicit DO and DON\'T rules faithfully.',
        },
      ],
    },
    contents: [{ role: 'user', parts: userParts }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          projectName: { type: 'STRING' },
          genre: { type: 'STRING' },
          uiTheme: { type: 'STRING', enum: ['dark', 'light'] },
          artStyleSummary: { type: 'STRING' },
          cameraAndComposition: { type: 'STRING' },
          lightingDirection: { type: 'STRING' },
          colorPalette: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                name: { type: 'STRING' },
                hex: { type: 'STRING' },
                usage: { type: 'STRING' },
              },
              required: ['name', 'hex', 'usage'],
            },
          },
          track2DRules: { type: 'STRING' },
          track3DPrepRules: { type: 'STRING' },
          negativeRules: { type: 'ARRAY', items: { type: 'STRING' } },
          scenes: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                id: { type: 'STRING' },
                name: { type: 'STRING' },
                mood: { type: 'STRING' },
                description: { type: 'STRING' },
              },
              required: ['id', 'name', 'mood', 'description'],
            },
          },
        },
        required: [
          'projectName',
          'genre',
          'uiTheme',
          'artStyleSummary',
          'cameraAndComposition',
          'lightingDirection',
          'colorPalette',
          'track2DRules',
          'track3DPrepRules',
          'negativeRules',
          'scenes',
        ],
      },
    },
  };

  const result = await fetchWithBackoff(url, payload);
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Doc Compiler returned empty output.');
  return JSON.parse(text);
}

// Node 2A: AI Scene Director — Plan Levels/Scenes from Design Docs (+ Optional Visual Art Anchor)
async function runSceneDirectorPlannerNode(docsMap, bible, styleAnchorUrl = null) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
  const { combinedText } = filterArtRelevantDocs(docsMap, 3400);

  const parts = [
    {
      text: `PROJECT BIBLE:\n${JSON.stringify(bible, null, 2)}\n\nFILTERED ART & LEVEL DESIGN DOCS:\n${combinedText}\n\nGenerate 3-5 cohesive game scenes/levels grounded strictly in these documents${
        styleAnchorUrl ? ' and matching the visual art direction and environments shown in the attached reference image (ignore any red DON\'T boxes)' : ''
      }. Specify clear spatial zones, lighting mood, camera angle, active gameplay/HUD focus, and key visual elements.`,
    },
  ];
  const anchorInline = dataUrlToInlineData(styleAnchorUrl);
  if (anchorInline) parts.push({ inlineData: anchorInline });

  const payload = {
    systemInstruction: {
      parts: [
        {
          text: 'You are an AI Game Art Director & Level Designer. Read the Project Bible and Design Docs and propose 3 to 5 distinct, playable game scenes/levels that follow the exact art direction, genre, and world lore. Each scene brief must specify both the environment layout and the active gameplay moment + HUD elements so a real in-game gameplay screenshot can be rendered for director validation.',
        },
      ],
    },
    contents: [
      {
        role: 'user',
        parts,
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            name: { type: 'STRING' },
            mood: { type: 'STRING' },
            cameraAngle: { type: 'STRING' },
            gameplayFocus: { type: 'STRING' },
            description: { type: 'STRING' },
            keyElements: { type: 'ARRAY', items: { type: 'STRING' } },
          },
          required: ['name', 'mood', 'cameraAngle', 'gameplayFocus', 'description', 'keyElements'],
        },
      },
    },
  };

  const result = await fetchWithBackoff(url, payload);
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('AI Scene Director returned empty scene list.');
  const parsed = JSON.parse(text);
  return parsed.map((sc, idx) => ({
    id: `scene-dir-${Date.now()}-${idx}`,
    name: sc.name,
    mood: sc.mood,
    cameraAngle: sc.cameraAngle || bible.cameraAndComposition,
    gameplayFocus: sc.gameplayFocus || 'Active mobile gameplay moment with characters, interactive elements, and cohesive game HUD.',
    description: sc.description,
    keyElements: sc.keyElements || [],
    conceptImageUrl: null,
    status: 'draft',
    validationNote: '',
    revisionCount: 0,
  }));
}

// Node 2B: AI Scene Director — Render or Revise 16:9 Gameplay Screenshot (or Clean Environment)
async function runSceneConceptGenNode({
  scene,
  bible,
  docsMap = {},
  screenshotMode = 'gameplay',
  masterStyleAnchorUrl = null,
  styleSheetCropUrl = null,
  siblingReferenceUrls = [],
  previousConceptUrl = null,
  feedbackNote = '',
}) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent?key=${apiKey}`;
  const paletteStr = bible.colorPalette.map((c) => `${c.name} (${c.hex})`).join(', ');
  const isGameplay = screenshotMode === 'gameplay';
  const uiSpec = docsMap['UI-UX.md'] || '';
  const gddSpec = docsMap['GDD.md'] || '';
  const parts = [];

  const uniqueRefs = [];
  const hasGameplayAnchor = Boolean(masterStyleAnchorUrl && masterStyleAnchorUrl !== previousConceptUrl);
  if (hasGameplayAnchor) {
    uniqueRefs.push(masterStyleAnchorUrl);
  }
  // If we have a clean cropped hero panel from an Art Style Sheet, attach it as a pure style/material reference
  if (styleSheetCropUrl && !uniqueRefs.includes(styleSheetCropUrl) && uniqueRefs.length < 2) {
    uniqueRefs.push(styleSheetCropUrl);
  }
  for (const sibUrl of siblingReferenceUrls) {
    if (sibUrl && sibUrl !== previousConceptUrl && !uniqueRefs.includes(sibUrl) && uniqueRefs.length < 2) {
      uniqueRefs.push(sibUrl);
    }
  }

  const sameGameLockBlock = hasGameplayAnchor
    ? [
        `MANDATORY SAME-GAME VISUAL CONSISTENCY LOCK (CRITICAL):`,
        `The attached reference gameplay screenshot(s) define the EXACT visual engine output for "${bible.projectName}". Treat them as strict ground truth:`,
        `- EXACT SAME rendering style, faceted/surface shading, lighting contrast, and color saturation (${bible.artStyleSummary}).`,
        `- EXACT SAME camera projection, lens FOV, and world scale (${scene.cameraAngle || bible.cameraAndComposition}).`,
        `- EXACT SAME character anatomy, silhouette proportions, and gameplay readability.`,
        isGameplay
          ? `- EXACT SAME HUD & UI CHROME: match the visual UI design language (${bible.uiTheme === 'dark' ? 'minimal modern dark-theme HUD' : 'cohesive game HUD'}) and layout weight of the reference screenshot.`
          : `- Keep the scene strictly HUD-free while matching the exact rendering look of the reference.`,
        `- ONLY change the level's environment layout, props, biome dressing, and specified mood for "${scene.name}".`,
      ].join('\n')
    : styleSheetCropUrl
    ? [
        `ART STYLE REFERENCE LOCK (SAFE HERO CROP FROM STYLE SHEET):`,
        `The attached reference image is a cropped art-direction reference for "${bible.projectName}".`,
        `- Extract ONLY its 3D rendering technique, faceted low-poly geometry detail, character anatomy & proportions, material shaders, and color palette.`,
        `- DO NOT render a style sheet, poster, collage, split-screen panels, title banner, bullet text, or color swatch bars!`,
        `- Render ONE SINGLE seamless full-bleed 16:9 live in-game ${isGameplay ? 'gameplay screenshot' : 'game environment view'}.`,
      ].join('\n')
    : '';

  if (previousConceptUrl && feedbackNote.trim()) {
    parts.push({
      text: [
        `Revise the attached FIRST image (${isGameplay ? 'in-game gameplay screenshot' : 'clean game scene environment'}) for "${scene.name}" based on the feedback below.`,
        `REVISION & ALIGNMENT INSTRUCTIONS: ${feedbackNote.trim()}`,
        sameGameLockBlock
          ? `${sameGameLockBlock}\nUse the SECOND attached image as the locked Visual Style Reference that image #1 must match.`
          : `Preserve the exact cohesive art style (${bible.artStyleSummary}), camera angle (${scene.cameraAngle}), and color palette (${paletteStr}).`,
        isGameplay
          ? `Keep it looking like ONE authentic live full-bleed mobile game screenshot from the exact same game build with crisp compact HUD overlays, active characters, and interactive elements (NEVER a poster or style sheet).`
          : `Keep the image as ONE clean, HUD-free full-bleed game environment (NO UI buttons, NO HUD text, NO poster layout).`,
        `STRICT NEGATIVES (NEVER INCLUDE): ${bible.negativeRules.join(', ')}.`,
      ].join('\n'),
    });
    const prevInline = dataUrlToInlineData(previousConceptUrl);
    if (prevInline) parts.push({ inlineData: prevInline });
    uniqueRefs.forEach((refUrl) => {
      const refInline = dataUrlToInlineData(refUrl);
      if (refInline) parts.push({ inlineData: refInline });
    });
  } else {
    parts.push({
      text: [
        isGameplay
          ? `Create ONE single full-bleed, authentic IN-GAME GAMEPLAY SCREENSHOT for the mobile game "${bible.projectName}" (${bible.genre}) — Scene: "${scene.name}".`
          : `Create ONE single full-bleed HUD-free game scene environment concept for "${bible.projectName}" — Scene: "${scene.name}".`,
        sameGameLockBlock,
        `SCENE LAYOUT & ENVIRONMENT: ${scene.description}`,
        isGameplay && scene.gameplayFocus ? `ACTIVE GAMEPLAY MOMENT & HUD: ${scene.gameplayFocus}` : '',
        `KEY VISUAL ELEMENTS TO INCLUDE CLEARLY: ${(scene.keyElements || []).join(', ')}.`,
        `ART STYLE: ${bible.artStyleSummary}`,
        `CAMERA & PROJECTION: ${scene.cameraAngle || bible.cameraAndComposition}`,
        `LIGHTING & MOOD: ${scene.mood}. ${bible.lightingDirection}`,
        `COLOR PALETTE: ${paletteStr}`,
        isGameplay && uiSpec ? `UI/UX HUD DESIGN RULES:\n${uiSpec.slice(0, 2600)}` : '',
        isGameplay && gddSpec ? `GAMEPLAY READABILITY RULES:\n${gddSpec.slice(0, 1800)}` : '',
        isGameplay
          ? `GAMEPLAY SCREENSHOT REQUIREMENTS: Frame this as ONE seamless playable 16:9 mobile game screen mid-session (NO phone bezel, NO fingers, NO multi-panel poster layout, NO style-sheet headers, NO watermarks). Keep the HUD compact around screen edges (${bible.uiTheme === 'dark' ? 'minimal modern dark-theme HUD' : 'cohesive stylized HUD'}) so gameplay props and characters stay crisp and unobstructed.`
          : `COMPOSITION RULES: Render ONE clean, crisp, full-bleed playable game environment with readable distinct modular props, architecture, and characters. NO HUD overlays, NO text banners, NO style-sheet panels.`,
        `STRICT NEGATIVES (NEVER VIOLATE): ${bible.negativeRules.join(', ')}, multi-panel collage, infographic text, color swatch bars.`,
      ]
        .filter(Boolean)
        .join('\n'),
    });
    uniqueRefs.forEach((refUrl) => {
      const refInline = dataUrlToInlineData(refUrl);
      if (refInline) parts.push({ inlineData: refInline });
    });
  }

  const payload = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: { aspectRatio: '16:9' },
    },
  };

  const result = await fetchWithBackoff(url, payload);
  const part = result?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error('AI Scene Director did not return a gameplay screenshot image.');
  return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
}

// Node 2C: Scene Style & Consistency Critic (Supports BOTH Style-Sheet Adherence & Cross-Scene Gameplay Consistency!)
async function runSceneConsistencyCriticNode({
  scene,
  bible,
  anchorImageUrl,
  candidateImageUrl,
  screenshotMode = 'gameplay',
  auditMode = 'cross_scene', // 'cross_scene' | 'style_sheet'
}) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
  const anchorInline = dataUrlToInlineData(anchorImageUrl);
  const candInline = dataUrlToInlineData(candidateImageUrl);
  if (!anchorInline || !candInline) return null;

  const isGameplay = screenshotMode === 'gameplay';
  const isSheetAudit = auditMode === 'style_sheet';

  const auditInstructions = isSheetAudit
    ? `IMAGE #1 is the project's ART STYLE SHEET (containing visual pillars, character proportions, palette, and DO/DON'T rules).
IMAGE #2 is a newly generated 16:9 FULL-BLEED GAMEPLAY SCREENSHOT for "${scene.name}" (Mood: "${scene.mood}").

IMPORTANT: Image #2 MUST be a single full-bleed gameplay screenshot — NOT a poster, NOT a multi-panel collage, and it MUST STRICTLY AVOID any "DON'T" examples shown on Image #1!
STRICT NEGATIVE / DON'T RULES TO CHECK: ${bible.negativeRules.join(', ')}.

Grade ruthlessly on:
1. styleShaderScore (0-100): Does Image #2 match the exact 3D art style, surface shading, material finish, and color palette of Image #1's DO section? Penalize heavily (-40) if it copied any DON'T style (e.g. chibi/voxel when forbidden) or rendered poster text/collage boxes!
2. cameraProportionScore (0-100): Does Image #2 use a clean gameplay-first 3/4 camera and the EXACT character proportions specified in Image #1's DO section?
3. hudUiScore (0-100): ${
        isGameplay
          ? 'Does Image #2 feature a clean, compact in-game mobile HUD matching the UI Style section of Image #1 without blocking gameplay or looking like an infographic?'
          : 'Is Image #2 cleanly HUD-free and single-frame?'
      }`
    : `IMAGE #1 is the locked 16:9 GAME-WIDE MASTER GAMEPLAY ANCHOR.
IMAGE #2 is a newly generated gameplay screenshot for a DIFFERENT LEVEL ("${scene.name}" — Mood: "${scene.mood}").

It is GOOD and EXPECTED for Image #2 to have a different level layout, props, and mood/time-of-day.
However, Image #2 MUST look like it was captured from the EXACT SAME Unity/Godot game build as Image #1!
STRICT NEGATIVE RULES: ${bible.negativeRules.join(', ')}.

Grade ruthlessly on:
1. styleShaderScore (0-100): Does Image #2 match the exact art direction, shading style, surface finish, and color harmony of Image #1?
2. cameraProportionScore (0-100): Does Image #2 match the camera projection, world scale, and character silhouette proportions of Image #1?
3. hudUiScore (0-100): ${
        isGameplay
          ? 'Does Image #2 match the exact game HUD visual language, iconography, typography weight, and readability of Image #1?'
          : 'Is Image #2 cleanly HUD-free just like a clean environment concept?'
      }`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `You are a strict Lead Game Art Director auditing VISUAL FIDELITY & CONSISTENCY for "${bible.projectName}" (${bible.genre}).
STYLE BIBLE: ${bible.artStyleSummary}
CAMERA SPEC: ${bible.cameraAndComposition}

${auditInstructions}
4. overallConsistency (0-100): Weighted overall score.
5. passed (boolean): true if overallConsistency >= 80 AND styleShaderScore >= 75.
6. driftSummary: Concise 1-sentence summary of any style drift, DON'T violation, or poster-bleed detected (or "Strong style-compliant gameplay match").
7. alignmentFixPrompt: Specific visual correction prompt to fix any DON'T violations, poster bleed, shader drift, proportion mismatch, or HUD clash while preserving "${scene.name}"'s level layout and "${scene.mood}" mood.`,
          },
          { inlineData: anchorInline },
          { inlineData: candInline },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          styleShaderScore: { type: 'INTEGER' },
          cameraProportionScore: { type: 'INTEGER' },
          hudUiScore: { type: 'INTEGER' },
          overallConsistency: { type: 'INTEGER' },
          passed: { type: 'BOOLEAN' },
          driftSummary: { type: 'STRING' },
          alignmentFixPrompt: { type: 'STRING' },
        },
        required: [
          'styleShaderScore',
          'cameraProportionScore',
          'hudUiScore',
          'overallConsistency',
          'passed',
          'driftSummary',
          'alignmentFixPrompt',
        ],
      },
    },
  };

  const result = await fetchWithBackoff(url, payload);
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;
  return JSON.parse(text);
}

// Node 3: Asset Planner -> Full Exhaustive Scene Decomposition (Multimodal Vision + Docs + BBox + Deduplication)
async function runAssetPlannerNode(docsMap, bible, styleAnchorUrl = null, targetScene = null, existingAssets = []) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
  const { combinedText: allDocsText } = filterArtRelevantDocs(docsMap, 3200);

  const registryPool = (existingAssets || []).map((a) => ({
    id: a.id,
    name: a.name,
    track: a.track,
    layer: a.layer,
    category: a.category,
  }));

  const sceneContext = targetScene
    ? `TARGET SCENE TO DECOMPOSE:\n- Name: ${targetScene.name}\n- Mood: ${targetScene.mood}\n- Camera: ${targetScene.cameraAngle}\n- Layout: ${targetScene.description}\n- Gameplay Focus: ${targetScene.gameplayFocus || ''}\n- Key Elements: ${(targetScene.keyElements || []).join(', ')}`
    : `PRIMARY SCENE:\n${JSON.stringify(bible.scenes?.[0] || {}, null, 2)}`;

  const promptText = [
    `PROJECT BIBLE:\n${JSON.stringify(bible, null, 2)}`,
    sceneContext,
    registryPool.length > 0
      ? `EXISTING SHARED ASSET REGISTRY (Reuse matching IDs in reusedAssetIds instead of duplicating shared characters, HUD icons, or core props):\n${JSON.stringify(registryPool, null, 2)}`
      : 'EXISTING SHARED ASSET REGISTRY: [] (empty — decompose full scene cleanly).',
    `FILTERED DESIGN DOCS:\n${allDocsText}`,
    styleAnchorUrl
      ? `ATTACHED VALIDATED SCENE SCREENSHOT: Visually inspect EVERY distinct modular asset needed to rebuild this scene (Architecture & Arena, Hero Props & Stations, World Props & Clutter, Foliage & FX, Characters & Units, and 2D UI & HUD icons). Return 16-30 total modular assets split across reusedAssetIds and newAssets. For every newAsset clearly visible in the screenshot, provide its tight normalized bounding box [ymin, xmin, ymax, xmax] as integers from 0 to 1000 (or [] if not clearly visible).`
      : `Decompose this scene into 15-25 modular 3D-PREP and 2D-DIRECT assets grounded strictly in the Project Bible and docs. Return [] for bbox when no screenshot is attached.`,
  ].join('\n\n');

  const parts = [{ text: promptText }];
  const anchorInline = dataUrlToInlineData(styleAnchorUrl);
  if (anchorInline) {
    parts.push({ inlineData: anchorInline });
  }

  const payload = {
    systemInstruction: {
      parts: [
        {
          text: 'You are a Senior Technical Producer & Game Asset Decomposer. Break a full game scene of any genre into reused shared assets (from the existing registry) plus genuinely new modular 3D-PREP and 2D-DIRECT assets with accurate 0-1000 normalized bounding boxes [ymin, xmin, ymax, xmax] whenever visible in the scene screenshot.',
        },
      ],
    },
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          reusedAssetIds: {
            type: 'ARRAY',
            items: { type: 'STRING' },
          },
          newAssets: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                name: { type: 'STRING' },
                track: { type: 'STRING', enum: ['2D-DIRECT', '3D-PREP'] },
                layer: { type: 'STRING' },
                category: { type: 'STRING' },
                spec: { type: 'STRING' },
                isShared: { type: 'BOOLEAN' },
                bbox: {
                  type: 'ARRAY',
                  items: { type: 'INTEGER' },
                },
              },
              required: ['name', 'track', 'layer', 'category', 'spec', 'isShared', 'bbox'],
            },
          },
        },
        required: ['reusedAssetIds', 'newAssets'],
      },
    },
  };

  const result = await fetchWithBackoff(url, payload);
  const jsonText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!jsonText) throw new Error('Asset Planner returned empty output.');
  const parsed = JSON.parse(jsonText);
  const defaultSceneId = targetScene?.id || bible.scenes?.[0]?.id || 'scene-5-1';

  const validExistingIds = new Set(registryPool.map((r) => r.id));
  const reusedAssetIds = (parsed.reusedAssetIds || []).filter((id) => validExistingIds.has(id));

  const newAssets = (parsed.newAssets || []).map((item, idx) => ({
    id: `planned-${Date.now()}-${idx}`,
    name: item.name,
    sceneId: defaultSceneId,
    sceneIds: [defaultSceneId],
    isShared: Boolean(item.isShared),
    track: item.track === '2D-DIRECT' ? '2D-DIRECT' : '3D-PREP',
    layer: item.layer || (item.track === '2D-DIRECT' ? '2D UI & HUD' : 'World Props & Clutter'),
    category: item.category,
    spec: item.spec,
    bbox: Array.isArray(item.bbox) && item.bbox.length === 4 ? item.bbox : null,
    cropReferenceUrl: null,
    turnaroundUrl: null,
    status: 'idle',
    imageUrl: null,
    cutoutUrl: null,
    promptUsed: '',
    retries: 0,
    qaReport: null,
    history: [],
    takes: [],
  }));

  return { reusedAssetIds, newAssets };
}

// Node 3: Master Style Anchor Generator (gemini-3.1-flash-image)
async function runStyleAnchorGenNode(bible) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent?key=${apiKey}`;
  const paletteStr = bible.colorPalette.map((c) => `${c.name} (${c.hex})`).join(', ');
  const primaryScene = bible.scenes?.[0];

  const prompt = [
    `Create a definitive MASTER STYLE ANCHOR key-art diorama for the mobile game "${bible.projectName}" (${bible.genre}).`,
    `ART STYLE: ${bible.artStyleSummary}`,
    `CAMERA & COMPOSITION: ${bible.cameraAndComposition}`,
    `LIGHTING: ${bible.lightingDirection}`,
    `COLOR PALETTE: ${paletteStr}`,
    primaryScene ? `PRIMARY SCENE: ${primaryScene.name} — ${primaryScene.description}` : '',
    `RULES: Render a clean, cohesive full-scene 3D diorama showcasing architecture, props, foliage, and character proportions clearly. NO UI overlays, NO text banners, NO watermarks.`,
    `AVOID: ${bible.negativeRules.join(', ')}.`,
  ]
    .filter(Boolean)
    .join('\n');

  const payload = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: { aspectRatio: '16:9' },
    },
  };

  const result = await fetchWithBackoff(url, payload);
  const part = result?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error('Style Anchor generator did not return an image.');
  return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
}

// Node 4 & 5: Style-Anchored Asset Generation (gemini-3.1-flash-image with BBox Crop + Neutral Material Anchor)
function buildAssetPrompt(asset, bible, refinementNote = '', options = {}) {
  const { hasCrop = false, hasNeutralAnchor = false, hasSceneAnchor = false } = options;
  const paletteStr = bible.colorPalette.map((c) => `${c.name} ${c.hex}`).join(', ');
  const is3D = asset.track === '3D-PREP';
  const trackRules = is3D ? bible.track3DPrepRules : bible.track2DRules;

  const refInstructions = [];
  if (hasCrop) {
    refInstructions.push(
      `VISUAL REFERENCE #1 (EXACT SCENE CROP): This zoomed crop shows the EXACT object inside the validated game scene. Reconstruct THIS EXACT silhouette, color blocking, proportions, and details cleanly isolated without any surrounding clutter.`
    );
  }
  if (is3D && hasNeutralAnchor) {
    refInstructions.push(
      `VISUAL REFERENCE #${hasCrop ? '2' : '1'} (NEUTRAL STUDIO MATERIAL ANCHOR): Strictly match this reference's flat neutral studio albedo lighting, geometry finish, and material shading so all 3D-Prep assets relight identically in Unity/Godot.`
    );
  } else if (hasSceneAnchor) {
    refInstructions.push(
      `VISUAL REFERENCE #${hasCrop ? '2' : '1'} (SCENE STYLE ANCHOR): Strictly match the game's art direction, silhouette language, and color harmony.`
    );
  }

  return [
    `Generate ONE single isolated game asset for "${bible.projectName}".`,
    ...refInstructions,
    `ASSET NAME: ${asset.name} (${asset.category})`,
    `DETAILED SPEC: ${asset.spec}`,
    `GAME ART STYLE: ${bible.artStyleSummary}`,
    `PALETTE GUIDANCE: ${paletteStr}`,
    `TECHNICAL TRACK (${asset.track}): ${trackRules}`,
    is3D
      ? `3D-PREP MANDATORY OVERRIDES: Center the entire asset completely uncropped with generous white padding around all sides on a pure flat solid #FFFFFF white background. Use strictly soft, flat, even neutral studio lighting (NO dramatic scene tint bleed, ZERO floor shadow, ZERO ground plane, ZERO pedestal, ZERO extra scene props) so albedo textures and silhouette are immediately ready for Image-to-3D mesh generation.`
      : `2D-DIRECT MANDATORY OVERRIDES: Center the single asset cleanly on a pure flat solid #FFFFFF white background with 12% margin padding, crisp iconic mobile-game readability down to 48x48px, NO border box, NO text, NO badge frame unless specified.`,
    `STRICT NEGATIVES: Do NOT include ${bible.negativeRules.join(', ')}. Do NOT render a full scene or extra unrelated objects.`,
    refinementNote ? `CRITICAL QA REFINEMENT FIXES TO APPLY THIS ATTEMPT: ${refinementNote}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

async function runAssetGeneratorNode({
  asset,
  bible,
  styleAnchorUrl,
  neutralMaterialAnchorUrl = null,
  cropReferenceUrl = null,
  refinementNote = '',
  previousImageUrl = null,
  manualEditPrompt = '',
}) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent?key=${apiKey}`;

  const parts = [];
  let finalPrompt = '';
  const is3D = asset.track === '3D-PREP';
  const useNeutralAnchor = Boolean(is3D && neutralMaterialAnchorUrl);
  const materialOrSceneAnchor = useNeutralAnchor ? neutralMaterialAnchorUrl : styleAnchorUrl;

  if (manualEditPrompt && previousImageUrl) {
    finalPrompt = `Edit the provided FIRST generated game asset image while strictly keeping it isolated on a pure solid #FFFFFF white background and matching the attached reference art direction. Requested modification: ${manualEditPrompt}. Keep full silhouette uncropped and maintain ${asset.track} technical cleanliness.`;
    parts.push({ text: finalPrompt });
    const prevInline = dataUrlToInlineData(previousImageUrl);
    if (prevInline) parts.push({ inlineData: prevInline });
    const anchorInline = dataUrlToInlineData(materialOrSceneAnchor);
    if (anchorInline) parts.push({ inlineData: anchorInline });
  } else {
    const cropInline = dataUrlToInlineData(cropReferenceUrl);
    const anchorInline = dataUrlToInlineData(materialOrSceneAnchor);
    finalPrompt = buildAssetPrompt(asset, bible, refinementNote, {
      hasCrop: Boolean(cropInline),
      hasNeutralAnchor: useNeutralAnchor && Boolean(anchorInline),
      hasSceneAnchor: !useNeutralAnchor && Boolean(anchorInline),
    });
    parts.push({ text: finalPrompt });
    if (cropInline) parts.push({ inlineData: cropInline });
    if (anchorInline) parts.push({ inlineData: anchorInline });
  }

  const payload = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: { aspectRatio: '1:1' },
    },
  };

  const result = await fetchWithBackoff(url, payload);
  const part = result?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error('Asset generator did not return an image.');
  return {
    imageUrl: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
    promptUsed: finalPrompt,
  };
}

// Node 5B: 4-View Orthographic Turnaround Sheet Generator for 3D-PREP (Front / Right / Back / Left)
async function runTurnaroundGenNode({ asset, bible, heroImageUrl, neutralMaterialAnchorUrl = null }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent?key=${apiKey}`;
  const heroInline = dataUrlToInlineData(heroImageUrl);
  if (!heroInline) throw new Error('Generate the hero 3D-PREP view first before building a 4-view turnaround.');

  const prompt = [
    `Create a clean, precision 2x2 ORTHOGRAPHIC 4-VIEW 3D MODELING TURNAROUND SHEET of the EXACT game asset shown in the attached hero image ("${asset.name}").`,
    `EXACT 2x2 QUADRANT LAYOUT (equal scale, aligned baselines, centered in each quadrant):`,
    `- Top-Left Quadrant: Straight-on FRONT orthographic view (0 degrees).`,
    `- Top-Right Quadrant: Straight-on RIGHT SIDE orthographic view (90 degrees).`,
    `- Bottom-Left Quadrant: Straight-on BACK orthographic view (180 degrees) with clean, believable backside details consistent with the front.`,
    `- Bottom-Right Quadrant: Straight-on LEFT SIDE orthographic view (270 degrees).`,
    `MANDATORY 3D RECONSTRUCTION RULES:`,
    `- Pure flat solid #FFFFFF white background across the entire canvas with ZERO gridlines, ZERO border boxes, ZERO text labels, and ZERO floor shadows.`,
    `- Strictly neutral even studio lighting so albedo colors match identically across all 4 angles.`,
    `- Match the EXACT proportions, colors, surface finish, and shading of the attached hero image (${bible.artStyleSummary}).`,
    asset.layer?.toLowerCase().includes('character') || asset.category?.toLowerCase().includes('character')
      ? `- Keep the character in the EXACT same symmetrical standing A-pose across all 4 views.`
      : `- Maintain exact structural symmetry and watertight geometry across all 4 angles.`,
  ].join('\n');

  const parts = [{ text: prompt }, { inlineData: heroInline }];
  if (neutralMaterialAnchorUrl && neutralMaterialAnchorUrl !== heroImageUrl) {
    const neutralInline = dataUrlToInlineData(neutralMaterialAnchorUrl);
    if (neutralInline) parts.push({ inlineData: neutralInline });
  }

  const payload = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: { aspectRatio: '1:1' },
    },
  };

  const result = await fetchWithBackoff(url, payload);
  const part = result?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error('Turnaround generator did not return a 4-view image.');
  return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
}

// Node 6: Vision-LLM QA Critic Loop (gemini-3-flash-preview)
async function runVisionCriticNode({ asset, bible, styleAnchorUrl, generatedImageUrl, passThreshold }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const parts = [
    {
      text: `You are a strict Lead Art Director & Technical QA Vision Critic in a LangGraph game asset pipeline.
Inspect the GENERATED ASSET image (the ${styleAnchorUrl ? 'SECOND' : 'ONLY'} image) ${
        styleAnchorUrl ? 'against the MASTER STYLE ANCHOR (the FIRST image) and' : 'against'
      } the Project Bible rules below.

ASSET SPEC: ${asset.name} (${asset.track} - ${asset.category})
${asset.spec}

ART STYLE: ${bible.artStyleSummary}
TRACK RULES (${asset.track}): ${asset.track === '3D-PREP' ? bible.track3DPrepRules : bible.track2DRules}
PASS THRESHOLD: ${passThreshold}/100

Evaluate ruthlessly on:
1. styleScore (0-100): Does material shading, geometry beveling, and charm match the Master Style Anchor?
2. paletteScore (0-100): Are hues and warmth cohesive with the game palette?
3. technicalScore (0-100): Is it a SINGLE uncropped object centered on a clean solid white background? If 3D-PREP, penalize heavily for harsh cast floor shadows, cut-off edges, or cluttered props. If 2D-DIRECT, penalize for poor silhouette clarity or stray text.
4. overallScore (0-100): Weighted average.
5. passed (boolean): true if overallScore >= ${passThreshold} AND technicalScore >= 70.
6. critique: Concise 1-2 sentence diagnostic.
7. refinedFixInstruction: Concrete visual fix instructions for the next generation retry (or "None needed" if passed).`,
    },
  ];

  const anchorInline = dataUrlToInlineData(styleAnchorUrl);
  if (anchorInline) parts.push({ inlineData: anchorInline });
  const genInline = dataUrlToInlineData(generatedImageUrl);
  if (genInline) parts.push({ inlineData: genInline });

  const payload = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          styleScore: { type: 'INTEGER' },
          paletteScore: { type: 'INTEGER' },
          technicalScore: { type: 'INTEGER' },
          overallScore: { type: 'INTEGER' },
          passed: { type: 'BOOLEAN' },
          critique: { type: 'STRING' },
          refinedFixInstruction: { type: 'STRING' },
        },
        required: [
          'styleScore',
          'paletteScore',
          'technicalScore',
          'overallScore',
          'passed',
          'critique',
          'refinedFixInstruction',
        ],
      },
    },
  };

  const result = await fetchWithBackoff(url, payload);
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Vision Critic returned empty output.');
  return JSON.parse(text);
}

// Node 8: Scene Coherence Composite Audit (gemini-3-flash-preview)
async function runSceneCoherenceAuditNode({ compositeDataUrl, bible, placedAssetNames }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
  const inline = dataUrlToInlineData(compositeDataUrl);

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `You are a Game Art Director performing a Scene Coherence Composite Check (Node 8) for "${bible.projectName}".
The attached image is a mockup assembling these generated assets together in the scene: ${placedAssetNames.join(', ')}.
Style Bible: ${bible.artStyleSummary}. Lighting: ${bible.lightingDirection}.

Evaluate how harmoniously these assets sit together as one cohesive game scene:
- coherenceScore (0-100)
- lightingHarmony: Do shading values and warmth align?
- scaleAndReadability: Do proportions and foreground/background contrast work for gameplay?
- actionItems: Array of 2-4 specific, actionable fixes (naming specific assets if any clash).`,
          },
          { inlineData: inline },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          coherenceScore: { type: 'INTEGER' },
          lightingHarmony: { type: 'STRING' },
          scaleAndReadability: { type: 'STRING' },
          actionItems: { type: 'ARRAY', items: { type: 'STRING' } },
        },
        required: ['coherenceScore', 'lightingHarmony', 'scaleAndReadability', 'actionItems'],
      },
    },
  };

  const result = await fetchWithBackoff(url, payload);
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Scene audit returned empty response.');
  return JSON.parse(text);
}

// Node 9: Live End-to-End Pipeline System Evaluator (Validates Bible + Scenes + Assets vs Art Direction)
async function runLiveSystemEvalNode({ bible, styleSheetUrl, styleAnchorUrl, scenes, assets }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
  const renderedScenes = scenes.filter((s) => s.conceptImageUrl).slice(0, 3);
  const renderedAssets = assets.filter((a) => a.imageUrl).slice(0, 3);

  const parts = [];
  const manifestSummary = {
    projectName: bible.projectName,
    genre: bible.genre,
    uiTheme: bible.uiTheme || 'light',
    artStyleSummary: bible.artStyleSummary,
    negativeRules: bible.negativeRules,
    paletteCount: bible.colorPalette?.length || 0,
    renderedScenes: renderedScenes.map((s) => ({
      name: s.name,
      status: s.status,
      consistencyScore: s.consistencyReport?.overallConsistency ?? null,
    })),
    renderedAssets: renderedAssets.map((a) => ({
      name: a.name,
      track: a.track,
      qaScore: a.qaReport?.overallScore ?? null,
    })),
  };

  let imageLegend = [];
  const sheetInline = dataUrlToInlineData(styleSheetUrl);
  if (sheetInline) {
    imageLegend.push(`Image #${imageLegend.length + 1}: Original Art Style Sheet Reference`);
    parts.push({ inlineData: sheetInline });
  }
  const anchorInline = dataUrlToInlineData(styleAnchorUrl);
  if (anchorInline && styleAnchorUrl !== styleSheetUrl) {
    imageLegend.push(`Image #${imageLegend.length + 1}: Master 16:9 Gameplay Style Anchor`);
    parts.push({ inlineData: anchorInline });
  }
  renderedScenes.forEach((sc) => {
    const inl = dataUrlToInlineData(sc.conceptImageUrl);
    if (inl && sc.conceptImageUrl !== styleAnchorUrl) {
      imageLegend.push(`Image #${imageLegend.length + 1}: Generated Scene "${sc.name}"`);
      parts.push({ inlineData: inl });
    }
  });
  renderedAssets.forEach((as) => {
    const inl = dataUrlToInlineData(as.imageUrl);
    if (inl) {
      imageLegend.push(`Image #${imageLegend.length + 1}: Generated ${as.track} Asset "${as.name}"`);
      parts.push({ inlineData: inl });
    }
  });

  parts.unshift({
    text: `You are a Principal AI Art Pipeline QA Architect evaluating the AssetForge system on "${bible.projectName}".
PIPELINE SNAPSHOT:
${JSON.stringify(manifestSummary, null, 2)}

ATTACHED IMAGES (${imageLegend.length}):
${imageLegend.join('\n') || 'None generated yet — evaluate the compiled Project Bible and pipeline readiness only.'}

Evaluate the system across 4 dimensions (0-100):
1. styleFidelityScore: How accurately do generated outputs (or Bible specs if not yet generated) capture the exact art direction & DO rules while obeying ALL DON'T rules?
2. crossSceneConsistencyScore: Do generated scenes look like the same game build (camera, shader, proportions, HUD), with ZERO poster-collage bleed?
3. assetProductionScore: Are generated assets clean, isolated, and ready for 2D direct use or 3D Image-to-3D?
4. overallSystemGrade: Overall pipeline score (0-100).
5. verdict: "PRODUCTION_READY" | "NEEDS_TUNING" | "FAILING".
6. strengths: 2-3 concise strengths observed.
7. failuresAndFixes: 2-4 concrete issues detected and exact recommended fixes.`,
  });

  const payload = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          styleFidelityScore: { type: 'INTEGER' },
          crossSceneConsistencyScore: { type: 'INTEGER' },
          assetProductionScore: { type: 'INTEGER' },
          overallSystemGrade: { type: 'INTEGER' },
          verdict: { type: 'STRING', enum: ['PRODUCTION_READY', 'NEEDS_TUNING', 'FAILING'] },
          strengths: { type: 'ARRAY', items: { type: 'STRING' } },
          failuresAndFixes: { type: 'ARRAY', items: { type: 'STRING' } },
        },
        required: [
          'styleFidelityScore',
          'crossSceneConsistencyScore',
          'assetProductionScore',
          'overallSystemGrade',
          'verdict',
          'strengths',
          'failuresAndFixes',
        ],
      },
    },
  };

  const result = await fetchWithBackoff(url, payload);
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('System evaluator returned empty response.');
  return JSON.parse(text);
}

// ============================================================================
// 3. CLIENT-SIDE SMART BACKGROUND CUTOUT UTILITY (BFS EDGE FLOOD FILL)
// ============================================================================

function removeSolidBackground(dataUrl, tolerance = 34) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imgData.data;
      const w = canvas.width;
      const h = canvas.height;

      // Sample 4 corners to determine backdrop color (usually near-white)
      const cornerCoords = [
        [2, 2],
        [w - 3, 2],
        [2, h - 3],
        [w - 3, h - 3],
      ];
      let bgR = 0,
        bgG = 0,
        bgB = 0;
      cornerCoords.forEach(([cx, cy]) => {
        const idx = (cy * w + cx) * 4;
        bgR += d[idx];
        bgG += d[idx + 1];
        bgB += d[idx + 2];
      });
      bgR /= 4;
      bgG /= 4;
      bgB /= 4;

      const visited = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;

      const enqueue = (x, y) => {
        const pos = y * w + x;
        if (!visited[pos]) {
          visited[pos] = 1;
          queue[tail++] = pos;
        }
      };

      // Seed entire outer perimeter
      for (let x = 0; x < w; x++) {
        enqueue(x, 0);
        enqueue(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        enqueue(0, y);
        enqueue(w - 1, y);
      }

      const tolSq = tolerance * tolerance * 3;
      const softTolSq = (tolerance + 22) * (tolerance + 22) * 3;

      while (head < tail) {
        const pos = queue[head++];
        const idx = pos * 4;
        const dr = d[idx] - bgR;
        const dg = d[idx + 1] - bgG;
        const db = d[idx + 2] - bgB;
        const distSq = dr * dr + dg * dg + db * db;

        if (distSq <= tolSq) {
          d[idx + 3] = 0;
          const x = pos % w;
          const y = (pos - x) / w;
          if (x > 0) enqueue(x - 1, y);
          if (x < w - 1) enqueue(x + 1, y);
          if (y > 0) enqueue(x, y - 1);
          if (y < h - 1) enqueue(x, y + 1);
        } else if (distSq <= softTolSq) {
          // Soft alpha feathering at edge boundary
          const factor = (Math.sqrt(distSq) - Math.sqrt(tolSq)) / (Math.sqrt(softTolSq) - Math.sqrt(tolSq));
          d[idx + 3] = Math.round(d[idx + 3] * Math.max(0, Math.min(1, factor)));
        }
      }

      ctx.putImageData(imgData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

// ============================================================================
// 3B. BOUNDING-BOX CROPPER, 2D SPRITE ATLAS PACKER, ZIP BUILDER & INDEXEDDB
// ============================================================================

function assetBelongsToScene(asset, sceneId) {
  if (!sceneId || sceneId === 'ALL') return true;
  if (Array.isArray(asset.sceneIds) && asset.sceneIds.length > 0) {
    return asset.sceneIds.includes(sceneId);
  }
  return asset.sceneId === sceneId;
}

// Extract tight zoomed crop from validated scene screenshot using normalized 0-1000 bbox [ymin, xmin, ymax, xmax]
function cropBoundingBox(dataUrl, bbox, padRatio = 0.16) {
  return new Promise((resolve) => {
    if (!dataUrl || !Array.isArray(bbox) || bbox.length !== 4) return resolve(null);
    const [ymin, xmin, ymax, xmax] = bbox.map((v) => Math.max(0, Math.min(1000, Number(v) || 0)));
    if (ymax <= ymin + 6 || xmax <= xmin + 6) return resolve(null);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const boxW = ((xmax - xmin) / 1000) * img.width;
      const boxH = ((ymax - ymin) / 1000) * img.height;
      const padX = boxW * padRatio;
      const padY = boxH * padRatio;
      const sx = Math.max(0, Math.floor((xmin / 1000) * img.width - padX));
      const sy = Math.max(0, Math.floor((ymin / 1000) * img.height - padY));
      const sw = Math.min(img.width - sx, Math.ceil(boxW + padX * 2));
      const sh = Math.min(img.height - sy, Math.ceil(boxH + padY * 2));
      if (sw < 16 || sh < 16) return resolve(null);

      const side = Math.min(512, Math.max(sw, sh, 224));
      const scale = Math.min((side * 0.9) / sw, (side * 0.9) / sh);
      const dw = Math.round(sw * scale);
      const dh = Math.round(sh * scale);

      const canvas = document.createElement('canvas');
      canvas.width = side;
      canvas.height = side;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, side, side);
      ctx.drawImage(img, sx, sy, sw, sh, Math.round((side - dw) / 2), Math.round((side - dh) / 2), dw, dh);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

// Pack 2D-DIRECT cutouts into a Power-of-Two PNG Sprite Atlas + Unity/Godot JSON UV Map
async function build2DSpriteAtlas(assets2D, cellSize = 256) {
  const valid = assets2D.filter((a) => a.cutoutUrl || a.imageUrl);
  if (!valid.length) return null;

  const cols = Math.ceil(Math.sqrt(valid.length));
  const rows = Math.ceil(valid.length / cols);
  const nextPow2 = (v) => Math.pow(2, Math.ceil(Math.log2(Math.max(1, v))));
  const atlasW = nextPow2(cols * cellSize);
  const atlasH = nextPow2(rows * cellSize);

  const canvas = document.createElement('canvas');
  canvas.width = atlasW;
  canvas.height = atlasH;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, atlasW, atlasH);

  const frames = {};
  const pad = Math.round(cellSize * 0.08);
  const inner = cellSize - pad * 2;

  for (let i = 0; i < valid.length; i++) {
    const asset = valid[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cellX = col * cellSize;
    const cellY = row * cellSize;

    await new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const scale = Math.min(inner / img.width, inner / img.height);
        const dw = Math.round(img.width * scale);
        const dh = Math.round(img.height * scale);
        const dx = cellX + Math.round((cellSize - dw) / 2);
        const dy = cellY + Math.round((cellSize - dh) / 2);
        ctx.drawImage(img, dx, dy, dw, dh);

        const slug = asset.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
        frames[`${slug}.png`] = {
          assetId: asset.id,
          category: asset.category,
          frame: { x: cellX, y: cellY, w: cellSize, h: cellSize },
          uv: {
            u0: Number((cellX / atlasW).toFixed(5)),
            v0: Number((cellY / atlasH).toFixed(5)),
            u1: Number(((cellX + cellSize) / atlasW).toFixed(5)),
            v1: Number(((cellY + cellSize) / atlasH).toFixed(5)),
          },
          sourceSize: { w: cellSize, h: cellSize },
        };
        resolve();
      };
      img.onerror = resolve;
      img.src = asset.cutoutUrl || asset.imageUrl;
    });
  }

  return {
    atlasDataUrl: canvas.toDataURL('image/png'),
    json: {
      meta: {
        app: 'AssetForge Studio',
        image: 'sprite_atlas_2d.png',
        format: 'RGBA8888',
        size: { w: atlasW, h: atlasH },
        cellSize,
        spriteCount: valid.length,
      },
      frames,
    },
  };
}

// Pure JS Store-Mode ZIP Archive Builder (Zero external deps)
const CRC32_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function computeCrc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function dataUrlToUint8Array(dataUrl) {
  if (!dataUrl || !dataUrl.includes(',')) return null;
  const binary = atob(dataUrl.split(',')[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function buildZipBlob(entries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.path);
    const dataBytes = typeof entry.data === 'string' ? encoder.encode(entry.data) : entry.data;
    if (!dataBytes) continue;
    const crc = computeCrc32(dataBytes);

    // Local File Header (30 bytes + filename)
    const lh = new ArrayBuffer(30);
    const lhv = new DataView(lh);
    lhv.setUint32(0, 0x04034b50, true);
    lhv.setUint16(4, 20, true);
    lhv.setUint16(6, 0, true);
    lhv.setUint16(8, 0, true); // Store
    lhv.setUint16(10, 0, true);
    lhv.setUint16(12, 0, true);
    lhv.setUint32(14, crc, true);
    lhv.setUint32(18, dataBytes.length, true);
    lhv.setUint32(22, dataBytes.length, true);
    lhv.setUint16(26, nameBytes.length, true);
    lhv.setUint16(28, 0, true);

    localParts.push(new Uint8Array(lh), nameBytes, dataBytes);

    // Central Directory Header (46 bytes + filename)
    const cd = new ArrayBuffer(46);
    const cdv = new DataView(cd);
    cdv.setUint32(0, 0x02014b50, true);
    cdv.setUint16(4, 20, true);
    cdv.setUint16(6, 20, true);
    cdv.setUint16(8, 0, true);
    cdv.setUint16(10, 0, true);
    cdv.setUint16(12, 0, true);
    cdv.setUint16(14, 0, true);
    cdv.setUint32(16, crc, true);
    cdv.setUint32(20, dataBytes.length, true);
    cdv.setUint32(24, dataBytes.length, true);
    cdv.setUint16(28, nameBytes.length, true);
    cdv.setUint16(30, 0, true);
    cdv.setUint16(32, 0, true);
    cdv.setUint16(34, 0, true);
    cdv.setUint16(36, 0, true);
    cdv.setUint32(38, 0, true);
    cdv.setUint32(42, offset, true);

    centralParts.push(new Uint8Array(cd), nameBytes);
    offset += 30 + nameBytes.length + dataBytes.length;
  }

  let cdSize = 0;
  centralParts.forEach((p) => (cdSize += p.length));

  const eocd = new ArrayBuffer(22);
  const ev = new DataView(eocd);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, new Uint8Array(eocd)], { type: 'application/zip' });
}

// Pure JS ZIP Archive Reader (Supports Store [0] & Deflate [8] via native DecompressionStream)
async function inflateRawBytes(compressedBytes) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('This browser does not support native DecompressionStream for deflated ZIP entries.');
  }
  const stream = new Blob([compressedBytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const arrayBuf = await new Response(stream).arrayBuffer();
  return new Uint8Array(arrayBuf);
}

function imageBytesToPngDataUrl(bytes, mimeType) {
  return new Promise((resolve) => {
    const blob = new Blob([bytes], { type: mimeType });
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(objectUrl);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        URL.revokeObjectURL(objectUrl);
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(blob);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(blob);
    };
    img.src = objectUrl;
  });
}

async function parseProjectZipFile(file) {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const view = new DataView(buf);
  const decoder = new TextDecoder('utf-8');

  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Invalid ZIP archive: End of Central Directory header not found.');
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);

  const docs = {};
  const references = [];
  let pos = cdOffset;

  for (let i = 0; i < totalEntries; i++) {
    if (pos + 46 > bytes.length || view.getUint32(pos, true) !== 0x02014b50) break;

    const method = view.getUint16(pos + 10, true);
    const compressedSize = view.getUint32(pos + 20, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localHeaderOffset = view.getUint32(pos + 42, true);

    const entryPath = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    pos += 46 + nameLen + extraLen + commentLen;

    if (entryPath.endsWith('/') || entryPath.startsWith('__MACOSX/') || entryPath.split('/').pop()?.startsWith('._')) {
      continue;
    }

    if (localHeaderOffset + 30 > bytes.length || view.getUint32(localHeaderOffset, true) !== 0x04034b50) {
      continue;
    }

    const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
    const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
    const compressedSlice = bytes.subarray(dataStart, dataStart + compressedSize);

    let fileBytes;
    if (method === 0) {
      fileBytes = compressedSlice;
    } else if (method === 8) {
      fileBytes = await inflateRawBytes(compressedSlice);
    } else {
      continue;
    }

    const lower = entryPath.toLowerCase();
    const baseName = entryPath.split('/').pop() || entryPath;

    if (lower.endsWith('.md') || lower.endsWith('.txt')) {
      const key = docs[baseName] ? entryPath : baseName;
      docs[key] = decoder.decode(fileBytes);
    } else if (
      lower.endsWith('.png') ||
      lower.endsWith('.jpg') ||
      lower.endsWith('.jpeg') ||
      lower.endsWith('.webp')
    ) {
      const mime = lower.endsWith('.webp')
        ? 'image/webp'
        : lower.endsWith('.jpg') || lower.endsWith('.jpeg')
        ? 'image/jpeg'
        : 'image/png';
      const pngDataUrl = await imageBytesToPngDataUrl(fileBytes, mime);
      references.push({ path: entryPath, name: baseName, dataUrl: pngDataUrl });
    }
  }

  return { docs, references };
}

// IndexedDB Workspace Persistence
const IDB_NAME = 'AssetForgeStudioDB';
const IDB_STORE = 'workspace_v1';

function openStudioDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'));
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSaveState(payload) {
  const db = await openStudioDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(payload, 'current_project');
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

async function idbLoadState() {
  const db = await openStudioDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get('current_project');
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function idbClearState() {
  const db = await openStudioDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).delete('current_project');
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

// ============================================================================
// 4. PYTHON LANGGRAPH CODE GENERATOR (EXPORT TAB)
// ============================================================================

function generateLangGraphPythonCode(bible, scenes, assets, threshold, maxRetries) {
  const paletteLines = bible.colorPalette.map((c) => `    "${c.name}": "${c.hex}",`).join('\n');
  const sceneLines = scenes
    .map(
      (s) =>
        `    {"id": "${s.id}", "name": ${JSON.stringify(s.name)}, "mood": ${JSON.stringify(s.mood)}, "description": ${JSON.stringify(s.description)}},`
    )
    .join('\n');
  const assetListLines = assets
    .map(
      (a) =>
        `    {"id": "${a.id}", "scene_id": "${a.sceneId || 'scene-5-1'}", "name": ${JSON.stringify(a.name)}, "track": "${a.track}", "layer": ${JSON.stringify(a.layer || 'Props')}, "category": ${JSON.stringify(a.category)}, "spec": ${JSON.stringify(a.spec)}},`
    )
    .join('\n');

  return `"""
AssetForge LangGraph Production Pipeline — ${bible.projectName}
Flow: Doc Bible -> AI Scene Director -> HITL Scene Validation Gate -> Scene Decomposition -> Dual-Track Asset Gen + Vision QA Loop

Install dependencies:
  pip install langgraph langchain-google-genai google-genai pydantic pillow rembg
"""

import os
import json
from typing import TypedDict, List, Optional, Literal
from pathlib import Path
from pydantic import BaseModel, Field
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.types import interrupt
from google import genai
from google.genai import types

# Initialize Gemini SDK (uses GEMINI_API_KEY env var)
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY", ""))

STYLE_BIBLE = {
    "project_name": ${JSON.stringify(bible.projectName)},
    "art_style": ${JSON.stringify(bible.artStyleSummary)},
    "lighting": ${JSON.stringify(bible.lightingDirection)},
    "track_2d_rules": ${JSON.stringify(bible.track2DRules)},
    "track_3d_prep_rules": ${JSON.stringify(bible.track3DPrepRules)},
    "palette": {
${paletteLines}
    },
}

SCENE_MANIFEST = [
${sceneLines}
]

ASSET_MANIFEST = [
${assetListLines}
]

PASS_THRESHOLD = ${threshold}
MAX_RETRIES = ${maxRetries}
OUTPUT_DIR = Path("./generated_assets")
OUTPUT_DIR.mkdir(exist_ok=True)


class QAReport(BaseModel):
    style_score: int = Field(ge=0, le=100)
    palette_score: int = Field(ge=0, le=100)
    technical_score: int = Field(ge=0, le=100)
    overall_score: int = Field(ge=0, le=100)
    passed: bool
    critique: str
    refined_fix_instruction: str


class AssetGraphState(TypedDict):
    scene_spec: dict
    master_style_anchor_path: Optional[str]
    neutral_material_anchor_path: Optional[str]  # Dedicated 1:1 flat-lit anchor for 3D-Prep albedo lock
    scene_concept_path: Optional[str]
    crop_reference_path: Optional[str]           # Zoomed BBox crop extracted from validated scene
    scene_validated: bool
    scene_feedback: str
    current_asset: dict
    prompt: str
    generated_image_path: Optional[str]
    turnaround_4view_path: Optional[str]         # 2x2 Orthographic turnaround for Image-to-3D
    qa_report: Optional[dict]
    retries: int
    status: Literal["pending", "approved", "needs_manual_review"]

# --- NODE 1: AI Scene Director (Generates 16:9 Gameplay Screenshot Chained to Master Anchor) ---
def scene_director_node(state: AssetGraphState):
    scene = state["scene_spec"]
    feedback = state.get("scene_feedback", "")
    anchor_path = state.get("master_style_anchor_path")
    prompt = (
        f"Create ONE single full-bleed 16:9 IN-GAME GAMEPLAY SCREENSHOT for {STYLE_BIBLE['project_name']} — {scene['name']}.\\n"
        f"Mood: {scene['mood']}\\nLayout: {scene['description']}\\n"
        f"Art Style: {STYLE_BIBLE['art_style']}\\n"
        f"CRITICAL SAME-GAME LOCK: Match the exact 3D shader, camera projection, character proportions, and mobile HUD chrome of the attached master style anchor (NEVER render a poster collage or style sheet).\\n"
        f"{'DIRECTOR REVISION FEEDBACK: ' + feedback if feedback else ''}"
    )
    contents = [prompt]
    if anchor_path and Path(anchor_path).exists():
        contents.append(types.Part.from_bytes(data=Path(anchor_path).read_bytes(), mime_type="image/png"))

    response = client.models.generate_content(
        model="gemini-3.1-flash-image",
        contents=contents,
        config=types.GenerateContentConfig(
            response_modalities=["IMAGE"],
            image_config=types.ImageConfig(aspect_ratio="16:9"),
        ),
    )
    out_path = OUTPUT_DIR / f"{scene['id']}_gameplay_screenshot.png"
    for part in response.candidates[0].content.parts:
        if part.inline_data:
            out_path.write_bytes(part.inline_data.data)
            break
    return {
        "scene_concept_path": str(out_path),
        "master_style_anchor_path": anchor_path or str(out_path),
        "scene_validated": False,
    }


# --- NODE 4: Dual-Reference Scene/BBox/Neutral-Anchored Asset Generator (gemini-3.1-flash-image) ---
def generate_asset_node(state: AssetGraphState):
    is_3d = state["current_asset"]["track"] == "3D-PREP"
    contents = [state["prompt"]]
    # Reference #1: Zoomed BBox crop from validated scene (if detected)
    if state.get("crop_reference_path") and Path(state["crop_reference_path"]).exists():
        contents.append(types.Part.from_bytes(data=Path(state["crop_reference_path"]).read_bytes(), mime_type="image/png"))
    # Reference #2: Neutral Material Anchor (for 3D-PREP albedo lock) or Validated Scene Anchor
    anchor_path = (
        state.get("neutral_material_anchor_path")
        if is_3d and state.get("neutral_material_anchor_path")
        else state["scene_concept_path"]
    )
    if anchor_path and Path(anchor_path).exists():
        contents.append(types.Part.from_bytes(data=Path(anchor_path).read_bytes(), mime_type="image/png"))

    response = client.models.generate_content(
        model="gemini-3.1-flash-image",
        contents=contents,
        config=types.GenerateContentConfig(
            response_modalities=["IMAGE"],
            image_config=types.ImageConfig(aspect_ratio="1:1"),
        ),
    )

    asset_id = state["current_asset"]["id"]
    out_path = OUTPUT_DIR / f"{asset_id}_try{state['retries']}.png"
    for part in response.candidates[0].content.parts:
        if part.inline_data:
            out_path.write_bytes(part.inline_data.data)
            break

    return {"generated_image_path": str(out_path)}


# --- NODE 4B: 4-View Orthographic Turnaround Sheet (3D-PREP only, post-QA) ---
def generate_4view_turnaround_node(state: AssetGraphState):
    if state["current_asset"]["track"] != "3D-PREP" or state["status"] != "approved":
        return {}
    hero_bytes = Path(state["generated_image_path"]).read_bytes()
    prompt = (
        f"Create a precision 2x2 orthographic 4-view turnaround sheet (Front, Right, Back, Left) "
        f"of the exact asset '{state['current_asset']['name']}' on pure solid #FFFFFF background, "
        f"neutral flat lighting, zero gridlines, zero text, zero floor shadows."
    )
    response = client.models.generate_content(
        model="gemini-3.1-flash-image",
        contents=[prompt, types.Part.from_bytes(data=hero_bytes, mime_type="image/png")],
        config=types.GenerateContentConfig(
            response_modalities=["IMAGE"],
            image_config=types.ImageConfig(aspect_ratio="1:1"),
        ),
    )
    out_path = OUTPUT_DIR / f"{state['current_asset']['id']}_4view_turnaround.png"
    for part in response.candidates[0].content.parts:
        if part.inline_data:
            out_path.write_bytes(part.inline_data.data)
            break
    return {"turnaround_4view_path": str(out_path)}


# --- NODE 5: Vision-LLM QA Critic (gemini-3-flash-preview) ---
def vision_qa_critic_node(state: AssetGraphState):
    anchor_bytes = Path(state["scene_concept_path"]).read_bytes()
    asset_bytes = Path(state["generated_image_path"]).read_bytes()
    asset = state["current_asset"]

    response = client.models.generate_content(
        model="gemini-3-flash-preview",
        contents=[
            f"Evaluate image #2 ({asset['name']}, {asset['track']}) against validated scene #1. "
            f"Pass threshold: {PASS_THRESHOLD}/100. Spec: {asset['spec']}",
            types.Part.from_bytes(data=anchor_bytes, mime_type="image/png"),
            types.Part.from_bytes(data=asset_bytes, mime_type="image/png"),
        ],
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=QAReport,
        ),
    )
    report = json.loads(response.text)
    next_status = "approved" if report["passed"] else (
        "needs_manual_review" if state["retries"] >= MAX_RETRIES else "pending"
    )
    return {
        "qa_report": report,
        "retries": state["retries"] + (0 if report["passed"] else 1),
        "status": next_status,
    }


def route_after_qa(state: AssetGraphState):
    if state["status"] == "approved":
        return "turnaround_4view" if state["current_asset"]["track"] == "3D-PREP" else END
    if state["status"] == "needs_manual_review":
        return END
    return "build_prompt"


# --- COMPILE STATEFUL GRAPH ---
builder = StateGraph(AssetGraphState)
builder.add_node("scene_director", scene_director_node)
builder.add_node("validate_scene", validate_scene_gate)
builder.add_node("build_prompt", build_prompt_node)
builder.add_node("generate_asset", generate_asset_node)
builder.add_node("vision_critic", vision_qa_critic_node)
builder.add_node("turnaround_4view", generate_4view_turnaround_node)

builder.add_edge(START, "scene_director")
builder.add_edge("scene_director", "validate_scene")
builder.add_conditional_edges("validate_scene", route_after_scene_gate)
builder.add_edge("build_prompt", "generate_asset")
builder.add_edge("generate_asset", "vision_critic")
builder.add_conditional_edges("vision_critic", route_after_qa)
builder.add_edge("turnaround_4view", END)
if __name__ == "__main__":
    print(f"Compiled LangGraph pipeline for {STYLE_BIBLE['project_name']} ({len(SCENE_MANIFEST)} scenes, {len(ASSET_MANIFEST)} assets).")
`;
}

// ============================================================================
// 5. MAIN STUDIO APPLICATION
// ============================================================================

export default function App() {
  // Core Navigation & Project State
  const [activeTab, setActiveTab] = useState('scenes'); // 'docs' | 'scenes' | 'bible' | 'forge' | 'composer' | 'export'
  const [docs, setDocs] = useState(INITIAL_DOCS);
  const [selectedDocName, setSelectedDocName] = useState('ADD.md');
  const [bible, setBible] = useState(INITIAL_BIBLE);
  const [scenes, setScenes] = useState(INITIAL_SCENES);
  const [selectedSceneId, setSelectedSceneId] = useState('scene-5-1');
  const [assets, setAssets] = useState(INITIAL_ASSETS);

  // Reference Architecture:
  // 1) styleSheetUrl + safeStyleCropUrl = Optional multi-panel Art Style Sheet (DO-only cropped)
  // 2) styleAnchorUrl = Locked 16:9 Master Gameplay Screenshot Anchor (for Cross-Scene consistency)
  // 3) neutralMaterialAnchorUrl = Locked 1:1 Neutral Studio Material Anchor (for 3D-Prep albedo lock)
  const [styleSheetUrl, setStyleSheetUrl] = useState(null);
  const [styleSheetMeta, setStyleSheetMeta] = useState(null);
  const [safeStyleCropUrl, setSafeStyleCropUrl] = useState(null);
  const [styleAnchorUrl, setStyleAnchorUrl] = useState(null);
  const [anchorApproved, setAnchorApproved] = useState(false);
  const [neutralMaterialAnchorUrl, setNeutralMaterialAnchorUrl] = useState(null);

  // System Evaluation & Validation Bench State
  const [evalReport, setEvalReport] = useState(null);
  const [isRunningEval, setIsRunningEval] = useState(false);

  // Pipeline Settings
  const [qaThreshold, setQaThreshold] = useState(78);
  const [maxRetries, setMaxRetries] = useState(2);
  const [sceneFilter, setSceneFilter] = useState('ALL');
  const [trackFilter, setTrackFilter] = useState('ALL');
  const [scopeFilter, setScopeFilter] = useState('ALL'); // 'ALL' | 'SHARED' | 'UNIQUE'
  const [layerFilter, setLayerFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCutouts, setShowCutouts] = useState(true);

  // Active Execution States
  const [activeGraphNode, setActiveGraphNode] = useState(null);
  const [isCompilingDocs, setIsCompilingDocs] = useState(false);
  const [isDirectingScenes, setIsDirectingScenes] = useState(false);
  const [generatingSceneId, setGeneratingSceneId] = useState(null);
  const [isBatchGeneratingScenes, setIsBatchGeneratingScenes] = useState(false);
  const [sceneScreenshotMode, setSceneScreenshotMode] = useState('gameplay'); // 'gameplay' | 'clean'
  const [autoAlignScenes, setAutoAlignScenes] = useState(true);
  const [isPlanningAssets, setIsPlanningAssets] = useState(false);
  const [isGeneratingAnchor, setIsGeneratingAnchor] = useState(false);
  const [runningAssetId, setRunningAssetId] = useState(null);
  const [generatingTurnaroundId, setGeneratingTurnaroundId] = useState(null);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [isAuditingScene, setIsAuditingScene] = useState(false);
  const [sceneFeedbackInput, setSceneFeedbackInput] = useState('');
  const feedbackInputRef = useRef(null);

  // Production Export & IndexedDB State
  const [idbHydrated, setIdbHydrated] = useState(false);
  const [idbStatus, setIdbStatus] = useState('loading'); // 'loading' | 'saving' | 'saved' | 'error'
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [atlasModal, setAtlasModal] = useState(null); // { atlasDataUrl, json, cellSize }
  const [atlasCellSize, setAtlasCellSize] = useState(256);
  const [isBuildingAtlas, setIsBuildingAtlas] = useState(false);
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [isImportingZip, setIsImportingZip] = useState(false);
  const [importProgressMsg, setImportProgressMsg] = useState('');
  const [previewMode, setPreviewMode] = useState('hero'); // 'hero' | '4view' | 'turntable'
  const [turntableIdx, setTurntableIdx] = useState(0); // 0:Front, 1:Right, 2:Back, 3:Left
  const [turntableAutoSpin, setTurntableAutoSpin] = useState(false);
  const [imageTo3DEndpoint, setImageTo3DEndpoint] = useState('http://localhost:8000/api/image-to-3d');
  const [isSendingTo3D, setIsSendingTo3D] = useState(false);

  // Scene Composer State
  const [composerBackdropMode, setComposerBackdropMode] = useState('anchor'); // 'anchor' | 'courtyard'
  const [placedItems, setPlacedItems] = useState([]);
  const [selectedPlacedId, setSelectedPlacedId] = useState(null);
  const [draggingId, setDraggingId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const composerStageRef = useRef(null);
  const [sceneAuditResult, setSceneAuditResult] = useState(null);

  // UI & Trace Log State
  const [traceLogs, setTraceLogs] = useState([
    {
      id: 'init-1',
      time: new Date().toLocaleTimeString(),
      node: 'SYSTEM',
      level: 'info',
      message:
        'Loaded Sunny Café Rush Hour (9 design docs, 3 scenes, 34 modular assets). Pin a Master Anchor or generate Scene 1 to lock style across levels.',
    },
  ]);
  const [showTraceDrawer, setShowTraceDrawer] = useState(false);
  const [toast, setToast] = useState(null);
  const [previewModal, setPreviewModal] = useState(null);
  const [manualEditModal, setManualEditModal] = useState(null);
  const [addAssetModal, setAddAssetModal] = useState(false);
  const [newAssetDraft, setNewAssetDraft] = useState({
    name: '',
    track: '3D-PREP',
    category: 'Hero Prop',
    spec: '',
  });
  const [addSceneModal, setAddSceneModal] = useState(false);
  const [newSceneDraft, setNewSceneDraft] = useState({
    name: '',
    mood: 'Golden-hour cozy stylized afternoon',
    cameraAngle: 'Isometric 3/4 diorama (~35° pitch, 45° yaw)',
    gameplayFocus: '',
    description: '',
    keyElementsText: '',
  });

  const addLog = useCallback((node, message, level = 'info') => {
    setTraceLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        time: new Date().toLocaleTimeString(),
        node,
        level,
        message,
      },
      ...prev.slice(0, 99),
    ]);
  }, []);

  const pushToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  // IndexedDB Auto-Load on Mount
  useEffect(() => {
    let active = true;
    idbLoadState()
      .then((saved) => {
        if (!active) return;
        if (saved) {
          if (saved.docs) setDocs(saved.docs);
          if (saved.bible) setBible(saved.bible);
          if (Array.isArray(saved.scenes) && saved.scenes.length > 0) setScenes(saved.scenes);
          if (Array.isArray(saved.assets) && saved.assets.length > 0) setAssets(saved.assets);
          if (saved.styleSheetUrl !== undefined) setStyleSheetUrl(saved.styleSheetUrl);
          if (saved.styleSheetMeta !== undefined) setStyleSheetMeta(saved.styleSheetMeta);
          if (saved.safeStyleCropUrl !== undefined) setSafeStyleCropUrl(saved.safeStyleCropUrl);
          if (saved.styleAnchorUrl !== undefined) setStyleAnchorUrl(saved.styleAnchorUrl);
          if (saved.anchorApproved !== undefined) setAnchorApproved(saved.anchorApproved);
          if (saved.neutralMaterialAnchorUrl !== undefined)
            setNeutralMaterialAnchorUrl(saved.neutralMaterialAnchorUrl);
          if (Array.isArray(saved.placedItems)) setPlacedItems(saved.placedItems);
          if (saved.selectedSceneId) setSelectedSceneId(saved.selectedSceneId);
          if (saved.imageTo3DEndpoint) setImageTo3DEndpoint(saved.imageTo3DEndpoint);
          addLog('STORAGE', 'Restored saved workspace & generated assets from local IndexedDB.', 'success');
        }
        setIdbHydrated(true);
        setIdbStatus('saved');
      })
      .catch(() => {
        if (!active) return;
        setIdbHydrated(true);
        setIdbStatus('error');
      });
    return () => {
      active = false;
    };
  }, [addLog]);

  // Debounced IndexedDB Auto-Save whenever workspace state changes
  useEffect(() => {
    if (!idbHydrated) return;
    setIdbStatus('saving');
    const timer = setTimeout(() => {
      idbSaveState({
        docs,
        bible,
        scenes,
        assets,
        styleSheetUrl,
        styleSheetMeta,
        safeStyleCropUrl,
        styleAnchorUrl,
        anchorApproved,
        neutralMaterialAnchorUrl,
        placedItems,
        selectedSceneId,
        imageTo3DEndpoint,
        savedAt: Date.now(),
      })
        .then(() => setIdbStatus('saved'))
        .catch(() => setIdbStatus('error'));
    }, 650);
    return () => clearTimeout(timer);
  }, [
    idbHydrated,
    docs,
    bible,
    scenes,
    assets,
    styleSheetUrl,
    styleSheetMeta,
    safeStyleCropUrl,
    styleAnchorUrl,
    anchorApproved,
    neutralMaterialAnchorUrl,
    placedItems,
    selectedSceneId,
    imageTo3DEndpoint,
  ]);

  // Auto-spin timer for 4-View 3D Turntable Scrubber
  useEffect(() => {
    if (!turntableAutoSpin || !previewModal?.turnaroundUrl || previewMode !== 'turntable') return;
    const interval = setInterval(() => {
      setTurntableIdx((i) => (i + 1) % 4);
    }, 750);
    return () => clearInterval(interval);
  }, [turntableAutoSpin, previewModal, previewMode]);

  // Keep Preview Modal synced with latest asset state (e.g. after take switch or turnaround gen)
  useEffect(() => {
    if (!previewModal) return;
    const fresh = assets.find((a) => a.id === previewModal.id);
    if (fresh && fresh !== previewModal) {
      setPreviewModal(fresh);
    }
  }, [assets, previewModal]);

  // Reset entire IndexedDB workspace back to defaults
  const handleResetWorkspace = async () => {
    try {
      await idbClearState();
    } catch {
      // ignore
    }
    setDocs(INITIAL_DOCS);
    setBible(INITIAL_BIBLE);
    setScenes(INITIAL_SCENES);
    setAssets(INITIAL_ASSETS);
    setStyleSheetUrl(null);
    setStyleSheetMeta(null);
    setSafeStyleCropUrl(null);
    setStyleAnchorUrl(null);
    setAnchorApproved(false);
    setNeutralMaterialAnchorUrl(null);
    setEvalReport(null);
    setPlacedItems([]);
    setSelectedSceneId('scene-5-1');
    setSceneAuditResult(null);
    setShowResetConfirm(false);
    addLog('STORAGE', 'Cleared IndexedDB and restored default Sunny Café Rush Hour workspace.', 'warn');
    pushToast('Workspace reset to fresh defaults!', 'info');
  };

  // Load the Project Switchback Case Study Preset (for rapid testing & validation)
  const handleLoadSwitchbackPreset = () => {
    setDocs(SWITCHBACK_PRESET.docs);
    setSelectedDocName('ADD.md');
    setBible(SWITCHBACK_PRESET.bible);
    setScenes(SWITCHBACK_PRESET.scenes);
    setSelectedSceneId(SWITCHBACK_PRESET.scenes[0].id);
    setAssets(SWITCHBACK_PRESET.assets);
    setStyleSheetUrl(null);
    setStyleSheetMeta(null);
    setSafeStyleCropUrl(null);
    setStyleAnchorUrl(null);
    setAnchorApproved(false);
    setNeutralMaterialAnchorUrl(null);
    setPlacedItems([]);
    setSceneAuditResult(null);
    setEvalReport(null);
    setSceneFilter('ALL');
    setLayerFilter('ALL');
    addLog(
      'CASE_STUDY',
      'Loaded Project Switchback (Detailed Low-Poly Party-Brawler, dark-theme HUD, strict adult proportions / NO-chibi negative rules). Upload approved_visual_concept.png or Switchback.zip, then run scenes & Eval!',
      'success'
    );
    pushToast('Loaded Project Switchback test workspace! Upload approved_visual_concept.png or generate scenes.', 'success');
  };

  // Node 0 Helper: Classify any uploaded/imported reference image & isolate DO-only crop if it is an Art Style Sheet
  const ingestVisualReference = async (dataUrl, sourceName = 'reference.png') => {
    addLog('REF_GATE', `Inspecting "${sourceName}" to detect Art Style Sheet vs 16:9 Gameplay Screenshot...`);
    try {
      const meta = await runReferenceClassifierNode(dataUrl);
      if (meta && meta.referenceType === 'STYLE_SHEET') {
        setStyleSheetUrl(dataUrl);
        setStyleSheetMeta(meta);
        // CRITICAL: Do NOT set a multi-panel vertical poster as the 16:9 Gameplay Style Anchor!
        setStyleAnchorUrl(null);
        setAnchorApproved(true);

        let extractedCrop = null;
        if (Array.isArray(meta.safeHeroCropBbox) && meta.safeHeroCropBbox.length === 4) {
          extractedCrop = await cropBoundingBox(dataUrl, meta.safeHeroCropBbox, 0.02);
        }
        setSafeStyleCropUrl(extractedCrop);

        // Merge any explicit DON'T rules detected on the style sheet into Bible negatives
        if (Array.isArray(meta.extractedDontRules) && meta.extractedDontRules.length > 0) {
          setBible((prev) => ({
            ...prev,
            uiTheme: meta.uiTheme || prev.uiTheme || 'light',
            negativeRules: Array.from(new Set([...(prev.negativeRules || []), ...meta.extractedDontRules])),
          }));
        }

        addLog(
          'REF_GATE',
          `Detected ART STYLE SHEET (${meta.hasDontExamples ? 'contains red DON\'T panel — quarantined!' : 'multi-panel'}). ${
            extractedCrop ? 'Extracted clean DO-only hero artwork crop.' : 'Using sheet strictly for style/palette.'
          } Scene #1 will seed the 16:9 Master Gameplay Anchor!`,
          'success'
        );
        return { isStyleSheet: true, meta, safeCropUrl: extractedCrop };
      } else {
        setStyleAnchorUrl(dataUrl);
        setAnchorApproved(true);
        if (meta) {
          setStyleSheetMeta(meta);
          setBible((prev) => ({ ...prev, uiTheme: meta.uiTheme || prev.uiTheme || 'light' }));
        }
        addLog('REF_GATE', `Detected single ${meta?.referenceType || 'GAMEPLAY_SCREENSHOT'}. Locked as Master 16:9 Gameplay Anchor.`, 'success');
        return { isStyleSheet: false, meta, safeCropUrl: null };
      }
    } catch (err) {
      // Safe fallback
      setStyleAnchorUrl(dataUrl);
      setAnchorApproved(true);
      addLog('REF_GATE', `Reference classification fallback (${err.message}); attached directly.`, 'warn');
      return { isStyleSheet: false, meta: null, safeCropUrl: null };
    }
  };

  // Pin any approved 3D-PREP asset (or uploaded neutral studio sheet) as Neutral Material Anchor
  const handlePinNeutralAnchor = (imageUrl, label = 'Neutral Studio Ref') => {
    if (!imageUrl) return;
    setNeutralMaterialAnchorUrl(imageUrl);
    addLog(
      'MATERIAL_LOCK',
      `Pinned "${label}" as the Neutral Material Anchor (1:1) for flat-lit 3D-PREP albedo consistency.`,
      'success'
    );
    pushToast(`Pinned "${label}" as Neutral Material Anchor for 3D-PREP!`, 'success');
  };

  // Node 1: Compile Markdown Docs -> Project Bible JSON (now Multimodal with Style Sheet + Filtered Art Docs!)
  const handleCompileDocs = async () => {
    setIsCompilingDocs(true);
    setActiveGraphNode('compile');
    const { includedNames, excludedNames } = filterArtRelevantDocs(docs);
    addLog(
      'DOC_COMPILER',
      `Compiling ${includedNames.length} art/design docs${
        excludedNames.length ? ` (filtered out ${excludedNames.length} non-art docs: ${excludedNames.join(', ')})` : ''
      }${styleSheetUrl ? ' + attached Art Style Sheet' : ''} into Project Bible JSON...`
    );
    try {
      const compiled = await runDocCompilerNode(docs, styleSheetUrl || styleAnchorUrl);
      if (styleSheetMeta?.extractedDontRules?.length) {
        compiled.negativeRules = Array.from(
          new Set([...(compiled.negativeRules || []), ...styleSheetMeta.extractedDontRules])
        );
      }
      setBible(compiled);
      addLog(
        'DOC_COMPILER',
        `Compiled Project Bible for "${compiled.projectName}" (${compiled.uiTheme} UI, ${compiled.colorPalette.length} palette tokens, ${compiled.negativeRules.length} negative rules).`,
        'success'
      );
      pushToast(`Compiled Project Bible for "${compiled.projectName}"!`, 'success');
      setActiveTab('bible');
    } catch (err) {
      addLog('DOC_COMPILER', `Compilation failed: ${err.message}`, 'error');
      pushToast(`Doc compilation error: ${err.message}`, 'error');
    } finally {
      setIsCompilingDocs(false);
      setActiveGraphNode(null);
    }
  };

  // Node 2A: AI Scene Director — Plan Scenes from Docs
  const handleDirectScenesFromDocs = async () => {
    setIsDirectingScenes(true);
    setActiveGraphNode('scenes');
    addLog('SCENE_DIRECTOR', 'AI Director reading filtered LDD/WDD/GDD/ADD to propose playable game scenes...');
    try {
      const plannedScenes = await runSceneDirectorPlannerNode(docs, bible, styleSheetUrl || styleAnchorUrl);
      setScenes(plannedScenes);
      if (plannedScenes[0]) setSelectedSceneId(plannedScenes[0].id);
      addLog('SCENE_DIRECTOR', `Planned ${plannedScenes.length} cohesive scenes ready for gameplay screenshot rendering & validation.`, 'success');
      pushToast(`AI Scene Director planned ${plannedScenes.length} scenes from your docs!`, 'success');
    } catch (err) {
      addLog('SCENE_DIRECTOR', `Scene planning failed: ${err.message}`, 'error');
      pushToast(`Scene Director error: ${err.message}`, 'error');
    } finally {
      setIsDirectingScenes(false);
      setActiveGraphNode(null);
    }
  };

  // Node 2B: AI Scene Director — Render or Revise Scene Gameplay Screenshot (with Style-Sheet Quarantine + Cross-Scene Anchor Lock + Auto-Align)
  const handleGenerateSceneConcept = async (
    sceneId,
    feedbackNote = '',
    sceneOverride = null,
    anchorOverrideUrl = null,
    forceRealignOnly = false
  ) => {
    const scene = sceneOverride || scenes.find((s) => s.id === sceneId);
    if (!scene) return null;

    // Resolve 16:9 Master Gameplay Anchor (never use a vertical multi-panel Style Sheet as a gameplay anchor!)
    const fallbackSiblingAnchor =
      scenes.find((s) => s.id !== sceneId && s.status === 'approved' && s.conceptImageUrl)?.conceptImageUrl ||
      scenes.find((s) => s.id !== sceneId && s.conceptImageUrl)?.conceptImageUrl ||
      null;
    const effectiveMasterAnchor =
      anchorOverrideUrl || (styleAnchorUrl !== scene.conceptImageUrl ? styleAnchorUrl : null) || fallbackSiblingAnchor;

    // Safe DO-only artwork crop extracted from an Art Style Sheet (if present)
    const activeSheetCrop = safeStyleCropUrl || (!effectiveMasterAnchor ? styleSheetUrl : null);

    const siblingRefs = scenes
      .filter((s) => s.id !== sceneId && s.status === 'approved' && s.conceptImageUrl && s.conceptImageUrl !== effectiveMasterAnchor)
      .slice(0, 1)
      .map((s) => s.conceptImageUrl);

    setGeneratingSceneId(sceneId);
    setActiveGraphNode('scenes');
    setScenes((prev) =>
      prev.map((s) => (s.id === sceneId ? { ...s, status: forceRealignOnly ? 'aligning' : 'generating' } : s))
    );
    const modeLabel = sceneScreenshotMode === 'gameplay' ? 'gameplay screenshot' : 'clean scene diorama';
    addLog(
      'SCENE_DIRECTOR',
      feedbackNote
        ? `[${scene.name}] Revising ${modeLabel}${effectiveMasterAnchor ? ' (locked to 16:9 Gameplay Anchor)' : ''}: "${feedbackNote}"...`
        : `[${scene.name}] Generating 16:9 ${modeLabel}${
            effectiveMasterAnchor
              ? ' chained to Master 16:9 Gameplay Anchor'
              : activeSheetCrop
              ? ' guided by Safe DO-Only Style Sheet Crop (seeding Scene #1 Gameplay Anchor)'
              : ' from compiled Project Bible'
          }...`
    );

    try {
      let conceptUrl = await runSceneConceptGenNode({
        scene,
        bible,
        docsMap: docs,
        screenshotMode: sceneScreenshotMode,
        masterStyleAnchorUrl: effectiveMasterAnchor,
        styleSheetCropUrl: activeSheetCrop,
        siblingReferenceUrls: siblingRefs,
        previousConceptUrl: feedbackNote ? scene.conceptImageUrl : null,
        feedbackNote,
      });

      // Choose the right Critic Mode:
      // - If a 16:9 Master Gameplay Anchor exists -> Cross-Scene Consistency Audit against it.
      // - If this is Scene #1 and an Art Style Sheet exists -> Style-Sheet Adherence Audit (checks DO/DON'T rules & zero collage bleed!).
      const auditTargetUrl = effectiveMasterAnchor || styleSheetUrl;
      const auditMode = effectiveMasterAnchor ? 'cross_scene' : 'style_sheet';

      let consistencyReport = null;
      if (auditTargetUrl && auditTargetUrl !== conceptUrl) {
        setScenes((prev) =>
          prev.map((s) => (s.id === sceneId ? { ...s, conceptImageUrl: conceptUrl, status: 'checking_consistency' } : s))
        );
        addLog(
          'STYLE_CRITIC',
          auditMode === 'style_sheet'
            ? `[${scene.name}] Auditing Scene #1 against Art Style Sheet DO/DON'T rules & checking for zero collage bleed...`
            : `[${scene.name}] Auditing cross-scene visual & HUD consistency against Master 16:9 Gameplay Anchor...`
        );
        consistencyReport = await runSceneConsistencyCriticNode({
          scene,
          bible,
          anchorImageUrl: auditTargetUrl,
          candidateImageUrl: conceptUrl,
          screenshotMode: sceneScreenshotMode,
          auditMode,
        });

        if (consistencyReport) {
          addLog(
            'STYLE_CRITIC',
            `[${scene.name}] ${auditMode === 'style_sheet' ? 'Style Adherence' : 'Cross-Scene Match'}: ${consistencyReport.overallConsistency}/100 (Shader:${consistencyReport.styleShaderScore} Cam/Prop:${consistencyReport.cameraProportionScore} HUD:${consistencyReport.hudUiScore}) — ${consistencyReport.driftSummary}`,
            consistencyReport.passed ? 'success' : 'warn'
          );

          // Auto-Align if score < 80 and autoAlignScenes is enabled
          if (!consistencyReport.passed && autoAlignScenes && !forceRealignOnly) {
            setScenes((prev) => prev.map((s) => (s.id === sceneId ? { ...s, status: 'aligning' } : s)));
            addLog(
              'STYLE_ALIGN',
              `[${scene.name}] Issues detected (${consistencyReport.overallConsistency}/100). Running automatic Style-Alignment pass...`,
              'warn'
            );
            conceptUrl = await runSceneConceptGenNode({
              scene,
              bible,
              docsMap: docs,
              screenshotMode: sceneScreenshotMode,
              masterStyleAnchorUrl: effectiveMasterAnchor,
              styleSheetCropUrl: activeSheetCrop,
              siblingReferenceUrls: siblingRefs,
              previousConceptUrl: conceptUrl,
              feedbackNote: `STRICT STYLE & PROPORTION ALIGNMENT (OBEY ALL DON'T RULES): ${consistencyReport.alignmentFixPrompt}`,
            });

            // Re-score after alignment pass
            const alignedReport = await runSceneConsistencyCriticNode({
              scene,
              bible,
              anchorImageUrl: auditTargetUrl,
              candidateImageUrl: conceptUrl,
              screenshotMode: sceneScreenshotMode,
              auditMode,
            });
            if (alignedReport) {
              consistencyReport = alignedReport;
              addLog(
                'STYLE_ALIGN',
                `[${scene.name}] Post-alignment Score: ${alignedReport.overallConsistency}/100 (Shader:${alignedReport.styleShaderScore} Cam/Prop:${alignedReport.cameraProportionScore} HUD:${alignedReport.hudUiScore}).`,
                alignedReport.passed ? 'success' : 'warn'
              );
            }
          }
        }
      }

      // Automatically seed 16:9 Master Gameplay Anchor from Scene #1 once it finishes alignment
      if (!effectiveMasterAnchor && !styleAnchorUrl) {
        setStyleAnchorUrl(conceptUrl);
        setAnchorApproved(true);
        addLog(
          'STYLE_LOCK',
          `[${scene.name}] Automatically pinned as your 16:9 Master Gameplay Anchor so Scene 2+ match this exact camera, shader & HUD.`,
          'info'
        );
      }

      setScenes((prev) =>
        prev.map((s) =>
          s.id === sceneId
            ? {
                ...s,
                conceptImageUrl: conceptUrl,
                consistencyReport,
                status: 'awaiting_validation',
                validationNote: feedbackNote || s.validationNote,
                revisionCount: feedbackNote ? s.revisionCount + 1 : s.revisionCount,
              }
            : s
        )
      );
      setSceneFeedbackInput('');
      addLog(
        'SCENE_GATE',
        `[${scene.name}] Gameplay screenshot ready! Paused at Human Validation Gate — Validate or Reject below.`,
        'warn'
      );
      pushToast(
        consistencyReport
          ? `"${scene.name}" ready (${auditMode === 'style_sheet' ? 'Style Fit' : 'Match'}: ${consistencyReport.overallConsistency}%). Validate below!`
          : `Generated gameplay screenshot for "${scene.name}". Validate or pin as Master Anchor!`,
        'success'
      );
      return conceptUrl;
    } catch (err) {
      addLog('SCENE_DIRECTOR', `[${scene.name}] Screenshot gen failed: ${err.message}`, 'error');
      setScenes((prev) =>
        prev.map((s) => (s.id === sceneId ? { ...s, status: s.conceptImageUrl ? 'awaiting_validation' : 'draft' } : s))
      );
      pushToast(`Scene screenshot error: ${err.message}`, 'error');
      return null;
    } finally {
      setGeneratingSceneId(null);
      setActiveGraphNode(null);
    }
  };

  // Pin any Scene's Gameplay Screenshot as the Game-Wide Cross-Scene Style Anchor
  const handleSetSceneAsMasterAnchor = (scene) => {
    if (!scene?.conceptImageUrl) return;
    setStyleAnchorUrl(scene.conceptImageUrl);
    setAnchorApproved(true);
    addLog(
      'STYLE_LOCK',
      `Pinned "${scene.name}" as the Game-Wide Style Anchor. All other scenes can now align directly to this look.`,
      'success'
    );
    pushToast(`Pinned "${scene.name}" as your Game-Wide Style Anchor!`, 'success');
  };

  // Re-Align an Existing Drifting Scene Directly to the Locked Master Style Anchor (100% Genre-Agnostic!)
  const handleRealignSceneToAnchor = async (scene) => {
    if (!scene?.conceptImageUrl || (!styleAnchorUrl && !styleSheetUrl)) {
      pushToast('Pin a Master Style Anchor or Art Style Sheet first so this scene has a visual target.', 'warn');
      return;
    }
    const fixNote =
      scene.consistencyReport?.alignmentFixPrompt ||
      `Strictly align the rendering style (${bible.artStyleSummary}), camera projection (${scene.cameraAngle || bible.cameraAndComposition}), character proportions, and ${
        bible.uiTheme === 'dark' ? 'minimal dark-theme' : 'cohesive'
      } mobile HUD of "${scene.name}" to match the Game-Wide Anchor identically while keeping "${scene.name}"'s layout and "${scene.mood}" mood. STRICTLY AVOID: ${bible.negativeRules.join(', ')}.`;
    await handleGenerateSceneConcept(scene.id, fixNote, scene, styleAnchorUrl || null, true);
  };

  const handleUploadNeutralAnchor = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      handlePinNeutralAnchor(reader.result, file.name);
    };
    reader.readAsDataURL(file);
  };

  // Generate 4-View Orthographic Turnaround Sheet for any generated 3D-PREP asset
  const handleGenerateTurnaround = async (asset) => {
    if (!asset?.imageUrl) {
      pushToast('Generate the hero 3D-PREP asset view first.', 'warn');
      return;
    }
    setGeneratingTurnaroundId(asset.id);
    setActiveGraphNode('generate');
    addLog('TURNAROUND_3D', `[${asset.name}] Generating 2x2 Front/Right/Back/Left orthographic turnaround sheet...`);
    try {
      const sheetUrl = await runTurnaroundGenNode({
        asset,
        bible,
        heroImageUrl: asset.imageUrl,
        neutralMaterialAnchorUrl,
      });
      setAssets((prev) => prev.map((a) => (a.id === asset.id ? { ...a, turnaroundUrl: sheetUrl } : a)));
      addLog('TURNAROUND_3D', `[${asset.name}] 4-View orthographic turnaround ready for multi-view Image-to-3D!`, 'success');
      pushToast(`4-View turnaround ready for "${asset.name}"! Open inspector to spin the turntable.`, 'success');
    } catch (err) {
      addLog('TURNAROUND_3D', `[${asset.name}] Turnaround failed: ${err.message}`, 'error');
      pushToast(`Turnaround error: ${err.message}`, 'error');
    } finally {
      setGeneratingTurnaroundId(null);
      setActiveGraphNode(null);
    }
  };

  // Visual Take Picker: Promote any previous attempt/edit as the active asset image
  const handleSelectTake = (assetId, takeId) => {
    setAssets((prev) =>
      prev.map((a) => {
        if (a.id !== assetId) return a;
        const chosen = (a.takes || []).find((t) => t.id === takeId);
        if (!chosen) return a;
        return {
          ...a,
          imageUrl: chosen.imageUrl,
          cutoutUrl: chosen.cutoutUrl,
          qaReport: chosen.qaReport || a.qaReport,
          promptUsed: chosen.promptUsed || a.promptUsed,
          activeTakeId: chosen.id,
          status: chosen.qaReport?.passed ? 'approved' : a.status,
        };
      })
    );
    pushToast('Switched active visual take!', 'info');
  };

  // Build Power-of-Two 2D Sprite Atlas (PNG + Unity/Godot UV JSON)
  const handleBuild2DAtlas = async (cellSizeOverride = null) => {
    const size = cellSizeOverride || atlasCellSize;
    const generated2D = assets.filter((a) => a.track === '2D-DIRECT' && (a.cutoutUrl || a.imageUrl));
    if (!generated2D.length) {
      pushToast('Generate at least one 2D-DIRECT asset first before packing a sprite atlas.', 'warn');
      return;
    }
    setIsBuildingAtlas(true);
    try {
      const packed = await build2DSpriteAtlas(generated2D, size);
      if (packed) {
        setAtlasModal({ ...packed, cellSize: size });
        addLog(
          'ATLAS_PACKER',
          `Packed ${generated2D.length} 2D-DIRECT cutouts into a ${packed.json.meta.size.w}x${packed.json.meta.size.h} Power-of-Two PNG atlas.`,
          'success'
        );
      }
    } catch (err) {
      pushToast(`Atlas packing failed: ${err.message}`, 'error');
    } finally {
      setIsBuildingAtlas(false);
    }
  };

  // Export Complete Organized Project Bundle (.ZIP)
  const handleExportProjectZip = async () => {
    setIsExportingZip(true);
    addLog('ZIP_EXPORTER', 'Packaging docs, validated scenes, 3D-Prep refs, 4-view turnarounds, 2D cutouts, atlas & manifest.json...');
    try {
      const entries = [];
      const slugify = (s) =>
        String(s || 'item')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_|_$/g, '');

      // 1. Design Docs
      Object.entries(docs).forEach(([name, content]) => {
        entries.push({ path: `docs/${name}`, data: content });
      });

      // 2. Style Anchors
      if (styleAnchorUrl) {
        const bytes = dataUrlToUint8Array(styleAnchorUrl);
        if (bytes) entries.push({ path: 'anchors/master_scene_style_anchor.png', data: bytes });
      }
      if (neutralMaterialAnchorUrl) {
        const bytes = dataUrlToUint8Array(neutralMaterialAnchorUrl);
        if (bytes) entries.push({ path: 'anchors/neutral_material_anchor_3dprep.png', data: bytes });
      }

      // 3. Scenes
      scenes.forEach((sc) => {
        if (sc.conceptImageUrl) {
          const bytes = dataUrlToUint8Array(sc.conceptImageUrl);
          if (bytes) entries.push({ path: `scenes/${slugify(sc.name)}.png`, data: bytes });
        }
      });

      // 4. Assets (Sorted into 3D_Prep_Refs vs 2D_UI_Cutouts)
      const manifestAssets = [];
      assets.forEach((a) => {
        const slug = slugify(a.name);
        const folder = a.track === '3D-PREP' ? 'assets_3d_prep' : 'assets_2d_direct';
        const files = {};
        if (a.imageUrl) {
          const rawBytes = dataUrlToUint8Array(a.imageUrl);
          if (rawBytes) {
            const p = `${folder}/${slug}_raw.png`;
            entries.push({ path: p, data: rawBytes });
            files.raw = p;
          }
        }
        if (a.cutoutUrl) {
          const cutBytes = dataUrlToUint8Array(a.cutoutUrl);
          if (cutBytes) {
            const p = `${folder}/${slug}_cutout.png`;
            entries.push({ path: p, data: cutBytes });
            files.cutout = p;
          }
        }
        if (a.turnaroundUrl) {
          const tBytes = dataUrlToUint8Array(a.turnaroundUrl);
          if (tBytes) {
            const p = `${folder}/${slug}_4view_turnaround.png`;
            entries.push({ path: p, data: tBytes });
            files.turnaround4View = p;
          }
        }
        manifestAssets.push({
          id: a.id,
          name: a.name,
          track: a.track,
          layer: a.layer,
          category: a.category,
          isShared: Boolean(a.isShared || (a.sceneIds && a.sceneIds.length > 1)),
          sceneIds: a.sceneIds || [a.sceneId],
          status: a.status,
          qaScore: a.qaReport?.overallScore ?? null,
          bbox: a.bbox || null,
          files,
        });
      });

      // 5. 2D Sprite Atlas (if any 2D assets generated)
      const generated2D = assets.filter((a) => a.track === '2D-DIRECT' && (a.cutoutUrl || a.imageUrl));
      if (generated2D.length > 0) {
        const packed = await build2DSpriteAtlas(generated2D, atlasCellSize);
        if (packed) {
          const atlasBytes = dataUrlToUint8Array(packed.atlasDataUrl);
          if (atlasBytes) entries.push({ path: 'atlas/sprite_atlas_2d.png', data: atlasBytes });
          entries.push({ path: 'atlas/sprite_atlas_2d.json', data: JSON.stringify(packed.json, null, 2) });
        }
      }

      // 6. Project Manifest & Synced LangGraph Python Script
      entries.push({
        path: 'project_manifest.json',
        data: JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            bible,
            scenes: scenes.map((s) => ({
              id: s.id,
              name: s.name,
              mood: s.mood,
              status: s.status,
              consistencyScore: s.consistencyReport?.overallConsistency ?? null,
            })),
            assets: manifestAssets,
          },
          null,
          2
        ),
      });
      entries.push({
        path: 'langgraph_pipeline.py',
        data: generateLangGraphPythonCode(bible, scenes, assets, qaThreshold, maxRetries),
      });

      const zipBlob = buildZipBlob(entries);
      const url = URL.createObjectURL(zipBlob);
      downloadDataUrl(url, `${slugify(bible.projectName)}_assetforge_bundle.zip`);
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      addLog('ZIP_EXPORTER', `Exported complete project .ZIP bundle (${entries.length} files).`, 'success');
      pushToast(`Downloaded project bundle (${entries.length} files)!`, 'success');
    } catch (err) {
      addLog('ZIP_EXPORTER', `ZIP export failed: ${err.message}`, 'error');
      pushToast(`ZIP export error: ${err.message}`, 'error');
    } finally {
      setIsExportingZip(false);
    }
  };

  // Optional Webhook / Local Endpoint Dispatch for Image-to-3D (Hunyuan3D / TRELLIS / Tripo / Meshy proxy)
  const handleSendToImageTo3D = async (asset) => {
    if (!asset?.imageUrl || !imageTo3DEndpoint.trim()) return;
    setIsSendingTo3D(true);
    addLog('IMAGE_TO_3D', `[${asset.name}] Dispatching hero image${asset.turnaroundUrl ? ' + 4-view turnaround' : ''} to ${imageTo3DEndpoint}...`);
    try {
      const resp = await fetch(imageTo3DEndpoint.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetId: asset.id,
          name: asset.name,
          category: asset.category,
          heroImage: asset.imageUrl,
          turnaround4View: asset.turnaroundUrl || null,
          format: 'glb',
        }),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      addLog('IMAGE_TO_3D', `[${asset.name}] Image-to-3D job accepted by endpoint!`, 'success');
      pushToast(`Dispatched "${asset.name}" to your Image-to-3D service!`, 'success');
    } catch (err) {
      addLog('IMAGE_TO_3D', `[${asset.name}] Endpoint unreachable (${err.message}). Make sure your local Hunyuan3D/TRELLIS/Tripo server is running with CORS enabled.`, 'warn');
      pushToast(`Could not reach endpoint (${err.message}). Download the PNG / 4-View sheet to upload manually.`, 'warn');
    } finally {
      setIsSendingTo3D(false);
    }
  };

  // Batch Generate Gameplay Screenshots for every Scene (Chaining Scene 1 -> Scene 2 -> Scene 3)
  const handleGenerateAllSceneScreenshots = async () => {
    const missing = scenes.filter((s) => !s.conceptImageUrl || s.status === 'draft');
    if (!missing.length) {
      pushToast('All scenes already have gameplay screenshots! Select any scene to validate or re-align it.', 'info');
      return;
    }
    setIsBatchGeneratingScenes(true);

    // Seed anchor chain from existing Master Anchor or any already-generated scene
    let chainedAnchorUrl =
      styleAnchorUrl ||
      scenes.find((s) => s.status === 'approved' && s.conceptImageUrl)?.conceptImageUrl ||
      scenes.find((s) => s.conceptImageUrl)?.conceptImageUrl ||
      null;

    addLog(
      'SCENE_DIRECTOR',
      `Generating chained gameplay screenshots for ${missing.length} scene(s) ${
        chainedAnchorUrl ? 'locked to existing Master Style Anchor' : '(Scene 1 will seed the Game-Wide Style Anchor for Scene 2+)'
      }...`
    );

    for (const sc of missing) {
      setSelectedSceneId(sc.id);
      const generatedUrl = await handleGenerateSceneConcept(sc.id, '', sc, chainedAnchorUrl);
      if (!chainedAnchorUrl && generatedUrl) {
        chainedAnchorUrl = generatedUrl;
      }
    }
    setIsBatchGeneratingScenes(false);
    addLog('SCENE_GATE', 'All scene gameplay screenshots generated with cross-scene style chaining! Review and validate each scene.', 'success');
    pushToast('All scene screenshots generated & chained to the same Master Style Anchor!', 'success');
  };

  // Reject a Scene Gameplay Screenshot at the Validation Gate
  const handleRejectScene = (sceneId) => {
    const scene = scenes.find((s) => s.id === sceneId);
    if (!scene || !scene.conceptImageUrl) return;
    setScenes((prev) =>
      prev.map((s) => (s.id === sceneId ? { ...s, status: 'rejected' } : s))
    );
    addLog(
      'SCENE_GATE',
      `[${scene.name}] REJECTED at validation gate. Enter visual revision feedback or regenerate a fresh gameplay screenshot.`,
      'warn'
    );
    pushToast(`Rejected "${scene.name}". Describe what to fix below or regenerate fresh.`, 'warn');
    setTimeout(() => feedbackInputRef.current?.focus(), 60);
  };

  // Upload custom screenshot directly to a Scene
  const handleUploadSceneScreenshot = (sceneId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setScenes((prev) =>
        prev.map((s) =>
          s.id === sceneId ? { ...s, conceptImageUrl: dataUrl, status: 'approved' } : s
        )
      );
      if (!styleAnchorUrl) {
        setStyleAnchorUrl(dataUrl);
        setAnchorApproved(true);
      }
      addLog('SCENE_DIRECTOR', `Uploaded validated screenshot "${file.name}" for scene ${sceneId}.`, 'success');
      pushToast(`Loaded "${file.name}" and validated scene!`, 'success');
    };
    reader.readAsDataURL(file);
  };

  // Approve / Unlock Scene at Human Validation Gate
  const handleApproveScene = (sceneId) => {
    const scene = scenes.find((s) => s.id === sceneId);
    if (!scene || !scene.conceptImageUrl) {
      pushToast('Generate or upload a gameplay screenshot before validating.', 'warn');
      return;
    }
    const nextApproved = scene.status !== 'approved';
    setScenes((prev) =>
      prev.map((s) =>
        s.id === sceneId ? { ...s, status: nextApproved ? 'approved' : 'awaiting_validation' } : s
      )
    );
    if (nextApproved && !styleAnchorUrl) {
      setStyleAnchorUrl(scene.conceptImageUrl);
      setAnchorApproved(true);
    }
    addLog(
      'SCENE_GATE',
      nextApproved
        ? `[${scene.name}] VALIDATED & approved! Ready to decompose into modular assets.`
        : `[${scene.name}] Unlocked for further visual revision.`,
      nextApproved ? 'success' : 'warn'
    );
    pushToast(
      nextApproved
        ? `"${scene.name}" validated! Click "Decompose Scene → Assets" to extract modular props.`
        : `Unlocked "${scene.name}" for revision.`,
      nextApproved ? 'success' : 'info'
    );
  };

  // Decompose a specific Validated Scene into its modular Asset List (with BBox Cropping + Cross-Scene Deduplication)
  const handleDecomposeSceneToAssets = async (scene) => {
    if (!scene) return;
    const visualSource = scene.conceptImageUrl || styleAnchorUrl;
    setIsPlanningAssets(true);
    setActiveGraphNode('plan');
    addLog(
      'ASSET_PLANNER',
      `[${scene.name}] Running Multimodal Vision + BBox Crop + Shared Registry Deduplication ${
        visualSource ? 'on validated scene screenshot' : 'on scene brief + docs'
      }...`
    );
    try {
      const { reusedAssetIds, newAssets } = await runAssetPlannerNode(docs, bible, visualSource, scene, assets);

      // Extract tight zoomed bounding-box crops for every newly detected object visible in the scene
      let croppedCount = 0;
      const enrichedNewAssets = await Promise.all(
        newAssets.map(async (item) => {
          if (visualSource && item.bbox) {
            const cropUrl = await cropBoundingBox(visualSource, item.bbox);
            if (cropUrl) {
              croppedCount += 1;
              return { ...item, cropReferenceUrl: cropUrl };
            }
          }
          return item;
        })
      );

      // Link reused shared assets to this scene + replace only scene-unique drafts for this scene
      const reusedSet = new Set(reusedAssetIds);
      setAssets((prev) => {
        const updatedExisting = prev
          .filter((a) => {
            // Keep assets belonging to other scenes OR explicitly reused shared assets
            const ids = Array.isArray(a.sceneIds) && a.sceneIds.length ? a.sceneIds : [a.sceneId];
            if (reusedSet.has(a.id)) return true;
            if (ids.length === 1 && ids[0] === scene.id) return false;
            return true;
          })
          .map((a) => {
            if (!reusedSet.has(a.id)) return a;
            const existingIds = Array.isArray(a.sceneIds) && a.sceneIds.length ? a.sceneIds : [a.sceneId];
            const mergedIds = existingIds.includes(scene.id) ? existingIds : [...existingIds, scene.id];
            return { ...a, sceneIds: mergedIds, isShared: true };
          });
        return [...enrichedNewAssets, ...updatedExisting];
      });

      setSceneFilter(scene.id);
      setLayerFilter('ALL');
      setTrackFilter('ALL');
      setScopeFilter('ALL');
      setActiveTab('forge');
      addLog(
        'ASSET_PLANNER',
        `[${scene.name}] Linked ${reusedAssetIds.length} shared assets + extracted ${enrichedNewAssets.length} new delta assets (${croppedCount} with exact BBox visual crops!).`,
        'success'
      );
      pushToast(
        `${enrichedNewAssets.length} new assets (${croppedCount} BBox-cropped) + ${reusedAssetIds.length} shared assets linked!`,
        'success'
      );
    } catch (err) {
      addLog('ASSET_PLANNER', `Scene decomposition failed: ${err.message}`, 'error');
      pushToast(`Decomposition error: ${err.message}`, 'error');
    } finally {
      setIsPlanningAssets(false);
      setActiveGraphNode(null);
    }
  };

  // Add Custom Scene (100% Genre-Agnostic defaults pulled from Project Bible)
  const handleAddCustomScene = () => {
    if (!newSceneDraft.name.trim() || !newSceneDraft.description.trim()) {
      pushToast('Please provide a scene name and layout description.', 'warn');
      return;
    }
    const created = {
      id: `scene-custom-${Date.now()}`,
      name: newSceneDraft.name.trim(),
      mood: newSceneDraft.mood.trim() || bible.lightingDirection,
      cameraAngle: newSceneDraft.cameraAngle.trim() || bible.cameraAndComposition,
      gameplayFocus:
        newSceneDraft.gameplayFocus.trim() ||
        `Active ${bible.genre} gameplay moment with characters in action, interactive mechanics, and compact ${
          bible.uiTheme === 'dark' ? 'dark-theme' : 'cohesive'
        } mobile HUD.`,
      description: newSceneDraft.description.trim(),
      keyElements: newSceneDraft.keyElementsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      conceptImageUrl: null,
      status: 'draft',
      validationNote: '',
      revisionCount: 0,
    };
    setScenes((prev) => [...prev, created]);
    setSelectedSceneId(created.id);
    setNewSceneDraft({
      name: '',
      mood: bible.lightingDirection?.slice(0, 60) || 'Atmospheric stylized lighting',
      cameraAngle: bible.cameraAndComposition?.slice(0, 60) || 'Elevated 3/4 gameplay camera',
      gameplayFocus: '',
      description: '',
      keyElementsText: '',
    });
    setAddSceneModal(false);
    addLog('SCENE_DIRECTOR', `Added custom scene "${created.name}".`, 'info');
    pushToast(`Added scene "${created.name}"!`, 'success');
  };

  // Node 3: Plan Full Scene Assets from Screenshot (Vision) + Docs (used from Forge toolbar)
  const handlePlanAssets = async () => {
    const targetScene =
      scenes.find((s) => s.id === (sceneFilter !== 'ALL' ? sceneFilter : selectedSceneId)) || scenes[0];
    await handleDecomposeSceneToAssets(targetScene);
  };

  // Node 3: Generate Master Style Anchor
  const handleGenerateAnchor = async () => {
    setIsGeneratingAnchor(true);
    setActiveGraphNode('anchor');
    addLog('STYLE_ANCHOR', 'Generating Master Style Anchor key art with Gemini 3.1 Flash Image...');
    try {
      const imgUrl = await runStyleAnchorGenNode(bible);
      setStyleAnchorUrl(imgUrl);
      setAnchorApproved(false);
      addLog('STYLE_ANCHOR', 'Master Style Anchor generated. Waiting at Human-in-the-Loop approval gate.', 'warn');
      pushToast('Style Anchor generated! Review and approve it to unlock anchored generation.', 'success');
    } catch (err) {
      addLog('STYLE_ANCHOR', `Anchor generation failed: ${err.message}`, 'error');
      pushToast(`Anchor generation error: ${err.message}`, 'error');
    } finally {
      setIsGeneratingAnchor(false);
      setActiveGraphNode(null);
    }
  };

  // Upload custom Reference Key Art or Art Style Sheet (auto-classified by Node 0!)
  const handleAnchorFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      const res = await ingestVisualReference(dataUrl, file.name);
      if (res.isStyleSheet) {
        pushToast(
          `Detected Art Style Sheet "${file.name}"! Quarantined DON'T/text panels & extracted clean DO-only hero crop.`,
          'success'
        );
      } else {
        setScenes((prev) =>
          prev.map((s) =>
            s.id === selectedSceneId && !s.conceptImageUrl
              ? { ...s, conceptImageUrl: dataUrl, status: 'approved' }
              : s
          )
        );
        pushToast(`Loaded "${file.name}" as your approved 16:9 Master Gameplay Anchor!`, 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  // Upload custom Markdown doc
  const handleDocUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setDocs((prev) => ({ ...prev, [file.name]: String(reader.result || '') }));
        setSelectedDocName(file.name);
        addLog('DOC_LOADER', `Imported Markdown document "${file.name}".`, 'info');
      };
      reader.readAsText(file);
    });
    pushToast(`Imported ${files.length} document(s). Re-compile Bible to apply changes.`, 'success');
  };

  // Import Complete Game Project Package (.ZIP containing Markdown docs + reference art)
  const handleImportProjectZip = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsImportingZip(true);
    setActiveGraphNode('compile');
    setImportProgressMsg(`Unpacking "${file.name}"...`);
    addLog('ZIP_IMPORT', `Unpacking project package "${file.name}" (${Math.round(file.size / 1024)} KB)...`);

    try {
      const { docs: extractedDocs, references } = await parseProjectZipFile(file);
      const docNames = Object.keys(extractedDocs);
      if (docNames.length === 0) {
        throw new Error('No .md or .txt design documents were found inside this ZIP file.');
      }

      // Pick best art-direction reference image (prioritize art-direction/reference/style filenames)
      const primaryRef =
        references.find((r) => /art[-_ ]?direction|style|anchor|reference/i.test(r.path)) || references[0] || null;

      // Replace workspace docs & clear previous project artifacts so zero old data leaks in
      setDocs(extractedDocs);
      setSelectedDocName(extractedDocs['ADD.md'] ? 'ADD.md' : docNames[0]);
      setStyleSheetUrl(null);
      setStyleSheetMeta(null);
      setSafeStyleCropUrl(null);
      setStyleAnchorUrl(null);
      setAnchorApproved(false);
      setNeutralMaterialAnchorUrl(null);
      setEvalReport(null);
      setPlacedItems([]);
      setSceneAuditResult(null);
      setAssets([]);
      setSceneFilter('ALL');
      setLayerFilter('ALL');

      // Step 0: Classify reference image (Art Style Sheet vs 16:9 Gameplay Screenshot) & extract Safe DO-only crop!
      let ingestedRef = { isStyleSheet: false, meta: null, safeCropUrl: null };
      if (primaryRef) {
        setImportProgressMsg(`Classifying "${primaryRef.name}" (Style Sheet vs Gameplay Anchor) & cropping safe DO zone...`);
        ingestedRef = await ingestVisualReference(primaryRef.dataUrl, primaryRef.path);
      } else {
        addLog('ZIP_IMPORT', `Loaded ${docNames.length} docs (no reference image found in ZIP).`, 'info');
      }

      // Step 1: Automatically Compile Project Bible (Node 1 — Filtered Art Docs + Multimodal Reference Sheet!)
      const { includedNames, excludedNames } = filterArtRelevantDocs(extractedDocs);
      setImportProgressMsg(
        `Compiling ${includedNames.length} art/design docs${
          excludedNames.length ? ` (skipping ${excludedNames.length} non-art docs)` : ''
        } + visual reference into Project Bible...`
      );
      addLog(
        'DOC_COMPILER',
        `Compiling ${includedNames.length} art docs${
          excludedNames.length ? ` (filtered out: ${excludedNames.join(', ')})` : ''
        }${primaryRef ? ` + "${primaryRef.name}"` : ''} into strict JSON Project Bible...`
      );
      const compiledBible = await runDocCompilerNode(extractedDocs, primaryRef ? primaryRef.dataUrl : null);
      if (ingestedRef.meta?.extractedDontRules?.length) {
        compiledBible.negativeRules = Array.from(
          new Set([...(compiledBible.negativeRules || []), ...ingestedRef.meta.extractedDontRules])
        );
      }
      if (ingestedRef.meta?.uiTheme) {
        compiledBible.uiTheme = ingestedRef.meta.uiTheme;
      }
      setBible(compiledBible);
      addLog(
        'DOC_COMPILER',
        `Compiled Project Bible for "${compiledBible.projectName}" (${compiledBible.genre}, ${compiledBible.uiTheme} UI, ${compiledBible.colorPalette.length} palette tokens, ${compiledBible.negativeRules.length} negative rules).`,
        'success'
      );

      // Step 2: Automatically Run AI Scene Director (Node 2A)
      setActiveGraphNode('scenes');
      setImportProgressMsg(`AI Scene Director planning playable scenes for "${compiledBible.projectName}"...`);
      addLog('SCENE_DIRECTOR', `Planning scenes for "${compiledBible.projectName}" using compiled Bible + filtered docs...`);
      const plannedScenes = await runSceneDirectorPlannerNode(
        extractedDocs,
        compiledBible,
        primaryRef ? primaryRef.dataUrl : null
      );

      if (plannedScenes.length > 0) {
        setScenes(plannedScenes);
        setSelectedSceneId(plannedScenes[0].id);
      }

      setActiveTab('scenes');
      addLog(
        'ZIP_IMPORT',
        `Project "${compiledBible.projectName}" bootstrapped! ${includedNames.length}/${docNames.length} art docs compiled, ${plannedScenes.length} scenes planned${
          ingestedRef.isStyleSheet
            ? ', Art Style Sheet quarantined with Safe DO-Only Crop ready!'
            : primaryRef
            ? ', Master Gameplay Anchor locked!'
            : ''
        }`,
        'success'
      );
      pushToast(
        `Loaded "${compiledBible.projectName}" (${plannedScenes.length} scenes${
          ingestedRef.isStyleSheet ? ' + Style Sheet Safe-Cropped' : primaryRef ? ' + Art Anchor locked' : ''
        })!`,
        'success'
      );
    } catch (err) {
      addLog('ZIP_IMPORT', `ZIP import failed: ${err.message}`, 'error');
      pushToast(`ZIP import failed: ${err.message}`, 'error');
    } finally {
      setIsImportingZip(false);
      setImportProgressMsg('');
      setActiveGraphNode(null);
    }
  };

  // Automated Pipeline Validation & Live Evaluation Runner
  const handleRunSystemEvaluation = async () => {
    setIsRunningEval(true);
    addLog('SYSTEM_EVAL', `Running automated pipeline validation & live Vision audit for "${bible.projectName}"...`);
    try {
      const { includedNames, excludedNames } = filterArtRelevantDocs(docs);
      const hasLegacyChibiLeak =
        bible.negativeRules.some((r) => /chibi/i.test(r)) &&
        scenes.some((s) => /chibi/i.test(`${s.description} ${s.gameplayFocus}`));

      const staticChecks = [
        {
          id: 'ref-isolation',
          name: 'Style Sheet vs. Gameplay Anchor Isolation',
          status:
            styleSheetUrl && styleAnchorUrl === styleSheetUrl
              ? 'fail'
              : styleSheetUrl && safeStyleCropUrl
              ? 'pass'
              : styleAnchorUrl
              ? 'pass'
              : 'warn',
          detail: styleSheetUrl
            ? safeStyleCropUrl
              ? `Art Style Sheet detected & quarantined (DON'T panels excluded); Safe DO-only hero crop extracted. Scene #1 seeds 16:9 Gameplay Anchor.`
              : `Art Style Sheet detected; kept separate from 16:9 Gameplay Anchor.`
            : styleAnchorUrl
            ? `16:9 Master Gameplay Anchor locked cleanly.`
            : `No visual reference uploaded yet — upload approved_visual_concept.png or generate Scene #1.`,
        },
        {
          id: 'doc-hygiene',
          name: 'Art-Doc Context Hygiene',
          status: includedNames.length > 0 && bible.colorPalette.length >= 4 ? 'pass' : 'warn',
          detail: `Using ${includedNames.length} visual/design doc(s)${
            excludedNames.length ? `; cleanly filtered out ${excludedNames.length} non-art doc(s) (${excludedNames.join(', ')})` : ''
          }. ${bible.colorPalette.length} hex palette tokens & ${bible.negativeRules.length} DON'T rules locked.`,
        },
        {
          id: 'prompt-bleed',
          name: 'Zero Legacy Genre / Proportion Contamination',
          status: hasLegacyChibiLeak ? 'fail' : 'pass',
          detail: hasLegacyChibiLeak
            ? 'Detected "chibi" term inside scene brief while Bible forbids chibi! Re-run AI Scene Director to refresh scene briefs.'
            : `Clean! Zero forbidden proportion/genre terms detected across ${scenes.length} scene briefs and realignment prompts.`,
        },
        {
          id: 'scene-gate',
          name: 'Scene Gameplay Screenshot & Validation Coverage',
          status:
            approvedScenesCount > 0
              ? 'pass'
              : scenesWithScreenshotCount > 0
              ? 'warn'
              : 'warn',
          detail: `${scenesWithScreenshotCount}/${scenes.length} scenes rendered, ${approvedScenesCount}/${scenes.length} director-validated.`,
        },
        {
          id: 'dual-track',
          name: '3D-Prep Neutral Albedo & 2D Production Readiness',
          status:
            generatedCount > 0 && (neutralMaterialAnchorUrl || approvedCount > 0)
              ? 'pass'
              : 'warn',
          detail: `${generatedCount}/${assets.length} assets generated (${approvedCount} passed Vision QA). Neutral 3D Material Anchor: ${
            neutralMaterialAnchorUrl ? 'Locked ✓' : 'Auto-pins on first passing 3D-PREP asset'
          }.`,
        },
      ];

      const aiEval = await runLiveSystemEvalNode({
        bible,
        styleSheetUrl,
        styleAnchorUrl,
        scenes,
        assets,
      });

      setEvalReport({
        timestamp: new Date().toLocaleTimeString(),
        staticChecks,
        aiEval,
      });
      addLog(
        'SYSTEM_EVAL',
        `System Evaluation Complete — Grade: ${aiEval.overallSystemGrade}/100 (${aiEval.verdict}).`,
        aiEval.overallSystemGrade >= 80 ? 'success' : 'warn'
      );
      pushToast(`Pipeline Evaluation Complete: ${aiEval.overallSystemGrade}/100 (${aiEval.verdict})`, 'success');
    } catch (err) {
      addLog('SYSTEM_EVAL', `Evaluation error: ${err.message}`, 'error');
      pushToast(`Evaluation failed: ${err.message}`, 'error');
    } finally {
      setIsRunningEval(false);
    }
  };

  // Nodes 4 -> 5 -> 6: Single Asset Generation + Cutout + Vision QA Auto-Refinement Loop
  const runSingleAssetPipeline = async (assetId) => {
    const asset = assets.find((a) => a.id === assetId);
    if (!asset) return;

    const parentScene = scenes.find((s) => s.id === asset.sceneId);
    if (parentScene && parentScene.conceptImageUrl && parentScene.status !== 'approved') {
      pushToast(`Please validate "${parentScene.name}" in the Scenes tab before forging its assets.`, 'warn');
      return;
    }

    const effectiveSceneAnchor = parentScene?.conceptImageUrl || styleAnchorUrl;
    const is3D = asset.track === '3D-PREP';
    const effectiveNeutralAnchor = is3D ? neutralMaterialAnchorUrl : null;

    setRunningAssetId(asset.id);
    let refinementNote = '';
    let latestTakes = Array.isArray(asset.takes) ? [...asset.takes] : [];
    let bestImageUrl = asset.imageUrl;
    let bestCutoutUrl = asset.cutoutUrl;
    let bestQaReport = asset.qaReport;
    let bestPrompt = asset.promptUsed;
    let finalStatus = 'needs_review';
    let attemptsUsed = 0;

    try {
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        attemptsUsed = attempt;
        setActiveGraphNode('generate');
        setAssets((prev) =>
          prev.map((a) =>
            a.id === asset.id
              ? { ...a, status: attempt === 0 ? 'generating' : 'refining', retries: attempt }
              : a
          )
        );

        addLog(
          'ASSET_GEN',
          `[${asset.name}] Attempt ${attempt + 1}/${maxRetries + 1} (${asset.track}${
            asset.cropReferenceUrl ? ' + BBox Crop' : ''
          }${effectiveNeutralAnchor ? ' + Neutral Anchor' : ''})...`
        );

        const genRes = await runAssetGeneratorNode({
          asset,
          bible,
          styleAnchorUrl: effectiveSceneAnchor,
          neutralMaterialAnchorUrl: effectiveNeutralAnchor,
          cropReferenceUrl: asset.cropReferenceUrl || null,
          refinementNote,
        });

        const cutoutUrl = await removeSolidBackground(genRes.imageUrl, 34);

        setActiveGraphNode('critic');
        setAssets((prev) =>
          prev.map((a) =>
            a.id === asset.id
              ? {
                  ...a,
                  imageUrl: genRes.imageUrl,
                  cutoutUrl,
                  promptUsed: genRes.promptUsed,
                  status: 'qa',
                }
              : a
          )
        );

        const qa = await runVisionCriticNode({
          asset,
          bible,
          styleAnchorUrl: effectiveNeutralAnchor || effectiveSceneAnchor,
          generatedImageUrl: genRes.imageUrl,
          passThreshold: qaThreshold,
        });

        const newTake = {
          id: `take-${Date.now()}-${attempt}`,
          label: `Try ${attempt + 1}`,
          imageUrl: genRes.imageUrl,
          cutoutUrl,
          qaReport: qa,
          promptUsed: genRes.promptUsed,
          timestamp: new Date().toLocaleTimeString(),
        };
        latestTakes = [...latestTakes, newTake].slice(-6);

        bestImageUrl = genRes.imageUrl;
        bestCutoutUrl = cutoutUrl;
        bestQaReport = qa;
        bestPrompt = genRes.promptUsed;

        addLog(
          'VISION_QA',
          `[${asset.name}] Try ${attempt + 1} Score: ${qa.overallScore}/100 (Style:${qa.styleScore} Palette:${qa.paletteScore} Tech:${qa.technicalScore}) — ${
            qa.passed ? 'PASSED' : 'RETRY'
          }`,
          qa.passed ? 'success' : 'warn'
        );

        if (qa.passed) {
          finalStatus = 'approved';
          // Auto-seed Neutral Material Anchor from the first passing 3D-PREP asset
          if (is3D && !neutralMaterialAnchorUrl) {
            setNeutralMaterialAnchorUrl(genRes.imageUrl);
            addLog(
              'MATERIAL_LOCK',
              `Auto-pinned "${asset.name}" as your Neutral Material Anchor (1:1) for consistent 3D-PREP albedo lighting.`,
              'success'
            );
          }
          break;
        }

        refinementNote = qa.refinedFixInstruction || qa.critique;
        finalStatus = 'needs_review';
      }

      setAssets((prev) =>
        prev.map((a) =>
          a.id === asset.id
            ? {
                ...a,
                imageUrl: bestImageUrl,
                cutoutUrl: bestCutoutUrl,
                promptUsed: bestPrompt,
                qaReport: bestQaReport,
                retries: attemptsUsed,
                takes: latestTakes,
                activeTakeId: latestTakes[latestTakes.length - 1]?.id,
                status: finalStatus,
              }
            : a
        )
      );

      pushToast(
        finalStatus === 'approved'
          ? `"${asset.name}" passed Vision QA (${bestQaReport?.overallScore}/100)!`
          : `"${asset.name}" finished at ${bestQaReport?.overallScore}/100 — review or pick a take.`,
        finalStatus === 'approved' ? 'success' : 'warn'
      );
    } catch (err) {
      addLog('ASSET_GEN', `[${asset.name}] Generation failed: ${err.message}`, 'error');
      setAssets((prev) => prev.map((a) => (a.id === asset.id ? { ...a, status: 'error' } : a)));
      pushToast(`Generation failed for "${asset.name}": ${err.message}`, 'error');
    } finally {
      setRunningAssetId(null);
      setActiveGraphNode(null);
    }
  };

  // Manual Multi-Turn Edit on an Existing Asset
  const handleRunManualEdit = async () => {
    if (!manualEditModal || !manualEditModal.instruction.trim()) return;
    const { asset, instruction } = manualEditModal;
    const parentScene = scenes.find((s) => s.id === asset.sceneId);
    const effectiveAnchorUrl = parentScene?.conceptImageUrl || styleAnchorUrl;
    setManualEditModal(null);
    setRunningAssetId(asset.id);
    setActiveGraphNode('generate');
    setAssets((prev) => prev.map((a) => (a.id === asset.id ? { ...a, status: 'refining' } : a)));
    addLog('MANUAL_EDIT', `[${asset.name}] Applying direct visual edit: "${instruction}"`);

    try {
      const genRes = await runAssetGeneratorNode({
        asset,
        bible,
        styleAnchorUrl: effectiveAnchorUrl,
        neutralMaterialAnchorUrl: asset.track === '3D-PREP' ? neutralMaterialAnchorUrl : null,
        previousImageUrl: asset.imageUrl,
        manualEditPrompt: instruction,
      });
      const cutout = await removeSolidBackground(genRes.imageUrl, 34);

      setActiveGraphNode('critic');
      const qa = await runVisionCriticNode({
        asset,
        bible,
        styleAnchorUrl: asset.track === '3D-PREP' && neutralMaterialAnchorUrl ? neutralMaterialAnchorUrl : effectiveAnchorUrl,
        generatedImageUrl: genRes.imageUrl,
        passThreshold: qaThreshold,
      });

      const editTake = {
        id: `take-edit-${Date.now()}`,
        label: 'Edit',
        imageUrl: genRes.imageUrl,
        cutoutUrl: cutout,
        qaReport: qa,
        promptUsed: genRes.promptUsed,
        timestamp: new Date().toLocaleTimeString(),
      };

      setAssets((prev) =>
        prev.map((a) =>
          a.id === asset.id
            ? {
                ...a,
                imageUrl: genRes.imageUrl,
                cutoutUrl: cutout,
                promptUsed: genRes.promptUsed,
                qaReport: qa,
                activeTakeId: editTake.id,
                takes: [...(a.takes || []), editTake].slice(-6),
                status: qa.passed ? 'approved' : 'needs_review',
              }
            : a
        )
      );
      addLog('MANUAL_EDIT', `[${asset.name}] Edit complete. New QA Score: ${qa.overallScore}/100.`, qa.passed ? 'success' : 'warn');
      pushToast(`Updated "${asset.name}" (QA: ${qa.overallScore}/100)`, 'success');
    } catch (err) {
      addLog('MANUAL_EDIT', `[${asset.name}] Edit failed: ${err.message}`, 'error');
      setAssets((prev) => prev.map((a) => (a.id === asset.id ? { ...a, status: 'needs_review' } : a)));
      pushToast(`Edit failed: ${err.message}`, 'error');
    } finally {
      setRunningAssetId(null);
      setActiveGraphNode(null);
    }
  };

  // Batch Run Pending Assets (Sequential to stay clean & rate-limit friendly)
  const handleRunBatch = async () => {
    if (styleAnchorUrl && !anchorApproved) {
      pushToast('Please approve the Master Style Anchor before batch running.', 'warn');
      setActiveTab('bible');
      return;
    }
    const queue = visibleAssets.filter(
      (a) => a.status === 'idle' || a.status === 'error' || a.status === 'needs_review'
    );
    if (!queue.length) {
      pushToast('All visible assets are already generated & approved!', 'info');
      return;
    }

    setIsBatchRunning(true);
    addLog('BATCH_RUNNER', `Starting sequential LangGraph batch for ${queue.length} assets...`);
    for (const item of queue) {
      await runSingleAssetPipeline(item.id);
    }
    setIsBatchRunning(false);
    addLog('BATCH_RUNNER', 'Batch run complete. Ready for Scene Composer coherence check!', 'success');
  };

  // Add Custom Asset
  const handleAddCustomAsset = () => {
    if (!newAssetDraft.name.trim() || !newAssetDraft.spec.trim()) {
      pushToast('Please provide both an asset name and visual specification.', 'warn');
      return;
    }
    const created = {
      id: `custom-${Date.now()}`,
      name: newAssetDraft.name.trim(),
      sceneId: sceneFilter !== 'ALL' ? sceneFilter : selectedSceneId || bible.scenes?.[0]?.id || 'scene-5-1',
      sceneIds: [sceneFilter !== 'ALL' ? sceneFilter : selectedSceneId || bible.scenes?.[0]?.id || 'scene-5-1'],
      isShared: false,
      track: newAssetDraft.track,
      layer: newAssetDraft.track === '2D-DIRECT' ? '2D UI & HUD' : 'Patio & Street',
      category: newAssetDraft.category.trim() || 'Prop',
      spec: newAssetDraft.spec.trim(),
      bbox: null,
      cropReferenceUrl: null,
      turnaroundUrl: null,
      status: 'idle',
      imageUrl: null,
      cutoutUrl: null,
      promptUsed: '',
      retries: 0,
      qaReport: null,
      history: [],
      takes: [],
    };
    setAssets((prev) => [created, ...prev]);
    setNewAssetDraft({ name: '', track: '3D-PREP', category: 'Hero Prop', spec: '' });
    setAddAssetModal(false);
    addLog('MANIFEST', `Added custom ${created.track} asset "${created.name}".`, 'info');
    pushToast(`Added "${created.name}" to the forge!`, 'success');
  };

  // Download Asset Image
  const downloadDataUrl = (dataUrl, filename) => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ============================================================================
  // SCENE COMPOSER INTERACTIONS & NODE 8 AUDIT
  // ============================================================================

  const sendAssetToComposer = (asset) => {
    if (!asset.imageUrl) {
      pushToast('Generate this asset first before placing it in the scene.', 'warn');
      return;
    }
    const offset = (placedItems.length % 5) * 42;
    const item = {
      uid: `placed-${Date.now()}-${Math.random()}`,
      assetId: asset.id,
      name: asset.name,
      track: asset.track,
      src: asset.cutoutUrl || asset.imageUrl,
      rawSrc: asset.imageUrl,
      useCutout: true,
      x: 24 + (offset % 45), // percentage
      y: 26 + ((offset * 0.8) % 40),
      scale: asset.track === '2D-DIRECT' ? 0.65 : 1.0,
      flipX: false,
      zIndex: placedItems.length + 1,
    };
    setPlacedItems((prev) => [...prev, item]);
    setSelectedPlacedId(item.uid);
    setActiveTab('composer');
    pushToast(`Placed "${asset.name}" into the Scene Composer!`, 'success');
  };

  const handleStagePointerDown = (e, item) => {
    e.stopPropagation();
    const rect = composerStageRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSelectedPlacedId(item.uid);
    setDraggingId(item.uid);
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const curPxX = (item.x / 100) * rect.width;
    const curPxY = (item.y / 100) * rect.height;
    setDragOffset({ x: clientX - rect.left - curPxX, y: clientY - rect.top - curPxY });
  };

  const handleStagePointerMove = (e) => {
    if (!draggingId) return;
    const rect = composerStageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const newX = Math.max(0, Math.min(92, ((clientX - rect.left - dragOffset.x) / rect.width) * 100));
    const newY = Math.max(0, Math.min(92, ((clientY - rect.top - dragOffset.y) / rect.height) * 100));
    setPlacedItems((prev) => prev.map((it) => (it.uid === draggingId ? { ...it, x: newX, y: newY } : it)));
  };

  const handleStagePointerUp = () => {
    setDraggingId(null);
  };

  // Render composite canvas & send to Node 8 Vision Coherence Critic
  const handleRunSceneAudit = async () => {
    if (!placedItems.length) {
      pushToast('Place at least one generated asset on the scene canvas first.', 'warn');
      return;
    }
    setIsAuditingScene(true);
    setActiveGraphNode('composite');
    addLog('SCENE_AUDIT', `Compositing ${placedItems.length} assets for cross-asset coherence inspection...`);

    try {
      const canvas = document.createElement('canvas');
      const W = 1280;
      const H = 720;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      // Draw Backdrop
      const composerBackdropUrl =
        scenes.find((s) => s.id === selectedSceneId)?.conceptImageUrl || styleAnchorUrl;
      if (composerBackdropMode === 'anchor' && composerBackdropUrl) {
        await new Promise((resolve) => {
          const bg = new Image();
          bg.crossOrigin = 'anonymous';
          bg.onload = () => {
            ctx.drawImage(bg, 0, 0, W, H);
            resolve();
          };
          bg.onerror = resolve;
          bg.src = composerBackdropUrl;
        });
      } else {
        const grad = ctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, '#FCE9D5');
        grad.addColorStop(1, '#F2D3B5');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      }

      // Draw placed items in z-order
      const sorted = [...placedItems].sort((a, b) => a.zIndex - b.zIndex);
      for (const item of sorted) {
        await new Promise((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            const baseSize = 220 * item.scale;
            const px = (item.x / 100) * W;
            const py = (item.y / 100) * H;
            ctx.save();
            ctx.translate(px + baseSize / 2, py + baseSize / 2);
            if (item.flipX) ctx.scale(-1, 1);
            ctx.drawImage(img, -baseSize / 2, -baseSize / 2, baseSize, baseSize);
            ctx.restore();
            resolve();
          };
          img.onerror = resolve;
          img.src = item.useCutout ? item.src : item.rawSrc;
        });
      }

      const compositeDataUrl = canvas.toDataURL('image/png');
      const audit = await runSceneCoherenceAuditNode({
        compositeDataUrl,
        bible,
        placedAssetNames: sorted.map((s) => `${s.name} (${s.track})`),
      });

      setSceneAuditResult(audit);
      addLog('SCENE_AUDIT', `Scene Coherence Score: ${audit.coherenceScore}/100.`, audit.coherenceScore >= 75 ? 'success' : 'warn');
      pushToast(`Scene Coherence Audit complete: ${audit.coherenceScore}/100`, 'success');
    } catch (err) {
      addLog('SCENE_AUDIT', `Audit failed: ${err.message}`, 'error');
      pushToast(`Audit error: ${err.message}`, 'error');
    } finally {
      setIsAuditingScene(false);
      setActiveGraphNode(null);
    }
  };

  // Derived stats
  const generatedCount = assets.filter((a) => a.imageUrl).length;
  const approvedCount = assets.filter((a) => a.status === 'approved').length;
  const scenesWithScreenshotCount = scenes.filter((s) => Boolean(s.conceptImageUrl)).length;
  const approvedScenesCount = scenes.filter((s) => s.status === 'approved').length;
  const selectedScene = scenes.find((s) => s.id === selectedSceneId) || scenes[0];
  const activeForgeScene =
    sceneFilter !== 'ALL' ? scenes.find((s) => s.id === sceneFilter) : selectedScene;
  const activeForgeAnchorUrl = activeForgeScene?.conceptImageUrl || styleAnchorUrl;
  const composerBackdropUrl = selectedScene?.conceptImageUrl || styleAnchorUrl;

  const sceneScopedAssets =
    sceneFilter === 'ALL' ? assets : assets.filter((a) => assetBelongsToScene(a, sceneFilter));
  const availableLayers = ['ALL', ...Array.from(new Set(sceneScopedAssets.map((a) => a.layer || 'Other')))];
  const visibleAssets = sceneScopedAssets.filter((a) => {
    const matchesTrack = trackFilter === 'ALL' || a.track === trackFilter;
    const isAssetShared = Boolean(a.isShared || (Array.isArray(a.sceneIds) && a.sceneIds.length > 1));
    const matchesScope =
      scopeFilter === 'ALL' ||
      (scopeFilter === 'SHARED' && isAssetShared) ||
      (scopeFilter === 'UNIQUE' && !isAssetShared);
    const matchesLayer = layerFilter === 'ALL' || (a.layer || 'Other') === layerFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      a.name.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.spec.toLowerCase().includes(q);
    return matchesTrack && matchesScope && matchesLayer && matchesSearch;
  });
  const sharedAssetCount = assets.filter((a) => a.isShared || (Array.isArray(a.sceneIds) && a.sceneIds.length > 1)).length;
  const generated2DCount = assets.filter((a) => a.track === '2D-DIRECT' && (a.cutoutUrl || a.imageUrl)).length;
  const selectedPlaced = placedItems.find((i) => i.uid === selectedPlacedId) || null;
  const pythonCode = generateLangGraphPythonCode(bible, scenes, assets, qaThreshold, maxRetries);

  const pipelineNodes = [
    { id: 'compile', label: '1. Doc Compiler', done: true, tab: 'docs' },
    { id: 'scenes', label: '2. AI Scene Director', done: approvedScenesCount > 0, tab: 'scenes' },
    { id: 'plan', label: '3. Scene → Assets', done: assets.length > 0, tab: 'forge' },
    { id: 'generate', label: '4. Dual-Track Gen', done: generatedCount > 0, tab: 'forge' },
    { id: 'critic', label: '5. Vision QA Loop', done: approvedCount > 0, tab: 'forge' },
    { id: 'composite', label: '6. Scene Coherence', done: Boolean(sceneAuditResult), tab: 'composer' },
  ];

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100 font-sans flex flex-col selection:bg-amber-500/30">
      {/* ==================================================================== */}
      {/* TOP NAVIGATION & LANGGRAPH PIPELINE BAR                              */}
      {/* ==================================================================== */}
      <header className="border-b border-slate-800/80 bg-[#10151F]/95 backdrop-blur sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Sparkles className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-sm sm:text-base tracking-tight text-white">AssetForge Studio</h1>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  LangGraph + Gemini
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate max-w-[220px] sm:max-w-xs">{bible.projectName}</p>
            </div>
          </div>

          {/* Primary Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-[#0A0D13] p-1 rounded-xl border border-slate-800/90 overflow-x-auto max-w-full">
            {[
              { id: 'docs', label: 'Docs', icon: FileText, badge: Object.keys(docs).length },
              { id: 'scenes', label: 'Scenes', icon: Film, badge: `${approvedScenesCount}/${scenes.length}` },
              { id: 'bible', label: 'Bible', icon: ShieldCheck, badge: styleSheetUrl || styleAnchorUrl ? '✓' : null },
              { id: 'forge', label: 'Asset Forge', icon: Layers, badge: `${generatedCount}/${assets.length}` },
              { id: 'composer', label: 'Composer', icon: LayoutGrid, badge: placedItems.length || null },
              { id: 'eval', label: 'Eval & Audit', icon: Eye, badge: evalReport ? `${evalReport.aiEval.overallSystemGrade}` : null },
              { id: 'export', label: 'LangGraph Py', icon: Code2, badge: null },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.badge !== null && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.2 rounded-md ${
                        active ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Cluster: IndexedDB Status, Export .ZIP & Trace Console */}
          <div className="flex items-center gap-2">
            <div
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400"
              title="All docs, scenes, generated images & turnarounds auto-save to browser IndexedDB"
            >
              <Database
                className={`w-3.5 h-3.5 ${
                  idbStatus === 'saved'
                    ? 'text-emerald-400'
                    : idbStatus === 'saving'
                    ? 'text-amber-400 animate-pulse'
                    : 'text-slate-500'
                }`}
              />
              <span>{idbStatus === 'saving' ? 'Saving...' : idbStatus === 'saved' ? 'IDB Saved' : 'Local'}</span>
              {!showResetConfirm ? (
                <button
                  onClick={() => setShowResetConfirm(true)}
                  className="ml-1 text-slate-500 hover:text-rose-400"
                  title="Reset saved IndexedDB workspace"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              ) : (
                <span className="flex items-center gap-1 ml-1">
                  <button
                    onClick={handleResetWorkspace}
                    className="px-1.5 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold text-[10px]"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="px-1 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px]"
                  >
                    Cancel
                  </button>
                </span>
              )}
            </div>

            <label
              className={`cursor-pointer flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 transition-colors ${
                isImportingZip ? 'opacity-50 pointer-events-none' : ''
              }`}
              title="Import a game project .ZIP containing Markdown docs (ADD/ARD/GDD/LDD/TAD/UI-UX) + reference art (.webp/.png/.jpg)"
            >
              {isImportingZip ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isImportingZip ? 'Importing...' : 'Import .ZIP'}</span>
              <input
                type="file"
                accept=".zip,application/zip"
                onChange={handleImportProjectZip}
                disabled={isImportingZip}
                className="hidden"
              />
            </label>

            <button
              onClick={handleExportProjectZip}
              disabled={isExportingZip}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 transition-colors disabled:opacity-50"
              title="Export complete .ZIP bundle (Docs, Scenes, 3D-Prep, 4-Views, 2D Cutouts, Atlas & Manifest)"
            >
              {isExportingZip ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Archive className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Export .ZIP</span>
            </button>

            <button
              onClick={() => setShowTraceDrawer((v) => !v)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                showTraceDrawer
                  ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <Terminal className="w-4 h-4" />
              <span className="hidden sm:inline">Trace</span>
              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">{traceLogs.length}</span>
            </button>
          </div>
        </div>

        {/* Interactive Graph State Strip */}
        <div className="border-t border-slate-800/60 bg-[#0D1119] px-4 py-2 overflow-x-auto">
          <div className="max-w-[1440px] mx-auto flex items-center gap-2 min-w-max">
            <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold mr-1 flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-amber-400" /> Graph State:
            </span>
            {pipelineNodes.map((node, i) => {
              const isRunning = activeGraphNode === node.id;
              return (
                <React.Fragment key={node.id}>
                  <button
                    onClick={() => setActiveTab(node.tab)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border transition-all ${
                      isRunning
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 animate-pulse'
                        : node.done
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {isRunning ? (
                      <RefreshCw className="w-3 h-3 animate-spin" />
                    ) : node.done ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-slate-600" />
                    )}
                    <span>{node.label}</span>
                  </button>
                  {i < pipelineNodes.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* TOAST BANNER                                                         */}
      {/* ==================================================================== */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md animate-fade-in">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium ${
              toast.type === 'success'
                ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-100'
                : toast.type === 'error'
                ? 'bg-rose-950/95 border-rose-500/50 text-rose-100'
                : toast.type === 'warn'
                ? 'bg-amber-950/95 border-amber-500/50 text-amber-100'
                : 'bg-slate-900/95 border-slate-700 text-slate-100'
            }`}
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {toast.type === 'error' && <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />}
            {toast.type === 'warn' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-sky-400 shrink-0" />}
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="ml-2 opacity-70 hover:opacity-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MAIN WORKSPACE CONTENT                                               */}
      {/* ==================================================================== */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 sm:p-6">
        {isImportingZip && (
          <div className="mb-5 p-4 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex items-center gap-3 text-amber-100">
            <RefreshCw className="w-5 h-5 text-amber-400 animate-spin shrink-0" />
            <div>
              <p className="text-sm font-bold">Auto-Bootstrapping Project Package...</p>
              <p className="text-xs text-amber-200/80">{importProgressMsg || 'Extracting docs, locking reference art, compiling Bible & planning scenes...'}</p>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 1: DESIGN DOCS (9 MARKDOWN FILES)                              */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'docs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* File Explorer */}
            <div className="lg:col-span-3 bg-[#121721] border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-1.5">
                <h2 className="font-semibold text-sm text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-400" /> Game Design Docs
                </h2>
                <div className="flex items-center gap-1.5">
                  <label className="cursor-pointer text-xs px-2 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 flex items-center gap-1 transition-colors font-semibold">
                    <Archive className="w-3.5 h-3.5" /> .ZIP
                    <input
                      type="file"
                      accept=".zip,application/zip"
                      onChange={handleImportProjectZip}
                      disabled={isImportingZip}
                      className="hidden"
                    />
                  </label>
                  <label className="cursor-pointer text-xs px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 transition-colors">
                    <Upload className="w-3.5 h-3.5" /> .md
                    <input type="file" accept=".md,.txt" multiple onChange={handleDocUpload} className="hidden" />
                  </label>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Import a complete game package <strong>.ZIP</strong> (docs + reference art like <code className="text-amber-300">.webp/.png</code>) to auto-compile your Bible & scenes, or edit individual Markdown files below.
              </p>

              <div className="space-y-1 max-h-[460px] overflow-y-auto pr-1">
                {Object.keys(docs).map((name) => (
                  <button
                    key={name}
                    onClick={() => setSelectedDocName(name)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs sm:text-sm transition-all ${
                      selectedDocName === name
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40 font-semibold'
                        : 'text-slate-300 hover:bg-slate-800/70 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300">MD</span>
                      <span className="truncate">{name}</span>
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">{docs[name].length}c</span>
                  </button>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-2 mt-auto">
                <button
                  onClick={handleCompileDocs}
                  disabled={isCompilingDocs}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 disabled:opacity-50 transition-all"
                >
                  {isCompilingDocs ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Cpu className="w-4 h-4" />}
                  {isCompilingDocs ? 'Compiling Project Bible...' : 'Compile Project Bible (Node 1)'}
                </button>
              </div>
            </div>

            {/* Markdown Editor */}
            <div className="lg:col-span-9 bg-[#121721] border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
              <div className="px-5 py-3.5 border-b border-slate-800 bg-[#161D2A] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                    Markdown
                  </span>
                  <h3 className="font-bold text-sm text-white">{selectedDocName}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setDocs(INITIAL_DOCS);
                      setSelectedDocName('ADD.md');
                      pushToast('Reset docs to default Sunny Café Rush Hour set.', 'info');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
                  </button>
                  <button
                    onClick={() => setActiveTab('scenes')}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1"
                  >
                    Go to Scene Director <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <textarea
                value={docs[selectedDocName] || ''}
                onChange={(e) => setDocs((prev) => ({ ...prev, [selectedDocName]: e.target.value }))}
                spellCheck={false}
                className="flex-1 min-h-[520px] w-full bg-[#0D1119] text-slate-200 font-mono text-xs sm:text-sm p-5 leading-relaxed focus:outline-none resize-none"
              />
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 2A: AI SCENE DIRECTOR & CROSS-SCENE VALIDATION GATE            */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'scenes' && selectedScene && (
          <div className="space-y-5">
            {/* Director Control Bar */}
            <div className="bg-[#121721] border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-bold text-base text-white flex items-center gap-2">
                    <Film className="w-5 h-5 text-amber-400" /> AI Scene Director & Validation Gate
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Generate chained gameplay screenshots ({scenesWithScreenshotCount}/{scenes.length} rendered,{' '}
                    {approvedScenesCount}/{scenes.length} validated), pin your Master Style Anchor, and decompose validated scenes into assets.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleDirectScenesFromDocs}
                    disabled={isDirectingScenes || isBatchGeneratingScenes}
                    className="px-3.5 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/40 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Compass className={`w-3.5 h-3.5 ${isDirectingScenes ? 'animate-spin' : ''}`} />
                    {isDirectingScenes ? 'Planning Scenes...' : 'AI Director: Plan Scenes from Docs'}
                  </button>

                  <button
                    onClick={() => setAddSceneModal(true)}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Scene
                  </button>

                  <button
                    onClick={handleGenerateAllSceneScreenshots}
                    disabled={isBatchGeneratingScenes || generatingSceneId !== null}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50"
                  >
                    {isBatchGeneratingScenes ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Gamepad2 className="w-3.5 h-3.5" />
                    )}
                    {isBatchGeneratingScenes
                      ? 'Generating Chained Screenshots...'
                      : 'Generate All Gameplay Screenshots'}
                  </button>
                </div>
              </div>

              {/* Render Mode Selector & Cross-Scene Style Lock Bar */}
              <div className="pt-2.5 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-slate-400 font-medium">Mode:</span>
                  <button
                    onClick={() => setSceneScreenshotMode('gameplay')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                      sceneScreenshotMode === 'gameplay'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    <Gamepad2 className="w-3.5 h-3.5" /> Full Gameplay Screenshot
                  </button>
                  <button
                    onClick={() => setSceneScreenshotMode('clean')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                      sceneScreenshotMode === 'clean'
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" /> Clean Environment
                  </button>

                  <button
                    onClick={() => setAutoAlignScenes((v) => !v)}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all flex items-center gap-1.5 border ${
                      autoAlignScenes
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                    title="Automatically grades every new scene against the Master Anchor and runs 1 alignment pass if score < 80%"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Auto-Align Drift: {autoAlignScenes ? 'ON' : 'OFF'}
                  </button>
                </div>

                {/* Active Game-Wide Style Anchor Pill */}
                <div className="flex items-center gap-2.5 bg-[#0D1119] border border-slate-800 rounded-xl px-2.5 py-1.5">
                  <div className="w-10 h-6 rounded overflow-hidden bg-slate-900 border border-slate-700 shrink-0 flex items-center justify-center">
                    {styleAnchorUrl ? (
                      <img src={styleAnchorUrl} alt="Master Anchor" className="w-full h-full object-cover" />
                    ) : safeStyleCropUrl ? (
                      <img src={safeStyleCropUrl} alt="Safe Sheet Crop" className="w-full h-full object-cover" />
                    ) : (
                      <Lock className="w-3 h-3 text-slate-600" />
                    )}
                  </div>
                  <div className="leading-tight">
                    <p className="text-[11px] font-semibold text-white">
                      {styleAnchorUrl
                        ? '16:9 Master Gameplay Anchor Active ✓'
                        : safeStyleCropUrl
                        ? 'Safe DO-Only Style Sheet Crop Active ✓'
                        : styleSheetUrl
                        ? 'Art Style Sheet Active (DON\'T Isolated)'
                        : 'No Anchor Yet (Scene 1 Seeds Lock)'}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {styleAnchorUrl
                        ? 'Scene 2+ lock onto this exact 16:9 shader, camera & HUD.'
                        : safeStyleCropUrl
                        ? 'Quarantined poster text & DON\'T panel; Scene 1 seeds 16:9 Anchor.'
                        : 'Generate Scene 1 or upload your mockup / Style Sheet to lock look.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left Sidebar: Scene Roster */}
              <div className="lg:col-span-4 space-y-3">
                {scenes.map((sc) => {
                  const isSel = sc.id === selectedScene.id;
                  const scAssetCount = assets.filter((a) => assetBelongsToScene(a, sc.id)).length;
                  const isMasterAnchor = Boolean(styleAnchorUrl && sc.conceptImageUrl === styleAnchorUrl);
                  return (
                    <div
                      key={sc.id}
                      onClick={() => setSelectedSceneId(sc.id)}
                      className={`cursor-pointer rounded-2xl border p-3.5 transition-all space-y-2.5 ${
                        isSel
                          ? 'bg-[#161E2E] border-amber-400/70 shadow-lg shadow-amber-500/10'
                          : 'bg-[#121721] border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-bold text-sm text-white truncate">{sc.name}</h3>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">{sc.mood}</p>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 border ${
                            sc.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                              : sc.status === 'rejected'
                              ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                              : sc.status === 'awaiting_validation'
                              ? 'bg-amber-500/15 text-amber-300 border-amber-500/40 animate-pulse'
                              : sc.status === 'generating' || sc.status === 'checking_consistency' || sc.status === 'aligning'
                              ? 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          {sc.status === 'approved'
                            ? 'Validated ✓'
                            : sc.status === 'rejected'
                            ? 'Rejected ✕'
                            : sc.status === 'awaiting_validation'
                            ? 'Ready to Validate'
                            : sc.status === 'checking_consistency'
                            ? 'Auditing Style...'
                            : sc.status === 'aligning'
                            ? 'Auto-Aligning...'
                            : sc.status === 'generating'
                            ? 'Rendering...'
                            : 'Needs Screenshot'}
                        </span>
                      </div>

                      {/* Mini Preview Thumbnail */}
                      <div className="relative aspect-video rounded-xl overflow-hidden bg-[#0A0D13] border border-slate-800 flex items-center justify-center">
                        {sc.conceptImageUrl ? (
                          <img src={sc.conceptImageUrl} alt={sc.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-center p-3">
                            <Gamepad2 className="w-6 h-6 text-slate-600 mx-auto" />
                            <p className="text-[10px] text-slate-500 mt-1">Generate gameplay screenshot first</p>
                          </div>
                        )}
                        {isMasterAnchor && (
                          <span className="absolute top-1.5 left-1.5 text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 shadow">
                            ★ Master Anchor
                          </span>
                        )}
                        {!isMasterAnchor && sc.consistencyReport && (
                          <span
                            className={`absolute top-1.5 right-1.5 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border backdrop-blur ${
                              sc.consistencyReport.passed
                                ? 'bg-emerald-950/85 text-emerald-300 border-emerald-500/50'
                                : 'bg-amber-950/85 text-amber-300 border-amber-500/50'
                            }`}
                          >
                            Match {sc.consistencyReport.overallConsistency}%
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>{scAssetCount} modular assets linked</span>
                        {sc.revisionCount > 0 && (
                          <span className="text-amber-300/80">Rev #{sc.revisionCount}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Main Stage: Active Scene Gameplay Screenshot & Validation Controls */}
              <div className="lg:col-span-8 space-y-4">
                <div className="bg-[#121721] border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-base text-white">{selectedScene.name}</h3>
                        {styleAnchorUrl && selectedScene.conceptImageUrl === styleAnchorUrl && (
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Master Style Anchor
                          </span>
                        )}
                        {selectedScene.status === 'approved' && (
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Validated Ground Truth
                          </span>
                        )}
                        {selectedScene.status === 'rejected' && (
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> Rejected — Needs Revision
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Camera: {selectedScene.cameraAngle} • Mood: {selectedScene.mood}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {selectedScene.conceptImageUrl && selectedScene.conceptImageUrl !== styleAnchorUrl && (
                        <>
                          <button
                            onClick={() => handleSetSceneAsMasterAnchor(selectedScene)}
                            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 border border-amber-500/30 flex items-center gap-1.5 transition-colors"
                            title="Lock this scene's look as the Master Style Anchor for all other scenes"
                          >
                            <Lock className="w-3.5 h-3.5" /> Pin as Master Anchor
                          </button>

                          {styleAnchorUrl && (
                            <button
                              onClick={() => handleRealignSceneToAnchor(selectedScene)}
                              disabled={generatingSceneId !== null || isBatchGeneratingScenes}
                              className="px-3 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-xs font-semibold text-indigo-200 border border-indigo-400/40 flex items-center gap-1.5 disabled:opacity-50 transition-colors"
                              title="Re-render this scene strictly matching your pinned Master Style Anchor's shader, camera & HUD"
                            >
                              <Wand2 className="w-3.5 h-3.5" /> Re-Align to Anchor
                            </button>
                          )}
                        </>
                      )}

                      <label className="cursor-pointer px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors">
                        <Upload className="w-3.5 h-3.5" /> Upload Screenshot
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUploadSceneScreenshot(selectedScene.id, e)}
                          className="hidden"
                        />
                      </label>

                      <button
                        onClick={() => handleGenerateSceneConcept(selectedScene.id)}
                        disabled={generatingSceneId !== null || isBatchGeneratingScenes}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/15 disabled:opacity-50"
                      >
                        {generatingSceneId === selectedScene.id ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Gamepad2 className="w-3.5 h-3.5" />
                        )}
                        {selectedScene.conceptImageUrl ? 'Regenerate' : 'Generate Gameplay Screenshot'}
                      </button>
                    </div>
                  </div>

                  {/* 16:9 Gameplay Screenshot Viewport */}
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-[#0A0D13] border border-slate-800 flex items-center justify-center">
                    {selectedScene.conceptImageUrl ? (
                      <img
                        src={selectedScene.conceptImageUrl}
                        alt={selectedScene.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-6 max-w-md space-y-3">
                        <Gamepad2 className="w-11 h-11 text-amber-400/60 mx-auto" />
                        <p className="text-sm font-semibold text-slate-200">
                          Step 1 Required: Generate Gameplay Screenshot
                        </p>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Before you can validate or reject <strong>"{selectedScene.name}"</strong>, generate its playable gameplay screenshot (using your GDD, UI-UX, and Style Bible) or upload your existing screenshot mockup.
                        </p>
                        <button
                          onClick={() => handleGenerateSceneConcept(selectedScene.id)}
                          disabled={generatingSceneId !== null || isBatchGeneratingScenes}
                          className="mx-auto px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> Generate Gameplay Screenshot Now
                        </button>
                      </div>
                    )}

                    {generatingSceneId === selectedScene.id && (
                      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3 p-4 text-center">
                        <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
                        <p className="text-sm font-semibold text-amber-200">
                          {selectedScene.status === 'checking_consistency'
                            ? 'Vision Critic Auditing Cross-Scene Style Match...'
                            : selectedScene.status === 'aligning'
                            ? 'Auto-Aligning Shader, Camera & HUD to Master Anchor...'
                            : `Rendering 16:9 ${
                                sceneScreenshotMode === 'gameplay' ? 'Gameplay Screenshot' : 'Scene Diorama'
                              }...`}
                        </p>
                        <p className="text-xs text-slate-400">
                          {selectedScene.status === 'aligning'
                            ? 'Eliminating visual drift so all levels look like one cohesive game build'
                            : 'Locking Style Bible, Master Anchor, GDD readability & UI-UX layout rules'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Cross-Scene Consistency Report Card */}
                  {selectedScene.consistencyReport && selectedScene.conceptImageUrl !== styleAnchorUrl && (
                    <div
                      className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 text-xs ${
                        selectedScene.consistencyReport.passed
                          ? 'bg-emerald-950/20 border-emerald-500/30'
                          : 'bg-amber-950/25 border-amber-500/40'
                      }`}
                    >
                      <div className="space-y-1 flex-1 min-w-[240px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-white flex items-center gap-1.5">
                            <ShieldCheck
                              className={`w-4 h-4 ${
                                selectedScene.consistencyReport.passed ? 'text-emerald-400' : 'text-amber-400'
                              }`}
                            />
                            Cross-Scene Match vs. Master Anchor: {selectedScene.consistencyReport.overallConsistency}/100
                          </span>
                          <span className="font-mono text-[11px] text-slate-300">
                            Shader: {selectedScene.consistencyReport.styleShaderScore} • Cam/Scale:{' '}
                            {selectedScene.consistencyReport.cameraProportionScore} • HUD:{' '}
                            {selectedScene.consistencyReport.hudUiScore}
                          </span>
                        </div>
                        <p className="text-slate-300 leading-snug">{selectedScene.consistencyReport.driftSummary}</p>
                      </div>

                      {!selectedScene.consistencyReport.passed && (
                        <button
                          onClick={() => handleRealignSceneToAnchor(selectedScene)}
                          disabled={generatingSceneId !== null || isBatchGeneratingScenes}
                          className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                        >
                          <Wand2 className="w-3.5 h-3.5" /> Fix Drift Now
                        </button>
                      )}
                    </div>
                  )}

                  {/* HUMAN VALIDATION GATE (LOCKED UNTIL SCREENSHOT EXISTS) */}
                  {!selectedScene.conceptImageUrl ? (
                    <div className="p-4 rounded-xl border border-dashed border-slate-700 bg-[#0D1119] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Lock className="w-5 h-5 text-slate-500 shrink-0" />
                        <div>
                          <h4 className="text-sm font-bold text-slate-300">Validation Gate Locked</h4>
                          <p className="text-xs text-slate-500">
                            Generate or upload a gameplay screenshot for this scene first to unlock Validate / Reject controls and asset decomposition.
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-800 text-slate-400">
                        Waiting for Screenshot
                      </span>
                    </div>
                  ) : (
                    <div
                      className={`p-4 rounded-xl border space-y-3 ${
                        selectedScene.status === 'approved'
                          ? 'bg-emerald-950/20 border-emerald-500/40'
                          : selectedScene.status === 'rejected'
                          ? 'bg-rose-950/20 border-rose-500/40'
                          : 'bg-amber-950/20 border-amber-500/40'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-bold text-white flex items-center gap-2">
                            {selectedScene.status === 'approved' ? (
                              <Lock className="w-4 h-4 text-emerald-400" />
                            ) : selectedScene.status === 'rejected' ? (
                              <XCircle className="w-4 h-4 text-rose-400" />
                            ) : (
                              <Unlock className="w-4 h-4 text-amber-400" />
                            )}
                            Human Validation Gate — Does This Gameplay Scene Pass?
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {selectedScene.status === 'approved'
                              ? 'Validated! Click "Decompose Scene → Assets" to extract every 3D prop, character, and 2D HUD icon from this gameplay screenshot.'
                              : selectedScene.status === 'rejected'
                              ? 'Scene rejected. Describe what to fix in the revision box below and re-render, or regenerate a fresh take.'
                              : 'Review the gameplay readability, HUD, lighting, and layout above. Validate to proceed, or Reject to revise it.'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {selectedScene.status !== 'approved' && (
                            <button
                              onClick={() => handleRejectScene(selectedScene.id)}
                              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                                selectedScene.status === 'rejected'
                                  ? 'bg-rose-500/25 text-rose-200 border-rose-400/60'
                                  : 'bg-rose-950/50 hover:bg-rose-500/20 text-rose-300 border-rose-500/40'
                              }`}
                            >
                              <ThumbsDown className="w-3.5 h-3.5" /> Reject
                            </button>
                          )}

                          <button
                            onClick={() => handleApproveScene(selectedScene.id)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                              selectedScene.status === 'approved'
                                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20'
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            {selectedScene.status === 'approved' ? 'Unlock / Re-Evaluate' : 'Validate & Approve Scene'}
                          </button>

                          {selectedScene.status === 'approved' && (
                            <button
                              onClick={() => handleDecomposeSceneToAssets(selectedScene)}
                              disabled={isPlanningAssets}
                              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50"
                            >
                              {isPlanningAssets ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <ArrowRight className="w-3.5 h-3.5" />
                              )}
                              {isPlanningAssets ? 'Decomposing Scene...' : 'Decompose Scene → Assets'}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Visual Revision Prompt Bar (if not locked) */}
                      {selectedScene.status !== 'approved' && (
                        <div className="flex flex-col sm:flex-row gap-2 pt-1">
                          <input
                            ref={feedbackInputRef}
                            type="text"
                            value={sceneFeedbackInput}
                            onChange={(e) => setSceneFeedbackInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && sceneFeedbackInput.trim()) {
                                handleGenerateSceneConcept(selectedScene.id, sceneFeedbackInput);
                              }
                            }}
                            placeholder="What needs fixing? (e.g. Make the order bubbles cleaner, move the umbrella left, warmer sunlight, clearer HUD)..."
                            className={`flex-1 rounded-xl bg-[#0B0E14] border px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none ${
                              selectedScene.status === 'rejected'
                                ? 'border-rose-400/70 focus:border-rose-400'
                                : 'border-slate-700 focus:border-amber-400'
                            }`}
                          />
                          <button
                            onClick={() => handleGenerateSceneConcept(selectedScene.id, sceneFeedbackInput)}
                            disabled={!sceneFeedbackInput.trim() || generatingSceneId !== null || isBatchGeneratingScenes}
                            className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 font-semibold text-xs flex items-center justify-center gap-1.5 disabled:opacity-40"
                          >
                            <Send className="w-3.5 h-3.5" /> Revise Screenshot
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Editable Scene Brief & Gameplay Focus */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 border-t border-slate-800/80">
                    <div className="md:col-span-7 space-y-3">
                      <div className="space-y-1.5">
                        <label className="text-[11px] uppercase tracking-wider text-amber-400 font-semibold">
                          Gameplay Action & HUD Focus (Shown in Screenshot)
                        </label>
                        <textarea
                          rows={2}
                          value={selectedScene.gameplayFocus || ''}
                          onChange={(e) =>
                            setScenes((prev) =>
                              prev.map((s) =>
                                s.id === selectedScene.id ? { ...s, gameplayFocus: e.target.value } : s
                              )
                            )
                          }
                          placeholder="Describe characters in action, order bubbles, score/timer HUD..."
                          className="w-full rounded-xl bg-[#0D1119] border border-slate-800 p-2.5 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                          Scene Environment Layout Brief
                        </label>
                        <textarea
                          rows={3}
                          value={selectedScene.description}
                          onChange={(e) =>
                            setScenes((prev) =>
                              prev.map((s) => (s.id === selectedScene.id ? { ...s, description: e.target.value } : s))
                            )
                          }
                          className="w-full rounded-xl bg-[#0D1119] border border-slate-800 p-2.5 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>
                    <div className="md:col-span-5 space-y-2">
                      <label className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                        Key Visual Elements
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {(selectedScene.keyElements || []).map((el, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] px-2.5 py-1 rounded-lg bg-[#0D1119] text-slate-300 border border-slate-800"
                          >
                            • {el}
                          </span>
                        ))}
                      </div>
                      <div className="pt-2 flex items-center justify-between">
                        <button
                          onClick={() => {
                            setSceneFilter(selectedScene.id);
                            setActiveTab('forge');
                          }}
                          className="text-xs text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-1"
                        >
                          View {assets.filter((a) => assetBelongsToScene(a, selectedScene.id)).length} assets in Forge{' '}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        {scenes.length > 1 && (
                          <button
                            onClick={() => {
                              const remaining = scenes.filter((s) => s.id !== selectedScene.id);
                              setScenes(remaining);
                              setSelectedSceneId(remaining[0].id);
                            }}
                            className="text-xs text-slate-500 hover:text-rose-400 flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 2: COMPILED PROJECT BIBLE & MASTER STYLE ANCHOR (HITL GATE)    */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'bible' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Master Style Anchor & Human-in-the-Loop Gate */}
            <div className="lg:col-span-6 space-y-5">
              <div className="bg-[#121721] border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-base text-white flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-amber-400" />
                      Master Style Anchor (HITL Gate)
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Optional project-wide style reference used as a fallback across all scenes and assets. Upload your key art or synthesize one from your docs.
                    </p>
                  </div>
                  {styleAnchorUrl && (
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full border flex items-center gap-1 ${
                        anchorApproved
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {anchorApproved ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      {anchorApproved ? 'Approved & Locked' : 'Pending Approval'}
                    </span>
                  )}
                </div>

                {/* Anchor Image Preview */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-[#0A0D13] border border-slate-800 flex items-center justify-center">
                  {styleAnchorUrl ? (
                    <img
                      src={styleAnchorUrl}
                      alt="Master Style Anchor"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-6 max-w-sm space-y-2">
                      <ImageIcon className="w-10 h-10 text-slate-600 mx-auto" />
                      <p className="text-sm font-medium text-slate-300">No Master Style Anchor set yet</p>
                      <p className="text-xs text-slate-500">
                        Upload your Sunny Café Rush Hour mockup or generate a clean key art anchor from your compiled Style Bible.
                      </p>
                    </div>
                  )}
                  {isGeneratingAnchor && (
                    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="w-7 h-7 text-amber-400 animate-spin" />
                      <p className="text-xs font-semibold text-amber-200">Synthesizing Style Anchor Key Art...</p>
                    </div>
                  )}
                </div>

                {/* Anchor Controls */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="cursor-pointer flex-1 min-w-[160px] py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 border border-amber-500/30 flex items-center justify-center gap-1.5 transition-colors">
                    <Upload className="w-4 h-4" /> Upload Reference Key Art
                    <input type="file" accept="image/*" onChange={handleAnchorFileUpload} className="hidden" />
                  </label>

                  <button
                    onClick={handleGenerateAnchor}
                    disabled={isGeneratingAnchor}
                    className="flex-1 min-w-[160px] py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 transition-all"
                  >
                    <Wand2 className="w-4 h-4" />
                    {isGeneratingAnchor ? 'Generating...' : 'Generate Anchor from Docs'}
                  </button>

                  {styleAnchorUrl && (
                    <button
                      onClick={() => {
                        setAnchorApproved((v) => !v);
                        addLog(
                          'STYLE_ANCHOR',
                          !anchorApproved ? 'Master Style Anchor APPROVED & locked.' : 'Master Style Anchor unlocked.',
                          !anchorApproved ? 'success' : 'warn'
                        );
                      }}
                      className={`py-2.5 px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                        anchorApproved
                          ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      }`}
                    >
                      {anchorApproved ? <Unlock className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                      {anchorApproved ? 'Unlock' : 'Approve Anchor'}
                    </button>
                  )}
                </div>
              </div>

              {/* Neutral Material Anchor (Dedicated 1:1 Studio Albedo Lock for 3D-PREP) */}
              <div className="bg-[#121721] border border-purple-500/30 rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-sm text-white flex items-center gap-2">
                      <Box className="w-4 h-4 text-purple-400" />
                      Neutral Material Anchor (3D-Prep Albedo Lock)
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Separates warm golden-hour scene lighting from clean 3D albedo textures. Auto-seeds from your first passing 3D-PREP asset, or upload/pin one manually.
                    </p>
                  </div>
                  {neutralMaterialAnchorUrl && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 shrink-0">
                      Active ✓
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 rounded-xl bg-white/95 border border-slate-700 overflow-hidden shrink-0 flex items-center justify-center p-1.5">
                    {neutralMaterialAnchorUrl ? (
                      <img
                        src={neutralMaterialAnchorUrl}
                        alt="Neutral Material Anchor"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Box className="w-7 h-7 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2 text-xs">
                    <p className="text-slate-300 leading-relaxed">
                      {neutralMaterialAnchorUrl
                        ? 'Every 3D-PREP asset now locks its flat studio lighting, bevel thickness, and matte-clay shader onto this anchor while pulling object shape from its scene BBox crop.'
                        : 'Not pinned yet. Generate any 3D-PREP hero asset (or upload a flat-lit prop on #FFFFFF) to lock uniform albedo textures across all 30+ 3D props.'}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="cursor-pointer px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-500/40 font-semibold flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" /> Upload Neutral Ref
                        <input type="file" accept="image/*" onChange={handleUploadNeutralAnchor} className="hidden" />
                      </label>
                      {neutralMaterialAnchorUrl && (
                        <button
                          onClick={() => {
                            setNeutralMaterialAnchorUrl(null);
                            pushToast('Cleared Neutral Material Anchor.', 'info');
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Color Palette */}
              <div className="bg-[#121721] border border-slate-800 rounded-2xl p-5 space-y-3">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Palette className="w-4 h-4 text-amber-400" /> Compiled Color Palette Tokens
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {bible.colorPalette.map((swatch, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-[#0D1119] border border-slate-800 flex flex-col gap-1.5"
                    >
                      <div
                        className="h-9 rounded-lg border border-white/10 shadow-inner"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <div>
                        <p className="text-xs font-semibold text-white truncate">{swatch.name}</p>
                        <p className="text-[10px] font-mono text-slate-400">{swatch.hex}</p>
                        <p className="text-[10px] text-slate-500 truncate">{swatch.usage}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Compiled Rules & Constraints */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-[#121721] border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-base text-white">{bible.projectName}</h2>
                    <p className="text-xs text-amber-300/90 font-medium">{bible.genre}</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('scenes')}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                  >
                    Go to Scene Director <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#0D1119] border border-slate-800 space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-amber-400 font-bold">
                      Global Art Style Summary
                    </span>
                    <p className="text-slate-200 leading-relaxed">{bible.artStyleSummary}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#0D1119] border border-slate-800 space-y-1">
                      <span className="text-[10px] uppercase tracking-wider text-sky-400 font-bold">
                        Camera & Projection
                      </span>
                      <p className="text-slate-300 leading-relaxed">{bible.cameraAndComposition}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#0D1119] border border-slate-800 space-y-1">
                      <span className="text-[10px] uppercase tracking-wider text-orange-400 font-bold">
                        Lighting Rules
                      </span>
                      <p className="text-slate-300 leading-relaxed">{bible.lightingDirection}</p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-sky-950/20 border border-sky-500/30 space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-sky-300 font-bold">
                      2D-DIRECT Track Spec (Game-Ready Icons & Textures)
                    </span>
                    <p className="text-slate-200 leading-relaxed">{bible.track2DRules}</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/30 space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-purple-300 font-bold">
                      3D-PREP Track Spec (Image-to-3D Ready Sheets)
                    </span>
                    <p className="text-slate-200 leading-relaxed">{bible.track3DPrepRules}</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-2">
                    <span className="text-[10px] uppercase tracking-wider text-rose-300 font-bold">
                      Strict Negative Rules (Auto-Injected)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {bible.negativeRules.map((rule, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-200 border border-rose-500/30"
                        >
                          ✕ {rule}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 3: ASSET FORGE (DUAL-TRACK GEN + VISION QA SELF-CORRECTION)    */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'forge' && (
          <div className="space-y-5">
            {/* Dual-Anchor Conditioning & Production Export Status Banner */}
            <div className="bg-[#121721] border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 min-w-0">
                {/* Scene Style Anchor Thumb */}
                <div className="flex items-center gap-2.5">
                  <div className="w-16 h-10 rounded-lg overflow-hidden bg-[#0A0D13] border border-slate-700 shrink-0 flex items-center justify-center">
                    {activeForgeAnchorUrl ? (
                      <img src={activeForgeAnchorUrl} alt="Active Anchor" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-slate-600" />
                    )}
                  </div>
                  {/* Neutral Material Anchor Thumb */}
                  <div
                    className={`w-10 h-10 rounded-lg overflow-hidden border shrink-0 flex items-center justify-center p-0.5 ${
                      neutralMaterialAnchorUrl
                        ? 'bg-white border-purple-400/70'
                        : 'bg-[#0A0D13] border-dashed border-slate-700'
                    }`}
                    title={
                      neutralMaterialAnchorUrl
                        ? 'Neutral Material Anchor active for 3D-PREP albedo lock'
                        : 'No Neutral Material Anchor yet — auto-pins on first passing 3D-PREP asset'
                    }
                  >
                    {neutralMaterialAnchorUrl ? (
                      <img src={neutralMaterialAnchorUrl} alt="Neutral Anchor" className="w-full h-full object-contain" />
                    ) : (
                      <Box className="w-4 h-4 text-slate-600" />
                    )}
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-sm text-white truncate">
                      {activeForgeScene?.conceptImageUrl
                        ? activeForgeScene.name
                        : styleAnchorUrl
                        ? 'Master Style Anchor'
                        : 'Text Bible Only'}
                    </h2>
                    {activeForgeScene?.status === 'approved' ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
                        Scene Validated ✓
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/40">
                        Validate Scene First
                      </span>
                    )}
                    {neutralMaterialAnchorUrl && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/40">
                        3D Neutral Albedo Locked ✓
                      </span>
                    )}
                    {sharedAssetCount > 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/40">
                        {sharedAssetCount} Shared Registry
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    Dual-anchor conditioning: BBox scene crop + {neutralMaterialAnchorUrl ? 'Neutral 3D Studio Anchor' : 'Validated Scene'} + Vision QA auto-retry ({maxRetries}x) & Take Picker.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handlePlanAssets}
                  disabled={isPlanningAssets || isBatchRunning}
                  className="px-3.5 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/40 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Crop className={`w-3.5 h-3.5 ${isPlanningAssets ? 'animate-spin' : ''}`} />
                  {isPlanningAssets ? 'Scanning + Cropping...' : 'Scan BBox + Dedupe Scene'}
                </button>

                <button
                  onClick={() => handleBuild2DAtlas()}
                  disabled={isBuildingAtlas || generated2DCount === 0}
                  className="px-3 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/40 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
                  title="Pack all generated 2D-DIRECT cutouts into a Power-of-Two PNG Sprite Atlas + JSON UV map"
                >
                  <Package className="w-3.5 h-3.5" />
                  {isBuildingAtlas ? 'Packing...' : `2D Atlas (${generated2DCount})`}
                </button>

                <button
                  onClick={() => setAddAssetModal(true)}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Asset
                </button>

                <button
                  onClick={handleRunBatch}
                  disabled={isBatchRunning || runningAssetId !== null}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50"
                >
                  {isBatchRunning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                  {isBatchRunning ? 'Running Batch...' : `Batch Generate (${visibleAssets.filter((a) => a.status !== 'approved').length})`}
                </button>
              </div>
            </div>

            {/* Filters, Search & QA Controls */}
            <div className="bg-[#121721] border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                {/* Scene Selector */}
                <select
                  value={sceneFilter}
                  onChange={(e) => {
                    setSceneFilter(e.target.value);
                    setLayerFilter('ALL');
                  }}
                  className="rounded-xl bg-[#0B0E14] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="ALL">All Scenes ({assets.length})</option>
                  {scenes.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.name} ({assets.filter((a) => assetBelongsToScene(a, sc.id)).length})
                    </option>
                  ))}
                </select>

                {/* Track Filter */}
                <div className="flex items-center gap-1 bg-[#0B0E14] p-1 rounded-xl border border-slate-800">
                  {['ALL', '3D-PREP', '2D-DIRECT'].map((trk) => (
                    <button
                      key={trk}
                      onClick={() => setTrackFilter(trk)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        trackFilter === trk
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {trk}
                    </button>
                  ))}
                </div>

                {/* Shared vs Scene-Unique Scope Filter */}
                <div className="flex items-center gap-1 bg-[#0B0E14] p-1 rounded-xl border border-slate-800">
                  {[
                    { id: 'ALL', label: 'All' },
                    { id: 'SHARED', label: 'Shared' },
                    { id: 'UNIQUE', label: 'Unique' },
                  ].map((scOpt) => (
                    <button
                      key={scOpt.id}
                      onClick={() => setScopeFilter(scOpt.id)}
                      className={`px-2 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        scopeFilter === scOpt.id
                          ? 'bg-sky-500/25 text-sky-200 border border-sky-500/40'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {scOpt.label}
                    </button>
                  ))}
                </div>

                {/* Search Input */}
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search assets, props, specs..."
                    className="w-full rounded-xl bg-[#0B0E14] border border-slate-800 pl-8 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* QA Threshold & Retries */}
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                  <label className="flex items-center gap-1.5">
                    <span className="text-slate-400">QA Pass:</span>
                    <input
                      type="number"
                      min={50}
                      max={95}
                      value={qaThreshold}
                      onChange={(e) => setQaThreshold(Number(e.target.value) || 78)}
                      className="w-14 rounded-lg bg-[#0B0E14] border border-slate-700 px-2 py-1 text-center font-mono text-amber-300"
                    />
                  </label>
                  <label className="flex items-center gap-1.5">
                    <span className="text-slate-400">Retries:</span>
                    <input
                      type="number"
                      min={0}
                      max={4}
                      value={maxRetries}
                      onChange={(e) => setMaxRetries(Number(e.target.value) || 0)}
                      className="w-12 rounded-lg bg-[#0B0E14] border border-slate-700 px-2 py-1 text-center font-mono text-amber-300"
                    />
                  </label>
                  <button
                    onClick={() => setShowCutouts((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1 ${
                      showCutouts
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    <Scissors className="w-3.5 h-3.5" /> {showCutouts ? 'Alpha Cutout' : 'Raw White BG'}
                  </button>
                </div>
              </div>

              {/* Production Layer Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {availableLayers.map((layer) => {
                  const count =
                    layer === 'ALL'
                      ? sceneScopedAssets.length
                      : sceneScopedAssets.filter((a) => (a.layer || 'Other') === layer).length;
                  return (
                    <button
                      key={layer}
                      onClick={() => setLayerFilter(layer)}
                      className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ${
                        layerFilter === layer
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-semibold'
                          : 'bg-[#0D1119] text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      {layer} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Asset Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {visibleAssets.map((asset) => {
                const isBusy = runningAssetId === asset.id || generatingTurnaroundId === asset.id;
                const displayImg = showCutouts && asset.cutoutUrl ? asset.cutoutUrl : asset.imageUrl;
                const linkedSceneCount = Array.isArray(asset.sceneIds) ? asset.sceneIds.length : 1;
                const isSharedAsset = Boolean(asset.isShared || linkedSceneCount > 1);
                const isPinnedNeutral = Boolean(neutralMaterialAnchorUrl && asset.imageUrl === neutralMaterialAnchorUrl);
                return (
                  <div
                    key={asset.id}
                    className={`bg-[#121721] border rounded-2xl overflow-hidden flex flex-col transition-all ${
                      isBusy
                        ? 'border-amber-400 shadow-lg shadow-amber-500/15'
                        : asset.status === 'approved'
                        ? 'border-emerald-500/40'
                        : asset.status === 'needs_review'
                        ? 'border-amber-500/40'
                        : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {/* Card Header */}
                    <div className="px-3.5 py-2.5 border-b border-slate-800/80 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              asset.track === '3D-PREP'
                                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                                : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                            }`}
                          >
                            {asset.track}
                          </span>
                          {isSharedAsset && (
                            <span
                              className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-0.5"
                              title={`Shared across ${linkedSceneCount} scene(s)`}
                            >
                              <Link2 className="w-2.5 h-2.5" />
                              {linkedSceneCount > 1 ? `${linkedSceneCount} Scenes` : 'Shared'}
                            </span>
                          )}
                          {asset.turnaroundUrl && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-400/40">
                              4-View ✓
                            </span>
                          )}
                          {!isSharedAsset && <span className="text-[10px] text-slate-500 truncate">{asset.layer}</span>}
                        </div>
                        <h3 className="font-bold text-xs sm:text-sm text-white truncate mt-1" title={asset.name}>
                          {asset.name}
                        </h3>
                      </div>

                      {asset.qaReport && (
                        <div
                          className={`text-xs font-mono font-bold px-2 py-1 rounded-lg border shrink-0 ${
                            asset.qaReport.passed
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                              : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                          }`}
                        >
                          {asset.qaReport.overallScore}
                        </div>
                      )}
                    </div>

                    {/* Preview Canvas */}
                    <div
                      className="relative aspect-square flex items-center justify-center overflow-hidden"
                      style={{
                        backgroundImage:
                          showCutouts && asset.cutoutUrl
                            ? 'linear-gradient(45deg, #1b2230 25%, transparent 25%), linear-gradient(-45deg, #1b2230 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1b2230 75%), linear-gradient(-45deg, transparent 75%, #1b2230 75%)'
                            : 'none',
                        backgroundSize: '20px 20px',
                        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                        backgroundColor: displayImg ? (showCutouts && asset.cutoutUrl ? '#121822' : '#ffffff') : '#0A0D13',
                      }}
                    >
                      {displayImg ? (
                        <img
                          src={displayImg}
                          alt={asset.name}
                          onClick={() => {
                            setPreviewMode('hero');
                            setPreviewModal(asset);
                          }}
                          className="w-full h-full object-contain p-3 cursor-zoom-in transition-transform hover:scale-105"
                        />
                      ) : (
                        <div className="p-5 text-center space-y-2">
                          {asset.cropReferenceUrl ? (
                            <div className="space-y-1.5">
                              <img
                                src={asset.cropReferenceUrl}
                                alt="Scene BBox Crop"
                                className="w-24 h-24 object-contain mx-auto rounded-xl border border-amber-400/50 bg-white p-1 shadow"
                              />
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                <Crop className="w-2.5 h-2.5" /> Exact Scene BBox Locked
                              </span>
                            </div>
                          ) : asset.track === '3D-PREP' ? (
                            <Box className="w-8 h-8 text-slate-700 mx-auto" />
                          ) : (
                            <ImageIcon className="w-8 h-8 text-slate-700 mx-auto" />
                          )}
                          <p className="text-[11px] text-slate-500 line-clamp-3 leading-relaxed">{asset.spec}</p>
                        </div>
                      )}

                      {/* BBox Crop Reference Pip (bottom-left when generated) */}
                      {displayImg && asset.cropReferenceUrl && !isBusy && (
                        <div
                          className="absolute bottom-2 left-2 w-11 h-11 rounded-lg overflow-hidden border-2 border-amber-400/80 bg-white p-0.5 shadow-lg"
                          title="Conditioned on exact scene BBox crop"
                        >
                          <img
                            src={asset.cropReferenceUrl}
                            alt="BBox Crop Ref"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}

                      {/* 48x48px Mobile HUD Readability Check Badge (2D-DIRECT only, adapts to dark/light UI theme) */}
                      {displayImg && asset.track === '2D-DIRECT' && !isBusy && (
                        <div
                          className={`absolute bottom-2 right-2 rounded-xl p-1 shadow-lg flex flex-col items-center border-2 ${
                            bible.uiTheme === 'dark'
                              ? 'bg-[#0F1422] border-[#29344F]'
                              : 'bg-[#FFF5E8] border-[#E4C3A3]'
                          }`}
                          title="Actual 48x48px Mobile HUD Readability Check"
                        >
                          <img
                            src={asset.cutoutUrl || asset.imageUrl}
                            alt="48px check"
                            className="w-10 h-10 object-contain"
                          />
                          <span
                            className={`text-[8px] font-bold leading-none mt-0.5 flex items-center gap-0.5 ${
                              bible.uiTheme === 'dark' ? 'text-amber-300' : 'text-[#6A4426]'
                            }`}
                          >
                            <Smartphone className="w-2 h-2" /> 48px
                          </span>
                        </div>
                      )}

                      {/* Pinned Neutral Anchor Badge */}
                      {isPinnedNeutral && !isBusy && (
                        <span className="absolute top-2 left-2 text-[9px] font-bold px-2 py-0.5 rounded-md bg-purple-500 text-white shadow flex items-center gap-1">
                          <Star className="w-2.5 h-2.5 fill-current" /> Neutral Anchor
                        </span>
                      )}

                      {isBusy && (
                        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center gap-2 p-4 text-center">
                          <RefreshCw className="w-7 h-7 text-amber-400 animate-spin" />
                          <span className="text-xs font-bold text-amber-200 uppercase tracking-wider">
                            {generatingTurnaroundId === asset.id
                              ? 'Generating 4-View Sheet...'
                              : asset.status === 'qa'
                              ? 'Vision Critic Grading...'
                              : asset.status === 'refining'
                              ? `Auto-Refining (Try ${asset.retries + 1})...`
                              : 'Generating Asset...'}
                          </span>
                        </div>
                      )}

                      {displayImg && !isBusy && (
                        <button
                          onClick={() => {
                            setPreviewMode('hero');
                            setPreviewModal(asset);
                          }}
                          className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-950/70 hover:bg-slate-900 text-slate-200 border border-slate-700/80"
                          title="Inspect Asset, 4-View Turntable & Takes"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Visual Take Picker Strip (appears when asset has > 1 take) */}
                    {asset.takes && asset.takes.length > 1 && (
                      <div className="px-3 py-1.5 bg-[#0C1018] border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto">
                        <History className="w-3 h-3 text-slate-500 shrink-0" />
                        {asset.takes.map((tk, idx) => {
                          const isActiveTake = tk.imageUrl === asset.imageUrl;
                          return (
                            <button
                              key={tk.id}
                              onClick={() => handleSelectTake(asset.id, tk.id)}
                              className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono border shrink-0 transition-all ${
                                isActiveTake
                                  ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600'
                              }`}
                              title={`Switch to ${tk.label} (QA: ${tk.qaReport?.overallScore ?? '—'})`}
                            >
                              <img src={tk.imageUrl} alt="" className="w-3.5 h-3.5 rounded-sm object-cover bg-white" />
                              <span>
                                T{idx + 1}:{tk.qaReport?.overallScore ?? '?'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* QA Critique & Actions */}
                    <div className="p-3 flex-1 flex flex-col justify-between gap-2.5 bg-[#10151F]">
                      {asset.qaReport ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                            <span>Style: {asset.qaReport.styleScore}</span>
                            <span>Palette: {asset.qaReport.paletteScore}</span>
                            <span>Tech: {asset.qaReport.technicalScore}</span>
                          </div>
                          <p className="text-[11px] text-slate-300 line-clamp-2 leading-snug">
                            {asset.qaReport.critique}
                          </p>
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400 line-clamp-2 leading-snug">{asset.spec}</p>
                      )}

                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          onClick={() => runSingleAssetPipeline(asset.id)}
                          disabled={isBusy || isBatchRunning}
                          className="flex-1 py-2 px-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1 disabled:opacity-50 transition-colors"
                        >
                          {asset.imageUrl ? <RotateCcw className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                          {asset.imageUrl ? 'Regen' : 'Generate'}
                        </button>

                        {asset.imageUrl && (
                          <>
                            {asset.track === '3D-PREP' && (
                              <button
                                onClick={() =>
                                  asset.turnaroundUrl
                                    ? (setPreviewMode('turntable'), setPreviewModal(asset))
                                    : handleGenerateTurnaround(asset)
                                }
                                disabled={isBusy}
                                title={
                                  asset.turnaroundUrl
                                    ? 'Open 4-View 3D Turntable'
                                    : 'Generate 4-View Orthographic Turnaround Sheet for Image-to-3D'
                                }
                                className={`p-2 rounded-xl border ${
                                  asset.turnaroundUrl
                                    ? 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border-indigo-400/50'
                                    : 'bg-slate-800 hover:bg-slate-700 text-purple-300 border-slate-700'
                                }`}
                              >
                                <RotateCw className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {asset.track === '3D-PREP' && !isPinnedNeutral && (
                              <button
                                onClick={() => handlePinNeutralAnchor(asset.imageUrl, asset.name)}
                                title="Pin as Neutral Studio Material Anchor for all 3D-Prep assets"
                                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-300 border border-slate-700"
                              >
                                <Star className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => setManualEditModal({ asset, instruction: '' })}
                              disabled={isBusy}
                              title="Direct Visual Edit"
                              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
                            >
                              <Wand2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => sendAssetToComposer(asset)}
                              title="Send to Scene Composer"
                              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700"
                            >
                              <LayoutGrid className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() =>
                                downloadDataUrl(
                                  showCutouts && asset.cutoutUrl ? asset.cutoutUrl : asset.imageUrl,
                                  `${asset.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.png`
                                )
                              }
                              title="Download PNG"
                              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 4: SCENE COMPOSER & COHERENCE AUDIT (NODE 8)                   */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'composer' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Palette: Generated Assets Ready to Place */}
            <div className="lg:col-span-3 bg-[#121721] border border-slate-800 rounded-2xl p-4 flex flex-col gap-3 max-h-[680px]">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm text-white flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-amber-400" /> Generated Assets
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {generatedCount} ready
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Click any generated asset to place it onto the stage, then drag and scale to verify cross-asset lighting &amp; silhouette harmony.
              </p>

              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {assets.filter((a) => a.imageUrl).length === 0 ? (
                  <div className="text-center py-10 px-3 rounded-xl border border-dashed border-slate-800 text-xs text-slate-500 space-y-2">
                    <Layers className="w-7 h-7 mx-auto text-slate-600" />
                    <p>No assets generated yet. Forge 2–3 assets first, then compose them here.</p>
                    <button
                      onClick={() => setActiveTab('forge')}
                      className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold"
                    >
                      Open Asset Forge
                    </button>
                  </div>
                ) : (
                  assets
                    .filter((a) => a.imageUrl)
                    .map((asset) => (
                      <button
                        key={asset.id}
                        onClick={() => sendAssetToComposer(asset)}
                        className="w-full p-2 rounded-xl bg-[#0D1119] hover:bg-slate-800/80 border border-slate-800 hover:border-amber-500/40 flex items-center gap-2.5 text-left transition-all"
                      >
                        <img
                          src={asset.cutoutUrl || asset.imageUrl}
                          alt={asset.name}
                          className="w-11 h-11 rounded-lg object-contain bg-slate-900 border border-slate-700 p-1 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-white truncate">{asset.name}</p>
                          <p className="text-[10px] text-slate-400">
                            {asset.track} • {asset.category}
                          </p>
                        </div>
                        <Plus className="w-4 h-4 text-amber-400 shrink-0" />
                      </button>
                    ))
                )}
              </div>
            </div>

            {/* Right Interactive Scene Stage & Node 8 Coherence Audit */}
            <div className="lg:col-span-9 space-y-4">
              <div className="bg-[#121721] border border-slate-800 rounded-2xl p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setComposerBackdropMode('anchor')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                        composerBackdropMode === 'anchor'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                      }`}
                    >
                      Scene Screenshot Backdrop
                    </button>
                    <button
                      onClick={() => setComposerBackdropMode('courtyard')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                        composerBackdropMode === 'courtyard'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                      }`}
                    >
                      Clean Neutral Stage
                    </button>
                    {placedItems.length > 0 && (
                      <button
                        onClick={() => {
                          setPlacedItems([]);
                          setSelectedPlacedId(null);
                          setSceneAuditResult(null);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-rose-300 flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Clear Stage
                      </button>
                    )}
                  </div>

                  <button
                    onClick={handleRunSceneAudit}
                    disabled={isAuditingScene || placedItems.length === 0}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50"
                  >
                    {isAuditingScene ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
                    {isAuditingScene ? 'Auditing Coherence...' : 'AI Coherence Audit (Node 8)'}
                  </button>
                </div>

                {/* Draggable 16:9 Stage */}
                <div
                  ref={composerStageRef}
                  onMouseMove={handleStagePointerMove}
                  onMouseUp={handleStagePointerUp}
                  onMouseLeave={handleStagePointerUp}
                  onTouchMove={handleStagePointerMove}
                  onTouchEnd={handleStagePointerUp}
                  onClick={() => setSelectedPlacedId(null)}
                  className="relative aspect-video w-full rounded-xl overflow-hidden border border-slate-700 select-none touch-none"
                  style={{
                    background:
                      composerBackdropMode === 'anchor' && composerBackdropUrl
                        ? '#0A0D13'
                        : 'linear-gradient(135deg, #212938 0%, #121721 100%)',
                  }}
                >
                  {composerBackdropMode === 'anchor' && composerBackdropUrl && (
                    <img
                      src={composerBackdropUrl}
                      alt="Scene Backdrop"
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-85"
                    />
                  )}

                  {placedItems.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="px-5 py-3 rounded-2xl bg-slate-950/75 border border-slate-700 text-center">
                        <p className="text-xs font-semibold text-slate-200">Interactive Coherence Stage</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Click generated assets on the left to drop them here, drag to position, and run Node 8 Audit.
                        </p>
                      </div>
                    </div>
                  )}

                  {placedItems.map((item) => {
                    const isSelected = item.uid === selectedPlacedId;
                    return (
                      <div
                        key={item.uid}
                        onMouseDown={(e) => handleStagePointerDown(e, item)}
                        onTouchStart={(e) => handleStagePointerDown(e, item)}
                        style={{
                          left: `${item.x}%`,
                          top: `${item.y}%`,
                          width: `${18 * item.scale}%`,
                          zIndex: item.zIndex,
                        }}
                        className={`absolute cursor-grab active:cursor-grabbing rounded-xl transition-shadow ${
                          isSelected ? 'ring-2 ring-amber-400 bg-amber-500/10' : 'hover:ring-1 hover:ring-white/40'
                        }`}
                      >
                        <img
                          src={item.useCutout ? item.src : item.rawSrc}
                          alt={item.name}
                          draggable={false}
                          style={{ transform: item.flipX ? 'scaleX(-1)' : 'none' }}
                          className="w-full h-auto object-contain drop-shadow-xl pointer-events-none"
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Selected Placed Item Inspector */}
                {selectedPlaced && (
                  <div className="p-3 rounded-xl bg-[#0D1119] border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="font-bold text-amber-300">{selectedPlaced.name}</span>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="flex items-center gap-2 text-slate-300">
                        Scale:
                        <input
                          type="range"
                          min={0.35}
                          max={2.2}
                          step={0.05}
                          value={selectedPlaced.scale}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setPlacedItems((prev) =>
                              prev.map((it) => (it.uid === selectedPlaced.uid ? { ...it, scale: val } : it))
                            );
                          }}
                          className="w-24 accent-amber-400"
                        />
                        <span className="font-mono text-[11px]">{Math.round(selectedPlaced.scale * 100)}%</span>
                      </label>
                      <button
                        onClick={() =>
                          setPlacedItems((prev) =>
                            prev.map((it) => (it.uid === selectedPlaced.uid ? { ...it, flipX: !it.flipX } : it))
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                      >
                        Flip X
                      </button>
                      <button
                        onClick={() =>
                          setPlacedItems((prev) =>
                            prev.map((it) =>
                              it.uid === selectedPlaced.uid ? { ...it, useCutout: !it.useCutout } : it
                            )
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                      >
                        {selectedPlaced.useCutout ? 'Cutout ON' : 'Raw BG'}
                      </button>
                      <button
                        onClick={() => {
                          setPlacedItems((prev) => prev.filter((it) => it.uid !== selectedPlaced.uid));
                          setSelectedPlacedId(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}

                {/* Node 8 Audit Report */}
                {sceneAuditResult && (
                  <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-white flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" /> Scene Coherence Audit Result
                      </h3>
                      <span className="font-mono font-bold text-sm px-2.5 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        {sceneAuditResult.coherenceScore}/100
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-2.5 rounded-lg bg-[#0D1119] border border-slate-800">
                        <span className="text-[10px] uppercase text-amber-400 font-bold">Lighting Harmony</span>
                        <p className="text-slate-300 mt-1">{sceneAuditResult.lightingHarmony}</p>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#0D1119] border border-slate-800">
                        <span className="text-[10px] uppercase text-sky-400 font-bold">Scale &amp; Readability</span>
                        <p className="text-slate-300 mt-1">{sceneAuditResult.scaleAndReadability}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase text-slate-400 font-bold">Recommended Action Items</span>
                      <ul className="space-y-1 text-slate-200">
                        {(sceneAuditResult.actionItems || []).map((item, idx) => (
                          <li key={idx}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 5: SYSTEM EVALUATION & VALIDATION BENCH                        */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'eval' && (
          <div className="space-y-5">
            <div className="bg-[#121721] border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-base text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-400" /> Pipeline Validation & System Evaluation Bench
                </h2>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                  Audit how AssetForge handles complex multi-panel Art Style Sheets (with red DON&apos;T boxes), large 14-doc ZIP packages, cross-scene gameplay consistency, and 3D-Prep cleanliness.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleLoadSwitchbackPreset}
                  className="px-3.5 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-400/40 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Gamepad2 className="w-3.5 h-3.5" /> Load Project Switchback Test
                </button>
                <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" /> Test Art Style Sheet
                  <input type="file" accept="image/*" onChange={handleAnchorFileUpload} className="hidden" />
                </label>
                <button
                  onClick={handleRunSystemEvaluation}
                  disabled={isRunningEval}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50"
                >
                  {isRunningEval ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                  {isRunningEval ? 'Running Live Audit...' : 'Run Full System Evaluation'}
                </button>
              </div>
            </div>

            {/* Art Style Sheet Quarantine Inspector */}
            {styleSheetUrl && (
              <div className="bg-[#121721] border border-emerald-500/30 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-5 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
                    Node 0 Classifier: ART STYLE SHEET DETECTED ✓
                  </span>
                  <h3 className="font-bold text-sm text-white">Poster &amp; DON&apos;T-Panel Quarantine Active</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {styleSheetMeta?.summary ||
                      'Multi-panel style sheet isolated from 16:9 gameplay anchor so poster text, color swatches, and DON\'T boxes never bleed into generated screenshots.'}
                  </p>
                  {styleSheetMeta?.extractedDontRules?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {styleSheetMeta.extractedDontRules.map((rule, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-2 py-0.5 rounded bg-rose-500/15 text-rose-200 border border-rose-500/30"
                        >
                          Blocked DON&apos;T: {rule}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="md:col-span-3 text-center space-y-1">
                  <div className="h-32 rounded-xl bg-[#0A0D13] border border-slate-800 overflow-hidden p-1 flex items-center justify-center">
                    <img src={styleSheetUrl} alt="Original Style Sheet" className="max-h-full object-contain" />
                  </div>
                  <p className="text-[10px] text-slate-400">Original Style Sheet (Bible Only)</p>
                </div>
                <div className="md:col-span-4 text-center space-y-1">
                  <div className="h-32 rounded-xl bg-[#0A0D13] border border-emerald-500/50 overflow-hidden p-1 flex items-center justify-center">
                    {safeStyleCropUrl ? (
                      <img src={safeStyleCropUrl} alt="Safe DO-Only Crop" className="max-h-full object-contain" />
                    ) : (
                      <span className="text-xs text-slate-500">Text-guided Style Sheet mode</span>
                    )}
                  </div>
                  <p className="text-[10px] text-emerald-300 font-semibold">
                    Extracted Safe DO-Only Hero Crop → Passed to Scene #1
                  </p>
                </div>
              </div>
            )}

            {/* Evaluation Scorecard */}
            {evalReport ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 bg-[#121721] border border-slate-800 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-white">Deterministic Pipeline Hygiene</h3>
                    <span className="text-[10px] font-mono text-slate-400">{evalReport.timestamp}</span>
                  </div>
                  <div className="space-y-2.5">
                    {evalReport.staticChecks.map((chk) => (
                      <div
                        key={chk.id}
                        className={`p-3 rounded-xl border text-xs space-y-1 ${
                          chk.status === 'pass'
                            ? 'bg-emerald-950/20 border-emerald-500/30'
                            : chk.status === 'fail'
                            ? 'bg-rose-950/25 border-rose-500/40'
                            : 'bg-amber-950/20 border-amber-500/30'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-white">{chk.name}</span>
                          <span
                            className={`uppercase text-[10px] px-1.5 py-0.5 rounded ${
                              chk.status === 'pass'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : chk.status === 'fail'
                                ? 'bg-rose-500/20 text-rose-300'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {chk.status}
                          </span>
                        </div>
                        <p className="text-slate-300 leading-snug">{chk.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 bg-[#121721] border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-sm text-white">Live Gemini Vision System Evaluation</h3>
                      <p className="text-xs text-slate-400">
                        Evaluates actual rendered scenes &amp; assets for &ldquo;{bible.projectName}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full border ${
                          evalReport.aiEval.verdict === 'PRODUCTION_READY'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                            : evalReport.aiEval.verdict === 'NEEDS_TUNING'
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                            : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                        }`}
                      >
                        {evalReport.aiEval.verdict.replace('_', ' ')}
                      </span>
                      <span className="text-lg font-mono font-bold text-white px-3 py-0.5 rounded-xl bg-slate-900 border border-slate-700">
                        {evalReport.aiEval.overallSystemGrade}/100
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center">
                    {[
                      { label: 'Style & DO/DON\'T', score: evalReport.aiEval.styleFidelityScore },
                      { label: 'Cross-Scene Match', score: evalReport.aiEval.crossSceneConsistencyScore },
                      { label: 'Asset Production', score: evalReport.aiEval.assetProductionScore },
                    ].map((m) => (
                      <div key={m.label} className="p-3 rounded-xl bg-[#0D1119] border border-slate-800">
                        <p className="text-[11px] text-slate-400">{m.label}</p>
                        <p
                          className={`text-xl font-mono font-bold mt-1 ${
                            m.score >= 80 ? 'text-emerald-400' : m.score >= 60 ? 'text-amber-400' : 'text-rose-400'
                          }`}
                        >
                          {m.score}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-emerald-950/15 border border-emerald-500/25 space-y-1.5">
                      <p className="font-bold text-emerald-300">Observed Strengths</p>
                      <ul className="space-y-1 text-slate-200">
                        {evalReport.aiEval.strengths.map((s, idx) => (
                          <li key={idx}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-3.5 rounded-xl bg-amber-950/15 border border-amber-500/25 space-y-1.5">
                      <p className="font-bold text-amber-300">Detected Issues &amp; Fixes</p>
                      <ul className="space-y-1 text-slate-200">
                        {evalReport.aiEval.failuresAndFixes.map((f, idx) => (
                          <li key={idx}>• {f}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-[#121721] border border-dashed border-slate-700 rounded-2xl p-8 text-center space-y-3">
                <Eye className="w-9 h-9 text-amber-400/70 mx-auto" />
                <h3 className="font-bold text-sm text-white">Ready to Test &amp; Validate Your Pipeline</h3>
                <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
                  1) Import <strong>Switchback.zip</strong> (top-right <em>Import .ZIP</em>) or click <strong>Load Project Switchback Test</strong> + upload <code>approved_visual_concept.png</code>.<br />
                  2) Generate Scene #1 &amp; Scene #2 in the <strong>Scenes</strong> tab and 1–2 assets in <strong>Asset Forge</strong>.<br />
                  3) Click <strong>Run Full System Evaluation</strong> above to score DO/DON&apos;T adherence, cross-scene consistency, and 3D-Prep quality!
                </p>
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 6: PYTHON LANGGRAPH EXPORTER                                   */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'export' && (
          <div className="bg-[#121721] border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 bg-[#161D2A] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-amber-400" /> Headless Python LangGraph Pipeline
                </h2>
                <p className="text-xs text-slate-400">
                  Auto-synced with your compiled Style Bible, {scenes.length} scene specs, and {assets.length} modular assets—complete with SQLite checkpointing and human-in-the-loop <code className="text-amber-300">interrupt()</code> gates.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(pythonCode);
                    pushToast('Copied Python LangGraph pipeline to clipboard!', 'success');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy Code
                </button>
                <button
                  onClick={() => {
                    const blob = new Blob([pythonCode], { type: 'text/x-python' });
                    const url = URL.createObjectURL(blob);
                    downloadDataUrl(url, 'assetforge_langgraph_pipeline.py');
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download .py
                </button>
              </div>
            </div>
            <pre className="p-5 bg-[#0A0D13] text-slate-200 font-mono text-xs overflow-x-auto max-h-[640px] leading-relaxed">
              <code>{pythonCode}</code>
            </pre>
          </div>
        )}
      </main>

      {/* ==================================================================== */}
      {/* GRAPH EXECUTION TRACE DRAWER                                         */}
      {/* ==================================================================== */}
      {showTraceDrawer && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:w-[460px] z-40 bg-[#0F141E]/98 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[52vh]">
          <div className="px-4 py-2.5 bg-[#161D2A] border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-indigo-400" /> LangGraph Execution Trace ({traceLogs.length})
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTraceLogs([])}
                className="text-[11px] text-slate-400 hover:text-rose-300"
              >
                Clear
              </button>
              <button onClick={() => setShowTraceDrawer(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="p-3 overflow-y-auto space-y-1.5 font-mono text-[11px]">
            {traceLogs.length === 0 ? (
              <p className="text-slate-500 text-center py-6">No trace events recorded yet.</p>
            ) : (
              traceLogs.map((log) => (
                <div
                  key={log.id}
                  className={`p-2 rounded-lg border leading-snug ${
                    log.level === 'error'
                      ? 'bg-rose-950/30 border-rose-500/30 text-rose-200'
                      : log.level === 'warn'
                      ? 'bg-amber-950/30 border-amber-500/30 text-amber-200'
                      : log.level === 'success'
                      ? 'bg-emerald-950/25 border-emerald-500/30 text-emerald-200'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] opacity-75 mb-0.5">
                    <span className="font-bold">[{log.node}]</span>
                    <span>{log.time}</span>
                  </div>
                  <p>{log.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODALS: ASSET INSPECTOR (4-VIEW TURNTABLE + TAKES + 3D HOOK), ATLAS  */}
      {/* ==================================================================== */}
      {previewModal && (
        <div
          onClick={() => {
            setTurntableAutoSpin(false);
            setPreviewModal(null);
          }}
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121721] border border-slate-700 rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl grid grid-cols-1 md:grid-cols-12"
          >
            {/* Left Visual Inspection Stage */}
            <div className="md:col-span-6 bg-[#0A0D13] p-5 flex flex-col justify-between gap-3">
              {/* View Switcher for 3D-PREP */}
              {previewModal.track === '3D-PREP' && (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
                    <button
                      onClick={() => {
                        setTurntableAutoSpin(false);
                        setPreviewMode('hero');
                      }}
                      className={`px-2.5 py-1 rounded-lg font-semibold ${
                        previewMode === 'hero' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Hero View
                    </button>
                    {previewModal.turnaroundUrl && (
                      <>
                        <button
                          onClick={() => {
                            setTurntableAutoSpin(false);
                            setPreviewMode('4view');
                          }}
                          className={`px-2.5 py-1 rounded-lg font-semibold ${
                            previewMode === '4view' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          2×2 Sheet
                        </button>
                        <button
                          onClick={() => setPreviewMode('turntable')}
                          className={`px-2.5 py-1 rounded-lg font-semibold ${
                            previewMode === 'turntable' ? 'bg-purple-500 text-white' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          360° Turntable
                        </button>
                      </>
                    )}
                  </div>
                  {!previewModal.turnaroundUrl && (
                    <button
                      onClick={() => handleGenerateTurnaround(previewModal)}
                      disabled={generatingTurnaroundId === previewModal.id}
                      className="px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-400/40 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <RotateCw className={`w-3.5 h-3.5 ${generatingTurnaroundId === previewModal.id ? 'animate-spin' : ''}`} />
                      {generatingTurnaroundId === previewModal.id ? 'Generating...' : 'Gen 4-View Sheet'}
                    </button>
                  )}
                </div>
              )}

              {/* Main Image Display */}
              <div className="relative flex-1 min-h-[300px] rounded-xl bg-white/95 border border-slate-800 flex items-center justify-center overflow-hidden p-3">
                {previewMode === '4view' && previewModal.turnaroundUrl ? (
                  <img
                    src={previewModal.turnaroundUrl}
                    alt="4-View Turnaround Sheet"
                    className="max-h-[380px] w-full object-contain"
                  />
                ) : previewMode === 'turntable' && previewModal.turnaroundUrl ? (
                  <div className="w-72 h-72 relative overflow-hidden rounded-xl bg-white border border-slate-200">
                    {/* Display exact quadrant of 2x2 turnaround sheet */}
                    <img
                      src={previewModal.turnaroundUrl}
                      alt="Turntable Angle"
                      className="absolute max-w-none w-[200%] h-[200%] object-cover transition-all duration-300"
                      style={{
                        left: turntableIdx === 1 || turntableIdx === 3 ? '-100%' : '0%',
                        top: turntableIdx === 2 || turntableIdx === 3 ? '-100%' : '0%',
                      }}
                    />
                    <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                      {['FRONT (0°)', 'RIGHT (90°)', 'BACK (180°)', 'LEFT (270°)'][turntableIdx]}
                    </span>
                  </div>
                ) : (
                  <img
                    src={showCutouts && previewModal.cutoutUrl ? previewModal.cutoutUrl : previewModal.imageUrl}
                    alt={previewModal.name}
                    className="max-h-[380px] w-full object-contain"
                  />
                )}
              </div>

              {/* Turntable Scrubber Controls */}
              {previewMode === 'turntable' && previewModal.turnaroundUrl && (
                <div className="flex items-center justify-between gap-2 bg-slate-900 p-2 rounded-xl border border-slate-800 text-xs">
                  <div className="flex items-center gap-1">
                    {['Front', 'Right', 'Back', 'Left'].map((lbl, idx) => (
                      <button
                        key={lbl}
                        onClick={() => {
                          setTurntableAutoSpin(false);
                          setTurntableIdx(idx);
                        }}
                        className={`px-2.5 py-1 rounded-lg font-semibold ${
                          turntableIdx === idx
                            ? 'bg-purple-500 text-white'
                            : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setTurntableAutoSpin((v) => !v)}
                    className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1 ${
                      turntableAutoSpin ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-amber-300'
                    }`}
                  >
                    <RotateCw className={`w-3.5 h-3.5 ${turntableAutoSpin ? 'animate-spin' : ''}`} />
                    {turntableAutoSpin ? 'Stop' : 'Spin'}
                  </button>
                </div>
              )}

              {/* 2D Mobile Readability Strip (48px & 64px) */}
              {previewModal.track === '2D-DIRECT' && (
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-sky-400" /> Mobile HUD Readability Check
                    </p>
                    <p className="text-[11px] text-slate-400">Actual 48×48px & 64×64px in-game icon scale</p>
                  </div>
                  <div className="flex items-end gap-2.5">
                    <div className="p-1.5 rounded-xl bg-[#FFF5E8] border-2 border-[#E4C3A3] text-center">
                      <img
                        src={previewModal.cutoutUrl || previewModal.imageUrl}
                        alt="48px"
                        className="w-12 h-12 object-contain"
                      />
                      <span className="text-[9px] font-bold text-[#6A4426]">48px</span>
                    </div>
                    <div className="p-1.5 rounded-xl bg-[#FFF5E8] border-2 border-[#E4C3A3] text-center">
                      <img
                        src={previewModal.cutoutUrl || previewModal.imageUrl}
                        alt="64px"
                        className="w-16 h-16 object-contain"
                      />
                      <span className="text-[9px] font-bold text-[#6A4426]">64px</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Metadata, Visual Take Picker & Image-to-3D Connector */}
            <div className="md:col-span-6 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      {previewModal.track} • {previewModal.category}
                    </span>
                    <h3 className="font-bold text-base text-white mt-1">{previewModal.name}</h3>
                  </div>
                  <button
                    onClick={() => {
                      setTurntableAutoSpin(false);
                      setPreviewModal(null);
                    }}
                    className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Visual Take Picker inside Modal */}
                {previewModal.takes && previewModal.takes.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                      <History className="w-3 h-3 text-amber-400" /> Visual Take Picker ({previewModal.takes.length} Takes)
                    </span>
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {previewModal.takes.map((tk, idx) => {
                        const isWinner = tk.imageUrl === previewModal.imageUrl;
                        return (
                          <button
                            key={tk.id}
                            onClick={() => handleSelectTake(previewModal.id, tk.id)}
                            className={`p-1.5 rounded-xl border shrink-0 flex flex-col items-center gap-1 transition-all ${
                              isWinner
                                ? 'bg-amber-500/20 border-amber-400'
                                : 'bg-[#0D1119] border-slate-800 hover:border-slate-600'
                            }`}
                          >
                            <img src={tk.imageUrl} alt={tk.label} className="w-12 h-12 rounded-lg object-contain bg-white p-0.5" />
                            <span className="text-[10px] font-mono text-slate-200">
                              T{idx + 1} ({tk.qaReport?.overallScore ?? '—'})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {previewModal.qaReport && (
                  <div className="p-3 rounded-xl bg-[#0D1119] border border-slate-800 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-slate-300">Vision Critic Score</span>
                      <span className={previewModal.qaReport.passed ? 'text-emerald-400' : 'text-amber-400'}>
                        {previewModal.qaReport.overallScore}/100 ({previewModal.qaReport.passed ? 'PASS' : 'REVIEW'})
                      </span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">{previewModal.qaReport.critique}</p>
                  </div>
                )}

                {/* Image-to-3D Endpoint Hook (3D-PREP only) */}
                {previewModal.track === '3D-PREP' && (
                  <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-500/30 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-purple-200 flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-purple-400" /> Image-to-3D Connector (.GLB)
                      </span>
                      <span className="text-[10px] text-purple-300/70">Hunyuan3D / TRELLIS / Tripo</span>
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={imageTo3DEndpoint}
                        onChange={(e) => setImageTo3DEndpoint(e.target.value)}
                        placeholder="http://localhost:8000/api/image-to-3d"
                        className="flex-1 rounded-lg bg-[#0A0D13] border border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-200 font-mono focus:outline-none focus:border-purple-400"
                      />
                      <button
                        onClick={() => handleSendToImageTo3D(previewModal)}
                        disabled={isSendingTo3D}
                        className="px-3 py-1.5 rounded-lg bg-purple-500 hover:bg-purple-400 text-white font-bold text-[11px] shrink-0 disabled:opacity-50"
                      >
                        {isSendingTo3D ? 'Sending...' : 'Send → 3D'}
                      </button>
                    </div>
                  </div>
                )}

                {previewModal.promptUsed && (
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                      Compiled Prompt Sent to Gemini
                    </span>
                    <pre className="p-2.5 rounded-xl bg-[#0A0D13] border border-slate-800 text-[10px] text-slate-400 whitespace-pre-wrap max-h-28 overflow-y-auto font-mono">
                      {previewModal.promptUsed}
                    </pre>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                {previewModal.turnaroundUrl && (
                  <button
                    onClick={() =>
                      downloadDataUrl(
                        previewModal.turnaroundUrl,
                        `${previewModal.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_4view_turnaround.png`
                      )
                    }
                    className="px-3 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/40 text-xs font-semibold"
                  >
                    Download 4-View
                  </button>
                )}
                <button
                  onClick={() => {
                    const target = previewModal;
                    setTurntableAutoSpin(false);
                    setPreviewModal(null);
                    sendAssetToComposer(target);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-300"
                >
                  Send to Composer
                </button>
                <button
                  onClick={() =>
                    downloadDataUrl(
                      showCutouts && previewModal.cutoutUrl ? previewModal.cutoutUrl : previewModal.imageUrl,
                      `${previewModal.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.png`
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
                >
                  Download PNG
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2D SPRITE ATLAS PACKER MODAL */}
      {atlasModal && (
        <div
          onClick={() => setAtlasModal(null)}
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121721] border border-slate-700 rounded-2xl max-w-3xl w-full p-5 space-y-4 shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-base text-white flex items-center gap-2">
                  <Package className="w-4 h-4 text-sky-400" /> 2D Power-of-Two Sprite Atlas
                </h3>
                <p className="text-xs text-slate-400">
                  {atlasModal.json.meta.spriteCount} sprites packed into {atlasModal.json.meta.size.w}×
                  {atlasModal.json.meta.size.h} RGBA8888 texture (Unity & Godot UV ready)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Cell Size:</span>
                {[128, 256, 512].map((sz) => (
                  <button
                    key={sz}
                    onClick={() => {
                      setAtlasCellSize(sz);
                      handleBuild2DAtlas(sz);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
                      atlasModal.cellSize === sz
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {sz}px
                  </button>
                ))}
                <button onClick={() => setAtlasModal(null)} className="p-1.5 text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              className="rounded-xl border border-slate-800 p-4 flex items-center justify-center max-h-[400px] overflow-auto"
              style={{
                backgroundImage:
                  'linear-gradient(45deg, #1b2230 25%, transparent 25%), linear-gradient(-45deg, #1b2230 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1b2230 75%), linear-gradient(-45deg, transparent 75%, #1b2230 75%)',
                backgroundSize: '20px 20px',
                backgroundColor: '#10151F',
              }}
            >
              <img src={atlasModal.atlasDataUrl} alt="2D Sprite Atlas" className="max-h-[360px] object-contain" />
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                onClick={() => {
                  const blob = new Blob([JSON.stringify(atlasModal.json, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  downloadDataUrl(url, 'sprite_atlas_2d.json');
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-300 border border-slate-700 flex items-center gap-1.5"
              >
                <Code2 className="w-3.5 h-3.5" /> Download UV JSON
              </button>
              <button
                onClick={() => downloadDataUrl(atlasModal.atlasDataUrl, 'sprite_atlas_2d.png')}
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download Atlas PNG
              </button>
            </div>
          </div>
        </div>
      )}

      {manualEditModal && (
        <div
          onClick={() => setManualEditModal(null)}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121721] border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-amber-400" /> Visual Edit: {manualEditModal.asset.name}
              </h3>
              <button onClick={() => setManualEditModal(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={3}
              value={manualEditModal.instruction}
              onChange={(e) => setManualEditModal((p) => ({ ...p, instruction: e.target.value }))}
              placeholder="Describe the exact tweak (e.g. Remove ground shadow completely, warm up the oak wood hue, make proportions chunkier)..."
              className="w-full rounded-xl bg-[#0B0E14] border border-slate-700 p-3 text-xs text-white focus:outline-none focus:border-amber-400"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setManualEditModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleRunManualEdit}
                disabled={!manualEditModal.instruction.trim()}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs disabled:opacity-40"
              >
                Apply Edit + Re-Grade QA
              </button>
            </div>
          </div>
        </div>
      )}

      {addAssetModal && (
        <div
          onClick={() => setAddAssetModal(false)}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121721] border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-white">Add Custom Asset</h3>
              <button onClick={() => setAddAssetModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Asset Name</label>
                <input
                  type="text"
                  value={newAssetDraft.name}
                  onChange={(e) => setNewAssetDraft((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Cozy Croissant Basket"
                  className="w-full rounded-xl bg-[#0B0E14] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Pipeline Track</label>
                  <select
                    value={newAssetDraft.track}
                    onChange={(e) => setNewAssetDraft((p) => ({ ...p, track: e.target.value }))}
                    className="w-full rounded-xl bg-[#0B0E14] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="3D-PREP">3D-PREP (Image-to-3D)</option>
                    <option value="2D-DIRECT">2D-DIRECT (Sprite / Icon)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Category</label>
                  <input
                    type="text"
                    value={newAssetDraft.category}
                    onChange={(e) => setNewAssetDraft((p) => ({ ...p, category: e.target.value }))}
                    placeholder="Hero Prop"
                    className="w-full rounded-xl bg-[#0B0E14] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Visual Specification</label>
                <textarea
                  rows={3}
                  value={newAssetDraft.spec}
                  onChange={(e) => setNewAssetDraft((p) => ({ ...p, spec: e.target.value }))}
                  placeholder="Describe shape, materials, colors, and silhouette details..."
                  className="w-full rounded-xl bg-[#0B0E14] border border-slate-700 p-3 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setAddAssetModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCustomAsset}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                Add to Forge
              </button>
            </div>
          </div>
        </div>
      )}

      {addSceneModal && (
        <div
          onClick={() => setAddSceneModal(false)}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121721] border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-white">Add Custom Scene / Level</h3>
              <button onClick={() => setAddSceneModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Scene Name</label>
                <input
                  type="text"
                  value={newSceneDraft.name}
                  onChange={(e) => setNewSceneDraft((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Level 5-4: Seaside Gelato Boardwalk"
                  className="w-full rounded-xl bg-[#0B0E14] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Lighting & Mood</label>
                  <input
                    type="text"
                    value={newSceneDraft.mood}
                    onChange={(e) => setNewSceneDraft((p) => ({ ...p, mood: e.target.value }))}
                    className="w-full rounded-xl bg-[#0B0E14] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Camera Angle</label>
                  <input
                    type="text"
                    value={newSceneDraft.cameraAngle}
                    onChange={(e) => setNewSceneDraft((p) => ({ ...p, cameraAngle: e.target.value }))}
                    className="w-full rounded-xl bg-[#0B0E14] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Gameplay Action & HUD Focus</label>
                <textarea
                  rows={2}
                  value={newSceneDraft.gameplayFocus}
                  onChange={(e) => setNewSceneDraft((p) => ({ ...p, gameplayFocus: e.target.value }))}
                  placeholder="Active characters, floating order bubbles, timer, score target, action buttons..."
                  className="w-full rounded-xl bg-[#0B0E14] border border-slate-700 p-3 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Scene Layout Description</label>
                <textarea
                  rows={3}
                  value={newSceneDraft.description}
                  onChange={(e) => setNewSceneDraft((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Describe zones, architecture, props, foliage, and seating areas..."
                  className="w-full rounded-xl bg-[#0B0E14] border border-slate-700 p-3 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Key Elements (comma-separated)</label>
                <input
                  type="text"
                  value={newSceneDraft.keyElementsText}
                  onChange={(e) => setNewSceneDraft((p) => ({ ...p, keyElementsText: e.target.value }))}
                  placeholder="Gelato cart, striped awning, wooden boardwalk, beach umbrellas"
                  className="w-full rounded-xl bg-[#0B0E14] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setAddSceneModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCustomScene}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                Add Scene
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}