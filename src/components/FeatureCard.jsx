import { Link } from 'react-router-dom';

const IMAGE_STYLE = { display: 'block', width: '100%', borderRadius: 12, marginBottom: 14 };

// The small example at the bottom of a feature card.
function FeaturePreview({ preview }) {
  if (preview.type === 'task') {
    return (
      <div className="mini-task">
        <span className={`checkbox${preview.checked ? ' checked' : ''}`}>{preview.checked ? '✓' : ''}</span>
        <span>{preview.label}</span>
        <b>{preview.tag}</b>
      </div>
    );
  }
  if (preview.type === 'stats') {
    return (
      <div className="mini-calendar">
        {preview.items.map((item) => (
          <span key={item.top}>
            {item.top}
            <br />
            <b>{item.bottom}</b>
          </span>
        ))}
      </div>
    );
  }
  return (
    <div className="mini-chat">
      {preview.question}
      <br />
      <strong>{preview.answer}</strong>
    </div>
  );
}

// One card in the landing page's feature grid. `feature` is an entry from FEATURES (data/landing.js).
export default function FeatureCard({ feature }) {
  return (
    <Link className={`feature-card ${feature.color}-card`} to={feature.to}>
      {feature.image && <img src={feature.image} alt={feature.imageAlt || ''} style={IMAGE_STYLE} />}
      <div className={`feature-icon icon-${feature.color}`}>{feature.icon}</div>
      <h3>{feature.title}</h3>
      <p>{feature.text}</p>
      <FeaturePreview preview={feature.preview} />
    </Link>
  );
}
