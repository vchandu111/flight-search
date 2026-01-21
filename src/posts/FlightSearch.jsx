import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, Plane, ArrowLeftRight, ArrowRight, Radio } from "lucide-react";
import AirportInput from "../components/AirportInput";
import PassengerSelector from "../components/PassengerSelector";
import DualMonthCalendar from "../components/DualMonthCalendar";
import dashboardImage from "../assets/dashboard.jpg";

export default function FlightSearch() {
  const navigate = useNavigate();
  const [tripType, setTripType] = useState("Round trip");
  const [showTripTypeDropdown, setShowTripTypeDropdown] = useState(false);
  
  const [passengers, setPassengers] = useState({
    adults: 1,
    children: 0,
    infantsInSeat: 0,
    infantsOnLap: 0
  });
  
  const [travelClass, setTravelClass] = useState("Economy");
  const [showClassDropdown, setShowClassDropdown] = useState(false);
  
  const [departure, setDeparture] = useState("");
  const [arrival, setArrival] = useState("");
  const [departureCode, setDepartureCode] = useState("");
  const [arrivalCode, setArrivalCode] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [arrivalDate, setArrivalDate] = useState("");
  const [dateError, setDateError] = useState("");
  const [includeNearbyDeparture, setIncludeNearbyDeparture] = useState(false);
  const [includeNearbyArrival, setIncludeNearbyArrival] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const calendarRef = useRef(null);

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return { day: "dd", month: "mm", year: "yyyy" };
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();
    return { day, month, year };
  };

  const departureFormatted = formatDate(departureDate);
  const arrivalFormatted = formatDate(arrivalDate);

  // Check if all required fields are filled
  const isFormValid = () => {
    const hasDeparture = departure && departureCode;
    const hasArrival = arrival && arrivalCode;
    const hasDepartureDate = departureDate;
    const hasReturnDate = tripType === "Round trip" ? arrivalDate : true; // Return date only required for round trip
    
    return hasDeparture && hasArrival && hasDepartureDate && hasReturnDate;
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown-container')) {
        setShowTripTypeDropdown(false);
        setShowClassDropdown(false);
      }
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        if (!event.target.closest('[data-date-field]')) {
          setShowCalendar(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleDepartureChange = ({ value, code }) => {
    setDeparture(value);
    setDepartureCode(code);
  };

  const handleArrivalChange = ({ value, code }) => {
    setArrival(value);
    setArrivalCode(code);
  };

  const handlePassengersChange = (newPassengers) => {
    setPassengers(newPassengers);
  };

  return (
    <div className="min-h-screen bg-white relative overflow-x-hidden">
      {/* Header */}
      <div className="text-center pt-8 pb-4 relative z-10">
        <h1 className="text-xl font-medium text-gray-700">
          Daily UI 068 - Flight Search
        </h1>
      </div>

      {/* Navigation Bar */}
      <nav className="bg-white px-8 py-4 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-8">
          {/* Logo */}
          <div className="text-2xl font-bold text-teal-600 tracking-tight font-sans">
            FLY
          </div>
          
          {/* Navigation Links */}
          <div className="flex items-center gap-6">
            <a href="#" className="text-gray-600 hover:text-teal-600 transition-colors text-sm">
              Packages
            </a>
            <a href="#" className="text-gray-600 hover:text-teal-600 transition-colors text-sm">
              Tours & Activites
            </a>
            <a href="#" className="text-teal-600 font-medium border-b-2 border-teal-600 pb-1 text-sm">
              Flights
            </a>
          </div>
        </div>
        
        {/* Login Link */}
        <a href="#" className="text-gray-600 hover:text-teal-600 transition-colors text-sm">
          Login
        </a>
      </nav>

      {/* Main Content */}
      <div className={`relative flex ${showCalendar ? 'items-start pt-12' : 'items-center'} justify-center px-8 py-12 z-10 min-h-[calc(100vh-200px)] ${showCalendar ? 'pb-96' : ''}`}>
        {/* Flight Search Form */}
        <div className="relative w-full max-w-2xl">
          <div className="relative rounded-2xl shadow-lg overflow-visible">
            {/* Background Image */}
            <div className="absolute inset-0 w-full h-full overflow-hidden rounded-2xl">
              <img 
                src={dashboardImage} 
                alt="Background" 
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Overlay */}
            <div className="absolute inset-0 bg-teal-600/50 backdrop-blur-sm overflow-hidden rounded-2xl"></div>
            
            {/* Form Content */}
            <div className="relative z-10 p-10 overflow-visible">
              {/* Headline */}
              <h2 className="text-5xl font-bold text-white mb-10 leading-tight">
              Find your next
              <br />
              <span className="text-white">Adventure</span>
            </h2>

            {/* Top Controls Row */}
            <div className="flex gap-3 mb-8 relative dropdown-container">
              {/* Trip Type Dropdown */}
              <div className="relative dropdown-container">
                <button 
                  onClick={() => {
                    setShowTripTypeDropdown(!showTripTypeDropdown);
                    setShowClassDropdown(false);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-lg text-teal-600 hover:bg-gray-50 transition-colors text-sm"
                >
                  {tripType === "Round trip" ? (
                    <ArrowLeftRight className="w-4 h-4" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                  <span>{tripType}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {showTripTypeDropdown && (
                  <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-lg z-[1000] min-w-[160px]">
                    <button
                      onClick={() => {
                        setTripType("Round trip");
                        setShowTripTypeDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-gray-50 flex items-center gap-2 text-sm text-teal-600"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                      Round trip
                    </button>
                    <button
                      onClick={() => {
                        setTripType("One way");
                        setShowTripTypeDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-gray-50 flex items-center gap-2 text-sm text-teal-600"
                    >
                      <ArrowRight className="w-4 h-4" />
                      One way
                    </button>
                  </div>
                )}
              </div>

              {/* Passengers Dropdown */}
              <PassengerSelector
                initialPassengers={passengers}
                onChange={handlePassengersChange}
                className="dropdown-container"
              />

              {/* Economy Dropdown */}
              <div className="relative dropdown-container">
                <button 
                  onClick={() => {
                    setShowClassDropdown(!showClassDropdown);
                    setShowTripTypeDropdown(false);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-lg text-teal-600 hover:bg-gray-50 transition-colors text-sm"
                >
                  <span>{travelClass}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {showClassDropdown && (
                  <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-lg z-[1000] min-w-[200px]">
                    {["Economy", "Premium Economy", "Business class", "First class"].map((classOption) => (
                      <button
                        key={classOption}
                        onClick={() => {
                          setTravelClass(classOption);
                          setShowClassDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm text-teal-600 first:rounded-t-lg last:rounded-b-lg"
                      >
                        {classOption}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Depart and Arrive Sections */}
            <div className="grid grid-cols-2 gap-6 mb-8 relative">
              {/* Depart Section */}
              <div>
                <label className="block text-sm text-white/80 mb-2 font-normal">
                  Depart
                </label>
                <div className="bg-white rounded-lg p-4 flex items-center gap-3 relative">
                  <Plane className="w-5 h-5 text-teal-600 rotate-[20deg] flex-shrink-0" />
                  <AirportInput
                    placeholder="Where from?"
                    value={departure}
                    code={departureCode}
                    onChange={handleDepartureChange}
                    className="flex-1"
                  />
                </div>
              </div>

              {/* Arrive Section */}
              <div>
                <label className="block text-sm text-white/80 mb-2 font-normal">
                  Arrive
                </label>
                <div className="bg-white rounded-lg p-4 flex items-center gap-3 relative">
                  <Plane className="w-5 h-5 text-teal-600 rotate-[80deg] flex-shrink-0" />
                  <AirportInput
                    placeholder="Where to?"
                    value={arrival}
                    code={arrivalCode}
                    onChange={handleArrivalChange}
                    className="flex-1"
                  />
                </div>
              </div>

              {/* Date Fields Container - Relative for calendar positioning */}
              <div className="col-span-2 relative">
                <div className="grid grid-cols-2 gap-6">
                  {/* Departure Date */}
                  <div className="relative">
                    <label className="block text-sm text-white/80 mb-2 font-normal">
                      Departure Date
                    </label>
                    <button
                      data-date-field
                      onClick={() => {
                        setShowCalendar(true);
                        setShowTripTypeDropdown(false);
                        setShowClassDropdown(false);
                      }}
                      className="w-full bg-white rounded-lg p-4 text-left cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <div className="text-gray-600">
                        {departureDate ? (
                          <div>
                            <div className="text-lg font-semibold text-gray-800">{departureFormatted.day}</div>
                            <div className="text-sm text-gray-600">{departureFormatted.month}, {departureFormatted.year}</div>
                          </div>
                        ) : (
                          <span className="text-gray-400">dd/mm/yyyy</span>
                        )}
                      </div>
                    </button>
                    <input
                      type="date"
                      value={departureDate}
                      onChange={(e) => {
                        setDepartureDate(e.target.value);
                        // If return date is before new departure date, clear it
                        if (arrivalDate && e.target.value && arrivalDate < e.target.value) {
                          setArrivalDate("");
                          setDateError("");
                        } else {
                          setDateError("");
                        }
                      }}
                      min={new Date().toISOString().split('T')[0]}
                      className="hidden"
                    />
                  </div>

                  {/* Return Date - only show if round trip */}
                  {tripType === "Round trip" && (
                    <div className="relative">
                      <label className="block text-sm text-white/80 mb-2 font-normal">
                        Return Date
                      </label>
                      <button
                        data-date-field
                        onClick={() => {
                          setShowCalendar(true);
                          setShowTripTypeDropdown(false);
                          setShowClassDropdown(false);
                        }}
                        className={`w-full bg-white rounded-lg p-4 text-left cursor-pointer hover:bg-gray-50 transition-colors ${dateError ? 'border-2 border-red-500' : ''}`}
                      >
                        <div className="text-gray-600">
                          {arrivalDate ? (
                            <div>
                              <div className="text-lg font-semibold text-gray-800">{arrivalFormatted.day}</div>
                              <div className="text-sm text-gray-600">{arrivalFormatted.month}, {arrivalFormatted.year}</div>
                            </div>
                          ) : (
                            <span className="text-gray-400">dd/mm/yyyy</span>
                          )}
                        </div>
                      </button>
                      <input
                        type="date"
                        value={arrivalDate}
                        onChange={(e) => {
                          const selectedDate = e.target.value;
                          if (departureDate && selectedDate && selectedDate < departureDate) {
                            setDateError("Return date cannot be before departure date");
                            setArrivalDate(selectedDate); // Still set it but show error
                          } else {
                            setDateError("");
                            setArrivalDate(selectedDate);
                          }
                        }}
                        min={departureDate || new Date().toISOString().split('T')[0]}
                        className="hidden"
                      />
                      {dateError && (
                        <p className="text-red-400 text-xs mt-1">{dateError}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Calendar Dropdown - Positioned relative to date fields container */}
                {showCalendar && (
                  <div 
                    ref={calendarRef}
                    className="absolute top-full left-0 right-0 mt-2 flex justify-center z-[1000]"
                    style={{ 
                      position: 'absolute',
                      zIndex: 1000
                    }}
                  >
                    <div className={`w-full ${tripType === "Round trip" ? 'max-w-[700px]' : 'max-w-[400px]'} bg-white rounded-lg shadow-xl p-4`}>
                      <DualMonthCalendar
                        checkInDate={departureDate}
                        checkOutDate={arrivalDate}
                        singleMonth={tripType === "One way"}
                        onCheckInSelect={(date) => {
                          setDepartureDate(date);
                          // If return date is before new departure date, clear it
                          if (arrivalDate && date && arrivalDate < date) {
                            setArrivalDate("");
                            setDateError("");
                          } else {
                            setDateError("");
                          }
                          // Close calendar for one-way trips after selecting date
                          if (tripType === "One way") {
                            setTimeout(() => {
                              setShowCalendar(false);
                            }, 100);
                          }
                        }}
                        onCheckOutSelect={(date) => {
                          if (departureDate && date && date < departureDate) {
                            setDateError("Return date cannot be before departure date");
                            setArrivalDate(date);
                          } else {
                            setDateError("");
                            setArrivalDate(date);
                          }
                        }}
                        minDate={new Date().toISOString().split('T')[0]}
                        onClose={() => setShowCalendar(false)}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Search Button */}
            <button 
              onClick={() => {
                if (!isFormValid()) return;
                const searchParams = {
                  departure, // Display name for UI
                  arrival, // Display name for UI
                  departureCode, // IATA code for API
                  arrivalCode, // IATA code for API
                  departureDate,
                  arrivalDate: tripType === "Round trip" ? arrivalDate : null,
                  tripType,
                  travelClass,
                  passengers
                };
                navigate("/flight-results", { state: searchParams });
              }}
              disabled={!isFormValid()}
              className={`w-full rounded-lg p-5 flex items-center justify-between transition-colors group ${
                isFormValid() 
                  ? 'bg-white hover:bg-gray-50 cursor-pointer' 
                  : 'bg-gray-300 cursor-not-allowed opacity-60'
              }`}
            >
              <span className={`font-semibold text-lg ${
                isFormValid() ? 'text-teal-600' : 'text-gray-500'
              }`}>Search</span>
              <div className="relative flex items-center">
                {/* Motion lines */}
                {isFormValid() && (
                  <div className="absolute right-10 flex gap-1.5">
                    <div className="w-1 h-1 bg-teal-400 rounded-full"></div>
                    <div className="w-1 h-1 bg-teal-400 rounded-full"></div>
                    <div className="w-1 h-1 bg-teal-400 rounded-full"></div>
                  </div>
                )}
                <Plane className={`w-6 h-6 transform rotate-[45deg] fill-current relative z-10 transition-transform ${
                  isFormValid() 
                    ? 'text-teal-600 group-hover:translate-x-2' 
                    : 'text-gray-500'
                }`} />
              </div>
            </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
