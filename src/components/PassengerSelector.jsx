import { useState, useEffect } from 'react';
import { Users, ChevronDown, Plus, Minus } from 'lucide-react';
import { usePassengers } from '../hooks/usePassengers';

/**
 * Reusable Passenger Selector Component
 * @param {object} props
 * @param {object} props.initialPassengers - Initial passenger counts
 * @param {function} props.onChange - Callback when passengers change
 * @param {string} props.className - Additional CSS classes
 */
export default function PassengerSelector({ 
  initialPassengers = { adults: 1, children: 0, infantsInSeat: 0, infantsOnLap: 0 },
  onChange,
  className = ''
}) {
  const { passengers, updatePassenger, totalPassengers } = usePassengers(initialPassengers);
  const [showDropdown, setShowDropdown] = useState(false);

  // Notify parent when passengers change
  useEffect(() => {
    if (onChange) {
      onChange(passengers);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passengers]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.passenger-dropdown-container')) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className={`relative passenger-dropdown-container ${className}`}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-lg text-teal-600 hover:bg-gray-50 transition-colors text-sm"
      >
        <Users className="w-4 h-4" />
        <span>
          {totalPassengers} {totalPassengers === 1 ? 'Person' : 'Persons'}
        </span>
        <ChevronDown className="w-4 h-4" />
      </button>
      {showDropdown && (
        <div className="absolute top-full right-0 mt-1 bg-white rounded-lg shadow-xl z-[1000] min-w-[280px] p-4">
          <div className="space-y-4">
            {/* Adults */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-800">Adults</div>
                <div className="text-xs text-gray-500">Aged 12+</div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => updatePassenger('adults', -1)}
                  disabled={passengers.adults <= 1}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4 text-gray-600" />
                </button>
                <span className="w-8 text-center text-sm font-medium text-gray-800">{passengers.adults}</span>
                <button
                  onClick={() => updatePassenger('adults', 1)}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                >
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Children Aged 2-11 */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-800">Children Aged 2-11</div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => updatePassenger('children', -1)}
                  disabled={passengers.children <= 0}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4 text-gray-600" />
                </button>
                <span className="w-8 text-center text-sm font-medium text-gray-800">{passengers.children}</span>
                <button
                  onClick={() => updatePassenger('children', 1)}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                >
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Infants In seat */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-800">Infants In seat</div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => updatePassenger('infantsInSeat', -1)}
                  disabled={passengers.infantsInSeat <= 0}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4 text-gray-600" />
                </button>
                <span className="w-8 text-center text-sm font-medium text-gray-800">{passengers.infantsInSeat}</span>
                <button
                  onClick={() => updatePassenger('infantsInSeat', 1)}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                >
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Infants On lap */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-800">Infants On lap</div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => updatePassenger('infantsOnLap', -1)}
                  disabled={passengers.infantsOnLap <= 0}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4 text-gray-600" />
                </button>
                <span className="w-8 text-center text-sm font-medium text-gray-800">{passengers.infantsOnLap}</span>
                <button
                  onClick={() => updatePassenger('infantsOnLap', 1)}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                >
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200">
            <button
              onClick={() => setShowDropdown(false)}
              className="flex-1 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded"
            >
              Cancel
            </button>
            <button
              onClick={() => setShowDropdown(false)}
              className="flex-1 px-4 py-2 text-sm bg-[#5a8fa9] text-white rounded hover:bg-[#4a7f99]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
