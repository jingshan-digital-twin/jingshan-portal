export function recommendationStars(rating: number): number {
  return rating >= 4.9 ? 5 : 4
}
