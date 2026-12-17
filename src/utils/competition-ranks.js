function competitionRanks(sortedPlayers) {
  let rank = 0;
  let previousScore = null;
  return sortedPlayers.map((player, index) => {
    const score = Number(player.score);
    if (index === 0 || score !== previousScore) rank = index + 1;
    previousScore = score;
    return rank;
  });
}

module.exports = competitionRanks;
