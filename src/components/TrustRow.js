import Icon from './Icon';
import { site } from '@/lib/site';

export default function TrustRow({ items: customItems } = {}) {
  const items = customItems || [
    ['truck', 'Free delivery', `On orders over AED ${site.freeDeliveryThreshold}`],
    ['shop', 'Stores in Ajman and Abu Dhabi', 'Collect or visit'],
    ['box', `${site.productCount} products`, 'Home, office and business'],
    ['chat', 'WhatsApp support', 'Orders, returns and quotes'],
  ];
  return (
    <section aria-label="Why shop with us">
      <div className="trust">
        {items.map(([icon, title, sub]) => (
          <div className="t" key={title}>
            <Icon name={icon} />
            <b>{title}</b>
            <span>{sub}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
