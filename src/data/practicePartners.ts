import profiles from '../mock/practicePartners.json'
import { resourceCatalog } from './resourceCatalog'

const registered = resourceCatalog.filter(row => row.code === '0108')
const names = new Set(registered.map(row => row.name))
const partners = registered.map(row => {
  const profile = profiles.find(p => p.name === row.name)
  const role = row.fields['服务角色'] || profile?.role || '网球陪练'
  const base = profile ?? profiles[0]!
  return {
    ...base, name: row.name, role, club: profile?.club || row.group || role,
    bio: row.description || base.bio, photo: row.image || profile?.photo || '/images/indoor_court.jpg',
    qualifications: profile?.qualifications ?? (row.fields['NTRP等级'] ? ['NTRP ' + row.fields['NTRP等级']] : []),
    achievements: profile?.achievements ?? [], phone: profile?.phone ?? '',
  }
})

export default [...partners, ...profiles.filter(p => !names.has(p.name))]
