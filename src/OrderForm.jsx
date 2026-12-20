import { useState } from 'react'
import { INVENTORY, getAvailability } from './data'
import './OrderForm.css'

function getTodayString() {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const emptyQuantities = Object.fromEntries(INVENTORY.map((item) => [item.key, '0']))

function OrderForm({ onSave, orders }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [quantities, setQuantities] = useState(emptyQuantities)
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState(false)

  const availability = getAvailability(orders, eventDate)

  const exceeds = {}
  if (availability) {
    INVENTORY.forEach((item) => {
      const qty = Number(quantities[item.key])
      if (!Number.isNaN(qty) && qty > 0 && qty > availability[item.key].available) {
        exceeds[item.key] = qty - availability[item.key].available
      }
    })
  }

  function clearError(key) {
    setErrors((prev) => {
      if (!(key in prev)) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  function handleNameChange(value) {
    setName(value)
    setSuccess(false)
    clearError('name')
  }

  function handlePhoneChange(value) {
    setPhone(value)
    setSuccess(false)
    clearError('phone')
  }

  function handleAddressChange(value) {
    setAddress(value)
    setSuccess(false)
    clearError('address')
  }

  function handleEventDateChange(value) {
    setEventDate(value)
    setSuccess(false)
    clearError('eventDate')
    clearError('availability')
    clearError('items')
  }

  function handleQuantityChange(key, value) {
    setQuantities((prev) => ({ ...prev, [key]: value }))
    setSuccess(false)
    setErrors((prev) => {
      if (!('quantities' in prev) && !('availability' in prev) && !('items' in prev)) return prev
      const next = { ...prev }
      if (next.quantities && key in next.quantities) {
        const nextQuantities = { ...next.quantities }
        delete nextQuantities[key]
        next.quantities = nextQuantities
      }
      delete next.availability
      delete next.items
      return next
    })
  }

  function validate() {
    const newErrors = {}
    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()
    const trimmedAddress = address.trim()

    if (!trimmedName) newErrors.name = 'שדה חובה'

    if (!trimmedPhone) {
      newErrors.phone = 'שדה חובה'
    } else {
      const digitsOnly = trimmedPhone.replace(/-/g, '')
      const validFormat = /^[0-9-]+$/.test(trimmedPhone)
      if (!validFormat || digitsOnly.length < 9 || digitsOnly.length > 10) {
        newErrors.phone = 'מספר טלפון לא תקין (ספרות ומקפים בלבד, 9-10 ספרות)'
      }
    }

    if (!trimmedAddress) newErrors.address = 'שדה חובה'

    if (!eventDate) {
      newErrors.eventDate = 'שדה חובה'
    } else if (eventDate < getTodayString()) {
      newErrors.eventDate = 'לא ניתן לבחור תאריך שעבר'
    }

    const quantityErrors = {}
    const parsedItems = {}
    let hasPositiveItem = false

    INVENTORY.forEach((item) => {
      const num = Number(quantities[item.key])
      if (quantities[item.key] === '' || Number.isNaN(num) || !Number.isInteger(num) || num < 0) {
        quantityErrors[item.key] = 'כמות לא תקינה'
      } else if (num > 0) {
        hasPositiveItem = true
        parsedItems[item.key] = num
      }
    })

    if (Object.keys(quantityErrors).length > 0) newErrors.quantities = quantityErrors
    if (!hasPositiveItem) newErrors.items = 'יש לבחור כמות עבור פריט אחד לפחות'

    if (availability) {
      const hasAvailabilityIssue = INVENTORY.some((item) => {
        const qty = parsedItems[item.key]
        return qty > 0 && qty > availability[item.key].available
      })
      if (hasAvailabilityIssue) {
        newErrors.availability = 'אין מספיק מלאי לתאריך זה. יש לעדכן את הכמויות.'
      }
    }

    return { newErrors, trimmedName, trimmedPhone, trimmedAddress, parsedItems }
  }

  function handleSubmit(e) {
    e.preventDefault()
    setSuccess(false)

    const { newErrors, trimmedName, trimmedPhone, trimmedAddress, parsedItems } = validate()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    const order = {
      id: crypto.randomUUID(),
      name: trimmedName,
      phone: trimmedPhone,
      address: trimmedAddress,
      eventDate,
      items: parsedItems,
      createdAt: new Date().toISOString(),
    }

    onSave(order)

    setName('')
    setPhone('')
    setAddress('')
    setEventDate('')
    setQuantities(emptyQuantities)
    setErrors({})
    setSuccess(true)
  }

  return (
    <form className="order-form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="name">שם</label>
        <input id="name" type="text" value={name} onChange={(e) => handleNameChange(e.target.value)} />
        {errors.name && <p className="error-text">{errors.name}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="phone">טלפון</label>
        <input id="phone" type="text" value={phone} onChange={(e) => handlePhoneChange(e.target.value)} />
        {errors.phone && <p className="error-text">{errors.phone}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="address">כתובת</label>
        <input id="address" type="text" value={address} onChange={(e) => handleAddressChange(e.target.value)} />
        {errors.address && <p className="error-text">{errors.address}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="eventDate">תאריך האירוע</label>
        <input
          id="eventDate"
          type="date"
          value={eventDate}
          onChange={(e) => handleEventDateChange(e.target.value)}
        />
        {errors.eventDate && <p className="error-text">{errors.eventDate}</p>}
      </div>

      <div className="form-field">
        <label>פריטים</label>
        <div className="items-grid">
          {INVENTORY.map((item) => (
            <div className={`item-field ${exceeds[item.key] ? 'exceeds' : ''}`} key={item.key}>
              <label htmlFor={`item-${item.key}`}>{item.label}</label>
              <input
                id={`item-${item.key}`}
                type="number"
                min="0"
                step="1"
                value={quantities[item.key]}
                onChange={(e) => handleQuantityChange(item.key, e.target.value)}
              />
              {availability && (
                <p className={exceeds[item.key] ? 'availability-text error-text' : 'availability-text'}>
                  פנוי: {availability[item.key].available} מתוך {availability[item.key].total}
                </p>
              )}
              {errors.quantities?.[item.key] && (
                <p className="error-text">{errors.quantities[item.key]}</p>
              )}
              {exceeds[item.key] > 0 && (
                <p className="error-text">
                  חסרים {exceeds[item.key]} {item.label} בתאריך זה
                </p>
              )}
            </div>
          ))}
        </div>
        {errors.items && <p className="error-text">{errors.items}</p>}
      </div>

      {errors.availability && <p className="error-text">{errors.availability}</p>}

      <button type="submit">שמירת הזמנה</button>

      {success && <p className="success-text">ההזמנה נשמרה</p>}
    </form>
  )
}

export default OrderForm
