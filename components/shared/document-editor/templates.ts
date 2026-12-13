import type { JSONContent } from "@tiptap/core"
import type { DocumentTemplate } from "./types"

function p(text?: string): JSONContent {
  if (!text) return { type: "paragraph" }
  return {
    type: "paragraph",
    content: [{ type: "text", text }],
  }
}

function h(level: 1 | 2 | 3, text: string): JSONContent {
  return {
    type: "heading",
    attrs: { level },
    content: [{ type: "text", text }],
  }
}

function callout(
  tone: "info" | "tip" | "warning" | "danger" | "neutral",
  text: string
): JSONContent {
  return {
    type: "callout",
    attrs: { tone },
    content: [p(text)],
  }
}

function bullets(items: string[]): JSONContent {
  return {
    type: "bulletList",
    content: items.map((item) => ({
      type: "listItem",
      content: [p(item)],
    })),
  }
}

function ordered(items: string[]): JSONContent {
  return {
    type: "orderedList",
    content: items.map((item) => ({
      type: "listItem",
      content: [p(item)],
    })),
  }
}

function tasks(items: Array<{ text: string; checked?: boolean }>): JSONContent {
  return {
    type: "taskList",
    content: items.map((item) => ({
      type: "taskItem",
      attrs: { checked: Boolean(item.checked) },
      content: [p(item.text)],
    })),
  }
}

function table(headers: string[], rows: string[][]): JSONContent {
  return {
    type: "table",
    content: [
      {
        type: "tableRow",
        content: headers.map((header) => ({
          type: "tableHeader",
          content: [p(header)],
        })),
      },
      ...rows.map((row) => ({
        type: "tableRow",
        content: row.map((cell) => ({
          type: "tableCell",
          content: [p(cell)],
        })),
      })),
    ],
  }
}

function toggleSection(summary: string, body: JSONContent[]): JSONContent {
  return {
    type: "details",
    content: [
      {
        type: "detailsSummary",
        content: [{ type: "text", text: summary }],
      },
      {
        type: "detailsContent",
        content: body,
      },
    ],
  }
}

function codeBlock(code: string, language = "text"): JSONContent {
  return {
    type: "codeBlock",
    attrs: { language },
    content: [{ type: "text", text: code }],
  }
}

export const DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    id: "tpl-gdd",
    code: "GDD",
    name: "Game Design Document",
    description: "Core gameplay, mechanics, systems, and scope.",
    category: "design",
    icon: "gamepad-2",
    highlights: ["Core loop", "Systems matrix", "Scope table", "Checklist"],
    content: {
      type: "doc",
      content: [
        callout(
          "info",
          "Master design reference covering core gameplay, mechanics, interconnected systems, and milestone scope."
        ),
        h(1, "1. High Concept & Scope"),
        p(
          "Define the core fantasy, genre positioning, player motivation, and target release scope."
        ),
        table(
          ["Field", "Specification", "Status"],
          [
            ["Title / Codename", "Echoes of Solis", "Working Title"],
            ["Genre & Perspective", "Action-Adventure / Top-Down 2.5D", "Locked"],
            ["Target Platforms", "PC (Windows / Linux), Steam Deck", "Locked"],
            ["Session Structure", "20–30 min expeditions with hub progression", "In Review"],
            ["Vertical Slice Target", "1 biome, 1 boss encounter, 4 core tools", "Active"],
          ]
        ),
        h(1, "2. Core Gameplay Loop"),
        ordered([
          "Prepare gear, upgrades, and mission contract in the Sanctuary Hub.",
          "Traverse fractured ruins using traversal tools and light-based combat.",
          "Recover Solar Relics while managing energy reserves and dynamic hazards.",
          "Return to base to unlock new abilities, routes, and story fragments.",
        ]),
        h(1, "3. Mechanics & Systems"),
        table(
          ["System", "Core Mechanic", "Player Input / Feedback", "Priority"],
          [
            ["Traversal", "Dash, grapple tether, ledge vault", "Instant burst + coyote time", "P0"],
            ["Combat", "3-hit melee combo + Solar Pulse parry", "Hitstop + directional knockback", "P0"],
            ["Energy Economy", "Light charges power abilities & shields", "Diegetic lantern glow + HUD arc", "P0"],
            ["Progression", "Relic crafting & modular perk slots", "Bench UI + visual gear change", "P1"],
          ]
        ),
        h(1, "4. Scope Boundaries & Milestones"),
        tasks([
          { text: "Validate greybox movement, camera follow, and combat feel", checked: true },
          { text: "Implement relic pickup and hub upgrade loop", checked: true },
          { text: "Balance first biome encounter pacing and boss phases", checked: false },
          { text: "Complete vertical slice playtest with 5 external testers", checked: false },
        ]),
        toggleSection("Out of Scope for Milestone 1", [
          bullets([
            "Co-op multiplayer and leaderboards (deferred post-launch).",
            "Procedural dungeon generator (hand-crafted modular zones first).",
          ]),
        ]),
      ],
    },
  },
  {
    id: "tpl-add",
    code: "ADD",
    name: "Art Direction Document",
    description: "Visual style, palette, lighting, and references.",
    category: "art",
    icon: "palette",
    highlights: ["Visual pillars", "Palette table", "Lighting guide", "References"],
    content: {
      type: "doc",
      content: [
        callout(
          "tip",
          "Establishes visual cohesion across environments, characters, VFX, and UI so every asset reads as one unified world."
        ),
        h(1, "1. Visual Identity & Pillars"),
        bullets([
          "Sun-bleached Stone & Deep Shadow — crisp value separation keeps gameplay silhouettes readable.",
          "Stylized Hand-Painted Surfaces — broad brushwork with clean edge highlights, avoiding noisy micro-detail.",
          "Warm vs. Cool Storytelling — ancient warmth marks safe paths; muted teal-slate signals dormant ruins.",
        ]),
        h(1, "2. Color Palette & Value Hierarchy"),
        table(
          ["Layer", "Value Range", "Color Direction", "Usage Notes"],
          [
            ["Playable Ground", "35%–50% luminance", "Muted sandstone & weathered slate", "Low saturation so actors pop"],
            ["Architecture / Walls", "20%–45% luminance", "Warm limestone with cool shadows", "Clear top-edge rim highlights"],
            ["Player & Allies", "55%–80% luminance", "High-contrast cloak + warm accent", "Highest readability priority"],
            ["Hazards & Enemies", "40%–75% luminance", "Distinct silhouette + emissive core", "Never shares ground hue"],
          ]
        ),
        h(1, "3. Lighting & Atmosphere"),
        table(
          ["Zone / Mood", "Key Light", "Ambient Fill", "Atmospheric Fog"],
          [
            ["Sanctuary Hub", "Warm golden directional (42°)", "Soft cool bounce", "Light golden dust motes"],
            ["Sunken Aqueduct", "Filtered zenith shafts", "Deep muted slate-blue", "Layered height mist"],
            ["Obsidian Vault", "High-contrast rim + torches", "Near-black shadow floor", "Tight volumetric falloff"],
          ]
        ),
        h(1, "4. Shape Language & Reference Benchmarks"),
        bullets([
          "Friendly / Ancient Tech: Rounded arches, concentric rings, tapered brass inlays.",
          "Hostile / Corrupted Constructs: Fractured shards, sharp asymmetrical bevels.",
          "Camera Readability Test: Every hero prop must be recognizable at 50% zoom in grayscale.",
        ]),
        toggleSection("Art Review Checklist", [
          tasks([
            { text: "Verify grayscale value separation against playable floor", checked: true },
            { text: "Confirm brushstroke scale matches camera distance", checked: false },
            { text: "Approve reference board with Lead Art & Level Design", checked: false },
          ]),
        ]),
      ],
    },
  },
  {
    id: "tpl-tad",
    code: "TAD",
    name: "Technical Art Document",
    description: "Asset formats, budgets, pipeline, and engine constraints.",
    category: "technical",
    icon: "cpu",
    highlights: ["Budget table", "Naming rules", "Shader limits", "Export checklist"],
    content: {
      type: "doc",
      content: [
        callout(
          "warning",
          "All imported meshes, textures, rigs, and VFX must stay within these engine constraints to hold 60 FPS on target hardware."
        ),
        h(1, "1. Performance & Asset Budgets"),
        table(
          ["Asset Class", "Triangle Budget", "Texture Maps", "Format", "LOD Chain"],
          [
            ["Hero Character", "18k–24k tris", "1× 2048px (BC, N, ORM)", "GLB / FBX", "LOD0–LOD2"],
            ["Standard Enemy", "6k–10k tris", "1× 1024px (BC, N, ORM)", "GLB / FBX", "LOD0–LOD2"],
            ["Modular Kit Piece", "400–2k tris", "Shared 2048px Trim Sheet", "GLB", "LOD0–LOD1"],
            ["Environment Prop", "200–1.5k tris", "1024px Atlas", "GLB", "LOD0–LOD1"],
            ["UI Icons & Sprites", "Vector / 256px", "RGBA WebP / PNG", "SVG / PNG", "1× / 2×"],
          ]
        ),
        h(1, "2. File Naming & Export Pipeline"),
        codeBlock(
          `SK_<Faction>_<Character>_<Variant>.glb   # Rigged skeletal mesh
SM_<Biome>_<Prop>_<Index>.glb            # Static mesh
T_<Category>_<Name>_<BC|N|ORM|E>.png     # Packed texture maps
M_<Surface>_<Variant>                    # Master / instance material
VFX_<System>_<Effect>                    # Particle or shader effect`,
          "text"
        ),
        h(1, "3. Engine & Shader Constraints"),
        table(
          ["Constraint", "Target Limit", "Enforcement"],
          [
            ["Draw Calls per View", "≤ 450 active calls", "Trim sheets + GPU instancing"],
            ["Texel Density", "5.12 px/cm (playable area)", "Validated in DCC export script"],
            ["Bone Count (Hero / Mob)", "≤ 75 / ≤ 40 joints", "Auto-checked on rig import"],
            ["Shader Variants", "Shared Uber-Lit + Unlit VFX", "No per-prop custom shaders"],
          ]
        ),
        h(1, "4. Export Verification Checklist"),
        tasks([
          { text: "Origin placed at ground pivot, facing +Z forward, meters scale (1.0)", checked: true },
          { text: "All transforms frozen and non-manifold geometry cleaned", checked: false },
          { text: "ORM channel packing verified (R=AO, G=Roughness, B=Metallic)", checked: false },
          { text: "Collision primitives authored with simple convex hulls", checked: false },
        ]),
      ],
    },
  },
  {
    id: "tpl-wdd",
    code: "WDD",
    name: "World Design Document",
    description: "Setting, locations, biomes, and factions.",
    category: "world",
    icon: "globe",
    highlights: ["World premise", "Biomes table", "Factions matrix", "Geography"],
    content: {
      type: "doc",
      content: [
        callout(
          "info",
          "Defines the world of Solis — its overarching history, interconnected regions, biome ecology, and competing factions."
        ),
        h(1, "1. World Setting & Premise"),
        p(
          "Centuries after the Solar Spire fractured, civilization survives on terraced cliff-cities powered by harvested light conduits while ancient automatons patrol the sunken basins below."
        ),
        h(1, "2. Regions & Biomes"),
        table(
          ["Biome / Region", "Visual Signature", "Environmental Hazard", "Key Landmark"],
          [
            ["Sanctuary Terrace", "Sunlit sandstone courtyards, wind sails", "None (Safe Hub)", "The Meridian Bell"],
            ["Sunken Aqueduct", "Mossy stone arches, flooded cisterns", "Flash currents & slick ledges", "Gate of Three Tides"],
            ["Glass Dunes", "Vitrified sand ridges, solar mirrors", "Periodic heat-flare beams", "Collapsed Heliostat"],
            ["Obsidian Vault", "Basalt monoliths, dormant conduits", "Darkness drain & sentinel beams", "The Core Reliquary"],
          ]
        ),
        h(1, "3. Factions & Cultures"),
        table(
          ["Faction", "Role in World", "Visual Motif", "Relationship to Player"],
          [
            ["The Keepers", "Maintain hub conduits and archives", "Woven linen, brass astrolabes", "Allies & quest givers"],
            ["Drift Scavengers", "Salvage relics from lower basins", "Patched leather, signal flares", "Neutral / conditional trade"],
            ["Spire Sentinels", "Autonomous guardians of the Vault", "Polished basalt, amber lenses", "Hostile territorial defense"],
          ]
        ),
        h(1, "4. Environmental Storytelling Rules"),
        bullets([
          "Every ruin shows two eras: original symmetrical masonry and later scavenged repairs.",
          "Conduit cables visually lead the player's eye toward major switches and regional objectives.",
          "Wildlife and foliage density reflect proximity to active solar conduits.",
        ]),
      ],
    },
  },
  {
    id: "tpl-ndd",
    code: "NDD",
    name: "Narrative Design Document",
    description: "Story, themes, and narrative progression.",
    category: "world",
    icon: "scroll-text",
    highlights: ["Themes", "Act structure table", "Dialogue rules", "Lore delivery"],
    content: {
      type: "doc",
      content: [
        callout(
          "neutral",
          "Maps the story arc, thematic pillars, pacing across gameplay chapters, and how narrative is delivered without breaking flow."
        ),
        h(1, "1. Core Premise & Themes"),
        bullets([
          "Stewardship vs. Extraction — rebuilding what lasts rather than consuming the last reserves.",
          "Memory in Ruins — history is pieced together through spaces, artifacts, and short conversations.",
          "Quiet Resilience — hopeful, grounded tone even amid monumental decay.",
        ]),
        h(1, "2. Narrative Progression & Story Beats"),
        table(
          ["Act / Chapter", "Location", "Key Story Event", "Emotional Beat", "Gameplay Unlock"],
          [
            ["Act I · Spark", "Sanctuary Terrace", "Conduit grid dims; player volunteers as Courier", "Urgency & curiosity", "Solar Lantern"],
            ["Act II · Currents", "Sunken Aqueduct", "Discover Scavenger camp trapped by rising sluices", "Empathy & tension", "Grapple Tether"],
            ["Act III · Fracture", "Glass Dunes", "Uncover why the Spire was deliberately shut down", "Doubt & revelation", "Prism Shield"],
            ["Act IV · Renewal", "Obsidian Vault", "Choose how to restore or redistribute the Core", "Resolution", "Final Spire Relay"],
          ]
        ),
        h(1, "3. Narrative Delivery Guidelines"),
        table(
          ["Channel", "Length Budget", "When Used"],
          [
            ["Hub Dialogue", "2–4 short exchanges per visit", "Character arcs and mission framing"],
            ["In-World Barks", "≤ 8 words, interruptible", "Combat callouts and landmark discovery"],
            ["Relic Echoes", "2–3 lines + visual vignette", "Optional lore rewards off the main path"],
          ]
        ),
        toggleSection("Branching & Choice Notes", [
          p(
            "Keep branching focused on faction trust states in the hub and the Act IV Spire redistribution choice so dialogue production stays manageable."
          ),
        ]),
      ],
    },
  },
  {
    id: "tpl-cdd",
    code: "CDD",
    name: "Character Design Document",
    description: "Character roles, appearance, and behavior.",
    category: "design",
    icon: "users",
    highlights: ["Roster table", "Silhouette notes", "Behavior states", "Animation list"],
    content: {
      type: "doc",
      content: [
        callout(
          "info",
          "Documents playable heroes, key NPCs, and enemy archetypes — linking visual silhouette directly to gameplay role and AI behavior."
        ),
        h(1, "1. Character Roster"),
        table(
          ["Name / Archetype", "Role", "Silhouette & Key Props", "Signature Behavior"],
          [
            ["Lyra (Protagonist)", "Playable Courier", "Asymmetric hood, glowing waist lantern, tether gauntlet", "Agile dash-parry and aerial grapple"],
            ["Archivist Orin", "Hub Mentor / Upgrades", "Tall brass staff, layered archive scrolls", "Tracks relics and decodes Spire glyphs"],
            ["Vex", "Scavenger Merchant", "Oversized salvage pack, flare belt", "Trades risk/reward expedition modifiers"],
            ["Relay Stalker", "Fast Melee Enemy", "Hunched four-legged basalt frame, glowing eye slit", "Telegraphs leap with 0.45s chime"],
            ["Aegis Warden", "Heavy Shield Enemy", "Broad tower-shield slab, slow articulated core", "Blocks frontal hits; vulnerable to flank"],
          ]
        ),
        h(1, "2. Protagonist Visual & Animation Breakdown"),
        bullets([
          "Primary focal point from top-down camera: bright scarf/cloak shoulder line and lantern glow.",
          "Lantern brightness scales dynamically with remaining energy charges (diegetic HUD).",
          "Core animation set: Idle, Run, Dash, Vault, Grapple Cast, 3-Hit Combo, Parry, Hurt, Interact.",
        ]),
        h(1, "3. Enemy Behavior & Telegraph Matrix"),
        table(
          ["Enemy", "Idle / Patrol", "Telegraph Cue", "Attack Pattern", "Counterplay"],
          [
            ["Relay Stalker", "Crouched perimeter sweep", "Eye flare + metallic click (0.45s)", "Linear lunge slash", "Parry or sidestep dash"],
            ["Aegis Warden", "Slow shield march", "Ground slam charge (0.7s)", "Cone shockwave", "Grapple behind or break stance"],
          ]
        ),
      ],
    },
  },
  {
    id: "tpl-ldd",
    code: "LDD",
    name: "Level Design Document",
    description: "Level layout, objectives, encounters, and pacing.",
    category: "design",
    icon: "layers",
    highlights: ["Zone layout", "Beat chart table", "Encounter specs", "Pacing rules"],
    content: {
      type: "doc",
      content: [
        callout(
          "tip",
          "Use this blueprint before greyboxing a level so spatial layout, sightlines, encounter intensity, and shortcuts are aligned."
        ),
        h(1, "1. Level Overview & Objectives"),
        table(
          ["Property", "Details"],
          [
            ["Level Name", "L01 · Sunken Aqueduct"],
            ["Primary Objective", "Restore the three Sluice Relays to unlock the Cistern Bridge"],
            ["Secondary Objectives", "Rescue 2 stranded Scavengers; locate 3 optional Relic Echoes"],
            ["Estimated Playtime", "14–18 minutes on first completion"],
          ]
        ),
        h(1, "2. Spatial Flow & Pacing Beat Chart"),
        table(
          ["Zone", "Gameplay Focus", "Intensity (1–5)", "Landmarks & Sightlines", "Reward / Shortcut"],
          [
            ["Z1 · Entry Overlook", "Orientation & traversal intro", "1 / 5", "Broken aqueduct framing Cistern Gate", "Safe vista + lore marker"],
            ["Z2 · Upper Channels", "Intro melee + grapple gap", "2 / 5", "Hanging conduit cables", "Relay 1 + bridge switch"],
            ["Z3 · Flooded Basin", "Multi-enemy arena + water hazard", "4 / 5", "Central bell tower", "Relay 2 + hub shortcut gate"],
            ["Z4 · Sluice Chamber", "Mini-boss Aegis Warden encounter", "5 / 5", "Illuminated drainage locks", "Relay 3 + Grapple upgrade"],
          ]
        ),
        h(1, "3. Metrics & Navigation Constraints"),
        bullets([
          "Minimum corridor width: 4.0m (allows dodge roll past heavy enemy).",
          "Standard grapple gap: 6.5m–9.0m with high-contrast anchor rings.",
          "Every combat arena provides at least two flanking routes and one line-of-sight blocker.",
        ]),
        h(1, "4. Greybox Playtest Checklist"),
        tasks([
          { text: "Player identifies Cistern Gate goal within 10 seconds without UI markers", checked: true },
          { text: "All grapple anchors clearly visible from landing zones", checked: false },
          { text: "Checkpoint spacing averages ≤ 3 minutes between tough encounters", checked: false },
        ]),
      ],
    },
  },
  {
    id: "tpl-ui-ux",
    code: "UI-UX",
    name: "UI/UX Design Document",
    description: "Screens, HUD, menus, and player interactions.",
    category: "art",
    icon: "layout-dashboard",
    highlights: ["Screen map", "HUD spec table", "Input & feedback", "Accessibility"],
    content: {
      type: "doc",
      content: [
        callout(
          "info",
          "Covers all player-facing screens, in-game HUD elements, navigation flows, controller/keyboard parity, and accessibility rules."
        ),
        h(1, "1. Screen Map & Navigation Flow"),
        codeBlock(
          `Title Screen
├── Continue / New Expedition ──▶ Active Gameplay HUD
│                                  ├── Pause Menu (Resume / Settings / Quit)
│                                  ├── Relic & Loadout Drawer (Tab / Back)
│                                  └── World Map & Objectives (M)
├── Settings (Audio / Video / Controls / Accessibility)
└── Credits & Quit`,
          "text"
        ),
        h(1, "2. In-Game HUD Specification"),
        table(
          ["Element", "Anchor", "Visibility Rule", "States & Feedback"],
          [
            ["Health & Shield Arc", "Top-left", "Always visible in combat; fades to 40% in hub", "Damage flash + delayed drain bar"],
            ["Energy Charges", "Top-left (below health)", "Always visible when < 100%", "Pulse on full recharge"],
            ["Active Tool Slots", "Bottom-left", "Always visible", "Cooldown sweep + key/gamepad glyph"],
            ["Objective Compass", "Top-center", "Shown on ping or new milestone (5s)", "Subtle chevron without blocking sightline"],
            ["Interaction Prompt", "World-space anchored", "Within 2.5m of interactable", "Auto-switches keyboard vs. gamepad icon"],
          ]
        ),
        h(1, "3. Interaction & Accessibility Standards"),
        tasks([
          { text: "Full keyboard + gamepad navigation with clear focus rings", checked: true },
          { text: "Dynamic input glyph swapping on last active device", checked: true },
          { text: "Subtitle scaling (Small / Medium / Large) with high-contrast backdrop", checked: false },
          { text: "Color-independent telegraph icons for hazards and rarity tiers", checked: false },
        ]),
      ],
    },
  },
  {
    id: "tpl-ard",
    code: "ARD",
    name: "Asset Requirements Document",
    description: "Assets needed for the game and where they’re used.",
    category: "technical",
    icon: "boxes",
    highlights: ["Master asset table", "Usage mapping", "Priority & owner", "Delivery checklist"],
    content: {
      type: "doc",
      content: [
        callout(
          "info",
          "Single source of truth tracking every 3D, 2D, audio, and VFX asset required for production — mapped directly to where it appears in-game."
        ),
        h(1, "1. Master Asset Requirements Register"),
        table(
          ["Asset ID", "Type", "Description", "Used In", "Priority", "Status"],
          [
            ["SK_Hero_Lyra_Base", "3D Character", "Playable courier rig + lantern + cloak", "All Levels / Hub", "P0", "In Progress"],
            ["SK_Enemy_Stalker_01", "3D Enemy", "Four-legged sentinel mesh + anim set", "L01, L02", "P0", "Approved"],
            ["SM_Aq_Kit_Modular", "3D Env Kit", "16 modular stone arches, floors, and channels", "L01 · Sunken Aqueduct", "P0", "In Progress"],
            ["T_Aq_Trim_Stone_01", "2D Texture", "2048px hand-painted stone & moss trim sheet", "L01 · Sunken Aqueduct", "P0", "Complete"],
            ["UI_HUD_Icons_Set", "2D UI / SVG", "Tool glyphs, health pips, prompt icons", "Global HUD", "P1", "Review"],
            ["VFX_Combat_Parry", "VFX", "Directional spark burst + radial ring", "Combat System", "P1", "Planned"],
            ["SFX_Aq_Ambience", "Audio", "Looping cistern water + wind resonance bed", "L01 · Sunken Aqueduct", "P1", "Planned"],
          ]
        ),
        h(1, "2. Asset Dependencies by Level"),
        table(
          ["Location / Feature", "Blocking Assets (P0)", "Polish Assets (P1–P2)", "Target Milestone"],
          [
            ["Sanctuary Hub", "Terrain terrace, Meridian Bell, Orin rig", "Wind banners, ambient birds, market props", "Vertical Slice"],
            ["L01 · Sunken Aqueduct", "Modular kit, sluice gates, Stalker & Warden", "Water foam decals, moss variants, echo pedestals", "Vertical Slice"],
            ["Global UI & Combat", "HUD icons, parry VFX, lantern shader", "Animated relic inspect cards, boss intro banner", "Vertical Slice"],
          ]
        ),
        h(1, "3. Production Sign-Off Checklist"),
        tasks([
          { text: "All P0 assets assigned IDs matching TAD naming convention", checked: true },
          { text: "Every asset row linked to at least one level or system consumer", checked: true },
          { text: "Placeholder proxies imported for all unstarted P0 items", checked: false },
          { text: "Final QA pass against polycount and texel density budgets", checked: false },
        ]),
      ],
    },
  },
  {
    id: "tpl-blank",
    code: "BLANK",
    name: "Blank Page",
    description:
      "Start from an empty canvas and type / to insert blocks, tables, or templates.",
    category: "design",
    icon: "file-text",
    highlights: ["Clean canvas", "Slash commands"],
    content: {
      type: "doc",
      content: [p()],
    },
  },
]

export function cloneTemplateContent(template: DocumentTemplate): JSONContent {
  return JSON.parse(JSON.stringify(template.content)) as JSONContent
}

export function getTemplateByCode(
  code?: string,
  templates: DocumentTemplate[] = DOCUMENT_TEMPLATES
): DocumentTemplate | undefined {
  if (!code) return undefined
  return templates.find((t) => t.code.toLowerCase() === code.toLowerCase())
}
