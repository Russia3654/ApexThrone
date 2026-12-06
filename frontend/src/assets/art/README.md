# Art assets (hand-written SVG, no external fonts or images)

Colours: bg `#0A0B10`, gold `#E8B84A`, crimson `#E63946`, cyan `#3DD9EB`.
Nothing here is wired into components yet. No credits needed: all drawn from scratch, no game logos or screenshots.

| File                           | Size    | Use                                                                                                 |
| ------------------------------ | ------- | --------------------------------------------------------------------------------------------------- |
| `banner-valorant.svg`          | ~1.5 KB | Valorant tournament card / page header (crimson)                                                    |
| `banner-league-of-legends.svg` | ~1.8 KB | LoL (cyan)                                                                                          |
| `banner-counter-strike-2.svg`  | ~1.4 KB | CS2 (gold)                                                                                          |
| `banner-dota-2.svg`            | ~1.5 KB | Dota 2 (crimson)                                                                                    |
| `banner-fortnite.svg`          | ~1.5 KB | Fortnite (cyan)                                                                                     |
| `banner-neutral.svg`           | ~1.4 KB | Fallback when the game has no banner                                                                |
| `hero-bg-v2.svg`               | ~2.6 KB | Drop-in replacement for `assets/hero-bg.svg` (same 1600x900 viewBox); also usable as About backdrop |
| `logo-128.png`                 | 18 KB   | Navbar logo (shown at 64 px, so 2x for sharp screens)                                               |
| `logo-192.png`                 | 35 KB   | Larger uses (footer, login card); also replaces `public/logo192.png`                                |
| `icon-512.png`                 | 201 KB  | Replaces `public/logo512.png` (React atom today)                                                    |
| `favicon.ico`                  | 4 KB    | Replaces `public/favicon.ico` (48 px)                                                               |

All banners are 1200x600 (2:1). Content sits on the right, bottom fades to dark so card text stays readable.

## Usage list

| File                 | Where                                                   | Suggested classes                                                                         |
| -------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `banner-<game>.svg`  | Tournament card top                                     | `<img className="aspect-[2/1] w-full object-cover" alt="" />`                             |
| `banner-<game>.svg`  | Tournament detail header                                | `<img className="cut-corners aspect-[2/1] w-full object-cover md:aspect-[3/1]" alt="" />` |
| `banner-neutral.svg` | Fallback when no game match                             | same classes                                                                              |
| `hero-bg-v2.svg`     | `Hero.tsx` import (swap the path) and About page header | keep `absolute inset-0 bg-cover bg-center`                                                |
| `logo-128.png`       | `PublicNavbar.tsx` instead of `ApexThrone.png`          | keep `h-16 w-auto`                                                                        |

Game name -> banner map: put it next to `gameAccents.ts`, same keys; unknown name -> neutral.

## Logo plan

Original `ApexThrone.png`: 500x500 RGBA, 232 KB, shown at 64 px. Wasteful (~12x more pixels than needed).

- Done: resized copies above (128 px = -92%, 192 px = -85%).
- Better still (optional): convert to WebP at 128 px with `cwebp -q 85` or squoosh.app, ~6-8 KB; keep PNG as fallback only if old browsers matter (they don't here).
- Not done: SVG. The lion is a complex illustration; a clean hand-trace is not realistic and an auto-trace would be heavy and ugly. Ask whoever made the logo for the vector original.
- Do not delete `ApexThrone.png` until the code uses the new file.

## Photos (Unsplash, free licence, downloaded 5 Dec 2026, 1600 px wide)

| File                    | Size   | Credit                                        | Use (Home only for now)                           |
| ----------------------- | ------ | --------------------------------------------- | ------------------------------------------------- |
| `photo-stage.jpg`       | 408 KB | Stackie Jia, Unsplash (photo `9_gm0RCeZCY`)   | Hero background, under a dark gradient            |
| `photo-dim-room.jpg`    | 251 KB | Raman Shaunia, Unsplash (photo `f69QNI9zulg`) | "How it works" background, under 88% dark overlay |
| `photo-watch-party.jpg` | 270 KB | Les Taylor, Unsplash (photo `yyXZsbY4ZOA`)    | Not used yet (Tournaments page later)             |

Warning: `photo-stage.jpg` shows a Dota 2 logo and event branding on the screens. Keep it dark and behind the text, or swap it for `photo-dim-room.jpg`. Add a "Photos: Unsplash" line in the footer.

## Game photos (Unsplash, free licence, 800 px wide, no game logos or screenshots)

| File                | Size  | Credit (Unsplash photo id)                                                                                | Game tile         |
| ------------------- | ----- | --------------------------------------------------------------------------------------------------------- | ----------------- |
| `game-valorant.jpg` | 42 KB | Michelle Ding (`sfKigQv7viY`)                                                                             | Valorant          |
| `game-lol.jpg`      | 56 KB | Christopher Farrugia (`2yQtqBqzDRo`)                                                                      | League of Legends |
| `game-cs2.jpg`      | 51 KB | Valve, Steam store art (`steamstatic.com/steam/apps/730/library_hero.jpg`), cropped to 800x533            | Counter-Strike 2  |
| `game-dota2.jpg`    | 79 KB | Valve, Steam store art (`steamstatic.com/steam/apps/570/library_hero.jpg`, event art), cropped to 800x533 | Dota 2            |
| `game-fortnite.jpg` | 33 KB | Michael Marais (`7XEwZIM6mf0`)                                                                            | Fortnite          |

`game-cs2.jpg` and `game-dota2.jpg` are official Valve game art, not Unsplash (downloaded 5 Dec 2026, non-commercial university use). Footer line to add: "Game art © Riot Games, Epic Games, Valve. Used for a non-commercial university project."

Used as the tile background; the matching `banner-*.svg` sits on top with `mix-blend-mode: screen` (opacity .85) so each tile keeps its accent colour, then a dark gradient from the bottom for the text.
