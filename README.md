# D20 Roller

Roll one of seven crystal dice against a moonlit castle backdrop. The newest result lights up in gold, and the last five rolls stay visible so you can check a streak without interrupting play.

![D20 Roller showing a natural 20 success, a gold roll button and five recent results against a pixel-art castle landscape](docs/preview.webp)

[Latest release](https://github.com/Drowxes/d20-roller/releases/latest) · [Dice logic](dice.js) · [Tests](dice.test.js)

## Play

1. On the branch you want to try, choose **Code → Download ZIP** and extract the folder. The earlier First Light release does not include modifiers.
2. Open `index.html` in a modern browser. Keep the files together so the page can load the art, styles and scripts.
3. Choose a die and job skin above the roll modes. Tap the crystal or the gold roll button.

### Custom rolls and session stats · v0.5.0

Choose **Mix dice** and try 2D6, 3D8 or 2D6 + D4. Use the plus and minus buttons to build a mix of 2–12 dice, then choose **Use mix** and roll. The app adds every face and applies the modifier once. D20s in a mix contribute their face value. Select Normal, Advantage or Disadvantage to return to a single die type.

Below the roll button, **Average** shows the mean of all final totals this session. Select **Roll stats** to see the session average, highest and lowest final totals, and kept natural 1s and 20s from D20 checks. The five most recent entries show the individual faces. Clear or refresh to reset the session.

Four additional skins are available in the job menu — Rogue, Druid, Bard and Frost.

### The Arcane Arsenal · v0.4.0

Choose a D4, D6, D8, D10, D12, D20 or D100. Each rolls from 1 to its number of sides. The D100 rolls a single percentile value from 1 through 100. All three modes work with every die. History records the die type alongside each calculation.

The Warrior sword, Archer bow, Mage star and Cleric sun change the crystal's appearance. Your browser saves your skin when local storage is available. Skins never affect the odds. Turn on reduced motion in your device settings to skip the tumble.

Only a D20 check has automatic successes and failures. On all other dice the modifier always applies, even on a 1 or 20.

### Roll modes · v0.3.0

**Normal** rolls one die. **Advantage** (↑) keeps the higher of two dice. **Disadvantage** (↓) keeps the lower. The kept die glows and the discarded number is crossed out in history. A tie keeps the first die. Each pair counts as one roll.

Only the kept face determines natural success or failure. With Advantage, rolling 1 and 17 with a +3 modifier gives a regular total of 20. Switching modes keeps your history and modifier. **Clear** keeps the selected mode.

### Modifiers and natural rolls · v0.2.0

Use **−** and **+** to set a modifier from −20 to +20. **↺** returns it to zero.
The crystal shows the raw die face. On a D20, a **Natural 20** is an automatic success and a **Natural 1** is an automatic failure. Both skip the modifier and keep it ready for the next roll. Rolls from 2 through 19 use normal arithmetic, so 17 + 3 totals 20 without triggering automatic success.

Each history entry keeps the total and calculation from that roll. Changing the
modifier affects only future rolls. **Clear** keeps the current modifier.
Refreshing resets it to zero.

The app runs offline with no build step, accounts or external libraries.

| Control | What it does |
| --- | --- |
| **Space** | Rolls when the page or either roll control has focus. Use **Tab** to reach other buttons and **Space** to activate them. |
| **Audio Settings** | Open the gear to adjust Master Volume, Dice Sounds and Music. Drag a crystal or use the arrow keys. The browser saves all three levels when local storage is available. |
| **Music** | Play or pause a looping 48-second fantasy instrumental. Music starts off each session. |
| **Dice sounds** | Turns roll sounds on or off. Sound starts muted. The browser remembers your choice when local storage is available. |
| **Clear** | Resets the die, roll count and history. Refreshing also starts a new session. |

With dice sounds on, adjusting the Dice Sounds slider previews the effect without rolling. **Reset levels** restores the original mix (95% master, 90% dice, 90% music). When opening the game directly from a local file, the maximum volume is limited to the original recording level.

The newest roll appears on the left. The counter includes every roll since the last reset. The interface follows your device’s reduced motion preference.

## How it works

I built D20 Roller to learn web development and explore dice mechanics for a tactical RPG. The game rules live in [dice.js](dice.js) so they can be tested independently of the artwork and animations.

- [index.html](index.html) defines the controls and canvases.
- [crystal.js](crystal.js) builds and shades the 3D dice locally.
- [style.css](style.css) adapts the scene to desktop and mobile screens.
- [script.js](script.js) connects each roll to the display, motion and sound.

The pixel-art landscape was created with OpenAI image generation. The original soundtrack and crystal roll effect were generated with OpenAI Sound.

## Test the roller

Roll six times. The counter should show six rolls while the history shows the latest five. Select **Clear**, roll again and check that the counter starts at one.

To test the rules with Node.js 20 or newer, run the following from the project folder. No packages are required.

```sh
node --test dice.test.js
```

The tests cover every face on all seven dice, repeated results, history order, modifiers, natural rolls and resets.

## Roadmap

- [x] Single D20, roll history, sound and mobile controls
- [x] Natural 1 and 20 indicators, plus roll modifiers
- [x] Advantage and disadvantage
- [x] Seven dice types and eight skins
- [x] Mixed dice, multiple dice and roll statistics
