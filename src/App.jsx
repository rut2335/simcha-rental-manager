import { useEffect, useState } from 'react'
import OrderForm from './OrderForm'
import { loadOrders, saveOrders } from './data'

function App() {
  const [orders, setOrders] = useState(loadOrders())

  useEffect(() => {
    saveOrders(orders)
  }, [orders])

  function handleSave(order) {
    setOrders((prev) => [...prev, order])
  }

  return (
    <>
      <h1>רישום הזמנה</h1>
      <OrderForm onSave={handleSave} />
      <p>מספר הזמנות: {orders.length}</p>
    </>
  )
}

export default App
