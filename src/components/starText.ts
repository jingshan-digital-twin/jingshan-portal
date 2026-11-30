export function splitStarText(text: string) {
  return text.split(/([★☆⭐🌟]+\uFE0F?)/u).filter(Boolean).map(part => ({
    star: /^[★☆⭐🌟]/u.test(part),
    text: part.replace(/[⭐🌟]\uFE0F?/gu, '★'),
  }))
}
