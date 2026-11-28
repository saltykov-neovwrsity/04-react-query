import type { IncomingMessage, ServerResponse } from 'node:http';
import axios from 'axios';

export default async function movies(
  request: IncomingMessage,
  response: ServerResponse,
) {
  response.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    response.statusCode = 405;
    response.end(JSON.stringify({ message: 'Method not allowed.' }));
    return;
  }

  const { searchParams } = new URL(request.url ?? '/', 'http://localhost');
  const query = searchParams.get('query')?.trim();
  const page = Number(searchParams.get('page') ?? '1');

  if (!query || !Number.isInteger(page) || page < 1 || page > 500) {
    response.statusCode = 400;
    response.end(JSON.stringify({ message: 'Invalid search or page number.' }));
    return;
  }

  const token = process.env.TMDB_TOKEN;
  if (!token) {
    response.statusCode = 503;
    response.end(JSON.stringify({ message: 'Movie search is unavailable.' }));
    return;
  }

  try {
    const { data } = await axios.get<unknown>(
      'https://api.themoviedb.org/3/search/movie',
      {
        params: { query, page, include_adult: false, language: 'en-US' },
        headers: { Authorization: `Bearer ${token}` },
        timeout: 8_000,
        maxRedirects: 0,
      },
    );

    response.end(JSON.stringify(data));
  } catch {
    response.statusCode = 502;
    response.end(JSON.stringify({ message: 'Could not load movies.' }));
  }
}
