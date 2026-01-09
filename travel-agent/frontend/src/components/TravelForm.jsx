import { useState, useEffect } from 'react'

function TravelForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    destination: '',
    days: 3,
    people: 2,
    tier: 'mid',
    interests: '',
    maxBudget: '',
    currency: 'USD'
  })

  const [currencies, setCurrencies] = useState([])

  useEffect(() => {
    fetch('/api/plan/currencies')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setCurrencies(data.currencies)
        }
      })
      .catch(() => {
        setCurrencies([
          { code: 'USD', name: 'US Dollar', symbol: '$' },
          { code: 'EUR', name: 'Euro', symbol: '€' },
          { code: 'GBP', name: 'British Pound', symbol: '£' },
          { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
          { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
          { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
          { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
          { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
          { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
          { code: 'THB', name: 'Thai Baht', symbol: '฿' }
        ])
      })
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const apiData = {
      ...formData,
      days: parseInt(formData.days),
      people: parseInt(formData.people),
      maxBudget: formData.maxBudget ? parseInt(formData.maxBudget) : null
    }
    
    onSubmit(apiData)
  }

  const popularDestinations = [
    'Tokyo', 'Paris', 'Bali', 'New York', 'Dubai', 'Barcelona'
  ]

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2>Trip Details</h2>
          <span className="subtitle">Enter your travel preferences</span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="destination">Destination</label>
          <input
            type="text"
            id="destination"
            name="destination"
            value={formData.destination}
            onChange={handleChange}
            placeholder="Enter city or country"
            required
          />
          <div className="quick-select">
            {popularDestinations.map(dest => (
              <button
                key={dest}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, destination: dest }))}
                className={formData.destination === dest ? 'active' : ''}
              >
                {dest}
              </button>
            ))}
          </div>
        </div>

        <div className="form-row-3">
          <div className="form-group">
            <label htmlFor="days">Days</label>
            <input
              type="number"
              id="days"
              name="days"
              value={formData.days}
              onChange={handleChange}
              min="1"
              max="30"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="people">People</label>
            <input
              type="number"
              id="people"
              name="people"
              value={formData.people}
              onChange={handleChange}
              min="1"
              max="20"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="currency">Currency</label>
            <select
              id="currency"
              name="currency"
              value={formData.currency}
              onChange={handleChange}
            >
              {currencies.map(curr => (
                <option key={curr.code} value={curr.code}>
                  {curr.code} ({curr.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="tier">Travel Style</label>
          <select
            id="tier"
            name="tier"
            value={formData.tier}
            onChange={handleChange}
            required
          >
            <option value="budget">Budget — Hostels, street food, public transport</option>
            <option value="mid">Standard — Hotels, restaurants, mixed transport</option>
            <option value="luxury">Premium — Luxury hotels, fine dining, private transport</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="interests">Interests (optional)</label>
          <input
            type="text"
            id="interests"
            name="interests"
            value={formData.interests}
            onChange={handleChange}
            placeholder="e.g., History, Food, Adventure, Art"
          />
          <p className="input-hint">Helps personalize your itinerary recommendations</p>
        </div>

        <div className="form-group">
          <label htmlFor="maxBudget">Budget Limit (optional)</label>
          <input
            type="number"
            id="maxBudget"
            name="maxBudget"
            value={formData.maxBudget}
            onChange={handleChange}
            placeholder={`Maximum budget in ${formData.currency}`}
            min="0"
          />
          <p className="input-hint">Get alerts if estimated costs exceed your budget</p>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner"></span>
              <span>Generating...</span>
            </>
          ) : (
            <span>Generate Itinerary</span>
          )}
        </button>
      </form>
    </div>
  )
}

export default TravelForm
