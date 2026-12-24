# 🎲 D20 Roller

A browser-based fantasy dice roller designed for tabletop
role-playing games and tactical RPGs.

## Project Objectives

- Create an interactive dice rolling application.
- Learn the fundamentals of web development.
- Develop reusable mechanics for a future tactical RPG.
- Practice version control and software development.

## Planned Features

- [x] D20 dice rolling
- [ ] Critical hits and failures
- [x] Fantasy-themed user interface
- [x] Dice rolling animations
- [x] Sound effects
- [ ] Multiple dice types
- [ ] Advantage and disadvantage
- [ ] Dice modifiers
- [x] Roll history
- [ ] Statistics dashboard
- [x] Mobile compatibility

## Technologies

- HTML
- CSS
- JavaScript

## Development Status

Version 0.1

Open `index.html` in a browser or use a private cloud preview.
Click the crystal or **Roll D20**. Press Space to roll when the page or a
roll control has focus. Tab to Sound or Clear and press Space to activate it.

The newest roll is highlighted on the left. **Clear** resets the count and
history, as does refreshing the page. Sound starts muted. The browser saves
your sound preference if local storage is available. Turn on reduced motion
in your device settings to disable the animated effects.

The page uses no external libraries or network services. The pixel-art
landscape was created with OpenAI image generation.

## How it works

- `index.html` defines the controls and draws the die.
- `style.css` styles the scene and adapts it to different screen sizes.
- `dice.js` generates results from 1 through 20 and tracks the session.
- `script.js` connects the controls, display, sound and animation.

## Quick test

Roll six times. Check that every result is between 1 and 20 and that
the first history slot matches the die. Only five results should remain.
Check that the counter shows six rolls. Clear the history and roll again.
The counter should now show one roll.

For automated tests, run `node --test dice.test.js` in a cloud terminal
with Node.js 20 or newer. No packages are required.

## Roadmap

- [x] v0.1 - Basic dice roller
- [ ] v0.2 - Critical hits and failures
- [ ] v0.3 - Refine fantasy interface
- [ ] v0.4 - Expand animations and sound
- [ ] v0.5 - Multiple dice types
- [ ] v1.0 - Full release

## Long-Term Vision

This project is the first building block of a larger
turn-based tactical fantasy RPG.

## Learning Objectives

- Programming fundamentals
- Game mechanics
- User interface design
- Probability and randomness
- Git and GitHub
- Software testing
