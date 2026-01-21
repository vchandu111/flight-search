import { useState, useRef, useEffect } from 'react';

const AIRLABS_API_KEY = import.meta.env.VITE_AIRLABS_API_KEY;

// Debounce function for API calls
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Fetch airport suggestions from AirLabs API
const fetchAirportSuggestions = async (query) => {
  if (!query || query.length < 2) {
    return [];
  }

  if (!AIRLABS_API_KEY) {
    console.warn('AirLabs API key not found');
    return [];
  }

  try {
    const response = await fetch(
      `https://airlabs.co/api/v9/suggest?q=${encodeURIComponent(query)}&api_key=${AIRLABS_API_KEY}`
    );
    
    const data = await response.json();
    
    if (data.error) {
      console.error('AirLabs API error:', data.error);
      return [];
    }
    
    if (data.response) {
      const responseData = data.response;
      const allSuggestions = [];
      
      if (responseData.cities && Array.isArray(responseData.cities)) {
        responseData.cities.forEach(city => {
          allSuggestions.push({
            ...city,
            type: 'city',
            city: city.name,
            country_code: city.country_code
          });
        });
      }
      
      if (responseData.airports && Array.isArray(responseData.airports)) {
        responseData.airports.forEach(airport => {
          allSuggestions.push({
            ...airport,
            type: 'airport',
            city: airport.city_code || airport.name,
            country_code: airport.country_code
          });
        });
      }
      
      return allSuggestions;
    } else if (Array.isArray(data)) {
      return data;
    } else {
      return [];
    }
  } catch (error) {
    console.error('Error fetching airport suggestions:', error);
    return [];
  }
};

// Format airport suggestion display name
export const formatAirportName = (suggestion) => {
  if (typeof suggestion === 'string') {
    return suggestion;
  }
  if (suggestion.name && suggestion.iata_code) {
    return `${suggestion.name} (${suggestion.iata_code})`;
  }
  if (suggestion.name) {
    return suggestion.name;
  }
  if (suggestion.iata_code) {
    return suggestion.iata_code;
  }
  return JSON.stringify(suggestion);
};

// Group suggestions by city/region
export const groupSuggestions = (suggestions) => {
  const grouped = {};
  const individual = [];
  const citiesMap = {};

  if (!Array.isArray(suggestions) || suggestions.length === 0) {
    return { grouped, individual };
  }

  suggestions.forEach((suggestion) => {
    if (suggestion.type === 'city') {
      const cityKey = suggestion.city_code || suggestion.name;
      if (cityKey) {
        citiesMap[cityKey] = {
          ...suggestion,
          city: suggestion.name,
          country_code: suggestion.country_code
        };
      }
    }
  });

  suggestions.forEach((suggestion) => {
    if (suggestion.type === 'airport') {
      const cityCode = suggestion.city_code;
      const cityName = citiesMap[cityCode]?.name || cityCode;
      const countryCode = suggestion.country_code || '';
      
      if (cityCode && suggestion.iata_code) {
        const cityKey = `${cityCode}_${countryCode}`;
        
        if (!grouped[cityKey]) {
          grouped[cityKey] = {
            city: cityName,
            city_code: cityCode,
            country_code: countryCode,
            airports: []
          };
        }
        
        grouped[cityKey].airports.push({
          ...suggestion,
          name: suggestion.name,
          iata_code: suggestion.iata_code,
          city: cityName,
          city_code: cityCode,
          country_code: countryCode,
          type: 'airport'
        });
      } else {
        individual.push({
          ...suggestion,
          name: suggestion.name || formatAirportName(suggestion),
          iata_code: suggestion.iata_code,
          type: 'airport'
        });
      }
    } else if (suggestion.type === 'city') {
      const cityKey = `${suggestion.city_code || suggestion.name}_${suggestion.country_code || ''}`;
      if (!grouped[cityKey]) {
        individual.push({
          ...suggestion,
          type: 'city'
        });
      }
    } else {
      individual.push(suggestion);
    }
  });

  return { grouped, individual };
};

// Extract IATA code from suggestion
export const extractIATACode = (suggestion) => {
  if (suggestion.type === 'city') {
    return suggestion.city_code || null;
  } else if (suggestion.type === 'airport') {
    return suggestion.iata_code || null;
  }
  return suggestion.iata_code || suggestion.city_code || suggestion.code || null;
};

/**
 * Custom hook for airport autocomplete functionality
 * @param {string} initialValue - Initial airport value
 * @param {string} initialCode - Initial airport IATA code
 * @returns {object} Airport autocomplete state and handlers
 */
export const useAirportAutocomplete = (initialValue = '', initialCode = '') => {
  const [value, setValue] = useState(initialValue);
  const [code, setCode] = useState(initialCode);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  // Debounced fetch function
  const debouncedFetch = useRef(
    debounce((query) => {
      fetchAirportSuggestions(query).then(setSuggestions);
    }, 300)
  ).current;

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.autocomplete-container')) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setValue(newValue);
    if (newValue.length >= 2) {
      setShowSuggestions(true);
      debouncedFetch(newValue);
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
    }
  };

  const handleFocus = () => {
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const selectSuggestion = (suggestion) => {
    let name;
    const iataCode = extractIATACode(suggestion);
    
    if (suggestion.type === 'city') {
      name = `${suggestion.name} (any)`;
    } else {
      name = formatAirportName(suggestion);
    }
    
    if (iataCode && !name.includes(`(${iataCode})`)) {
      name = `${name.replace(/\s*\(.*?\)\s*$/, '')} (${iataCode})`;
    }
    
    setValue(name);
    setCode(iataCode || '');
    setShowSuggestions(false);
    setSuggestions([]);
  };

  // Update value and code when initial values change
  useEffect(() => {
    setValue(initialValue);
    setCode(initialCode);
  }, [initialValue, initialCode]);

  return {
    value,
    code,
    suggestions,
    showSuggestions,
    inputRef,
    suggestionsRef,
    handleChange,
    handleFocus,
    selectSuggestion,
    setValue,
    setCode
  };
};
