import { useEffect, useMemo, useState } from 'react';
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { getWasteData } from '../api';
import MetricCard from '../components/MetricCard';

ChartJS.register(ArcElement, Tooltip, Legend);

function WasteAnalyticsPage() {
  const [wasteData, setWasteData] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const analytics = useMemo(() => {
    if (!wasteData?.categories) {
      return null;
    }

    const labels = Object.keys(wasteData.categories);
    const values = Object.values(wasteData.categories);
    const total = values.reduce((sum, value) => sum + value, 0);

    return {
      total,
      pie: {
        labels,
        datasets: [
          {
            label: 'Waste by category (kg)',
            data: values,
            backgroundColor: ['#0f766e', '#f59e0b', '#2563eb', '#ef4444'],
            borderWidth: 1
          }
        ]
      }
    };
  }, [wasteData]);

  if (loading) {
    return <p className="loading-state">Loading analytics...</p>;
  }

  return (
    <section className="page-wrap">
      <div className="page-header">
        <h1>Waste Analytics</h1>
        <p>Simulated IoT smart-bin data showing category-level food waste trends.</p>
      </div>

      <div className="metrics-grid">
        <MetricCard label="Total Waste Collected" value={analytics.total} unit="kg" accent="teal" />
        {Object.entries(wasteData.categories).map(([key, value]) => (
          <MetricCard key={key} label={key} value={value} unit="kg" accent="blue" />
        ))}
      </div>

      <article className="panel-card pie-panel">
        <h2>Waste Distribution by Food Category</h2>
        <div className="pie-wrap">
          <Pie
            data={analytics.pie}
            options={{
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'bottom'
                }
              }
            }}
          />
        </div>
      </article>
    </section>
  );
}

export default WasteAnalyticsPage;
