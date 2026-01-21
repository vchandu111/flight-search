import { Plane, Bus } from 'lucide-react';
import { useAirportAutocomplete, groupSuggestions, formatAirportName, extractIATACode } from '../hooks/useAirportAutocomplete';

/**
 * Reusable Airport Input Component with Autocomplete
 * @param {object} props
 * @param {string} props.placeholder - Input placeholder text
 * @param {string} props.value - Current airport value
 * @param {string} props.code - Current airport IATA code
 * @param {function} props.onChange - Callback when airport changes (receives { value, code })
 * @param {string} props.className - Additional CSS classes
 */
export default function AirportInput({ 
  placeholder = 'Select airport',
  value: initialValue = '',
  code: initialCode = '',
  onChange,
  className = ''
}) {
  const {
    value,
    code,
    suggestions,
    showSuggestions,
    inputRef,
    suggestionsRef,
    handleChange,
    handleFocus,
    selectSuggestion
  } = useAirportAutocomplete(initialValue, initialCode);

  const handleSelect = (suggestion) => {
    selectSuggestion(suggestion);
    if (onChange) {
      const iataCode = extractIATACode(suggestion);
      let name;
      if (suggestion.type === 'city') {
        name = `${suggestion.name} (any)`;
      } else {
        name = formatAirportName(suggestion);
      }
      if (iataCode && !name.includes(`(${iataCode})`)) {
        name = `${name.replace(/\s*\(.*?\)\s*$/, '')} (${iataCode})`;
      }
      onChange({ value: name, code: iataCode || '' });
    }
  };

  const getSuggestionIcon = (suggestion) => {
    if (suggestion.type === 'bus_station' || suggestion.type === 'train_station') {
      return <Bus className="w-4 h-4 text-gray-500" />;
    }
    return <Plane className="w-4 h-4 text-[#5a8fa9]" />;
  };

  return (
    <div className={`relative autocomplete-container ${className}`}>
      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        onFocus={handleFocus}
        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#5a8fa9]"
        autoComplete="off"
      />
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl z-[100] max-h-96 overflow-y-auto border border-gray-100"
        >
          <div className="py-2">
            {(() => {
              const { grouped, individual } = groupSuggestions(suggestions);
              const result = [];
              
              // Add grouped suggestions
              Object.entries(grouped).forEach(([cityKey, group]) => {
                if (group.airports.length > 1) {
                  result.push(
                    <div key={`group-${cityKey}`} className="border-b border-gray-100">
                      <button
                        type="button"
                        onClick={() => handleSelect({ name: group.city, iata_code: null, type: 'city', city_code: group.city_code })}
                        className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-4 h-4 border border-gray-300 rounded"></div>
                          <Plane className="w-4 h-4 text-[#5a8fa9]" />
                          <div className="flex-1">
                            <div className="font-medium text-gray-800">
                              {group.city}{group.country_code && `, ${group.country_code}`} ({group.airports[0]?.iata_code || group.city_code}) All Airports
                            </div>
                          </div>
                        </div>
                      </button>
                      <div className="ml-11 mb-2 space-y-1">
                        {group.airports.map((airport, idx) => (
                          <button
                            key={`airport-${airport.iata_code}-${idx}`}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelect(airport);
                            }}
                            className="w-full text-left px-3 py-2 hover:bg-blue-50 rounded transition-colors flex items-center gap-2 group"
                          >
                            {getSuggestionIcon(airport)}
                            <span className="text-sm text-gray-700 group-hover:text-gray-900">
                              ({airport.iata_code}) {airport.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                } else if (group.airports.length === 1) {
                  const airport = group.airports[0];
                  result.push(
                    <button
                      key={`airport-${airport.iata_code}`}
                      type="button"
                      onClick={() => handleSelect(airport)}
                      className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors border-b border-gray-100 flex items-center gap-3"
                    >
                      <div className="w-4 h-4 border border-gray-300 rounded"></div>
                      {getSuggestionIcon(airport)}
                      <div className="flex-1">
                        <div className="font-medium text-gray-800">
                          ({airport.iata_code}) {airport.name}
                        </div>
                        {airport.city && (
                          <div className="text-xs text-gray-500 mt-0.5">{airport.city}</div>
                        )}
                      </div>
                    </button>
                  );
                }
              });
              
              // Add individual suggestions
              individual.forEach((suggestion, idx) => {
                if (suggestion.type === 'city') {
                  result.push(
                    <button
                      key={`city-${idx}`}
                      type="button"
                      onClick={() => handleSelect(suggestion)}
                      className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors border-b border-gray-100 flex items-center gap-3"
                    >
                      <div className="w-4 h-4 border border-gray-300 rounded"></div>
                      <Plane className="w-4 h-4 text-[#5a8fa9]" />
                      <div className="flex-1">
                        <div className="font-medium text-gray-800">
                          {suggestion.name} (any)
                        </div>
                        {suggestion.country_code && (
                          <div className="text-xs text-gray-500 mt-0.5">{suggestion.country_code}</div>
                        )}
                      </div>
                    </button>
                  );
                } else {
                  result.push(
                    <button
                      key={`individual-${idx}`}
                      type="button"
                      onClick={() => handleSelect(suggestion)}
                      className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-b-0 flex items-center gap-3"
                    >
                      <div className="w-4 h-4 border border-gray-300 rounded"></div>
                      {getSuggestionIcon(suggestion)}
                      <div className="flex-1">
                        <div className="font-medium text-gray-800">{formatAirportName(suggestion)}</div>
                        {suggestion.city && (
                          <div className="text-xs text-gray-500 mt-0.5">{suggestion.city}</div>
                        )}
                      </div>
                    </button>
                  );
                }
              });
              
              return result.length > 0 ? result : (
                <div className="px-4 py-3 text-sm text-gray-500 text-center">
                  No results found
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
