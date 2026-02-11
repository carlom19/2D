# QA Checklist · 2D Uniform Editor MVP

## ✅ Setup & Build
| # | Test | Expected | Status |
|---|------|----------|--------|
| 1 | `npm install` completes | No errors | ✅ |
| 2 | `npx tsc --noEmit` | Zero TS errors | ✅ |
| 3 | `npm run dev` starts | Server on :5173 | ✅ |
| 4 | App loads in browser | Dark theme, no crashes | Manual |

## ✅ Navigation
| # | Test | Expected |
|---|------|----------|
| 5 | Click Dashboard | Stats + quick actions render |
| 6 | Click Editor | 3-panel layout + canvas render |
| 7 | Click Designs | List page renders |
| 8 | Deep link `/editor?pattern=<id>` | Editor opens with pattern |

## ✅ Editor Canvas
| # | Test | Expected |
|---|------|----------|
| 9 | View switcher tabs | Front/Back/Left Sleeve/Right Sleeve switch |
| 10 | Zone overlays visible | Dashed border zones with labels |
| 11 | Background SVG renders | Jersey shape visible |
| 12 | Canvas scales to fit | Proportional, centered |

## ✅ Elements
| # | Test | Expected |
|---|------|----------|
| 13 | Add Logo from library | Logo image appears on canvas |
| 14 | Add Text | "Text" appears in first available text zone |
| 15 | Add Player Name | "PLAYER" appears |
| 16 | Add Number | "00" appears with large font |
| 17 | Add Line | Horizontal line appears |
| 18 | Element refuses to add if no zone available | Alert shown |

## ✅ Manipulation
| # | Test | Expected |
|---|------|----------|
| 19 | Drag element | Moves on canvas |
| 20 | Resize via handles | Scales |
| 21 | Rotate via handle | Rotates |
| 22 | Locked element | Cannot drag or resize |
| 23 | Hidden element | Disappears from canvas |

## ✅ Layers Panel
| # | Test | Expected |
|---|------|----------|
| 24 | Layers listed | Correct order (top to bottom) |
| 25 | Move Up/Down | Z-index changes |
| 26 | Lock toggle | Lock icon changes |
| 27 | Hide toggle | Eye icon changes, element hides |
| 28 | Delete from panel | Element removed |

## ✅ Property Panel
| # | Test | Expected |
|---|------|----------|
| 29 | Select element | Properties shown |
| 30 | Edit content | Text updates on canvas |
| 31 | Edit position (X, Y) | Element moves |
| 32 | Edit scale | Element resizes |
| 33 | Edit rotation | Element rotates |
| 34 | Edit opacity | Transparency changes |
| 35 | Edit fill color | Color updates |
| 36 | Edit font size | Text size changes |

## ✅ Validation
| # | Test | Expected |
|---|------|----------|
| 37 | Element in wrong zone type | Error message shown |
| 38 | Scale exceeds max | Warning shown |
| 39 | Scale below min | Warning shown |
| 40 | Rotation when not allowed | Error shown |
| 41 | Too many elements in zone | Error shown |
| 42 | Save with errors | Confirmation dialog |

## ✅ Save / Load
| # | Test | Expected |
|---|------|----------|
| 43 | Save new design | Saved, URL updates with design ID |
| 44 | Save existing design | Updated |
| 45 | Load from Designs page | Editor populates with saved layers |
| 46 | Duplicate design | Copy created with "(Copy)" suffix |
| 47 | Delete design | Removed from list |

## ✅ Export
| # | Test | Expected |
|---|------|----------|
| 48 | Export PNG | Downloads `<name>_<view>.png` |
| 49 | Export JSON | Downloads `design.json` with schema v1.0 |
| 50 | JSON has all views | All 4 views in output |
| 51 | JSON has validation_summary | Correct error/warning counts |

## ✅ Keyboard Shortcuts
| # | Test | Expected |
|---|------|----------|
| 52 | Delete key | Selected element removed |
| 53 | Ctrl+Z | Undo last action |
| 54 | Ctrl+Y | Redo |
| 55 | Ctrl+D | Duplicate selected element |
| 56 | Shortcuts in inputs | Ignored (no accidental deletion) |

## ✅ Edge Cases
| # | Test | Expected |
|---|------|----------|
| 57 | No Supabase configured | App works with localStorage |
| 58 | No pattern selected | Default pattern loaded |
| 59 | Empty design | Layers panel shows empty message |
| 60 | Multiple views with layers | Each view maintains its own layers |
