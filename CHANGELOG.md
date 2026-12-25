# Changelog

## 0.5.0 (unreleased)

- Retry failed startup assets, keep dice audio enabled on playback errors and show the average beside Roll stats.
- Build a mix of 2–12 dice, add all faces and apply one modifier.
- View session statistics and the breakdown of the last five rolls.
- Add Rogue, Druid, Bard and Frost skins.

## 0.4.0 — The Arcane Arsenal

- Add D4, D6, D8, D10, D12 and D100 alongside D20 and label each roll in history.
- Add Warrior, Archer, Mage and Cleric skins with a saved preference.
- Render rotating 3D crystals with a bouncing landing and an instant reduced-motion option.
- Apply automatic success and failure only to the D20.

## 0.3.0 — The Threads of Fate

- Choose Normal, Advantage or Disadvantage. Only the kept die can trigger a natural result.
- Animate both dice and show the kept and discarded faces in history.
- Check all 400 ordered pairs in each two-die mode.

## 0.2.0

- Add a modifier from −20 to +20 with a reset button.
- Show the die face, total and calculation separately.
- Treat natural 1s and 20s as automatic failures and successes, skipping modifiers.
- Add separate controls for the crystal roll effect and looping castle soundtrack.
- Add a fantasy settings panel with saved master, dice and music levels, a dice sound preview and a reset button.
- Rebalance music and dice at 256 kbps, limiting loud impacts for clearer playback.
- Keep each calculation in the last five rolls.
- Add tests for modifiers, natural rolls and invalid input.

## 0.1.0

- Roll a D20 by clicking the crystal, using the roll button or pressing Space.
- Show the last five results, highlight the newest and count all rolls until Clear or refresh.
- Remember the sound setting locally and play a short roll sound when enabled.
- Keep the roll shortcut working after a pointer click on Sound.
- Fit controls beside the die on landscape phones.
- Add a hover glow, floating lights and a tumbling die with reduced-motion support.
- Separate game rules from the interface and add automated tests for the rules.
