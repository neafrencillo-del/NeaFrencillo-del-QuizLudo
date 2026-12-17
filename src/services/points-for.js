const BASE_POINTS = 1000;
const DEFAULT_TIME_LIMIT_SECONDS = 20;

function pointsFor(question, isCorrect, elapsedMs) {
  const configuredLimit = Number(question.time_limit_sec);
  const limitSeconds = Number.isFinite(configuredLimit) && configuredLimit > 0
    ? configuredLimit
    : DEFAULT_TIME_LIMIT_SECONDS;
  const limitMs = limitSeconds * 1000;

  if (!isCorrect || !Number.isFinite(elapsedMs) || elapsedMs < 0 || elapsedMs > limitMs) {
    return 0;
  }
  return Math.round(BASE_POINTS * (1 - elapsedMs / (2 * limitMs)));
}

module.exports = { pointsFor, DEFAULT_TIME_LIMIT_SECONDS };
