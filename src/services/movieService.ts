import axios from 'axios';
import type { Movie } from '../types/movie';

interface MoviesHttpResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

interface FetchMoviesParams {
  query: string;
  page: number;
  signal?: AbortSignal;
}

export const fetchMovies = async ({
  query,
  page,
  signal,
}: FetchMoviesParams): Promise<MoviesHttpResponse> => {
  const token = import.meta.env.VITE_TMDB_TOKEN?.trim();
  const url = token
    ? 'https://api.themoviedb.org/3/search/movie'
    : '/api/movies';

  const response = await axios.get<MoviesHttpResponse>(url, {
    params: {
      query,
      page,
    },
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    signal,
    timeout: 10_000,
  });

  return response.data;
};
