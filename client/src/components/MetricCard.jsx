function MetricCard({ label, value, unit, accent = 'teal' }) {
  return (
    <article className={`metric-card ${accent}`}>
      <p className="metric-label">{label}</p>
      <h3>
        {value}
        {unit ? <span>{` ${unit}`}</span> : null}
      </h3>
    </article>
  );
}

export default MetricCard;
