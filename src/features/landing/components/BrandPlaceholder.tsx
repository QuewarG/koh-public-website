interface BrandPlaceholderProps {
  brand: 'KOH' | 'SIMON Suite';
  compact?: boolean;
  inverse?: boolean;
  symbolOnly?: boolean;
}

export default function BrandPlaceholder({ brand, compact = false, inverse = false, symbolOnly = false }: BrandPlaceholderProps) {
  const isKoh = brand === 'KOH';

  return (
    <div className={`brand-lockup ${compact ? 'brand-lockup--compact' : ''} ${inverse ? 'brand-lockup--inverse' : ''}`} aria-label={`${brand}, logotipo temporal`}>
      <span className={`brand-symbol ${isKoh ? 'brand-symbol--koh' : 'brand-symbol--simon'}`} aria-hidden="true">
        {isKoh ? 'K' : 'S'}
      </span>
      {!symbolOnly && (
        <span className="brand-wordmark">
          <strong>{brand}</strong>
          {isKoh && <small>Kill out hurry</small>}
          {!isKoh && <small>Identidad visual temporal</small>}
        </span>
      )}
    </div>
  );
}
