import type { HotelRoom } from '../../types/portal'

export function quoteRoom(room: HotelRoom, nights: number, rooms: number) {
  const periods = room.leaseUnit === '/月' || room.leaseUnit === '/周' ? 1 : nights
  const units = periods * rooms
  const base = Math.round(room.originalPrice * 100)
  const price = Math.round(room.eventPrice * 100)
  const subtotal = base * units / 100
  const total = price * units / 100
  const savings = (base - price) * units / 100
  const rate = base > 0 ? Math.round(price * 1000 / base) : 0
  const discountLabel = rate > 0 && rate < 1000 && Math.round(base * rate / 1000) === price
    ? `票根优惠（${rate / 100}折）` : '票根优惠'
  const fields = [
    { label: '房费原价', value: `¥${subtotal}` },
    ...(savings > 0 ? [{ label: discountLabel, value: `−¥${savings}` }] : []),
  ]
  return { subtotal, total, savings, discountLabel, fields }
}
