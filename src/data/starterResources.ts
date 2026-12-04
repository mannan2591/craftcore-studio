import type { Resource } from '../types/resource';
import { CATEGORY_ARTWORK_URLS } from '../utils/bannerArt';

export const STARTER_RESOURCES: Resource[] = [
  {
    id: 'res-aether-skyblock',
    title: 'AetherSkyblock — Complete Network Setup',
    tagline:
      'Production-ready 1.21 Skyblock core with custom islands, minion economy, seasonal leaderboards, and balanced shops.',
    category: 'Setups',
    author: 'CraftCore Team',
    version: 'v4.2.0',
    mcVersions: ['1.21.x', '1.20.x'],
    isPaid: true,
    priceUsd: 19.99,
    downloads: 3420,
    rating: 4.9,
    reviewCount: 148,
    fileName: 'AetherSkyblock-v4.2.0.zip',
    fileSize: '48.6 MB',
    fileType: '.zip',
    thumbnailUrl: CATEGORY_ARTWORK_URLS.Setups,
    description: `### Complete Skyblock Network Architecture
**AetherSkyblock** ships as a turnkey Paper/Purpur server package tuned for 150+ concurrent players at 20 TPS.

Everything from spawn schematics, balanced progression curves, generator tiers, and crystal crates to HEX-styled DeluxeMenus is pre-wired and ready to launch.

#### Included Modules
- 6 bespoke starter island schematics with upgradeable border tiers
- Pre-balanced GUI shop, auction house, and player warp directory
- Automated seasonal island top payouts & holographic leaderboards
- Anti-dupe protections and optimized Spark/Paper timings presets`,
    features: [
      '6 custom-built Skyblock starter islands + floating spawn hub',
      'Pre-configured LuckPerms rank ladder (Member to Celestial)',
      'Balanced ore generator upgrades & custom cobblestone drops',
      'Full HEX gradient menus for /is, /shop, /warps, and /quests',
      'Zero-bloat Paper 1.21.x tuning flags included in start.sh',
    ],
    installNotes: `1. Extract \`AetherSkyblock-v4.2.0.zip\` into a clean server directory running **Paper 1.21.1+**.
2. Drop your licensed **SuperiorSkyblock2** or **BentoBox** jar into \`/plugins\` (config files are already mapped).
3. Update \`server.properties\` and database credentials in \`plugins/LuckPerms/config.yml\`.
4. Start the server using the included \`start-paper.sh\` flags and verify \`/papi ecloud list\`.`,
    dependencies: ['PlaceholderAPI', 'Vault', 'LuckPerms', 'WorldEdit'],
    versions: [
      {
        version: 'v4.2.0',
        releaseDate: '2026-11-24',
        changelog: 'Updated all menus and ore tables for Minecraft 1.21.4 Trial Chambers loot.',
        fileName: 'AetherSkyblock-v4.2.0.zip',
        fileSize: '48.6 MB',
      },
      {
        version: 'v4.1.0',
        releaseDate: '2026-09-10',
        changelog: 'Added automated island level milestone rewards and fixed hopper limiter config.',
        fileName: 'AetherSkyblock-v4.1.0.zip',
        fileSize: '47.2 MB',
      },
    ],
    createdAt: '2026-06-12T10:00:00Z',
    updatedAt: '2026-11-24T16:30:00Z',
    featured: true,
  },
  {
    id: 'res-obsidian-smp',
    title: 'Obsidian SMP — Survival & Economy Core',
    tagline:
      'Clean semi-vanilla Survival setup featuring land claims, player jobs, warps, and grief-free towny progression.',
    category: 'Setups',
    author: 'KaelenBuilds',
    version: 'v2.8.1',
    mcVersions: ['1.21.x', '1.20.x', '1.19.x'],
    isPaid: false,
    priceUsd: null,
    downloads: 6810,
    rating: 4.8,
    reviewCount: 219,
    fileName: 'ObsidianSMP-v2.8.1.zip',
    fileSize: '26.4 MB',
    fileType: '.zip',
    thumbnailUrl: CATEGORY_ARTWORK_URLS.Setups,
    description: `### Semi-Vanilla Survival Done Right
**Obsidian SMP** delivers a crisp survival experience without pay-to-win clutter. Players earn coins via Jobs, claim land with golden shovels or GUI chunks, and trade at a central player market.

#### Highlights
- Unified dark emerald scoreboard & TAB list
- Safe trade GUI, RTP wilderness zones, and sleep vote system
- Pre-built medieval spawn village with NPC quest givers`,
    features: [
      'Chunk-based claiming & trusted member management GUI',
      '8 balanced Jobs with daily quest multipliers',
      'Random Teleport (RTP) cooldowns & safe Nether/End portals',
      'Clean dark-mode chat formatting with hover stats',
    ],
    installNotes: `1. Unpack into your Paper/Purpur root folder.
2. Run the server once to generate world chunks, then run \`/papi reload\`.
3. Configure \`Essentials/config.yml\` spawn coordinates if replacing the included spawn world.`,
    dependencies: ['PlaceholderAPI', 'Vault', 'LuckPerms'],
    versions: [
      {
        version: 'v2.8.1',
        releaseDate: '2026-11-18',
        changelog: 'Patched RTP safe-location check over deep slate caves and updated Jobs YAML.',
        fileName: 'ObsidianSMP-v2.8.1.zip',
        fileSize: '26.4 MB',
      },
      {
        version: 'v2.8.0',
        releaseDate: '2026-10-02',
        changelog: 'Added 1.21 crafter recipe locks and redesigned /help GUI.',
        fileName: 'ObsidianSMP-v2.8.0.zip',
        fileSize: '25.9 MB',
      },
    ],
    createdAt: '2026-04-20T09:00:00Z',
    updatedAt: '2026-11-18T12:15:00Z',
  },
  {
    id: 'res-vortex-crates',
    title: 'VortexCrates — 3D Animation & Key Engine',
    tagline:
      'High-FPS packet-based crate animations, virtual keys, milestone rewards, and live drop preview menus.',
    category: 'Plugins',
    author: 'NexoDev',
    version: 'v3.4.0',
    mcVersions: ['1.21.x', '1.20.x'],
    isPaid: true,
    priceUsd: 12.5,
    downloads: 4190,
    rating: 4.9,
    reviewCount: 183,
    fileName: 'VortexCrates-3.4.0.jar',
    fileSize: '1.8 MB',
    fileType: '.jar',
    thumbnailUrl: CATEGORY_ARTWORK_URLS.Plugins,
    description: `### Zero-Lag Packet Crate Engine
**VortexCrates** renders smooth client-side 3D display-entity animations using PacketEvents, ensuring zero entity tick overhead on your main server thread.

#### Why Server Owners Switch to VortexCrates
- Supports physical keys, virtual keys, and batch multi-open (x5 / x10)
- Built-in in-game reward editor GUI — no manual YAML guesswork
- Guaranteed pity/milestone reward system and Discord webhook announcements`,
    features: [
      '5 built-in 3D crate animations (Vortex, Ender Strike, Orbit, Cascade, Instant)',
      'SQLite & MySQL/MariaDB cross-server virtual key sync',
      'Live odds & reward preview menu with shift-click quick open',
      'Full PlaceholderAPI support (%vortexcrates_keys_<crate>%)',
    ],
    installNotes: `1. Place \`VortexCrates-3.4.0.jar\` and **PacketEvents** into \`/plugins\`.
2. Restart the server to generate \`plugins/VortexCrates/config.yml\`.
3. Run \`/vc editor\` in-game to create your first crate and set display locations.`,
    dependencies: ['PacketEvents', 'PlaceholderAPI', 'Vault'],
    versions: [
      {
        version: 'v3.4.0',
        releaseDate: '2026-11-28',
        changelog: 'Added 1.21.4 display interpolation smoothing and batch x10 skip toggle.',
        fileName: 'VortexCrates-3.4.0.jar',
        fileSize: '1.8 MB',
      },
      {
        version: 'v3.3.2',
        releaseDate: '2026-10-14',
        changelog: 'Fixed MySQL connection pool timeout on Bungee/Velocity restarts.',
        fileName: 'VortexCrates-3.3.2.jar',
        fileSize: '1.7 MB',
      },
    ],
    createdAt: '2026-05-03T14:00:00Z',
    updatedAt: '2026-11-28T18:45:00Z',
    featured: true,
  },
  {
    id: 'res-chunkpulse',
    title: 'ChunkPulse — Async Region & Entity Profiler',
    tagline:
      'Lightweight diagnostic plugin that pinpoints laggy redstone clocks, entity farms, and chunk hotspots in real time.',
    category: 'Plugins',
    author: 'ZeroTickLabs',
    version: 'v1.9.3',
    mcVersions: ['1.21.x', '1.20.x', '1.19.x'],
    isPaid: false,
    priceUsd: null,
    downloads: 9250,
    rating: 4.8,
    reviewCount: 312,
    fileName: 'ChunkPulse-1.9.3.jar',
    fileSize: '640 KB',
    fileType: '.jar',
    thumbnailUrl: CATEGORY_ARTWORK_URLS.Plugins,
    description: `### Pinpoint Server Bottlenecks in Seconds
**ChunkPulse** samples chunk tick duration, tile-entity updates, and mob density asynchronously and presents a clean clickable chat/GUI heatmap for staff.

#### Built for Folia, Purpur & Paper
- One-click teleport to the highest-impact chunk coordinate
- Automatic redstone clock throttler with configurable warnings
- Exportable JSON snapshots for developer debugging`,
    features: [
      'Real-time MSPT breakdown per world and chunk coordinate',
      'Clickable GUI listing top 15 entity-heavy chunks',
      'Configurable redstone & hopper burst limiter',
      'Folia region-thread safe out of the box',
    ],
    installNotes: `1. Drop \`ChunkPulse-1.9.3.jar\` into your \`/plugins\` folder.
2. Grant staff the \`chunkpulse.admin\` permission node.
3. Run \`/cp scan 10s\` to generate an instant chunk hotspot report.`,
    dependencies: ['None'],
    versions: [
      {
        version: 'v1.9.3',
        releaseDate: '2026-11-20',
        changelog: 'Added Folia regionized scheduler compatibility and reduced memory footprint by 22%.',
        fileName: 'ChunkPulse-1.9.3.jar',
        fileSize: '640 KB',
      },
    ],
    createdAt: '2026-03-15T11:20:00Z',
    updatedAt: '2026-11-20T09:10:00Z',
  },
  {
    id: 'res-mythic-dungeons',
    title: 'MythicDungeons Lite — Instanced Boss API',
    tagline:
      'Party-based dungeon instances with multi-phase boss arenas, wave triggers, and custom loot chests.',
    category: 'Plugins',
    author: 'NexoDev',
    version: 'v2.1.0',
    mcVersions: ['1.21.x', '1.20.x'],
    isPaid: false,
    priceUsd: null,
    downloads: 2890,
    rating: 4.7,
    reviewCount: 94,
    fileName: 'MythicDungeonsLite-2.1.0.jar',
    fileSize: '2.3 MB',
    fileType: '.jar',
    thumbnailUrl: CATEGORY_ARTWORK_URLS.Plugins,
    description: `### Instanced Co-Op Dungeons Without World Clutter
Create replayable dungeon templates that spin up isolated instances for 1–5 player parties and auto-recycle cleanly after completion.`,
    features: [
      'Async schematic pasting for fast instance creation',
      'Party finder & ready-check queue GUI',
      'Wave spawners, boss health bars, and death-limit rules',
      'Custom YAML loot tables with per-player roll protection',
    ],
    installNotes: `1. Install \`MythicDungeonsLite-2.1.0.jar\` alongside **WorldEdit**.
2. Create an instance template with \`/md create <name>\`.
3. Set spawn, boss room, and exit portal regions via the setup wand.`,
    dependencies: ['WorldEdit', 'PlaceholderAPI', 'Vault'],
    versions: [
      {
        version: 'v2.1.0',
        releaseDate: '2026-11-05',
        changelog: 'Added party scaling HP multipliers and fixed instance cleanup on crash.',
        fileName: 'MythicDungeonsLite-2.1.0.jar',
        fileSize: '2.3 MB',
      },
    ],
    createdAt: '2026-07-08T08:00:00Z',
    updatedAt: '2026-11-05T15:00:00Z',
  },
  {
    id: 'res-emerald-citadel',
    title: 'Emerald Citadel — 500x500 Hub & PvP Spawn',
    tagline:
      'Atmospheric floating emerald fortress with dedicated crate pavilion, NPC alcoves, and drop-down PvP arena.',
    category: 'Maps',
    author: 'VoxelArchitect',
    version: 'v1.4.0',
    mcVersions: ['Universal', '1.21.x', '1.20.x'],
    isPaid: false,
    priceUsd: null,
    downloads: 11430,
    rating: 4.9,
    reviewCount: 406,
    fileName: 'EmeraldCitadel-500x500.schem',
    fileSize: '14.2 MB',
    fileType: '.schem',
    thumbnailUrl: CATEGORY_ARTWORK_URLS.Maps,
    description: `### Hand-Crafted Network Hub & Spawn Schematic
**Emerald Citadel** combines deepslate, oxidized copper, prismarine, and glowing emerald crystal spires into a memorable arrival point for any SMP, Skyblock, or Prison server.

#### Zones Included
- Central compass spawn platform with clear sightlines
- Dedicated 6-slot Crate Pavilion on the East wing
- 8 illuminated NPC/Leaderboards alcoves on the West wing
- Lower colosseum courtyard ready for KoTH or casual PvP`,
    features: [
      'Clean 500x500 schematic compatible with FAWE / WorldEdit',
      'Zero illegal blocks or laggy redstone lamps',
      'Includes both daylight and moody night lighting presets',
      'Clear 12-block walkways designed for player navigation',
    ],
    installNotes: `1. Place \`EmeraldCitadel-500x500.schem\` in \`plugins/FastAsyncWorldEdit/schematics/\`.
2. Stand at your desired center point (\`y=100\` recommended).
3. Run \`//schem load EmeraldCitadel-500x500.schem\` followed by \`//paste -a\`.`,
    dependencies: ['WorldEdit'],
    versions: [
      {
        version: 'v1.4.0',
        releaseDate: '2026-11-12',
        changelog: 'Updated central dome with 1.21 copper bulbs and expanded crate terrace.',
        fileName: 'EmeraldCitadel-500x500.schem',
        fileSize: '14.2 MB',
      },
    ],
    createdAt: '2026-02-11T17:00:00Z',
    updatedAt: '2026-11-12T10:20:00Z',
    featured: true,
  },
  {
    id: 'res-frostspire-isles',
    title: 'Frostspire Isles — 4K Custom Survival World',
    tagline:
      '4096x4096 WorldPainter archipelago featuring glacial fjords, volcanic calderas, custom caves, and survival ore distribution.',
    category: 'Maps',
    author: 'TerraForge',
    version: 'v1.2.0',
    mcVersions: ['1.21.x', '1.20.x'],
    isPaid: true,
    priceUsd: 14.99,
    downloads: 1760,
    rating: 4.8,
    reviewCount: 67,
    fileName: 'FrostspireIsles-4K-World.zip',
    fileSize: '112.0 MB',
    fileType: '.zip',
    thumbnailUrl: CATEGORY_ARTWORK_URLS.Maps,
    description: `### Survival-Ready Custom RPG World
Built from scratch in WorldPainter and Axiom, **Frostspire Isles** provides 7 distinct custom biomes while keeping full vanilla 1.21 cave generation, trial chambers, and ore veins intact.`,
    features: [
      '4096x4096 pre-generated region files for instant chunk loading',
      '7 custom biomes: Glacial Fjord, Pine Highlands, Basalt Caldera, Coral Atoll, and more',
      'Full 1.21 subterranean ore distribution & custom dungeon ruins',
      'Includes coordinates guide for server spawn and warps',
    ],
    installNotes: `1. Extract \`FrostspireIsles-4K-World.zip\` to your server root.
2. Rename the extracted folder to \`world\` (or import via Multiverse-Core).
3. Recommended world border radius: \`2048\` blocks from \`0, 0\`.`,
    dependencies: ['None'],
    versions: [
      {
        version: 'v1.2.0',
        releaseDate: '2026-10-29',
        changelog: 'Regenerated deep slate layers with full 1.21 Trial Chamber structures.',
        fileName: 'FrostspireIsles-4K-World.zip',
        fileSize: '112.0 MB',
      },
    ],
    createdAt: '2026-08-19T13:00:00Z',
    updatedAt: '2026-10-29T19:00:00Z',
  },
  {
    id: 'res-deluxe-emerald-ui',
    title: 'DeluxeMenus + TAB — Emerald Dark UI Pack',
    tagline:
      '22 cohesive HEX-colored GUI menus, scoreboard, and TAB layout built for modern dark-themed networks.',
    category: 'Configs',
    author: 'CraftCore Team',
    version: 'v3.0.2',
    mcVersions: ['Universal'],
    isPaid: false,
    priceUsd: null,
    downloads: 8540,
    rating: 4.9,
    reviewCount: 274,
    fileName: 'EmeraldDark-UI-Configs.yml',
    fileSize: '320 KB',
    fileType: '.yml',
    thumbnailUrl: CATEGORY_ARTWORK_URLS.Configs,
    description: `### Cohesive Dark-Slate Server Branding in 5 Minutes
Tired of mismatched rainbow menus? **Emerald Dark UI Pack** unifies your Server Selector, Shop, Kits, Ranks, Rules, Profile, Warps, and TAB Scoreboard with crisp emerald, cyan, and slate HEX palettes.`,
    features: [
      '22 ready-to-drop DeluxeMenus YAML configs with clean border layouts',
      'Matching TAB header/footer, animated emerald title, and compact scoreboard',
      'Zero custom texture pack required — works on any vanilla client',
      'Clear inline YAML comments for rapid server-name replacement',
    ],
    installNotes: `1. Copy the menu files into \`plugins/DeluxeMenus/gui_menus/\`.
2. Register each menu in \`DeluxeMenus/config.yml\` (snippet included).
3. Drop \`tab-config.yml\` into \`plugins/TAB/config.yml\` and run \`/tab reload\`.`,
    dependencies: ['PlaceholderAPI', 'Vault', 'LuckPerms'],
    versions: [
      {
        version: 'v3.0.2',
        releaseDate: '2026-11-26',
        changelog: 'Added /settings toggle menu and compact mobile-friendly Bedrock scoreboard mode.',
        fileName: 'EmeraldDark-UI-Configs.yml',
        fileSize: '320 KB',
      },
    ],
    createdAt: '2026-03-02T12:00:00Z',
    updatedAt: '2026-11-26T14:20:00Z',
  },
  {
    id: 'res-itemsadder-neon-hud',
    title: 'ItemsAdder & Oraxen — Neon RPG HUD & Ranks',
    tagline:
      'Custom pixel-art rank badges, custom GUI overlays, mana/stamina HUD bars, and 40+ menu icons.',
    category: 'Configs',
    author: 'PixelForge',
    version: 'v2.3.0',
    mcVersions: ['1.21.x', '1.20.x'],
    isPaid: true,
    priceUsd: 8.99,
    downloads: 2310,
    rating: 4.7,
    reviewCount: 89,
    fileName: 'NeonRPG-HUD-Pack-v2.3.zip',
    fileSize: '18.5 MB',
    fileType: '.zip',
    thumbnailUrl: CATEGORY_ARTWORK_URLS.Configs,
    description: `### Custom Resource Pack + Config Bundle
Give your server a AAA RPG interface with pixel-crisp 16x16 rank tags, negative-space custom chest backgrounds, and animated HUD bars ready for both ItemsAdder and Oraxen.`,
    features: [
      '14 custom pixel rank prefixes (Owner, Admin, Mod, MVP, Titan, etc.)',
      '8 custom dark-framed GUI container textures',
      '40+ RPG skill, currency, and navigation icons',
      'Includes both ItemsAdder and Oraxen configuration folders',
    ],
    installNotes: `1. Choose either the \`ItemsAdder\` or \`Oraxen\` folder from the archive.
2. Merge \`contents/\` into your plugin directory.
3. Run \`/iazip\` or \`/oraxen reload all\` to compile and host the pack.`,
    dependencies: ['ItemsAdder', 'PlaceholderAPI', 'LuckPerms'],
    versions: [
      {
        version: 'v2.3.0',
        releaseDate: '2026-11-10',
        changelog: 'Updated shader offsets for Minecraft 1.21.4 font rendering.',
        fileName: 'NeonRPG-HUD-Pack-v2.3.zip',
        fileSize: '18.5 MB',
      },
    ],
    createdAt: '2026-06-28T16:00:00Z',
    updatedAt: '2026-11-10T09:40:00Z',
  },
  {
    id: 'res-core-bounties',
    title: 'CoreBounties.sk — GUI Headhunter & Streaks',
    tagline:
      'Complete player bounty hunting Skript with paginated skull GUI, killstreak multipliers, and tax-safe refunds.',
    category: 'Skripts',
    author: 'SkriptCraft',
    version: 'v2.5.0',
    mcVersions: ['1.21.x', '1.20.x', '1.19.x'],
    isPaid: false,
    priceUsd: null,
    downloads: 5920,
    rating: 4.9,
    reviewCount: 175,
    fileName: 'CoreBounties.sk',
    fileSize: '42 KB',
    fileType: '.sk',
    thumbnailUrl: CATEGORY_ARTWORK_URLS.Skripts,
    description: `### Lightweight PvP Bounty System in One .sk File
**CoreBounties.sk** adds high-stakes bounty hunting to any SMP, Lifesteal, or KitPvP server with zero external addon bloat.

#### Commands
- \`/bounty\` — Opens the paginated active bounties GUI
- \`/bounty set <player> <amount>\` — Places or stacks a bounty
- \`/bounty top\` — Displays top headhunters`,
    features: [
      'Paginated player-head GUI sorted by highest bounty value',
      'Anti-abuse protection (prevents alt/same-IP bounty farming)',
      'Automatic killstreak bonus announcements & trophy skull drops',
      'Configurable minimum/maximum bounty limits and placement tax',
    ],
    installNotes: `1. Place \`CoreBounties.sk\` inside \`plugins/Skript/scripts/\`.
2. Verify **Vault** + an economy plugin (e.g., EssentialsX) are active.
3. Run \`/sk reload CoreBounties.sk\` and test \`/bounty\`.`,
    dependencies: ['Skript', 'Vault'],
    versions: [
      {
        version: 'v2.5.0',
        releaseDate: '2026-11-22',
        changelog: 'Added same-IP anti-farm cooldown check and Skript 2.9+ strict syntax support.',
        fileName: 'CoreBounties.sk',
        fileSize: '42 KB',
      },
    ],
    createdAt: '2026-04-04T15:00:00Z',
    updatedAt: '2026-11-22T11:30:00Z',
  },
  {
    id: 'res-staff-sentinel',
    title: 'StaffSentinel.sk — Freeze, Vanish & StaffChat',
    tagline:
      'Essential moderation toolkit featuring GUI freeze screens, silent vanish, staff chat toggle, and Discord audit logs.',
    category: 'Skripts',
    author: 'SkriptCraft',
    version: 'v1.8.2',
    mcVersions: ['Universal'],
    isPaid: false,
    priceUsd: null,
    downloads: 7140,
    rating: 4.7,
    reviewCount: 162,
    fileName: 'StaffSentinel.sk',
    fileSize: '28 KB',
    fileType: '.sk',
    thumbnailUrl: CATEGORY_ARTWORK_URLS.Skripts,
    description: `### Clean Staff Moderation Without Heavy Plugins
Keep your moderation fast and consistent across your server with \`/freeze\`, \`/v\`, \`/sc\`, and \`/invsee\` neatly organized in a single configurable Skript.`,
    features: [
      'Un-closable Freeze GUI with automatic ban alert if player logs out',
      'Silent Staff Vanish hiding join/quit messages & chest-open sounds',
      'Toggleable /sc Staff Chat channel with permission isolation',
      'Clean actionbar reminder while vanished or in staff mode',
    ],
    installNotes: `1. Drop \`StaffSentinel.sk\` into \`plugins/Skript/scripts/\`.
2. Assign \`sentinel.staff\` to your moderation ranks.
3. Run \`/sk reload StaffSentinel.sk\`.`,
    dependencies: ['Skript'],
    versions: [
      {
        version: 'v1.8.2',
        releaseDate: '2026-11-15',
        changelog: 'Fixed freeze bossbar cleanup when a frozen player is un-frozen by console.',
        fileName: 'StaffSentinel.sk',
        fileSize: '28 KB',
      },
    ],
    createdAt: '2026-03-28T10:15:00Z',
    updatedAt: '2026-11-15T08:50:00Z',
  },
];
