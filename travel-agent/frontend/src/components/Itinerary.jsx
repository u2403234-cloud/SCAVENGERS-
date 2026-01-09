import { useState } from 'react'

function Itinerary({ itinerary, research, request }) {
  const [expandedDays, setExpandedDays] = useState([1])

  if (!itinerary) return null

  const { tripOverview, itinerary: days, recommendations, packingTips } = itinerary

  const toggleDay = (dayNum) => {
    setExpandedDays(prev => 
      prev.includes(dayNum) 
        ? prev.filter(d => d !== dayNum)
        : [...prev, dayNum]
    )
  }

  const expandAll = () => setExpandedDays(days.map(d => d.day))
  const collapseAll = () => setExpandedDays([])

  const formatCurrency = (amount) => {
    const currency = request.currency || 'USD'
    const formats = {
      USD: { locale: 'en-US', currency: 'USD' },
      EUR: { locale: 'de-DE', currency: 'EUR' },
      GBP: { locale: 'en-GB', currency: 'GBP' },
      JPY: { locale: 'ja-JP', currency: 'JPY' },
      INR: { locale: 'en-IN', currency: 'INR' },
      AUD: { locale: 'en-AU', currency: 'AUD' },
      CAD: { locale: 'en-CA', currency: 'CAD' },
      SGD: { locale: 'en-SG', currency: 'SGD' },
      AED: { locale: 'ar-AE', currency: 'AED' },
      THB: { locale: 'th-TH', currency: 'THB' }
    }
    const format = formats[currency] || formats.USD
    try {
      return new Intl.NumberFormat(format.locale, {
        style: 'currency',
        currency: format.currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(amount)
    } catch {
      return `${currency} ${amount}`
    }
  }

  return (
    <>
      <div className="card fade-in">
        <div className="card-header">
          <div>
            <h2>Itinerary</h2>
            <span className="subtitle">{research?.destination || request.destination}</span>
          </div>
        </div>

        <div className="itinerary-meta">
          <div className="meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <span>{tripOverview?.duration || `${request.days} days`}</span>
          </div>
          <div className="meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
            <span>{request.people} {request.people === 1 ? 'traveler' : 'travelers'}</span>
          </div>
          {tripOverview?.theme && (
            <div className="meta-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              <span>{tripOverview.theme}</span>
            </div>
          )}
        </div>

        <div className="day-controls">
          <button onClick={expandAll}>Expand All</button>
          <button onClick={collapseAll}>Collapse All</button>
        </div>

        {days && days.map((day) => (
          <div key={day.day} className="day-card">
            <div className="day-header" onClick={() => toggleDay(day.day)}>
              <div className="day-header-left">
                <span className="day-number">{day.day}</span>
                <span className="day-title">{day.title || `Day ${day.day}`}</span>
              </div>
              <div className="day-header-right">
                {day.dailyCost && (
                  <span className="day-cost">{formatCurrency(day.dailyCost)}</span>
                )}
                <svg 
                  className={`expand-icon ${expandedDays.includes(day.day) ? 'expanded' : ''}`}
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2"
                >
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </div>
            </div>

            {expandedDays.includes(day.day) && (
              <div className="day-content">
                {day.activities && day.activities.map((activity, idx) => (
                  <div key={idx} className="activity">
                    <div className="activity-time">{activity.time}</div>
                    <div className="activity-details">
                      <h5>{activity.activity}</h5>
                      {activity.description && <p>{activity.description}</p>}
                      <div className="activity-meta">
                        {activity.duration && <span>{activity.duration}</span>}
                        {activity.cost !== undefined && activity.cost > 0 && (
                          <span>{formatCurrency(activity.cost)}</span>
                        )}
                        {activity.cost === 0 && <span>Free entry</span>}
                      </div>
                    </div>
                  </div>
                ))}

                {day.meals && (
                  <div className="meals-section">
                    <div className="meals-title">Meal Suggestions</div>
                    <div className="meals-grid">
                      {day.meals.breakfast && (
                        <div className="meal-item">
                          <div className="type">Breakfast</div>
                          <div className="suggestion">{day.meals.breakfast}</div>
                        </div>
                      )}
                      {day.meals.lunch && (
                        <div className="meal-item">
                          <div className="type">Lunch</div>
                          <div className="suggestion">{day.meals.lunch}</div>
                        </div>
                      )}
                      {day.meals.dinner && (
                        <div className="meal-item">
                          <div className="type">Dinner</div>
                          <div className="suggestion">{day.meals.dinner}</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card fade-in">
        <div className="card-header">
          <div>
            <h2>Travel Tips</h2>
            <span className="subtitle">Recommendations for your trip</span>
          </div>
        </div>

        <div className="tips-section">
          {recommendations && recommendations.length > 0 && (
            <div className="tips-category">
              <h3 className="tips-category-title">General Recommendations</h3>
              <ul className="tips-list">
                {recommendations.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

          {packingTips && packingTips.length > 0 && (
            <div className="tips-category">
              <h3 className="tips-category-title">Packing Checklist</h3>
              <ul className="tips-list">
                {packingTips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

          {research?.travelTips && research.travelTips.length > 0 && (
            <div className="tips-category">
              <h3 className="tips-category-title">Local Tips</h3>
              <ul className="tips-list">
                {research.travelTips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

          {research?.bestTimeToVisit && (
            <div className="highlight-box">
              <div className="highlight-box-title">Best Time to Visit</div>
              <p>{research.bestTimeToVisit}</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default Itinerary
