import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchCharacterById } from '../api/characters';
import type { Character } from '../api/types';

function statusDotClass(status: Character['status']) {
  if (status === 'Alive')
    return {
      background: 'var(--rm-alive)',
      boxShadow: '0 0 10px var(--rm-alive)',
    };
  if (status === 'Dead')
    return {
      background: 'var(--rm-dead)',
      boxShadow: '0 0 10px var(--rm-dead)',
    };
  return { background: 'var(--rm-unknown)' };
}

export function CharacterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const numericId = id ? Number.parseInt(id, 10) : NaN;
  const valid = Number.isFinite(numericId) && numericId > 0;

  const [retry, setRetry] = useState(0);
  const [character, setCharacter] = useState<Character | null>(null);
  const [pending, setPending] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!valid) return;

    const ac = new AbortController();
    setCharacter(null);
    setPending(true);
    setError(null);

    fetchCharacterById(numericId, ac.signal)
      .then((c) => {
        setCharacter(c);
        setPending(false);
      })
      .catch((e: unknown) => {
        if (
          e &&
          typeof e === 'object' &&
          'name' in e &&
          (e as { name: string }).name === 'AbortError'
        ) {
          return;
        }
        setError(e instanceof Error ? e : new Error(String(e)));
        setPending(false);
      });

    return () => ac.abort();
  }, [valid, numericId, retry]);

  if (!valid) {
    return (
      <div className="cd-state">
        <h2 className="cd-state-title">Некорректная ссылка</h2>
        <p className="cd-state-text">
          Вернитесь в каталог и выберите карточку.
        </p>
        <Link to="/" className="cd-back" style={{ marginTop: '1rem' }}>
          ← На главную
        </Link>
      </div>
    );
  }

  if (pending && !character) {
    return (
      <>
        <Link to="/" className="cd-back">
          ← Назад к списку
        </Link>
        <div className="cd-skeleton" aria-busy="true" />
      </>
    );
  }

  if (error || !character) {
    return (
      <div className="cd-state">
        <h2 className="cd-state-title">Не удалось загрузить</h2>
        <p className="cd-state-text">
          {error?.message ?? 'Персонаж не найден.'}
        </p>
        <button
          type="button"
          className="cd-back"
          style={{ marginTop: '1rem', border: 'none' }}
          onClick={() => setRetry((r) => r + 1)}
        >
          Повторить
        </button>
        <div style={{ marginTop: '0.75rem' }}>
          <Link to="/" className="cd-back">
            ← На главную
          </Link>
        </div>
      </div>
    );
  }

  const c = character;
  const dotStyle = statusDotClass(c.status);

  return (
    <>
      <Link to="/" className="cd-back">
        ← Назад к списку
      </Link>
      <article className="cd-card">
        <div className="cd-image-col">
          <img
            className="cd-image"
            src={c.image}
            alt=""
            decoding="async"
            referrerPolicy="no-referrer"
            width={600}
            height={600}
          />
        </div>
        <div>
          <h1 className="cd-name">{c.name}</h1>
          <div className="cd-status-line">
            <span className="cd-dot" style={dotStyle} aria-hidden />
            <span style={{ fontWeight: 600, color: 'var(--rm-text)' }}>
              {c.status}
            </span>
          </div>
          <dl className="cd-dl">
            <div className="cd-row">
              <dt className="cd-dt">Вид</dt>
              <dd className="cd-dd">{c.species}</dd>
            </div>
            <div className="cd-row">
              <dt className="cd-dt">Пол</dt>
              <dd className="cd-dd">{c.gender}</dd>
            </div>
            <div className="cd-row">
              <dt className="cd-dt">Происхождение</dt>
              <dd className="cd-dd">{c.origin.name}</dd>
            </div>
            <div className="cd-row">
              <dt className="cd-dt">Локация</dt>
              <dd className="cd-dd">{c.location.name}</dd>
            </div>
          </dl>
        </div>
      </article>
    </>
  );
}
