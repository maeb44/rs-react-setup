import { redirect, type LoaderFunctionArgs } from 'react-router';
const endpoint = 'https://rickandmortyapi.com/api/character';
type Character = {
  id: number;
  name: string;
  status: string;
  species: string;
  image: string;
  origin: { name: string };
  location: { name: string };
  episode: string[];
};
type Results = { info: { count: number; pages: number }; results: Character[] };

export function query(page: number, search: string) {
  const params = new URLSearchParams({ page: String(page) });
  if (search) params.set('search', search);
  return '?' + params.toString();
}

export async function listLoader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const path = '/' + url.pathname.slice(import.meta.env.BASE_URL.length);
  const search = url.searchParams.get('search')?.trim() ?? '';
  const raw = Number(url.searchParams.get('page'));
  const page = Number.isSafeInteger(raw) && raw > 0 ? raw : 1;
  if (url.search !== query(page, search)) throw redirect(path + query(page, search));
  const params = new URLSearchParams({ page: String(page), name: search });
  const response = await fetch(endpoint + '?' + params, { signal: request.signal });
  if (response.status === 404) {
    if (page > 1) throw redirect(path + query(1, search));
    return { page, search, info: { pages: 0, count: 0 }, results: [] };
  }
  if (!response.ok) throw response;
  const data: Results = await response.json();
  return { ...data, page, search };
}

export async function detailLoader({ params, request }: LoaderFunctionArgs): Promise<Character> {
  if (!/^[1-9]\d*$/u.test(params.id ?? '')) throw new Response(null, { status: 404 });
  const response = await fetch(endpoint + '/' + params.id, { signal: request.signal });
  if (!response.ok) throw response;
  return response.json();
}
