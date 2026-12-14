export function submitScore({ playerName, score, height }) {
  const record = {
    player_name: playerName,
    score,
    height,
  }

  return window.leaderboardApi.submitScore(record)
}

export function getLeaderboard() {
  return window.leaderboardApi.getLeaderboard()
}