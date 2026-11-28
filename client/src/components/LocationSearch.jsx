import React, { useState, useEffect, useRef } from 'react';
import { useDebounce } from '../hooks/useDebounce.js';
import { searchCities, reverseGeocode } from '../services/api.js';

export function LocationSearch({ onLocationSelect, initialLocationName = '' }) {
  const [searchTerm, setSearchTerm] = useState(initialLocationName);
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [geoError, setGeoError] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debouncedSearch = useDebounce(searchTerm, 350);
  const containerRef = useRef(null);
  const suppressSearchFor = useRef(null);

  useEffect(() => {
    let active = true;
    const query = debouncedSearch.trim();
    if (suppressSearchFor.current === query) {
      suppressSearchFor.current = null;
      setResults([]);
      setIsOpen(false);
      return undefined;
    }
    if (!query || query.length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    async function fetchResults() {
      setIsLoading(true);
      setGeoError(null);
      try {
        const data = await searchCities(debouncedSearch.trim());
        if (active) {
          setResults(data.results || []);
          setIsOpen(true);
          setActiveIndex(-1);
        }
      } catch (err) {
        if (active) {
          setGeoError('Unable to search cities. Check network.');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    fetchResults();
    return () => {
      active = false;
    };
  }, [debouncedSearch]);

  const handleSelect = (city) => {
    const displayName = `${city.name}${city.admin1 ? `, ${city.admin1}` : ''}, ${city.country}`;
    suppressSearchFor.current = displayName;
    setSearchTerm(displayName);
    setIsOpen(false);
    onLocationSelect({
      latitude: city.latitude,
      longitude: city.longitude,
      cityName: displayName,
    });
  };

  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setIsLoading(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setSearchTerm('Resolving your location…');
        try {
          const result = await reverseGeocode(latitude, longitude);
          const selectedLocation = {
            latitude: result.latitude ?? latitude,
            longitude: result.longitude ?? longitude,
            cityName: result.name || 'Your local area',
          };
          suppressSearchFor.current = selectedLocation.cityName;
          setSearchTerm(selectedLocation.cityName);
          onLocationSelect(selectedLocation);
        } catch {
          suppressSearchFor.current = 'Your local area';
          setSearchTerm('Your local area');
          onLocationSelect({ latitude, longitude, cityName: 'Your local area' });
        } finally {
          setIsLoading(false);
        }
      },
      (err) => {
        setIsLoading(false);
        setGeoError(`Location access denied or unavailable (${err.message}).`);
      },
      { timeout: 10000 }
    );
  };

  const handleKeyDown = (e) => {
    if (!isOpen || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(results[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <section className="location-search" ref={containerRef} aria-labelledby="location-heading">
      <h2 id="location-heading" className="sr-only">Location Selector</h2>
      <div className="location-search__controls">
        <div className="location-search__input-wrapper">
          <label htmlFor="city-input" className="form-label">
            Search your City or District
          </label>
          <input
            id="city-input"
            type="text"
            className="form-input"
            placeholder="e.g. New Delhi, London, Tokyo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-autocomplete="list"
            aria-controls="city-results-list"
            aria-expanded={isOpen}
            aria-describedby="city-hint"
          />
          <span id="city-hint" className="form-hint">
            Type at least 2 letters to view autocomplete recommendations.
          </span>

          {isOpen && results.length > 0 && (
            <ul
              id="city-results-list"
              className="location-search__dropdown"
              role="listbox"
              aria-label="City suggestions"
            >
              {results.map((city, idx) => (
                <li
                  key={`${city.latitude}-${city.longitude}-${idx}`}
                  role="option"
                  aria-selected={idx === activeIndex}
                  className={`location-search__option ${
                    idx === activeIndex ? 'location-search__option--active' : ''
                  }`}
                  onClick={() => handleSelect(city)}
                >
                  <strong>{city.name}</strong>
                  <span>{city.admin1 ? ` (${city.admin1})` : ''}, {city.country}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          className="btn btn--secondary location-search__geo-btn"
          onClick={handleGeolocation}
          disabled={isLoading}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
          Use My GPS
        </button>
      </div>

      <div aria-live="polite" className="location-search__status">
        {isLoading && <p className="status-text">Fetching location information...</p>}
        {geoError && <p className="error-text" role="alert">{geoError}</p>}
      </div>
    </section>
  );
}
export default LocationSearch;
