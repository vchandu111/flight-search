import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, User, Plane, Check } from "lucide-react";
import flightImage from "../assets/flight.jpg";

export default function FlightDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const flightData = location.state?.flight || null;
  const searchParams = location.state?.searchParams || {};
  const passengers = searchParams.passengers || { adults: 1, children: 0, infantsInSeat: 0, infantsOnLap: 0 };
  
  // Calculate total number of passengers
  const totalPassengers = (passengers.adults || 0) + (passengers.children || 0) + (passengers.infantsInSeat || 0) + (passengers.infantsOnLap || 0);
  
  const AMADEUS_API_KEY = import.meta.env.VITE_AMADEUS_API_KEY;
  const AMADEUS_API_SECRET = import.meta.env.VITE_AMADEUS_API_SECRET;
  
  const [selectedSection, setSelectedSection] = useState(1);
  const [selectedSeats, setSelectedSeats] = useState({});
  const [seatmapData, setSeatmapData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [seatLimitMessage, setSeatLimitMessage] = useState("");

  // Get Amadeus OAuth token
  const getAmadeusToken = async () => {
    try {
      const response = await fetch('https://test.api.amadeus.com/v1/security/oauth2/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: AMADEUS_API_KEY,
          client_secret: AMADEUS_API_SECRET
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to get Amadeus token');
      }
      
      const data = await response.json();
      return data.access_token;
    } catch (error) {
      console.error('Error getting Amadeus token:', error);
      throw error;
    }
  };

  // Fetch seatmap data from Amadeus API
  const fetchSeatmap = async () => {
    if (!flightData?.amadeusOffer) {
      setError('Flight data not available');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = await getAmadeusToken();
      
      // Prepare the flight offer for seatmap API
      const seatmapRequest = {
        data: [flightData.amadeusOffer]
      };

      const response = await fetch('https://test.api.amadeus.com/v2/shopping/seatmaps', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(seatmapRequest)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.errors?.[0]?.detail || 'Failed to fetch seatmap');
      }

      const data = await response.json();
      setSeatmapData(data);
    } catch (err) {
      console.error('Error fetching seatmap:', err);
      setError(err.message || 'Failed to load seatmap. Showing mock data.');
      // Fallback to mock data for demonstration
      setSeatmapData(generateMockSeatmap());
    } finally {
      setLoading(false);
    }
  };

  // Generate mock seatmap data for demonstration - Business Class layout
  const generateMockSeatmap = () => {
    const sections = {
      1: { // Business Class
        rows: ['A', 'B', 'C', 'D', 'E', 'F'],
        seatsPerRow: 6, // 2-2-2 configuration
        class: 'Business Class'
      },
      2: { // Premium Economy
        rows: ['G', 'H', 'J', 'K'],
        seatsPerRow: 6,
        class: 'Premium Economy'
      },
      3: { // Economy
        rows: ['L', 'M', 'N', 'O', 'P', 'Q'],
        seatsPerRow: 6,
        class: 'Economy'
      }
    };

    const allSeats = {};
    
    Object.entries(sections).forEach(([sectionNum, section]) => {
      section.rows.forEach((row) => {
        for (let num = 1; num <= section.seatsPerRow; num++) {
          const seatId = `${row}${num}`;
          // Random availability - more seats available in business class
          const availabilityRate = sectionNum === '1' ? 0.7 : sectionNum === '2' ? 0.5 : 0.4;
          const isAvailable = Math.random() > (1 - availabilityRate);
          
          allSeats[seatId] = {
            id: seatId,
            section: parseInt(sectionNum),
            row: row,
            number: num,
            available: isAvailable,
            price: sectionNum === '1' ? (num <= 2 ? 50 : 0) : 0,
            currency: flightData?.currency || 'USD',
            class: section.class
          };
        }
      });
    });
    
    return { seats: allSeats, sections };
  };

  useEffect(() => {
    if (flightData) {
      fetchSeatmap();
    } else {
      setError('No flight data provided');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flightData]);

  const handleSeatClick = (seatId) => {
    if (!seatmapData?.seats) return;
    
    const seat = seatmapData.seats[seatId];
    if (!seat || !seat.available) return;

    setSelectedSeats(prev => {
      const newSeats = { ...prev };
      const currentCount = Object.keys(newSeats).length;
      
      // If seat is already selected, deselect it
      if (newSeats[seatId]) {
        delete newSeats[seatId];
        setSeatLimitMessage("");
        return newSeats;
      }
      
      // Check if we've reached the passenger limit
      if (currentCount >= totalPassengers) {
        setSeatLimitMessage(`You can only select ${totalPassengers} seat${totalPassengers > 1 ? 's' : ''} for ${totalPassengers} passenger${totalPassengers > 1 ? 's' : ''}.`);
        setTimeout(() => setSeatLimitMessage(""), 3000);
        return prev;
      }
      
      // Add the seat
      newSeats[seatId] = seat;
      setSeatLimitMessage("");
      return newSeats;
    });
  };

  const getSeatStatus = (seatId) => {
    if (!seatmapData?.seats) return 'booked';
    
    const seat = seatmapData.seats[seatId];
    if (!seat) return 'booked';
    if (!seat.available) return 'booked';
    if (selectedSeats[seatId]) return 'selected';
    return 'free';
  };

  const getSeatStyle = (seatId) => {
    const status = getSeatStatus(seatId);
    
    switch (status) {
      case 'selected':
        return 'bg-[#5a8fa9] text-white border-[#5a8fa9] cursor-pointer';
      case 'free':
        return 'bg-white text-gray-700 border-[#5a8fa9] hover:bg-[#5a8fa9]/10 cursor-pointer';
      case 'booked':
        return 'bg-gray-400 text-gray-500 border-gray-400 cursor-not-allowed opacity-60';
      default:
        return 'bg-gray-400 text-gray-500 border-gray-400';
    }
  };

  // Get seats for current section
  const getCurrentSectionSeats = () => {
    if (!seatmapData?.seats) return [];
    
    const sectionSeats = Object.values(seatmapData.seats).filter(seat => seat.section === selectedSection);
    
    // Group by row
    const rowsMap = {};
    sectionSeats.forEach(seat => {
      if (!rowsMap[seat.row]) {
        rowsMap[seat.row] = [];
      }
      rowsMap[seat.row].push(seat);
    });
    
    // Sort rows and seats within rows
    const sortedRows = Object.keys(rowsMap).sort();
    return sortedRows.map(row => rowsMap[row].sort((a, b) => a.number - b.number));
  };

  const currentSectionSeats = getCurrentSectionSeats();
  const sectionInfo = seatmapData?.sections?.[selectedSection] || { class: 'Business Class' };

  if (!flightData) {
    return (
      <div className="min-h-screen bg-[#84acbf] flex items-center justify-center">
        <div className="text-center bg-white rounded-lg p-8 shadow-lg">
          <p className="text-gray-600 mb-4">No flight data available</p>
          <button
            onClick={() => navigate('/flight-results', { state: location.state?.searchParams })}
            className="px-4 py-2 bg-[#5a8fa9] text-white rounded-lg hover:bg-[#4a7f99] transition-colors"
          >
            Back to Results
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#84acbf]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/flight-results', { state: searchParams })}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <h1 className="text-3xl font-bold text-gray-900">Select Your Seats</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-[#5a8fa9] flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Flight Information Card */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <Plane className="w-6 h-6 text-[#5a8fa9]" />
                <div>
                  <div className="text-sm font-semibold text-gray-800">
                    {flightData.from} → {flightData.to}
                  </div>
                  <div className="text-xs text-gray-600">
                    {flightData.departureDate} • {flightData.departure} - {flightData.arrival}
                  </div>
                </div>
              </div>
              <div className="h-12 w-px bg-gray-300"></div>
              <div>
                <div className="text-sm font-semibold text-gray-800">{flightData.airline}</div>
                <div className="text-xs text-gray-600">{flightData.duration}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-[#5a8fa9]">
                {flightData.currency === 'USD' ? '$' : flightData.currency === 'EUR' ? '€' : '£'}{flightData.price}
              </div>
              <div className="text-xs text-gray-600">per person</div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Sections Navigator */}
          <div className="lg:col-span-1 space-y-6">
            {/* Sections Navigator */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <label className="text-sm font-semibold text-gray-800 mb-4 block">Select Section</label>
              <div className="space-y-3">
                {[1, 2, 3].map((section) => {
                  const sectionData = seatmapData?.sections?.[section] || { class: section === 1 ? 'Business Class' : section === 2 ? 'Premium Economy' : 'Economy' };
                  return (
                    <button
                      key={section}
                      onClick={() => setSelectedSection(section)}
                      className={`w-full py-4 px-4 rounded-lg font-medium transition-all ${
                        selectedSection === section
                          ? 'bg-[#5a8fa9] text-white shadow-md'
                          : 'bg-gray-50 text-gray-700 border-2 border-gray-200 hover:border-[#5a8fa9]'
                      }`}
                    >
                      <div className="text-left">
                        <div className="font-semibold">Section {section}</div>
                        <div className={`text-xs mt-1 ${selectedSection === section ? 'text-white/80' : 'text-gray-500'}`}>
                          {sectionData.class}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Seats Summary */}
            {Object.keys(selectedSeats).length > 0 && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-sm font-semibold text-gray-800 mb-4">Selected Seats</h3>
                <div className="space-y-2">
                  {Object.entries(selectedSeats).map(([seatId, seat]) => (
                    <div key={seatId} className="flex items-center justify-between p-3 bg-[#5a8fa9]/10 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#5a8fa9]" />
                        <span className="text-sm font-medium text-gray-800">{seatId}</span>
                      </div>
                      {seat.price > 0 && (
                        <span className="text-sm font-semibold text-[#5a8fa9]">
                          +{seat.currency || '$'}{seat.price}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Selected:</span>
                    <span className="font-semibold text-gray-800">
                      {Object.keys(selectedSeats).length} / {totalPassengers}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Seat Map */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg p-8">
              {/* Seat Map Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Section {selectedSection}
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">{sectionInfo.class}</p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded border-2 border-[#5a8fa9] bg-white"></div>
                    <span className="text-sm text-gray-600">Available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded bg-[#5a8fa9] border-2 border-[#5a8fa9]"></div>
                    <span className="text-sm text-gray-600">Selected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded bg-gray-400 border-2 border-gray-400"></div>
                    <span className="text-sm text-gray-600">Occupied</span>
                  </div>
                </div>
              </div>

              {/* Seat Map */}
              {loading ? (
                <div className="flex justify-center items-center py-16">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#5a8fa9]"></div>
                </div>
              ) : error && !seatmapData ? (
                <div className="text-center py-16">
                  <p className="text-gray-600 mb-4">{error}</p>
                  <button
                    onClick={fetchSeatmap}
                    className="px-6 py-2 bg-[#5a8fa9] text-white rounded-lg hover:bg-[#4a7f99] transition-colors"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Airplane Cabin Visualization */}
                  <div className="relative">
                    {/* Cabin Header */}
                    <div className="text-center mb-4">
                      <div className="inline-block px-4 py-2 bg-gray-100 rounded-lg">
                        <span className="text-xs font-medium text-gray-600">CABIN</span>
                      </div>
                    </div>

                    {/* Seat Grid with Aisle */}
                    <div className="flex items-start gap-6">
                      {/* Left Side Seats */}
                      <div className="flex-1">
                        {currentSectionSeats.map((rowSeats, rowIndex) => {
                          const leftSeats = rowSeats.filter((_, idx) => idx < rowSeats.length / 2);
                          return (
                            <div key={rowIndex} className="flex items-center gap-3 mb-4">
                              <div className="w-8 text-center text-sm font-semibold text-gray-700">
                                {rowSeats[0]?.row}
                              </div>
                              <div className="flex gap-2 flex-1 justify-end">
                                {leftSeats.map((seat) => {
                                  const status = getSeatStatus(seat.id);
                                  return (
                                    <button
                                      key={seat.id}
                                      onClick={() => handleSeatClick(seat.id)}
                                      disabled={status === 'booked'}
                                      className={`
                                        w-14 h-14 rounded-lg border-2 font-semibold text-sm
                                        transition-all duration-200 flex items-center justify-center
                                        ${getSeatStyle(seat.id)}
                                        ${status === 'free' ? 'hover:scale-110 hover:shadow-md' : ''}
                                        ${status === 'selected' ? 'ring-2 ring-[#5a8fa9] ring-offset-2' : ''}
                                      `}
                                      title={seat.price > 0 ? `+${seat.currency || '$'}${seat.price}` : seat.id}
                                    >
                                      {seat.number}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Aisle */}
                      <div className="w-12 flex flex-col items-center justify-center">
                        <div className="w-full h-1 bg-gray-300 mb-2"></div>
                        <div className="text-xs text-gray-500 font-medium">AISLE</div>
                        <div className="w-full h-1 bg-gray-300 mt-2"></div>
                      </div>

                      {/* Right Side Seats */}
                      <div className="flex-1">
                        {currentSectionSeats.map((rowSeats, rowIndex) => {
                          const rightSeats = rowSeats.filter((_, idx) => idx >= rowSeats.length / 2);
                          return (
                            <div key={rowIndex} className="flex items-center gap-3 mb-4">
                              <div className="flex gap-2 flex-1">
                                {rightSeats.map((seat) => {
                                  const status = getSeatStatus(seat.id);
                                  return (
                                    <button
                                      key={seat.id}
                                      onClick={() => handleSeatClick(seat.id)}
                                      disabled={status === 'booked'}
                                      className={`
                                        w-14 h-14 rounded-lg border-2 font-semibold text-sm
                                        transition-all duration-200 flex items-center justify-center
                                        ${getSeatStyle(seat.id)}
                                        ${status === 'free' ? 'hover:scale-110 hover:shadow-md' : ''}
                                        ${status === 'selected' ? 'ring-2 ring-[#5a8fa9] ring-offset-2' : ''}
                                      `}
                                      title={seat.price > 0 ? `+${seat.currency || '$'}${seat.price}` : seat.id}
                                    >
                                      {seat.number}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Cabin Footer */}
                    <div className="text-center mt-6">
                      <div className="inline-block px-4 py-2 bg-gray-100 rounded-lg">
                        <span className="text-xs font-medium text-gray-600">FRONT OF PLANE</span>
                      </div>
                    </div>
                  </div>

                  {/* Seat Limit Message */}
                  {seatLimitMessage && (
                    <div className="p-4 bg-orange-50 border-l-4 border-orange-400 rounded-lg">
                      <p className="text-sm text-orange-800">{seatLimitMessage}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={() => navigate('/flight-results', { state: searchParams })}
                className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 hover:border-[#5a8fa9] transition-colors font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Results</span>
              </button>
              <button
                onClick={() => {
                  if (Object.keys(selectedSeats).length < totalPassengers) {
                    setSeatLimitMessage(`Please select ${totalPassengers} seat${totalPassengers > 1 ? 's' : ''} for ${totalPassengers} passenger${totalPassengers > 1 ? 's' : ''} before continuing.`);
                    setTimeout(() => setSeatLimitMessage(""), 3000);
                    return;
                  }
                  navigate('/checkout', { 
                    state: { 
                      flight: flightData,
                      selectedSeats: selectedSeats,
                      searchParams: searchParams
                    } 
                  });
                }}
                className="px-8 py-3 bg-[#5a8fa9] text-white rounded-lg hover:bg-[#4a7f99] transition-colors font-semibold shadow-lg hover:shadow-xl"
              >
                Continue to Checkout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
