# D20 Roller

Roll a twenty-sided crystal die against a moonlit castle backdrop. The newest result lights up in gold, and the last five rolls stay visible so you can check a streak without interrupting play.

![D20 Roller showing a roll of six, a gold roll button and five recent results against a pixel-art castle landscape](docs/preview.webp)

[First Light · v0.1.0](https://github.com/Drowxes/d20-roller/releases/tag/v0.1.0) · [Dice logic](dice.js) · [Tests](dice.test.js)

## Play

1. Open the [v0.1.0 release](https://github.com/Drowxes/d20-roller/releases/tag/v0.1.0), choose **Source code (zip)** and extract the folder.
2. Open `index.html` in a modern browser. Keep the files together so the page can load the art, styles and scripts.
3. Tap the crystal or **Roll D20**. Each roll gives a whole number from 1 to 20.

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

The tests cover all 20 faces, repeated results, history order and resets.

## Roadmap

- [x] Single D20, roll history, sound and mobile controls
- [ ] Natural 1 and 20 indicators, plus roll modifiers
- [ ] Advantage and disadvantage
- [ ] Additional dice types and roll statistics
