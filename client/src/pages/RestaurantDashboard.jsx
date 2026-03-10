import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { ChefHat } from 'lucide-react';
import { getWasteData } from '../api';
import MetricCard from '../components/MetricCard';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

function RestaurantDashboard() {
  const [wasteData, setWasteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadWasteData = async () => {
      try {
        const data = await getWasteData();
        setWasteData(data);
      } finally {
        setLoading(false);
      }
    };

    loadWasteData();
  }, []);

  const weeklyTrendChart = useMemo(() => {
    if (!wasteData?.weeklyTrend) {
      return null;
    }

    return {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [
        {
          label: 'Waste (kg)',
          data: wasteData.weeklyTrend,
          borderColor: '#0f766e',
          backgroundColor: 'rgba(20, 184, 166, 0.15)',
          fill: true,
          tension: 0.35
        }
      ]
    };
  }, [wasteData]);

  if (loading) {
    return <p className="loading-state">Loading dashboard...</p>;
  }

  return (
    <section className="page-wrap">
      <div className="page-header">
        <h1>Restaurant Dashboard</h1>
        <p>Track waste generation, plan tomorrow's production, and donate fresh surplus food.</p>
      </div>

      <div className="metrics-grid">
        <MetricCard label="Today's Waste" value={wasteData.todayWasteKg} unit="kg" accent="teal" />
        <MetricCard label="Weekly Waste" value={wasteData.weeklyWasteKg} unit="kg" accent="amber" />
        <MetricCard label="Most Wasted Item" value={wasteData.mostWastedItem} accent="blue" />
      </div>

      <div className="two-column-grid">
        <article className="panel-card chart-panel">
          <h2>Weekly Waste Trend</h2>
          {weeklyTrendChart ? (
            <Line
              data={weeklyTrendChart}
              options={{
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
              }}
            />
          ) : null}
        </article>

        <article className="panel-card ai-panel">
          <div className="panel-title-row">
            <ChefHat size={18} />
            <h2>AI Cooking Recommendation (Tomorrow)</h2>
          </div>
          <ul className="ai-list">
            {Object.entries(wasteData.aiRecommendations).map(([item, value]) => (
              <li key={item}>
                <span>{item}</span>
                <strong>{value}</strong>
              </li>
            ))}
          </ul>
          <button className="primary-btn" onClick={() => navigate('/upload-surplus')}>
            Upload Surplus Food
          </button>
        </article>
      </div>
    </section>
  );
}

export default RestaurantDashboard;
