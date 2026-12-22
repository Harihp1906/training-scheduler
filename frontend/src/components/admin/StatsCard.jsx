import CountUp from '../common/CountUp.jsx';

// Styling lives in AdminSidebar.css (.admin-stat-card etc.), already loaded
// by <AdminSidebar /> on every page that renders this.
const StatsCard = ({ icon, value, label, tone = 'green' }) => (
  <div className={`admin-stat-card tone-${tone}`}>
    <div className="stat-icon" aria-hidden="true">{icon}</div>
    <div className="stat-info">
      <h2>{typeof value === 'number' ? <CountUp end={value} duration={1100} /> : value}</h2>
      <p>{label}</p>
    </div>
  </div>
);

export default StatsCard;
