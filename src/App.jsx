import { useEffect, useState } from 'react'
import OrderForm from './OrderForm'
import OrdersList from './OrdersList'
import { loadOrders, saveOrders } from './data'
import './App.css'

function App() {
  const [orders, setOrders] = useState(loadOrders)

  useEffect(() => {
    saveOrders(orders)
  }, [orders])

  function handleSave(order) {
    setOrders((prev) => [...prev, order])
  }

  function handleDelete(id) {
    setOrders((prev) => prev.filter((order) => order.id !== id))
  }

  return (
    <>
      <h1>רישום הזמנה</h1>
      <div className="app-layout">
        <OrderForm onSave={handleSave} orders={orders} />
        <OrdersList orders={orders} onDelete={handleDelete} />
      </div>
    </>
  )
}

export default App
