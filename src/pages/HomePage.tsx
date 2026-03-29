import { useEffect, useLayoutEffect, useState } from 'react';
import { fetchCharacters } from '../api/characters';
import type { CharactersResponse } from '../api/types';
import { CharacterCard } from '../components/CharacterCard';
import {
  StatusFilterSelect,
  type StatusFilter,
} from '../components/StatusFilterSelect';
import { useDebounce } from '../hooks/useDebounce';

function LoadingStrip() {
  return (
    <div className="hp-loading-strip" role="status" aria-live="polite">
      <span className="hp-sr-only">Загрузка…</span>
      <div className="hp-loading-strip-track" aria-hidden>
        <div className="hp-loading-strip-bar" />
      </div>
    </div>
  );
}

function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="hp-skeleton-grid" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="hp-skeleton-card" />
      ))}
    </div>
  );
}

export function HomePage() {
  const [nameInput, setNameInput] = useState('');
  const debouncedName = useDebounce(nameInput, 400);
  const [status, setStatus] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);

  const [data, setData] = useState<CharactersResponse | null>(null);
  const [pending, setPending] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useLayoutEffect(() => {
    setPage(1);
  }, [debouncedName, status]);

  useEffect(() => {
    let active = true;
    const ac = new AbortController();
    setPending(true);
    setError(null);

    fetchCharacters(
      {
        page,
        name: debouncedName,
        status: status === 'all' ? undefined : status,
      },
      ac.signal
    )
      .then((res) => {
        if (!active) return;
        setData(res);
        setPending(false);
      })
      .catch((e: unknown) => {
        if (!active) return;
        const aborted =
          (typeof DOMException !== 'undefined' &&
            e instanceof DOMException &&
            e.name === 'AbortError') ||
          (e instanceof Error && e.name === 'AbortError');
        if (aborted) return;
        setError(e instanceof Error ? e : new Error(String(e)));
        setPending(false);
      });

    return () => {
      active = false;
      ac.abort();
    };
  }, [page, debouncedName, status, retry]);

  const results = data?.results ?? [];
  const info = data?.info;
  const hasNext = Boolean(info?.next);
  const hasPrev = Boolean(info?.prev);

  const isInitialLoad = pending && data === null;
  const isEmptyResult = !pending && results.length === 0;
  const isRefetchingEmpty = pending && data !== null && results.length === 0;

  const toolbar = (
    <div className="hp-toolbar">
      <div className="hp-field">
        <label className="hp-label" htmlFor="search">
          Поиск по имени
        </label>
        <input
          id="search"
          className="hp-search"
          type="search"
          placeholder="Поиск..."
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          autoComplete="off"
        />
      </div>
      <div className="hp-field">
        <label className="hp-label" htmlFor="status">
          Статус
        </label>
        <StatusFilterSelect id="status" value={status} onChange={setStatus} />
      </div>
    </div>
  );

  return (
    <>
      {toolbar}

      {error != null ? (
        <div className="hp-state hp-state--error" role="alert">
          <h2 className="hp-state-title">Ошибка загрузки</h2>
          <p className="hp-state-text">{error.message}</p>
          <button
            type="button"
            className="hp-page-btn"
            style={{ marginTop: '1.25rem' }}
            onClick={() => setRetry((r) => r + 1)}
          >
            Повторить
          </button>
        </div>
      ) : isInitialLoad ? (
        <>
          <LoadingStrip />
          <SkeletonGrid />
        </>
      ) : (
        <>
          {pending && <LoadingStrip />}

          {isRefetchingEmpty ? (
            <SkeletonGrid count={6} />
          ) : isEmptyResult ? (
            <div className="hp-state">
              <h2 className="hp-state-title">Никого не нашли</h2>
              <p className="hp-state-text">
                Попробуйте другой запрос или снимите фильтр по статусу.
              </p>
            </div>
          ) : (
            <>
              <div
                className={`hp-grid${pending ? ' hp-grid--loading' : ''}`}
                aria-busy={pending}
              >
                {results.map((c) => (
                  <CharacterCard key={c.id} character={c} />
                ))}
              </div>
              {info != null && info.pages > 1 && (
                <div className="hp-pagination">
                  <button
                    type="button"
                    className="hp-page-btn-icon"
                    disabled={!hasPrev || pending}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Предыдущая страница"
                  >
                    <svg
                      className="hp-page-arrow"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      aria-hidden
                    >
                      <path
                        fill="currentColor"
                        d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"
                      />
                    </svg>
                  </button>
                  <span className="hp-page-info">
                    {page} / {info.pages}
                  </span>
                  <button
                    type="button"
                    className="hp-page-btn-icon"
                    disabled={!hasNext || pending}
                    onClick={() => setPage((p) => p + 1)}
                    aria-label="Следующая страница"
                  >
                    <svg
                      className="hp-page-arrow"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      aria-hidden
                    >
                      <path
                        fill="currentColor"
                        d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"
                      />
                    </svg>
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
