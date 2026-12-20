export const INVENTORY = [
  { key: 'tables', label: 'שולחנות', total: 30 },
  { key: 'chairs', label: 'כיסאות', total: 250 },
  { key: 'tablecloths', label: 'מפות', total: 60 },
  { key: 'urns', label: 'מיחמים', total: 12 },
  { key: 'heaters', label: 'תנורי חימום', total: 6 },
]

/**
 * @typedef {Object} Order
 * @property {string} id
 * @property {string} name
 * @property {string} phone
 * @property {string} address
 * @property {string} eventDate - "YYYY-MM-DD" - stored as a string, not a Date, to avoid timezone issues
 * @property {Object.<string, number>} items - only items with quantity > 0, e.g. { chairs: 100, heaters: 2 }
 * @property {string} createdAt - ISO timestamp
 */

const STORAGE_KEY = 'rivka-orders'

export function loadOrders() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
}

// Assumption: equipment is considered booked only on the event date itself.
// In reality it may also be blocked the day before (loading) and the day
// after (collection) - this needs to be confirmed with the client.
export function getAvailability(orders, date) {
  if (!date) return null

  const availability = {}
  INVENTORY.forEach((item) => {
    availability[item.key] = { total: item.total, booked: 0, available: item.total }
  })

  orders
    .filter((order) => order.eventDate === date)
    .forEach((order) => {
      INVENTORY.forEach((item) => {
        const qty = order.items[item.key]
        if (qty > 0) availability[item.key].booked += qty
      })
    })

  INVENTORY.forEach((item) => {
    availability[item.key].available = availability[item.key].total - availability[item.key].booked
  })

  return availability
}
