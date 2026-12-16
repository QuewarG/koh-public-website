import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, CircleHelp, X } from 'lucide-react';
import './product-tour.css';

export interface ProductTourStep {
  id: string;
  title: string;
  description: string;
  target: string;
  action?: string;
  completed: boolean;
}

interface ProductTourProps {
  label: string;
  steps: ProductTourStep[];
}

interface TourRect { top: number; left: number; right: number; bottom: number; width: number; height: number }
interface TourPosition { top: number; left: number }

export default function ProductTour({ label, steps }: ProductTourProps) {
  const [open, setOpen] = useState(true);
  const [index, setIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<TourRect | null>(null);
  const [position, setPosition] = useState<TourPosition>({ top: 24, left: 24 });
  const cardRef = useRef<HTMLElement | null>(null);
  const autoScrolledStep = useRef<string | null>(null);
  const current = steps[index];
  const canAdvance = !current?.action || current.completed;
  const progress = useMemo(() => `${Math.min(index + 1, steps.length)} de ${steps.length}`, [index, steps.length]);

  const measure = useCallback(() => {
    if (!open || !current) return;
    const target = document.querySelector<HTMLElement>(current.target);
    const bounds = target?.getBoundingClientRect();
    if (bounds && (bounds.bottom < 12 || bounds.top > window.innerHeight - 12) && autoScrolledStep.current !== current.id) {
      autoScrolledStep.current = current.id;
      target?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      return;
    }
    const nextRect = bounds && bounds.width > 0 && bounds.height > 0
      ? { top: bounds.top, left: bounds.left, right: bounds.right, bottom: bounds.bottom, width: bounds.width, height: bounds.height }
      : null;
    setTargetRect(nextRect);

    const width = Math.min(380, window.innerWidth - 24);
    const cardHeight = cardRef.current?.getBoundingClientRect().height ?? 240;
    if (!nextRect) {
      setPosition({ top: Math.max(12, (window.innerHeight - cardHeight) / 2), left: Math.max(12, (window.innerWidth - width) / 2) });
      return;
    }

    const gap = 14;
    let left: number;
    let top: number;
    if (nextRect.bottom + cardHeight + gap <= window.innerHeight - 12) {
      left = nextRect.left + (nextRect.width - width) / 2;
      top = nextRect.bottom + gap;
    } else if (nextRect.top - cardHeight - gap >= 12) {
      left = nextRect.left + (nextRect.width - width) / 2;
      top = nextRect.top - cardHeight - gap;
    } else if (nextRect.right + width + gap <= window.innerWidth - 12) {
      left = nextRect.right + gap;
      top = nextRect.top + (nextRect.height - cardHeight) / 2;
    } else {
      left = nextRect.left - width - gap;
      top = nextRect.top + (nextRect.height - cardHeight) / 2;
    }
    setPosition({
      left: Math.min(Math.max(12, left), window.innerWidth - width - 12),
      top: Math.min(Math.max(12, top), window.innerHeight - cardHeight - 12),
    });
  }, [current, open]);

  useEffect(() => {
    if (!open) return;
    let frame = 0;
    const scheduleMeasure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const target = current ? document.querySelector<HTMLElement>(current.target) : null;
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleMeasure) : null;
    if (target) resizeObserver?.observe(target);
    if (cardRef.current) resizeObserver?.observe(cardRef.current);
    window.addEventListener('resize', scheduleMeasure);
    window.addEventListener('scroll', scheduleMeasure, true);
    scheduleMeasure();
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('scroll', scheduleMeasure, true);
    };
  }, [current, measure, open]);

  if (!open || !current) {
    return createPortal(
      <button className="product-tour-reopen" type="button" onClick={() => setOpen(true)} aria-label={`Abrir guía de ${label}`}>
        <CircleHelp size={17} aria-hidden="true" /> Guía
      </button>,
      document.body,
    );
  }

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const cutout = targetRect ? {
    top: Math.min(viewportHeight, Math.max(0, targetRect.top - 6)),
    left: Math.min(viewportWidth, Math.max(0, targetRect.left - 6)),
    right: Math.max(0, Math.min(viewportWidth, targetRect.right + 6)),
    bottom: Math.max(0, Math.min(viewportHeight, targetRect.bottom + 6)),
  } : null;

  return createPortal(
    <div className="product-tour" aria-label={`Guía interactiva de ${label}`}>
      {cutout ? <>
        <div className="product-tour-shade" style={{ top: 0, left: 0, width: viewportWidth, height: cutout.top }} />
        <div className="product-tour-shade" style={{ top: cutout.top, left: 0, width: cutout.left, height: cutout.bottom - cutout.top }} />
        <div className="product-tour-shade" style={{ top: cutout.top, left: cutout.right, width: viewportWidth - cutout.right, height: cutout.bottom - cutout.top }} />
        <div className="product-tour-shade" style={{ top: cutout.bottom, left: 0, width: viewportWidth, height: viewportHeight - cutout.bottom }} />
        <div className="product-tour-spotlight" style={{ top: cutout.top, left: cutout.left, width: cutout.right - cutout.left, height: cutout.bottom - cutout.top }} />
      </> : <div className="product-tour-shade product-tour-shade--full" />}

      <section className="product-tour-card" ref={cardRef} style={{ top: position.top, left: position.left }} role="dialog" aria-modal="false" aria-labelledby="product-tour-title">
        <header className="product-tour-card-header">
          <span className="product-tour-mark"><CircleHelp size={17} aria-hidden="true" /></span>
          <span className="product-tour-progress">{label.toUpperCase()} · {progress}</span>
          <button className="product-tour-close" type="button" onClick={() => setOpen(false)} aria-label="Omitir guía"><X size={17} /></button>
        </header>
        <h2 id="product-tour-title">{current.title}</h2>
        <p>{current.description}</p>
        {current.action && !current.completed && <div className="product-tour-action-hint">{current.action}</div>}
        <div className="product-tour-progress-track" aria-label={`Paso ${index + 1} de ${steps.length}`}>
          {steps.map((step, stepIndex) => <i key={step.id} className={stepIndex < index || (stepIndex === index && step.completed) ? 'is-done' : stepIndex === index ? 'is-active' : ''} />)}
        </div>
        <footer className="product-tour-actions">
          <button className="product-tour-skip" type="button" onClick={() => setOpen(false)}>Omitir</button>
          {index > 0 && <button className="product-tour-previous" type="button" onClick={() => setIndex((value) => Math.max(0, value - 1))}><ArrowLeft size={14} /> Anterior</button>}
          {index < steps.length - 1 ? (
            <>
              <button className="product-tour-finish" type="button" onClick={() => setOpen(false)}>Finalizar</button>
              <button className="product-tour-next" type="button" disabled={!canAdvance} onClick={() => setIndex((value) => Math.min(steps.length - 1, value + 1))}>Siguiente <ArrowRight size={14} /></button>
            </>
          ) : (
            <button className="product-tour-next" type="button" onClick={() => setOpen(false)}>Finalizar</button>
          )}
        </footer>
      </section>
    </div>,
    document.body,
  );
}
