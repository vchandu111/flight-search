import { useState, useEffect } from 'react';

/**
 * Custom hook for managing passenger counts
 * @param {object} initialPassengers - Initial passenger counts
 * @returns {object} Passenger state and handlers
 */
export const usePassengers = (initialPassengers = { adults: 1, children: 0, infantsInSeat: 0, infantsOnLap: 0 }) => {
  const [passengers, setPassengers] = useState(initialPassengers);

  // Update passengers when initialPassengers changes
  useEffect(() => {
    setPassengers(initialPassengers);
  }, [initialPassengers]);

  const updatePassenger = (type, delta) => {
    setPassengers(prev => {
      const newValue = Math.max(0, prev[type] + delta);
      // At least one adult required
      if (type === 'adults' && newValue === 0 && prev.children === 0 && prev.infantsInSeat === 0 && prev.infantsOnLap === 0) {
        return prev;
      }
      return { ...prev, [type]: newValue };
    });
  };

  const totalPassengers = passengers.adults + passengers.children + passengers.infantsInSeat + passengers.infantsOnLap;

  return {
    passengers,
    setPassengers,
    updatePassenger,
    totalPassengers
  };
};
