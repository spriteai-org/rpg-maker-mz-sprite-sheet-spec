# RPG Maker MZ / MV & VX Ace Sprite Sheet Spec, Templates & Validator

Exact pixel dimensions, `$` / `!` filename prefix rules, direction row orders, 18-motion side-view (SV) battler grids, downloadable transparent PNG guide templates, and a **zero-dependency CLI validator** for **RPG Maker MZ**, **RPG Maker MV**, and **RPG Maker VX Ace**.

Maintained by **[SpriteAI.io](https://spriteai.io/rpg-maker-sprite-generator)** (independent from `sprite-ai.art` and `spriteai.art`).

---

## Exact Dimensions & Grid Reference Table

| Engine | Asset Type | Required Prefix | Cell Size | Grid (Cols × Rows) | Total PNG Size | Project Folder |
| --- | --- | --- | --- | --- | --- | --- |
| **MZ / MV** | Single-character walk sheet | **`$`** (e.g. `$Hero.png`) | `48×48 px` | `3 × 4` | **`144×192 px`** | `img/characters/` |
| **MZ / MV** | 8-character walk sheet | *(no `$`)* (e.g. `Actors1.png`) | `48×48 px` | `12 × 8` (4×2 blocks of 3×4) | **`576×384 px`** | `img/characters/` |
| **MZ / MV** | Face set (8 portraits) | *(none)* | `144×144 px` | `4 × 2` | **`576×288 px`** | `img/faces/` |
| **MZ / MV** | Side-view (SV) battler | *(none)* | `64×64 px` | `9 × 6` (18 motions × 3 frames) | **`576×384 px`** | `img/sv_actors/` |
| **VX Ace** | Single-character walk sheet | **`$`** (e.g. `$Hero.png`) | `32×32 px` | `3 × 4` | **`96×128 px`** | `Graphics/Characters/` |
| **VX Ace** | 8-character walk sheet | *(no `$`)* | `32×32 px` | `12 × 8` | **`384×256 px`** | `Graphics/Characters/` |

> **Tall / oversized sprites:** RPG Maker MZ and MV automatically divide any `$`-prefixed character sheet by **3 columns × 4 rows** regardless of total pixel dimensions (for example `144×256 px` becomes `48×64 px` tall cells, and `144×384 px` becomes `48×96 px`). Always keep width divisible by 3 and height divisible by 4 for `$` sheets (or 12 and 8 for 8-actor sheets).

---

## `$` and `!` Filename Prefix Rules

1. **`$` prefix (single-character sheet):** Tells RPG Maker the image contains **1 character (3×4 grid)** instead of 8 characters (12×8 grid). Forgetting `$` on a `144×192 px` sheet causes the engine to slice it into 8 tiny broken 12×24 slices.
2. **`!` prefix (no vertical shift / no bush transparency):** Disables the default 6-pixel upward offset and bottom-tile half-transparency—essential for doors, chests, switches, and ground-aligned objects. You can combine both prefixes as **`!$Door.png`**.

---

## Walk Sheet Row Order & Step Cycle

- **Rows (top to bottom):**
  1. Row 1: **Down** (South)
  2. Row 2: **Left** (West)
  3. Row 3: **Right** (East)
  4. Row 4: **Up** (North)
- **Columns (left to right):**
  1. Col 1: Left step
  2. Col 2: Neutral standing frame
  3. Col 3: Right step
  - Engine playback loop: **`1 → 2 → 3 → 2`**.

---

## Side-View (SV) Battler 18-Motion Map (`576×384 px`, `9×6` Grid)

Each SV battler sheet contains **18 motions × 3 frames** (`64×64 px` per frame, arranged in 3 motion columns × 6 rows):

| Row | Columns 1–3 | Columns 4–6 | Columns 7–9 |
| --- | --- | --- | --- |
| **1** | Walk | Thrust | Evade |
| **2** | Wait | Swing | Victory |
| **3** | Chant | Missile | Dying |
| **4** | Guard | Skill | Abnormal |
| **5** | Damage | Spell | Sleep |
| **6** | Escape | Item | Dead |

---

## Downloadable Blank PNG Templates (`templates/`)

Grab the full ZIP from [Releases](https://github.com/spriteai-org/rpg-maker-mz-sprite-sheet-spec/releases/latest) or directly from `templates/`:

| Template File | Dimensions | Cell Size | Purpose |
| --- | --- | --- | --- |
| `templates/$walk-48x48-144x192.png` | `144×192 px` | `48×48 px` | RPG Maker MZ/MV single-character `$` 3×4 walk guide |
| `templates/actors8-48x48-576x384.png` | `576×384 px` | `48×48 px` | RPG Maker MZ/MV 8-actor 12×8 sheet guide |
| `templates/faces-144x144-576x288.png` | `576×288 px` | `144×144 px` | RPG Maker MZ/MV 4×2 portrait face set guide |
| `templates/sv-battler-64x64-576x384.png` | `576×384 px` | `64×64 px` | RPG Maker MZ/MV 9×6 side-view battler guide |
| `templates/vxace-$walk-32x32-96x128.png` | `96×128 px` | `32×32 px` | RPG Maker VX Ace single-character `$` 3×4 walk guide |

---

## Zero-Dependency Sheet Validator CLI

Validate any PNG before dropping it into `img/characters/`, `img/faces/`, or `img/sv_actors/` (requires **Node.js 20+**):

```bash
# Auto-check filename prefix ($ / !), exact dimensions, and cell divisibility
node bin/validate-sheet.mjs ./img/characters/\$Hero.png --type walk-mz

# Validate face sets or SV battlers
node bin/validate-sheet.mjs ./img/faces/HeroFaces.png --type face-mz
node bin/validate-sheet.mjs ./img/sv_actors/HeroSV.png --type sv-mz

# Run unit tests
npm test
```

The validator checks:
- Valid PNG header & RGBA transparency presence
- Missing or misplaced `$` prefix for single-character sheets vs 8-actor sheets
- Exact standard cell size (`48×48`, `144×144`, `64×64`, `32×32`) and clean integer divisibility for tall sprites
- Actionable exit codes (`0` pass, `1` error) for CI or asset-pipeline checks

---

## Related Tools

- Generate matching `$` 3×4 walk sheets, 4×2 face sets, and 9×6 SV battlers from one character: [spriteai.io/rpg-maker-sprite-generator](https://spriteai.io/rpg-maker-sprite-generator)
- Preview `$` 3×4 walk loops offline in Chrome before importing: [SpriteAI.io Sprite Sheet Inspector](https://github.com/spriteai-org/sprite-sheet-inspector)
- Edit pixel sheets locally in the browser: [spriteai.io/pixel-editor](https://spriteai.io/pixel-editor)

---

## FAQ

**Why is my RPG Maker MZ character cut in half or showing 8 tiny sprites?**  
Your PNG is a single-character `144×192` sheet missing the leading `$` character in its filename. Rename `Hero.png` to `$Hero.png` so RPG Maker slices it as a single 3×4 grid instead of 12×8.

**Are RPG Maker MV and RPG Maker MZ sprite sheet dimensions identical?**  
Yes. Both MV and MZ use `48×48 px` walk cells (`144×192` for `$` single, `576×384` for 8-actor), `144×144 px` faces (`576×288`), and `64×64 px` SV battlers (`576×384`). VX Ace uses `32×32 px` walk cells (`96×128` for `$` single, `384×256` for 8-actor).

**Can I use these templates and validator script in commercial RPG Maker games?**  
Yes. The validator CLI is **MIT-licensed** and all templates/docs are **CC BY 4.0**.
