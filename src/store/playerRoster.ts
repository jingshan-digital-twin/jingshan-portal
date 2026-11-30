import { reactive } from 'vue'
import { initialRating, type PlayerProfile } from './playerProfiles'

const prefix = 'jingshan_players_v1:'
const cache = reactive<Record<string, PlayerProfile[]>>({})

const demoPlayers: Record<string, Pick<PlayerProfile, 'origin' | 'name' | 'birth' | 'gender' | 'height' | 'weight' | 'experience' | 'hand' | 'answers' | 'suffix'>> = {
  'acc-wuhan': { origin: '武汉市（省内游客）', name: '张明远', birth: '1995-04-12', gender: '男', height: '178', weight: '72', experience: '3–5年', hand: '右手', answers: [4, 4, 5, 4, 3, 4, 4], suffix: '0001' },
  'acc-beijing': { origin: '北京市（省外游客）', name: '王子安', birth: '2013-09-18', gender: '男', height: '158', weight: '46', experience: '1–3年', hand: '左手', answers: [3, 2, 2, 2, 2, 1, 2], suffix: '0002' },
  'acc-shenzhen': { origin: '深圳市（省外游客）', name: '林悦', birth: '1998-06-25', gender: '女', height: '166', weight: '56', experience: '5年以上', hand: '右手', answers: [6, 6, 7, 6, 5, 6, 6], suffix: '0003' },
}

function read(account: string): PlayerProfile[] {
  const stored = localStorage.getItem(prefix + account)
  if (stored === null) {
    const demo = demoPlayers[account]
    if (!demo) return []
    return [{
      ...demo, id: 'demo-player-' + account, documentKey: 'demo-document-' + account,
      documentType: '演示证件', country: '中国', avatar: '', level: initialRating(demo.answers),
    }]
  }
  const value = JSON.parse(stored)
  if (!Array.isArray(value)) throw Error('选手资料读取失败')
  return value
}

export function accountPlayers(account: string) {
  return cache[account] ?? (cache[account] = read(account))
}

export function savePlayer(account: string, player: PlayerProfile) {
  const players = read(account)
  if (players.some(p => p.documentKey === player.documentKey)) throw Error('此证件已添加，请在报名时选择已有选手。')
  const next = [...players, player]
  localStorage.setItem(prefix + account, JSON.stringify(next))
  cache[account] = next
}

window.addEventListener('storage', event => {
  if (event.key?.startsWith(prefix)) {
    const account = event.key.slice(prefix.length)
    cache[account] = read(account)
  }
})
