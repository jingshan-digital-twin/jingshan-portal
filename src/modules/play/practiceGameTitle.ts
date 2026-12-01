export function practiceGameTitle(partner: { name: string; skills: string }) {
  const theme = partner.skills.split('·')[0]
  return `${theme}陪练局 · ${partner.name}`
}
