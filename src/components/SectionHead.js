import Link from 'next/link';
import Icon from './Icon';

export default function SectionHead({ title, sub, linkLabel, href }) {
  return (
    <div className="sec-head">
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {href && linkLabel && (
        <Link className="link" href={href}>
          {linkLabel} <Icon name="chev" />
        </Link>
      )}
    </div>
  );
}
