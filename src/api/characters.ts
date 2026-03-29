import type { Character, CharactersResponse } from './types';

const BASE = 'https://rickandmortyapi.com/api';

export interface FetchCharactersParams {
  page?: number;
  name?: string;
  status?: string;
}

export async function fetchCharacters(
  params: FetchCharactersParams,
  signal?: AbortSignal
): Promise<CharactersResponse> {
  const searchParams = new URLSearchParams();
  if (params.page != null && params.page > 1) {
    searchParams.set('page', String(params.page));
  }
  if (params.name?.trim()) {
    searchParams.set('name', params.name.trim());
  }
  if (params.status && params.status !== 'all') {
    searchParams.set('status', params.status.toLowerCase());
  }

  const qs = searchParams.toString();
  const url = `${BASE}/character${qs ? `?${qs}` : ''}`;
  const res = await fetch(url, { signal });

  if (res.status === 404) {
    return {
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    };
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Ошибка ${res.status}`);
  }

  return res.json() as Promise<CharactersResponse>;
}

export async function fetchCharacterById(
  id: number,
  signal?: AbortSignal
): Promise<Character> {
  const res = await fetch(`${BASE}/character/${id}`, { signal });
  if (!res.ok) {
    throw new Error('Персонаж не найден');
  }
  return res.json() as Promise<Character>;
}
