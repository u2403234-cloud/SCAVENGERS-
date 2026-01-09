const formatCurrency = (amount, currencyCode) => {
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
    THB: { locale: 'th-TH', currency: 'THB' },
    MYR: { locale: 'ms-MY', currency: 'MYR' },
    CHF: { locale: 'de-CH', currency: 'CHF' },
    CNY: { locale: 'zh-CN', currency: 'CNY' },
    KRW: { locale: 'ko-KR', currency: 'KRW' },
    NZD: { locale: 'en-NZ', currency: 'NZD' }
  }

  const format = formats[currencyCode] || formats.USD

  try {
    return new Intl.NumberFormat(format.locale, {
      style: 'currency',
      currency: format.currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  } catch {
    return `${currencyCode} ${amount.toLocaleString()}`
  }
}

function CostBreakdown({ costs, request }) {
  if (!costs) return null

  const { selectedTier, tierComparison, potentialSavings, budgetStatus } = costs
  const breakdown = selectedTier.breakdown
  const currency = request.currency || 'USD'

  return (
    <div className="card fade-in">
      <div className="card-header cost-header">
        <div>
          <h2>Cost Estimate</h2>
          <span className="subtitle">{request.days} days · {request.people} {request.people === 1 ? 'person' : 'people'}</span>
        </div>
        <span className={`tier-badge ${request.tier}`}>
          {request.tier === 'budget' && 'Budget'}
          {request.tier === 'mid' && 'Standard'}
          {request.tier === 'luxury' && 'Premium'}
        </span>
      </div>

      <div className="cost-grid">
        <div className="cost-item">
          <div className="label">Accommodation</div>
          <div className="value">{formatCurrency(breakdown.accommodation.total, currency)}</div>
          <div className="detail">
            {formatCurrency(breakdown.accommodation.perNight, currency)}/night × {breakdown.accommodation.nights}
          </div>
        </div>

        <div className="cost-item">
          <div className="label">Food & Dining</div>
          <div className="value">{formatCurrency(breakdown.food.total, currency)}</div>
          <div className="detail">
            {formatCurrency(breakdown.food.perDay, currency)}/day × {breakdown.food.days}
          </div>
        </div>

        <div className="cost-item">
          <div className="label">Transportation</div>
          <div className="value">{formatCurrency(breakdown.transport.total, currency)}</div>
          <div className="detail">
            {formatCurrency(breakdown.transport.perDay, currency)}/day × {breakdown.transport.days}
          </div>
        </div>

        <div className="cost-item">
          <div className="label">Activities</div>
          <div className="value">{formatCurrency(breakdown.attractions.total, currency)}</div>
          <div className="detail">
            ~{formatCurrency(breakdown.attractions.estimatedPerPerson, currency)}/person
          </div>
        </div>
      </div>

      <div className="total-cost">
        <div>
          <div className="label">Total Estimated Cost</div>
          <div className="sublabel">{formatCurrency(selectedTier.perPerson, currency)} per person</div>
        </div>
        <div className="value">{formatCurrency(selectedTier.totalCost, currency)}</div>
      </div>

      {budgetStatus && budgetStatus.hasWarning && (
        <div className={`budget-alert ${budgetStatus.type === 'over_budget' ? 'over' : ''}`}>
          <svg className="budget-alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <div className="budget-alert-content">
            <div className="budget-alert-title">
              {budgetStatus.type === 'over_budget' ? 'Over Budget' : 'Near Budget Limit'}
            </div>
            <div className="budget-alert-message">{budgetStatus.message}</div>
          </div>
        </div>
      )}

      {tierComparison && (
        <>
          <h3 className="comparison-title">Compare Options</h3>
          <div className="tier-comparison">
            {Object.entries(tierComparison).map(([tier, data]) => (
              <div 
                key={tier} 
                className={`tier-option ${tier === request.tier ? 'active' : ''}`}
              >
                <div className="name">
                  {tier === 'budget' && 'Budget'}
                  {tier === 'mid' && 'Standard'}
                  {tier === 'luxury' && 'Premium'}
                </div>
                <div className="price">{formatCurrency(data.totalCost, currency)}</div>
                <div className="per-person">{formatCurrency(data.perPerson, currency)}/person</div>
              </div>
            ))}
          </div>

          {potentialSavings && request.tier !== 'budget' && (
            <div className="savings-note">
              {request.tier === 'luxury' 
                ? `Switch to Standard and save ${formatCurrency(potentialSavings.midVsLuxury, currency)}`
                : `Switch to Budget and save ${formatCurrency(potentialSavings.budgetVsMid, currency)}`
              }
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default CostBreakdown
