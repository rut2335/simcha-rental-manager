import { INVENTORY } from './data'
import './OrdersList.css'

function formatIsraeliDate(isoDate) {
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}

function formatItems(items) {
  return INVENTORY.filter((item) => items[item.key] > 0)
    .map((item) => `${items[item.key]} ${item.label}`)
    .join(', ')
}

function groupByEventDate(orders) {
  const sorted = [...orders].sort((a, b) => {
    if (a.eventDate !== b.eventDate) return a.eventDate < b.eventDate ? -1 : 1
    return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0
  })

  const groups = []
  for (const order of sorted) {
    const lastGroup = groups[groups.length - 1]
    if (lastGroup && lastGroup.eventDate === order.eventDate) {
      lastGroup.orders.push(order)
    } else {
      groups.push({ eventDate: order.eventDate, orders: [order] })
    }
  }
  return groups
}

function OrdersList({ orders, onDelete }) {
  const groups = groupByEventDate(orders)

  function handleDelete(order) {
    if (window.confirm(`למחוק את ההזמנה של ${order.name}?`)) {
      onDelete(order.id)
    }
  }

  return (
    <section className="orders-list">
      <h2>הזמנות לפי תאריך אירוע</h2>

      {orders.length === 0 ? (
        <p>אין הזמנות עדיין</p>
      ) : (
        groups.map((group) => (
          <div className="orders-group" key={group.eventDate}>
            <h3>{formatIsraeliDate(group.eventDate)}</h3>
            {group.orders.map((order) => (
              <div className="order-card" key={order.id}>
                <p className="order-name">{order.name}</p>
                <p>{order.phone}</p>
                <p>{order.address}</p>
                <p>{formatItems(order.items)}</p>
                <button type="button" onClick={() => handleDelete(order)}>
                  מחיקה
                </button>
              </div>
            ))}
          </div>
        ))
      )}
    </section>
  )
}

export default OrdersList
