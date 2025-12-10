# Design Guidelines: Farcaster Chart Battle Mini-App

## Design Approach: Gaming-First Reference System
Drawing from competitive gaming UIs (Kahoot, Duolingo leaderboards) + modern trading apps (Robinhood chart clarity) + Korean gaming aesthetics (bold typography, high energy). This is a skill-based competitive game that needs instant readability and addictive visual feedback.

## Typography System

**Primary Font**: Montserrat (Google Fonts) - bold, modern, gaming-ready
**Secondary Font**: Inter (Google Fonts) - clean data display

**Hierarchy**:
- Hero/Game Title: 900 weight, text-4xl to text-6xl
- Timer Countdown: 800 weight, text-5xl to text-7xl (massive, unmissable)
- Player Names: 700 weight, text-lg
- Profit/Loss Numbers: 700 weight, text-2xl
- Chart Labels: 500 weight, text-sm
- Body/Instructions: 400 weight, text-base

Korean text uses Noto Sans KR with matching weights.

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, and 8 (p-2, gap-4, my-6, h-8)
- Tight game UI needs compact but breathable spacing
- Consistent 4-unit gaps between action elements
- 6-8 unit padding for screen sections

**Grid Structure**:
- Mobile-first: Single column stacking
- Game board: Full-width chart area, fixed action bar at bottom
- Leaderboard: 1-column cards with rank badges
- Post-game reveal: 2-column grid (md:) for comparison

**Container Max-Widths**: max-w-2xl for game screen (optimal for chart + controls), max-w-4xl for lobby/results

## Core Game Screens & Components

### 1. Lobby/Matchmaking Screen
- Centered player count selector (2/4/8 players) as large pill buttons
- Live waiting room with player avatars in grid
- Entry fee display (0.5 USDC → CHAEBOL conversion) as prominent card
- "START GAME" CTA occupies full bottom bar
- Meme tagline ("이번 생은 성공한다 🔥") as header

### 2. Active Game Screen
**Layout Priority (top to bottom)**:
- Countdown timer: Fixed top bar, full-width, impossible to miss (text-7xl)
- Chart canvas: 60-70% of viewport, full-width, clean background
- Player mini-leaderboard: Compact horizontal scroll showing current positions
- Action buttons: Fixed bottom bar with two equal-width buttons (BUY 📈 / SELL 📉)

**Chart Component**:
- Candlestick/line chart using Chart.js or Lightweight Charts library
- No axes labels during play (mystery element)
- Smooth 60fps animation for 1sec=1day acceleration
- Visual progress indicator showing how much time has elapsed

**Decision Buttons**:
- Large touch targets (min h-16)
- Icons + text labels
- Disabled state after player selects
- Pulsing animation when timer runs low (<5 seconds)

### 3. Round Results Screen
**Immediate Impact**:
- Full-screen profit/loss number with +/- prefix (text-8xl)
- Player ranking list with animated position reveals
- "THE REVEAL" section:
  - Coin logo + name (large, centered)
  - Actual date range of chart
  - Chart replay button (optional rewatch)

**Social Sharing Card**:
- Pre-formatted Frame for Farcaster with results
- "Share Victory" / "Rematch" CTAs
- Your rank + profit percentage displayed prominently

### 4. Component Library

**Player Cards**: 
- Avatar (Farcaster profile pic) + username + current position
- Compact horizontal layout with rank badge (1st/2nd/3rd with medal icons)
- Live profit/loss indicator

**Timer Display**:
- Massive numbers with subtle glow effect
- Changes visual weight as time runs out
- Final 3 seconds: aggressive pulsing

**Token Display**:
- CHAEBOL logo + balance
- Conversion rate tooltip
- Quick swap button to USDC

**Battle Room Cards** (Lobby):
- Player count badge (2/4/8)
- Entry fee display
- Player avatars in compact grid
- Join button

**Result Comparison Table**:
- Side-by-side player performance
- Bar chart visualization of returns
- Highlight winner with visual distinction

## Interaction Patterns

**Speed-Optimized**:
- Zero load states between rounds (pre-fetch next chart)
- Instant button feedback (<100ms)
- Skeleton screens only on initial load
- WebSocket status indicator (small, non-intrusive)

**Touch Targets**:
- Minimum 48px height for all interactive elements
- 4-unit spacing between tappable areas
- No hover states (mobile-first), focus on active states

## Responsive Breakpoints

**Mobile (default)**: Vertical stacking, full-width chart, bottom action bar
**Tablet (md:)**: Wider chart area, side-by-side results comparison
**Desktop (lg:)**: Max 800px game area (centered), leaderboard sidebar

## Visual Hierarchy Principles

1. **Timer > Chart > Buttons** - attention flow in game mode
2. **Results Number > Ranking > Details** - post-game reveal priority
3. **High contrast for numbers** - instant readability for profits/losses
4. **Minimal chrome during play** - chart is hero, everything else supports

## Meme/Brand Integration

- Taglines appear in transitions between rounds
- "지른다 vs 던진다" on decision buttons
- Post-game messages vary by performance (victory = "막내아들의 복수", loss = "다음 생에...")
- Casual, confident tone throughout UI copy

## No Images Section
This game relies entirely on generated chart data, UI components, and iconography. No hero images or photography needed - the chart animation IS the visual centerpiece.