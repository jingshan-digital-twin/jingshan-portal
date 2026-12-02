import type { LiveMatch } from '../types/portal'

// Each row holds the games in each set, followed by the current game's points.
export function awardPoint(match: LiveMatch, side: 'A' | 'B') {
  if (match.status === '已完赛') return
  const winner = side === 'A' ? match.setsA : match.setsB
  const opponent = side === 'A' ? match.setsB : match.setsA
  const point = winner.length - 1
  const set = point - 1
  const tieBreak = winner[set] === '6' && opponent[set] === '6'

  if (tieBreak) {
    const next = Number(winner[point]) + 1
    winner[point] = String(next)
    if (next < 7 || next - Number(opponent[point]) < 2) return
  } else if (opponent[point] === 'AD') {
    opponent[point] = '40'
    return
  } else if (winner[point] === '40' && opponent[point] === '40') {
    winner[point] = 'AD'
    return
  } else if (winner[point] !== '40' && winner[point] !== 'AD') {
    const nextPoint: Record<string, string> = { '0': '15', '15': '30', '30': '40' }
    winner[point] = nextPoint[winner[point]!]!
    return
  }

  const games = Number(winner[set]) + 1
  winner[set] = String(games)
  winner[point] = opponent[point] = '0'
  if (!tieBreak && (games < 6 || games - Number(opponent[set]) < 2)) return
  const setsWon = winner.slice(0, point).filter((value, i) => Number(value) > Number(opponent[i])).length
  if (setsWon === 2) {
    match.status = '已完赛'
    winner[point] = opponent[point] = '-'
  } else {
    winner.push('0')
    opponent.push('0')
  }
}
