import { useState } from 'react'
import TravelForm from './components/TravelForm'
import Itinerary from './components/Itinerary'
import CostBreakdown from './components/CostBreakdown'

function App() {
  const [travelPlan, setTravelPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handlePlanTrip = async (formData) => {
    setLoading(true)
    setError(null)
    setTravelPlan(null)

    try {
      const response = await fetch('/api/plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to generate travel plan')
      }

      const data = await response.json()
      setTravelPlan(data)
    } catch (err) {
      console.error('Error:', err)
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Travel Planner</h1>
        <p>Intelligent itinerary planning with cost estimation</p>
      </header>

      <div className="main-layout">
        <aside>
          <TravelForm onSubmit={handlePlanTrip} loading={loading} />
        </aside>

        <main className="results-section">
          {error && (
            <div className="error-message fade-in">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <span>{error}</span>
            </div>
          )}

          {!travelPlan && !loading && !error && (
            <div className="card">
              <div className="empty-state">
                <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/>
                </svg>
                <h3>Plan your next trip</h3>
                <p>Enter your destination and preferences to generate a personalized itinerary with cost estimates.</p>
              </div>
            </div>
          )}

          {loading && (
            <div className="card">
              <div className="empty-state">
                <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto 16px' }}></div>
                <h3>Generating your itinerary</h3>
                <p>Analyzing destinations, calculating costs, and creating your personalized travel plan...</p>
              </div>
            </div>
          )}

          {travelPlan && !loading && (
            <>
              <CostBreakdown 
                costs={travelPlan.costs} 
                request={travelPlan.request}
              />
              <Itinerary 
                itinerary={travelPlan.itinerary}
                research={travelPlan.research}
                request={travelPlan.request}
              />
            </>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
