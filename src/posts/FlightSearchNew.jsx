import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ChevronDown, Plane, Calendar, ArrowLeftRight, Search, 
  MapPin, Users, Building, Train, Settings, Building2,
  Flag, Wallet, User
} from "lucide-react";
import AirportInput from "../components/AirportInput";
import PassengerSelector from "../components/PassengerSelector";
import DualMonthCalendar from "../components/DualMonthCalendar";
import dashboardImage from "../assets/dashboard.jpg";
import travelIcon from "../assets/travel.jpg";
import lockIcon from "../assets/lock.png";
import discIcon from "../assets/disc.jpg";

export default function FlightSearchNew() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Flights");
  const [tripType, setTripType] = useState("Round Trip");
  const [travelClass, setTravelClass] = useState("Economy");
  const [showClassDropdown, setShowClassDropdown] = useState(false);
  const [showDestinationDropdown, setShowDestinationDropdown] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const calendarRef = useRef(null);
  
  const [passengers, setPassengers] = useState({
    adults: 1,
    children: 0,
    infantsInSeat: 0,
    infantsOnLap: 0
  });
  
  const [departure, setDeparture] = useState("New York, United States");
  const [arrival, setArrival] = useState("");
  const [departureCode, setDepartureCode] = useState("");
  const [arrivalCode, setArrivalCode] = useState("");
  
  // Initialize dates - set check-in to today, check-out to 3 days later
  const getToday = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };
  
  const getDefaultCheckOut = () => {
    const today = new Date();
    const checkOut = new Date(today);
    checkOut.setDate(checkOut.getDate() + 3);
    return checkOut.toISOString().split('T')[0];
  };
  
  const [checkInDate, setCheckInDate] = useState(() => getToday());
  const [checkOutDate, setCheckOutDate] = useState(() => getDefaultCheckOut());
  const [nights, setNights] = useState(3);

  // Calculate nights when dates change
  useEffect(() => {
    if (checkInDate && checkOutDate) {
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);
      const diffTime = Math.abs(checkOut - checkIn);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setNights(diffDays);
    }
  }, [checkInDate, checkOutDate]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown-container')) {
        setShowClassDropdown(false);
        setShowDestinationDropdown(false);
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

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'short' });
    const dayOfWeek = date.toLocaleString('default', { weekday: 'short' });
    return { day, month, dayOfWeek };
  };

  const checkInFormatted = formatDate(checkInDate);
  const checkOutFormatted = formatDate(checkOutDate);

  // Destination suggestions
  const destinationSuggestions = [
    { name: "Vancouver, Canada", description: "For sights like Stanley Park", icon: "🏛️" },
    { name: "Bangkok, Thailand", description: "For its bustling nightlife", icon: "🏯" },
    { name: "London, United Kingdom", description: "For sights like CN Tower", icon: "🗼" },
    { name: "New York, NY", description: "For its top-notch dining", icon: "🏙️" },
  ];

  const totalPassengers = passengers.adults + passengers.children + passengers.infantsInSeat + passengers.infantsOnLap;

  const handleSearch = () => {
    const searchParams = {
      departure,
      arrival,
      departureCode,
      arrivalCode,
      departureDate: checkInDate,
      arrivalDate: tripType === "Round Trip" ? checkOutDate : null,
      tripType: tripType === "Round Trip" ? "Round trip" : tripType === "One Way" ? "One way" : "Multi-city",
      travelClass,
      passengers
    };
    navigate("/flight-results", { state: searchParams });
  };

  return (
    <div className="min-h-screen relative w-full" style={{ margin: 0, padding: 0, overflowX: 'hidden' }}>
      {/* Header */}
      <header className="relative z-20 bg-white/90 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="text-xl sm:text-2xl font-bold text-teal-600 tracking-tight">
              Trego
            </div>
            
            {/* Navigation Links - Hidden on mobile */}
            <div className="hidden md:flex items-center gap-6 lg:gap-8">
              <a href="#" className="text-gray-700 hover:text-teal-600 transition-colors text-sm font-medium">
                Discover
              </a>
              <a href="#" className="text-gray-700 hover:text-teal-600 transition-colors text-sm font-medium">
                Experience
              </a>
              <a href="#" className="text-gray-700 hover:text-teal-600 transition-colors text-sm font-medium">
                Destination
              </a>
              <a href="#" className="text-gray-700 hover:text-teal-600 transition-colors text-sm font-medium">
                Information
              </a>
            </div>
            
            {/* User/Currency Info - Simplified on mobile */}
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="hidden sm:flex items-center gap-2">
                <Flag className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                <span className="text-xs sm:text-sm text-gray-700 font-medium">USD</span>
              </div>
              <div className="hidden lg:flex items-center gap-2">
                <Wallet className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                <span className="text-xs sm:text-sm text-gray-700 font-medium">0</span>
              </div>
              <a href="#" className="hidden lg:block text-xs sm:text-sm text-gray-700 hover:text-teal-600 transition-colors font-medium">
                My Booking
              </a>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gray-300 flex items-center justify-center">
                <User className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Background Image Container - Full width, limited height */}
      <div className="relative w-full" style={{ margin: 0, padding: 0, overflow: 'hidden' }}>
        {/* Background Image with Blur */}
        <div 
          className="absolute z-0"
          style={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: '100%',
            margin: 0,
            padding: 0,
            overflow: 'hidden'
          }}
        >
          <img 
            src={dashboardImage} 
            alt="Airplane wing" 
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%) scale(0.75)',
              transformOrigin: 'center center',
              objectPosition: 'center center',
              width: '100vw',
              height: '100%',
              minHeight: '100%',
              objectFit: 'cover',
              margin: 0,
              padding: 0,
              display: 'block',
              minWidth: '100%'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-white/10 to-white/30 backdrop-blur-sm"></div>
        </div>

        {/* Hero Section */}
        <div className="relative z-10 pt-8 sm:pt-12 lg:pt-16 pb-6 sm:pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-3 sm:mb-4 drop-shadow-lg">
            Search flights instantly
          </h1>
          <p className="text-base sm:text-lg text-gray-100 mb-8 sm:mb-12 drop-shadow-md px-4">
            Search great deals on flights and more with one easy search.
          </p>
        </div>
      </div>

      {/* Search Widget Card */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 sm:-mt-6 lg:-mt-8">
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl overflow-visible" style={{ isolation: 'isolate' }}>
          {/* Tab Navigation */}
          <div className="flex items-center border-b border-gray-200 bg-gray-50 overflow-x-auto">
            <button
              onClick={() => setActiveTab("Hotels")}
              className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 transition-colors whitespace-nowrap ${
                activeTab === "Hotels" 
                  ? "bg-gray-800 text-white" 
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Building className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs sm:text-sm font-medium">Hotels</span>
            </button>
            <button
              onClick={() => setActiveTab("Flights")}
              className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 transition-colors whitespace-nowrap ${
                activeTab === "Flights" 
                  ? "bg-gray-800 text-white" 
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Plane className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs sm:text-sm font-medium">Flights</span>
            </button>
            <button
              onClick={() => setActiveTab("Trains")}
              className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 transition-colors whitespace-nowrap ${
                activeTab === "Trains" 
                  ? "bg-gray-800 text-white" 
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Train className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs sm:text-sm font-medium">Trains</span>
            </button>
            <button
              onClick={() => setActiveTab("Attractions")}
              className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 transition-colors whitespace-nowrap ${
                activeTab === "Attractions" 
                  ? "bg-gray-800 text-white" 
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs sm:text-sm font-medium">Attractions</span>
            </button>
            <button
              onClick={() => setActiveTab("Flight + Hotel")}
              className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 transition-colors whitespace-nowrap ${
                activeTab === "Flight + Hotel" 
                  ? "bg-gray-800 text-white" 
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs sm:text-sm font-medium hidden sm:inline">Flight + Hotel</span>
              <span className="text-xs sm:text-sm font-medium sm:hidden">F+H</span>
            </button>
          </div>

          {/* Search Form */}
          <div className="p-4 sm:p-6 relative" style={{ zIndex: 1 }}>
            {/* Trip Type and Class Selection */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4 sm:mb-6">
              <div className="flex items-center gap-3 sm:gap-6 flex-wrap">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="tripType"
                    value="One Way"
                    checked={tripType === "One Way"}
                    onChange={(e) => setTripType(e.target.value)}
                    className="w-4 h-4 text-teal-600 focus:ring-teal-500"
                  />
                  <span className="text-xs sm:text-sm text-gray-700">One Way</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="tripType"
                    value="Round Trip"
                    checked={tripType === "Round Trip"}
                    onChange={(e) => setTripType(e.target.value)}
                    className="w-4 h-4 text-teal-600 focus:ring-teal-500"
                  />
                  <span className="text-xs sm:text-sm text-gray-700">Round Trip</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="tripType"
                    value="Multi City"
                    checked={tripType === "Multi City"}
                    onChange={(e) => setTripType(e.target.value)}
                    className="w-4 h-4 text-teal-600 focus:ring-teal-500"
                  />
                  <span className="text-xs sm:text-sm text-gray-700">Multi City</span>
                </label>
              </div>
              
              {/* Economy Dropdown */}
              <div className="relative dropdown-container w-full sm:w-auto">
                <button
                  onClick={() => {
                    setShowClassDropdown(!showClassDropdown);
                    setShowDestinationDropdown(false);
                  }}
                  className="flex items-center justify-between w-full sm:w-auto gap-2 px-3 sm:px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <span className="text-xs sm:text-sm text-gray-700">{travelClass}</span>
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                </button>
                {showClassDropdown && (
                  <div className="absolute top-full right-0 sm:right-0 mt-1 bg-white rounded-lg shadow-xl z-[100] min-w-[200px] border border-gray-200">
                    {["Economy", "Premium Economy", "Business class", "First class"].map((classOption) => (
                      <button
                        key={classOption}
                        onClick={() => {
                          setTravelClass(classOption);
                          setShowClassDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm text-gray-700 first:rounded-t-lg last:rounded-b-lg"
                      >
                        {classOption}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Input Fields Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 mb-4 relative">
              {/* From Field */}
              <div className="lg:col-span-3 relative">
                <label className="block text-xs text-gray-500 mb-1">From</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 z-10" />
                  <div className="pl-10" onClick={() => {
                    setShowDestinationDropdown(false);
                    setShowCalendar(false);
                    setShowClassDropdown(false);
                  }}>
                    <AirportInput
                      placeholder="New York, United States"
                      value={departure}
                      code={departureCode}
                      onChange={handleDepartureChange}
                    />
                  </div>
                </div>
              </div>

              {/* Swap Icon */}
              <button
                onClick={() => {
                  const temp = departure;
                  const tempCode = departureCode;
                  setDeparture(arrival);
                  setDepartureCode(arrivalCode);
                  setArrival(temp);
                  setArrivalCode(tempCode);
                }}
                className="hidden lg:flex items-center justify-center lg:col-span-1 mt-6 p-2 hover:bg-gray-100 rounded-lg transition-colors self-start"
              >
                <ArrowLeftRight className="w-5 h-5 text-gray-500" />
              </button>

              {/* To Field */}
              <div className="lg:col-span-3 relative">
                <label className="block text-xs text-gray-500 mb-1">To</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 z-10" />
                  <div className="pl-10" onClick={() => {
                    setShowCalendar(false);
                    setShowClassDropdown(false);
                  }}>
                    <AirportInput
                      placeholder="Select destination"
                      value={arrival}
                      code={arrivalCode}
                      onChange={handleArrivalChange}
                    />
                  </div>
                </div>
              </div>

              {/* Date Fields Container */}
              <div className="lg:col-span-5 relative">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                  {/* Check-in Date */}
                  <div className="lg:col-span-2 relative">
                    <label className="block text-xs text-gray-500 mb-1">Check-in</label>
                    <button
                      data-date-field
                      onClick={() => {
                        setShowCalendar(true);
                        setShowDestinationDropdown(false);
                        setShowClassDropdown(false);
                      }}
                      className="w-full border border-gray-300 rounded-lg p-2 sm:p-3 text-center cursor-pointer hover:bg-gray-50 transition-colors relative z-10"
                    >
                      <div className="text-xl sm:text-2xl font-bold text-gray-800">{checkInFormatted.day}</div>
                      <div className="text-xs text-gray-600 mt-1">{checkInFormatted.month}, {checkInFormatted.dayOfWeek}</div>
                    </button>
                    <input
                      type="date"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="hidden"
                    />
                  </div>

                  {/* Duration Display */}
                  <div className="hidden lg:flex flex-col items-center justify-center lg:col-span-1 mt-6">
                    <span className="text-xs text-gray-500">{nights} nights</span>
                  </div>

                  {/* Check-out Date */}
                  <div className="lg:col-span-2 relative">
                    <label className="block text-xs text-gray-500 mb-1">Check-out</label>
                    <button
                      data-date-field
                      onClick={() => {
                        setShowCalendar(true);
                        setShowDestinationDropdown(false);
                        setShowClassDropdown(false);
                      }}
                      className="w-full border border-gray-300 rounded-lg p-2 sm:p-3 text-center cursor-pointer hover:bg-gray-50 transition-colors relative z-10"
                    >
                      <div className="text-xl sm:text-2xl font-bold text-gray-800">{checkOutFormatted.day}</div>
                      <div className="text-xs text-gray-600 mt-1">{checkOutFormatted.month}, {checkOutFormatted.dayOfWeek}</div>
                    </button>
                    <input
                      type="date"
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      min={checkInDate || new Date().toISOString().split('T')[0]}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Calendar Dropdown - Positioned below date fields, overlays bottom bar */}
                {showCalendar && (
                  <div 
                    ref={calendarRef}
                    className="absolute top-full left-0 right-0 lg:left-0 lg:right-auto lg:w-[700px] mt-2 flex justify-center"
                    style={{ 
                      zIndex: 1000,
                      position: 'absolute'
                    }}
                  >
                    <div className="w-full max-w-[700px]">
                      <DualMonthCalendar
                        checkInDate={checkInDate}
                        checkOutDate={checkOutDate}
                        onCheckInSelect={(date) => {
                          setCheckInDate(date);
                          if (checkOutDate && date >= checkOutDate) {
                            setCheckOutDate(null);
                          }
                        }}
                        onCheckOutSelect={(date) => {
                          setCheckOutDate(date);
                        }}
                        minDate={new Date().toISOString().split('T')[0]}
                        onClose={() => setShowCalendar(false)}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Travelers/Guest Field */}
              <div className="lg:col-span-2">
                <label className="block text-xs text-gray-500 mb-1">Travelers / Guest</label>
                <PassengerSelector
                  initialPassengers={passengers}
                  onChange={handlePassengersChange}
                />
              </div>

              {/* Search Button */}
              <div className="col-span-2 lg:col-span-1 flex justify-center lg:justify-end items-end">
                <button
                  onClick={handleSearch}
                  className="w-12 h-12 sm:w-14 sm:h-14 bg-teal-600 rounded-full flex items-center justify-center hover:bg-teal-700 transition-colors shadow-lg hover:shadow-xl"
                >
                  <Search className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Bottom Section Icons */}
      <div className="relative z-[5] mt-8 sm:mt-12 lg:mt-16 pb-8 sm:pb-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 py-8 sm:py-12">
            {/* Backed by travelers */}
            <div className="flex flex-col items-start gap-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
                <img src={travelIcon} alt="Travel" className="w-full h-full" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">Backed by travelers</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Book confidently thanks to reviews from travelers who have been there.
              </p>
            </div>

            {/* Stays for every style */}
            <div className="flex flex-col items-start gap-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
                <img src={lockIcon} alt="Lock" className="w-full h-full" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">Stays for every style</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Choose from more than two million hotels with filters to find your perfect fit.
              </p>
            </div>

            {/* Best rates around */}
            <div className="flex flex-col items-start gap-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
                <img src={discIcon} alt="Discount" className="w-full h-full" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">Best rates around</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Compare prices from 200+ booking sites to book with the best deal.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
