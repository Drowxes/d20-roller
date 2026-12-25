# D20 Roller

Roll a twenty-sided crystal die against a moonlit castle backdrop. The newest result lights up in gold, and the last five rolls stay visible so you can check a streak without interrupting play.

![D20 Roller showing a natural 20 with a +2 modifier, a gold roll button and five recent results against a pixel-art castle landscape](docs/preview.webp)

[First Light · v0.1.0](https://github.com/Drowxes/d20-roller/releases/tag/v0.1.0) · [Dice logic](dice.js) · [Tests](dice.test.js)

## Play

1. On the branch you want to try, choose **Code → Download ZIP** and extract the folder. The earlier First Light release does not include modifiers.
2. Open `index.html` in a modern browser. Keep the files together so the page can load the art, styles and scripts.
3. Tap the crystal or **Roll D20**. Each roll gives a whole number from 1 to 20.

### Modifiers and natural rolls · v0.2.0

Use **−** and **+** to set a modifier from −20 to +20. **↺** returns it to zero.
The crystal shows the raw die face. The number below it includes the modifier.
A 17 plus 3 totals 20, but only a 20 on the die gets the gold **Natural 20**
highlight. A **Natural 1** gets a red highlight. Your tabletop rules determine
whether an attack hits.

Each history entry keeps the total and calculation from that roll. Changing the
modifier affects only future rolls. **Clear** keeps the current modifier.
Refreshing resets it to zero.

The app runs offline with no build step, accounts or external libraries.

| Control | What it does |
| --- | --- |
| **Space** | Rolls when the page or either roll control has focus. Use **Tab** to reach other buttons and **Space** to activate them. |
| **Sound** | Turns roll sounds on or off. Sound starts muted. The browser remembers your choice when local storage is available. |
| **Clear** | Resets the die, roll count and history. Refreshing also starts a new session. |

The newest roll appears on the left. The counter includes every roll since the last reset. The interface follows your device’s reduced motion preference.

## How it works

I built D20 Roller to learn web development and explore dice mechanics for a tactical RPG. The game rules live in [dice.js](dice.js) so they can be tested independently of the artwork and animations.

- [index.html](index.html) defines the controls and draws the crystal using SVG.
- [style.css](style.css) adapts the scene to desktop and mobile screens.
- [script.js](script.js) connects each roll to the display, motion and sound.

The pixel-art landscape was created with OpenAI image generation.

## Test the roller

Roll six times. The counter should show six rolls while the history shows the latest five. Select **Clear**, roll again and check that the counter starts at one.

To test the rules with Node.js 20 or newer, run the following from the project folder. No packages are required.

```sh
node --test dice.test.js
```

The tests cover all 20 faces, repeated results, history order, modifiers, natural rolls and resets.

## Roadmap

- [x] Single D20, roll history, sound and mobile controls
- [x] Natural 1 and 20 indicators, plus roll modifiers
- [ ] Advantage and disadvantage
- [ ] Additional dice types and roll statistics
