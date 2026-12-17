// What the Library Game Hub shows about YOUR game (Hub Contract, rule 1).
// Lab Step 6: replace every CHANGE_ME value with your own.
const pkg = require('../../package.json');

module.exports = {
  slug: 'quiz-ludo',            // your group's game, lower case with hyphens, for example shelf-climb
  name: 'Quiz Ludo',            // the name players will see
  team: 'Team-10',            // your group's name and section, for example Bookworms (3-1)
  developer: 'neafrencillo-del',       // YOUR GitHub username: this build is yours
  description: 'Quiz Ludo is an interactive web-based multiplayer educational game combining trivia speed races with classic board-game mechanics.',     // one sentence about how the game is played
  min_players: 1,               // change to the limits your game is designed for
  max_players: 30,
  version: pkg.version,         // read from package.json, do not edit here
};
