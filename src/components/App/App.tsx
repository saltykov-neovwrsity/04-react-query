import { useCallback, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import ReactPaginateModule from 'react-paginate';
import { Toaster } from 'react-hot-toast';
import SearchBar from '../SearchBar/SearchBar';
import MovieGrid from '../MovieGrid/MovieGrid';
import Loader from '../Loader/Loader';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import MovieModal from '../MovieModal/MovieModal';
import { fetchMovies } from '../../services/movieService';
import type { Movie } from '../../types/movie';
import css from './App.module.css';

// The CommonJS package exposes a nested default export in Vite 8.
const ReactPaginate =
  'default' in ReactPaginateModule
    ? (ReactPaginateModule.default as typeof ReactPaginateModule)
    : ReactPaginateModule;

export default function App() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const { data, isFetching, isError, isSuccess, refetch } = useQuery({
    queryKey: ['movies', query, page],
    queryFn: ({ signal }) => fetchMovies({ query, page, signal }),
    enabled: query.length > 0,
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1] === query ? previousData : undefined,
  });

  const movies = data?.results ?? [];
  // TMDB accepts page numbers from 1 to 500, even for larger result sets.
  const totalPages = Math.min(data?.total_pages ?? 0, 500);

  const handleSearch = (nextQuery: string) => {
    setSelectedMovie(null);
    setQuery(nextQuery);
    setPage(1);

    if (nextQuery === query && page === 1) {
      void refetch();
    }
  };

  const handleSelectMovie = (movie: Movie) => {
    setSelectedMovie(movie);
  };

  const handleCloseModal = useCallback(() => {
    setSelectedMovie(null);
  }, []);

  return (
    <div className={css.app}>
      <SearchBar onSubmit={handleSearch} />
      <Toaster position="top-right" />
      <main className={css.content} aria-busy={isFetching}>
        {isFetching && movies.length === 0 && <Loader />}
        {isError && (
          <>
            <ErrorMessage />
            <button
              className={css.retryButton}
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              Try again
            </button>
          </>
        )}
        {isSuccess && movies.length === 0 && (
          <p className={css.message} role="status">
            No movies found for your request.
          </p>
        )}
        {!isError && movies.length > 0 && (
          <>
            {totalPages > 1 && (
              <nav aria-label="Movie results pages">
                <ReactPaginate
                  pageCount={totalPages}
                  pageRangeDisplayed={5}
                  marginPagesDisplayed={1}
                  onPageChange={({ selected }: { selected: number }) =>
                    setPage(selected + 1)
                  }
                  forcePage={page - 1}
                  containerClassName={css.pagination}
                  activeClassName={css.active}
                  disabledClassName={css.disabled}
                  nextLabel="→"
                  previousLabel="←"
                  nextAriaLabel="Next page"
                  previousAriaLabel="Previous page"
                  disableInitialCallback
                />
              </nav>
            )}
            <MovieGrid movies={movies} onSelect={handleSelectMovie} />
          </>
        )}
      </main>
      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={handleCloseModal} />
      )}
    </div>
  );
}
