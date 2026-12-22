# Charades

A party game for one phone and two or more teams: https://pierorex.github.io/charades/

The actor holds the phone and acts out the word in silence. Tap **Got it** or **Skip**
(or use the right and left arrow keys). When time is up, fix any mistakes and save the score.

It works offline after the first visit, and can be added to the home screen.

## Development

Plain HTML, CSS and JavaScript. No dependencies, no build step.

- `npm test` runs the rule tests
- `npm start` serves `site/` locally
- `site/words.js` holds the words, `site/game.js` the rules, `site/app.js` the screens

Pushing to `main` runs the tests and deploys `site/` to GitHub Pages.

Fonts: Limelight and Jost, under the licences in `site/fonts/`.
