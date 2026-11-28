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
  const response = await axios.get<MoviesHttpResponse>('/api/movies', {
    params: {
      query,
      page,
    },
    signal,
    timeout: 10_000,
  });

  return response.data;
};
