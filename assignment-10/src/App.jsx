import React, { useState } from "react";
import "./App.css";

function App() {
  const [search, setSearch] = useState("");
  const [movies, setMovies] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  const API_KEY = "6fd8aec4";
  const searchMovies = async (p = 1) => {
    if (!search.trim()) return;

    try {
      const res = await fetch(
        `https://www.omdbapi.com/?s=${search}&page=${p}&apikey=${API_KEY}`
      );
      const data = await res.json();

      if (data.Response === "True") {
        setMovies(data.Search);
        setError("");
        setPage(p);
      } else {
        setMovies([]);
        setError(data.Error);
      }
    } catch {
      setError("Something went wrong!");
    }
  };

  const addFavorite = (movie) => {
    if (!favorites.some(m => m.imdbID === movie.imdbID)) {
      setFavorites([...favorites, movie]);
    }
  };

  return (
    <div className="app">
      <h1>Movie Search App</h1>

      <div className="search">
        <input placeholder="Enter Movie Name"
          value={search}
          onChange={e => setSearch(e.target.value)} />
        <button onClick={() => searchMovies(1)}>Search</button>
      </div>

      {error && <p>{error}</p>}

      <div className="movies">
        {movies.map(movie => (
          <div className="movie" key={movie.imdbID}>
            <img
              src={movie.Poster !== "N/A" ? movie.Poster : ""}
              alt={movie.Title}
            />
            <h3>{movie.Title}</h3>
            <p>Year: {movie.Year}</p>
            <p>Type: {movie.Type}</p>
            <button onClick={() => addFavorite(movie)}>
              Add Favorite
            </button>
            <a
              href={`https://www.imdb.com/title/${movie.imdbID}/`}
              target="_blank"
              rel="noreferrer"
            >
              Movie Details
            </a>
          </div>
        ))}
      </div>

      <div className="pagination">
        <button disabled={page === 1}
          onClick={() => searchMovies(page - 1)}>
          Previous
        </button>
        <span> Page {page} </span>
        <button disabled={movies.length === 0}
          onClick={() => searchMovies(page + 1)}>
          Next
        </button>
      </div>

      <h2>My Favorites</h2>
      {favorites.map(movie => (
        <p key={movie.imdbID}>{movie.Title}</p>
      ))}
    </div>
  );
}

export default App;