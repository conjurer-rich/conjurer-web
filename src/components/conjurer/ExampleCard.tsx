import React, { useEffect, useId, useState } from 'react';

export interface ExampleStep {
  title: string;
  text: string;
}

export interface ExampleCardProps {
  /** A 4:3 photograph. Alt text describes what is visible in one short phrase. */
  image: { src: string; alt: string };
  kind: 'Software' | 'Embedded';
  title: string;
  /** The situation, in one or two sentences. */
  intro: string;
  /** Exactly three steps. */
  steps: ExampleStep[];
  /** Where the full example lives. */
  detailHref?: string;
  /** Where “Discuss a similar challenge” goes. */
  discussHref?: string;
  /** Defaults to “Illustrative example”. Change only for an approved customer case. */
  label?: string;
}

export function ExampleCard({ image, kind, title, intro, steps, detailHref, discussHref, label = 'Illustrative example' }: ExampleCardProps): React.ReactElement {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <article className="cj-example" data-ready={ready ? 'true' : 'false'}>
      <img src={image.src} alt={image.alt} />
      <p className="cj-eyebrow cj-eyebrow--plain">
        {label} · {kind}
      </p>
      <h3 className="cj-example__title">{title}</h3>
      <p className="cj-example__intro">{intro}</p>
      <button className="cj-example__toggle" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span>{open ? 'Hide the steps' : 'Show the steps'}</span>
        <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <div className="cj-example__body" id={id} data-open={open ? 'true' : 'false'}>
        <ol className="cj-example__steps">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span className="cj-example__num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <strong>{s.title}</strong>
                <span className="cj-example__text">{s.text}</span>
              </div>
            </li>
          ))}
        </ol>
        <div className="cj-example__links">
          {detailHref ? (
            <a className="cj-link" href={detailHref}>
              Read the {kind.toLowerCase()} example in detail
            </a>
          ) : null}
          {discussHref ? (
            <a className="cj-link" href={discussHref}>
              Discuss a similar challenge
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export interface ExamplePairProps {
  /** Both are required: software and embedded examples are never shown alone. */
  software: Omit<ExampleCardProps, 'kind'>;
  embedded: Omit<ExampleCardProps, 'kind'>;
}

export function ExamplePair({ software, embedded }: ExamplePairProps): React.ReactElement {
  return (
    <div className="cj-example-pair">
      <ExampleCard {...software} kind="Software" />
      <ExampleCard {...embedded} kind="Embedded" />
    </div>
  );
}
