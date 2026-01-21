import { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { 
  Plane, Calendar, ArrowLeftRight, ChevronDown, ChevronUp,
  Bed, Car, Briefcase, Facebook, Linkedin, Twitter, Menu
} from "lucide-react";
import AirportInput from "../components/AirportInput";
import PassengerSelector from "../components/PassengerSelector";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function FlightResults() {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = location.state || {};
  
  const AMADEUS_API_KEY = import.meta.env.VITE_AMADEUS_API_KEY;
  const AMADEUS_API_SECRET = import.meta.env.VITE_AMADEUS_API_SECRET;
  
  // Initialize state from search params or defaults
  const [tripType, setTripType] = useState(searchParams.tripType === "Round trip" ? "Round-trip" : searchParams.tripType === "One way" ? "One-way" : "One-way");
  const [travelClass, setTravelClass] = useState(searchParams.travelClass || "Business class");
  const [departure, setDeparture] = useState(searchParams.departure || "");
  const [arrival, setArrival] = useState(searchParams.arrival || "");
  const [departureCode, setDepartureCode] = useState(searchParams.departureCode || "");
  const [arrivalCode, setArrivalCode] = useState(searchParams.arrivalCode || "");
  const [departureDate, setDepartureDate] = useState(searchParams.departureDate || "");
  const [arrivalDate, setArrivalDate] = useState(searchParams.arrivalDate || "");
  const [passengers, setPassengers] = useState(searchParams.passengers || { adults: 1, children: 0, infantsInSeat: 0, infantsOnLap: 0 });
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
  
  // Map travel class to Amadeus format
  const mapTravelClass = (classStr) => {
    const classMap = {
      "Economy": "ECONOMY",
      "Premium Economy": "PREMIUM_ECONOMY",
      "Business class": "BUSINESS",
      "First class": "FIRST"
    };
    return classMap[classStr] || "ECONOMY";
  };
  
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
  
  // Search flights using Amadeus API
  const searchFlights = async () => {
    // Use IATA codes directly from search params
    if (!departureCode || !arrivalCode || !departureDate) {
      console.warn('Missing required search parameters');
      if (!departureCode || !arrivalCode) {
        setError('Please select valid airports');
      }
      return;
    }
    
    const originCode = departureCode;
    const destinationCode = arrivalCode;
    
    setLoading(true);
    setError(null);
    
    try {
      // Get OAuth token
      const token = await getAmadeusToken();
      
      // Build query parameters
      const params = new URLSearchParams({
        originLocationCode: originCode,
        destinationLocationCode: destinationCode,
        departureDate: departureDate,
        adults: passengers.adults || 1,
        travelClass: mapTravelClass(travelClass),
        max: '25'
      });
      
      // Add return date for round trips
      if (tripType === "Round-trip" && arrivalDate) {
        params.append('returnDate', arrivalDate);
      }
      
      // Add children and infants if present
      if (passengers.children > 0) {
        params.append('children', passengers.children);
      }
      if (passengers.infantsInSeat > 0 || passengers.infantsOnLap > 0) {
        params.append('infants', (passengers.infantsInSeat || 0) + (passengers.infantsOnLap || 0));
      }
      
      // Call Amadeus Flight Offers Search API
      const response = await fetch(`https://test.api.amadeus.com/v2/shopping/flight-offers?${params.toString()}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.errors?.[0]?.detail || 'Failed to search flights');
      }
      
      const data = await response.json();
      
      // Map Amadeus response to our flight format
      const mappedFlights = data.data?.map((offer, index) => {
        const outboundItinerary = offer.itineraries[0];
        const returnItinerary = offer.itineraries[1];
        
        const firstSegment = outboundItinerary?.segments[0];
        const lastSegment = outboundItinerary?.segments[outboundItinerary?.segments.length - 1];
        const returnFirstSegment = returnItinerary?.segments[0];
        const returnLastSegment = returnItinerary?.segments[returnItinerary?.segments.length - 1];
        
        // Calculate outbound duration
        const duration = outboundItinerary?.duration || 'PT0H0M';
        const durationMatch = duration.match(/PT(\d+)H(\d+)M/);
        const hours = durationMatch ? parseInt(durationMatch[1]) : 0;
        const minutes = durationMatch ? parseInt(durationMatch[2]) : 0;
        const durationStr = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
        
        // Calculate return duration
        let returnDurationStr = null;
        if (returnItinerary) {
          const returnDuration = returnItinerary.duration || 'PT0H0M';
          const returnDurationMatch = returnDuration.match(/PT(\d+)H(\d+)M/);
          const returnHours = returnDurationMatch ? parseInt(returnDurationMatch[1]) : 0;
          const returnMinutes = returnDurationMatch ? parseInt(returnDurationMatch[2]) : 0;
          returnDurationStr = returnHours > 0 ? `${returnHours}h ${returnMinutes}m` : `${returnMinutes}m`;
        }
        
        // Count stops
        const stops = outboundItinerary?.segments.length - 1;
        const stopsStr = stops === 0 ? 'Non Stop' : stops === 1 ? '1 Stop' : `${stops} Stops`;
        
        const returnStops = returnItinerary ? returnItinerary.segments.length - 1 : 0;
        const returnStopsStr = returnStops === 0 ? 'Non Stop' : returnStops === 1 ? '1 Stop' : `${returnStops} Stops`;
        
        // Get airline info
        const carrierCode = firstSegment?.carrierCode || 'XX';
        // Map common airline codes to names
        const airlineNames = {
          'EK': 'Emirates', 'QR': 'Qatar Airways', 'SV': 'Saudi Airlines', 'FZ': 'Flydubai',
          'AI': 'Air India', 'BG': 'Biman Bangladesh Airlines', 'BA': 'British Airways',
          'AA': 'American Airlines', 'DL': 'Delta', 'UA': 'United Airlines', 'LH': 'Lufthansa',
          'AF': 'Air France', 'KL': 'KLM', 'TK': 'Turkish Airlines', 'SQ': 'Singapore Airlines',
          'EY': 'Etihad', 'HA': 'Hawaiian'
        };
        const airlineName = airlineNames[carrierCode] || carrierCode;
        
        // Get return airline info
        const returnCarrierCode = returnFirstSegment?.carrierCode || carrierCode;
        const returnAirlineName = airlineNames[returnCarrierCode] || returnCarrierCode;
        
        // Format price
        const price = parseFloat(offer.price?.total || 0);
        const currency = offer.price?.currency || 'USD';
        
        // Calculate separate prices for outbound and return (approximate - divide total by 2 for round trips)
        const outboundPrice = returnItinerary && price > 0 ? Math.round(price / 2) : (price > 0 ? Math.round(price) : 0);
        const returnPrice = returnItinerary && price > 0 ? Math.round(price / 2) : 0;
        
        // Format times
        const formatTime = (dateTimeStr) => {
          if (!dateTimeStr) return '';
          const date = new Date(dateTimeStr);
          return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
        };
        
        // Format date
        const formatDate = (dateTimeStr) => {
          if (!dateTimeStr) return '';
          const date = new Date(dateTimeStr);
          const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
          return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
        };
        
        return {
          id: offer.id || `${carrierCode}-${firstSegment?.departure?.at}-${lastSegment?.arrival?.at}-${index}`,
          airline: airlineName,
          logo: carrierCode,
          price: Math.round(price),
          outboundPrice: outboundPrice,
          returnPrice: returnPrice,
          currency: currency,
          departure: formatTime(firstSegment?.departure?.at),
          arrival: formatTime(lastSegment?.arrival?.at),
          departureDate: formatDate(firstSegment?.departure?.at),
          arrivalDate: formatDate(lastSegment?.arrival?.at),
          from: `${firstSegment?.departure?.iataCode}`,
          to: `${lastSegment?.arrival?.iataCode}`,
          duration: durationStr,
          stops: stopsStr,
          outboundSegments: outboundItinerary?.segments || [],
          refundable: offer.oneWay ? 'Not Refundable' : 'Partially Refundable',
          tag: index === 0 ? 'Cheapest' : index < 3 ? 'Recommended' : null,
          class: travelClass,
          // Return flight details
          returnDeparture: returnFirstSegment ? formatTime(returnFirstSegment?.departure?.at) : null,
          returnArrival: returnLastSegment ? formatTime(returnLastSegment?.arrival?.at) : null,
          returnDepartureDate: returnFirstSegment ? formatDate(returnFirstSegment?.departure?.at) : null,
          returnArrivalDate: returnLastSegment ? formatDate(returnLastSegment?.arrival?.at) : null,
          returnFrom: returnFirstSegment?.departure?.iataCode || null,
          returnTo: returnLastSegment?.arrival?.iataCode || null,
          returnDuration: returnDurationStr,
          returnStops: returnStopsStr,
          returnAirline: returnAirlineName,
          returnLogo: returnCarrierCode,
          returnSegments: returnItinerary?.segments || [],
          amadeusOffer: offer // Keep original for reference
        };
      }) || [];
      
      setFlights(mappedFlights);
    } catch (err) {
      console.error('Error searching flights:', err);
      setError(err.message || 'Failed to search flights. Please try again.');
      // Fallback to mock data if API fails
      setFlights([]);
    } finally {
      setLoading(false);
    }
  };
  
  // Clear return date when switching to One-way
  useEffect(() => {
    if (tripType === "One-way" && arrivalDate) {
      setArrivalDate("");
    }
  }, [tripType]);

  // Close sort dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.sort-dropdown-container')) {
        setShowSortDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  // Fetch flights when component mounts or search params change
  useEffect(() => {
    if (departure && arrival && departureDate) {
      searchFlights();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount, searchFlights will use current state values
  
  // Format date for display
  const formatDateDisplay = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[date.getMonth()]} ${date.getDate()}`;
  };
  
  const formatDateRange = () => {
    if (departureDate && arrivalDate) {
      return `${formatDateDisplay(departureDate)}-${formatDateDisplay(arrivalDate)}`;
    } else if (departureDate) {
      return formatDateDisplay(departureDate);
    }
    return "Jun 17-Jun24"; // Default fallback
  };
  const [sortBy, setSortBy] = useState("Recommended");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  
  // Convert duration string to minutes for filtering
  const durationToMinutes = (durationStr) => {
    if (!durationStr) return 0;
    const match = durationStr.match(/(\d+)h\s*(\d+)m/);
    if (match) {
      return parseInt(match[1]) * 60 + parseInt(match[2]);
    }
    const hoursMatch = durationStr.match(/(\d+)h/);
    if (hoursMatch) {
      return parseInt(hoursMatch[1]) * 60;
    }
    const minsMatch = durationStr.match(/(\d+)m/);
    if (minsMatch) {
      return parseInt(minsMatch[1]);
    }
    return 0;
  };
  
  // Airline logo URLs - using airline logo API services
  const getAirlineLogo = (carrierCode) => {
    // Use a reliable airline logo service
    const logoMap = {
      'EK': 'https://content.airhex.com/content/logos/airlines_EK_50_50_r.png',
      'QR': 'https://content.airhex.com/content/logos/airlines_QR_50_50_r.png',
      'SV': 'https://content.airhex.com/content/logos/airlines_SV_50_50_r.png',
      'FZ': 'https://content.airhex.com/content/logos/airlines_FZ_50_50_r.png',
      'AI': 'https://content.airhex.com/content/logos/airlines_AI_50_50_r.png',
      'BG': 'https://content.airhex.com/content/logos/airlines_BG_50_50_r.png',
      'BA': 'https://content.airhex.com/content/logos/airlines_BA_50_50_r.png',
      'AA': 'https://content.airhex.com/content/logos/airlines_AA_50_50_r.png',
      'DL': 'https://content.airhex.com/content/logos/airlines_DL_50_50_r.png',
      'UA': 'https://content.airhex.com/content/logos/airlines_UA_50_50_r.png',
      'LH': 'https://content.airhex.com/content/logos/airlines_LH_50_50_r.png',
      'AF': 'https://content.airhex.com/content/logos/airlines_AF_50_50_r.png',
      'KL': 'https://content.airhex.com/content/logos/airlines_KL_50_50_r.png',
      'TK': 'https://content.airhex.com/content/logos/airlines_TK_50_50_r.png',
      'SQ': 'https://content.airhex.com/content/logos/airlines_SQ_50_50_r.png'
    };
    // Fallback to airhex.com API or placeholder
    return logoMap[carrierCode] || `https://content.airhex.com/content/logos/airlines_${carrierCode}_50_50_r.png`;
  };
  
  // Calculate price range from flights data
  const calculatedPriceRange = useMemo(() => {
    if (flights.length === 0) return [175, 3175];
    const prices = flights.map(f => f.price || 0).filter(p => p > 0);
    if (prices.length === 0) return [175, 3175];
    // Use actual minimum and maximum prices from the data
    const actualMin = Math.min(...prices);
    const actualMax = Math.max(...prices);
    // Round down min to nearest 50 for slider bounds (but slider can still use actual min)
    const minBound = Math.floor(actualMin / 50) * 50;
    // Round up max to nearest 50 for slider bounds
    const maxBound = Math.ceil(actualMax / 50) * 50;
    // Return bounds that include the actual min/max
    return [Math.min(minBound, actualMin), Math.max(maxBound, actualMax)];
  }, [flights]);
  
  // Get actual min/max prices for initial slider values
  const actualPriceRange = useMemo(() => {
    if (flights.length === 0) return [175, 3175];
    const prices = flights.map(f => f.price || 0).filter(p => p > 0);
    if (prices.length === 0) return [175, 3175];
    const actualMin = Math.min(...prices);
    const actualMax = Math.max(...prices);
    return [actualMin, actualMax];
  }, [flights]);
  
  const [priceRange, setPriceRange] = useState([175, 3175]);
  
  // Calculate duration range from flights data
  const calculatedDurationRange = useMemo(() => {
    if (flights.length === 0) return [290, 1820];
    const durations = flights.map(f => durationToMinutes(f.duration)).filter(d => d > 0);
    if (durations.length === 0) return [290, 1820];
    const min = Math.max(290, Math.floor(Math.min(...durations) / 60) * 60);
    const max = Math.min(1820, Math.ceil(Math.max(...durations) / 60) * 60);
    return [min, max];
  }, [flights]);
  
  const [durationRange, setDurationRange] = useState(calculatedDurationRange);
  
  // Update ranges when flights data changes
  useEffect(() => {
    if (flights.length > 0) {
      const prices = flights.map(f => f.price || 0).filter(p => p > 0);
      if (prices.length > 0) {
        const actualMin = Math.min(...prices);
        const actualMax = Math.max(...prices);
        // Always reset price range to actual min/max from data to show all flights
        // This ensures the lowest price flights are always visible initially
        setPriceRange([actualMin, actualMax]);
      }
      setDurationRange(calculatedDurationRange);
    }
  }, [flights.length, calculatedDurationRange]);
  
  const [selectedStops, setSelectedStops] = useState([]);
  const [selectedAirlines, setSelectedAirlines] = useState([]);
  const [selectedBaggage, setSelectedBaggage] = useState("25 KG");
  const [selectedAirports, setSelectedAirports] = useState([]);
  
  // Get unique airlines from flights
  const availableAirlines = useMemo(() => {
    const airlines = new Set();
    flights.forEach(flight => {
      if (flight.airline) {
        airlines.add(flight.airline);
      }
    });
    return Array.from(airlines).sort();
  }, [flights]);
  
  // Get unique arrival airports from flights
  const availableAirports = useMemo(() => {
    const airports = new Set();
    flights.forEach(flight => {
      if (flight.to) {
        airports.add(flight.to);
      }
    });
    return Array.from(airports).sort();
  }, [flights]);
  
  // Filter flights based on selected filters
  const filteredFlights = useMemo(() => {
    let filtered = [...flights];
    
    // Filter by stops
    if (selectedStops.length > 0) {
      filtered = filtered.filter(flight => {
        const stops = flight.stops;
        if (selectedStops.includes('Direct') && stops === 'Non Stop') return true;
        if (selectedStops.includes('1 Stop') && stops === '1 Stop') return true;
        if (selectedStops.includes('2 Stop') && stops.includes('2')) return true;
        return false;
      });
    }
    
    // Filter by price range
    filtered = filtered.filter(flight => {
      const price = flight.price || 0;
      // Ensure we include flights that match the price range
      return price >= priceRange[0] && price <= priceRange[1];
    });
    
    // Filter by airlines
    if (selectedAirlines.length > 0) {
      filtered = filtered.filter(flight => 
        selectedAirlines.includes(flight.airline)
      );
    }
    
    // Filter by duration
    filtered = filtered.filter(flight => {
      const durationMins = durationToMinutes(flight.duration);
      return durationMins >= durationRange[0] && durationMins <= durationRange[1];
    });
    
    // Filter by arrival airports
    if (selectedAirports.length > 0) {
      filtered = filtered.filter(flight => 
        selectedAirports.includes(flight.to)
      );
    }
    
    // Sort flights - create a new sorted array to ensure React detects the change
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === "Cheapest") {
        // Sort by price ascending
        return (a.price || 0) - (b.price || 0);
      } else if (sortBy === "Fastest") {
        // Sort by duration ascending
        const durationA = durationToMinutes(a.duration);
        const durationB = durationToMinutes(b.duration);
        return durationA - durationB;
      } else {
        // Recommended - sort by price (cheapest first)
        return (a.price || 0) - (b.price || 0);
      }
    });
    
    return sorted;
  }, [flights, selectedStops, priceRange, selectedAirlines, durationRange, selectedAirports, sortBy]);
  
  // Calculate price distribution for histogram
  const priceDistribution = useMemo(() => {
    if (flights.length === 0) return { labels: [], data: [] };
    
    const prices = flights.map(f => f.price || 0).filter(p => p > 0);
    if (prices.length === 0) return { labels: [], data: [] };
    
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const range = maxPrice - minPrice;
    
    // Create approximately 8 buckets for better visualization
    const numBuckets = 8;
    const bucketSize = Math.ceil(range / numBuckets);
    
    const buckets = {};
    
    // Create buckets and count prices in each bucket
    prices.forEach(price => {
      // Calculate which bucket this price falls into (starting from minPrice)
      const bucketIndex = Math.floor((price - minPrice) / bucketSize);
      const bucketStart = minPrice + (bucketIndex * bucketSize);
      // Round bucket start to nearest 10 for cleaner labels
      const bucket = Math.floor(bucketStart / 10) * 10;
      buckets[bucket] = (buckets[bucket] || 0) + 1;
    });
    
    // Get the currency from the first flight (all should have the same currency)
    const currencySymbol = flights[0]?.currency === 'EUR' ? '€' : flights[0]?.currency === 'USD' ? '$' : '£';
    
    // Sort buckets and create labels
    const sortedBuckets = Object.keys(buckets).map(Number).sort((a, b) => a - b);
    const labels = sortedBuckets.map(p => `${currencySymbol}${p}`);
    const data = sortedBuckets.map(bucket => buckets[bucket] || 0);
    
    return { labels, data };
  }, [flights]);
  
  // Price histogram chart data with dynamic opacity based on selected price range
  const priceChartData = useMemo(() => {
    if (priceDistribution.labels.length === 0) {
      return {
        labels: [],
        datasets: [{
          label: 'Number of Flights',
          data: [],
          backgroundColor: [],
          borderColor: [],
          borderWidth: 1,
        }],
      };
    }

    // Extract numeric values from labels (remove currency symbol)
    const bucketValues = priceDistribution.labels.map(label => {
      return parseInt(label.replace(/[€$£]/, ''));
    });

    // Get the actual price range from flights to calculate bucket size
    const prices = flights.map(f => f.price || 0).filter(p => p > 0);
    if (prices.length === 0) {
      return {
        labels: priceDistribution.labels,
        datasets: [{
          label: 'Number of Flights',
          data: priceDistribution.data,
          backgroundColor: priceDistribution.labels.map(() => 'rgba(90, 143, 169, 1.0)'),
          borderColor: priceDistribution.labels.map(() => 'rgba(74, 127, 153, 1.0)'),
          borderWidth: 1,
        }],
      };
    }

    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const range = maxPrice - minPrice;
    const numBuckets = 8;
    const bucketSize = Math.ceil(range / numBuckets);

    // Calculate bucket ranges (each bucket represents a price range)
    const bucketRanges = bucketValues.map((bucket, index) => {
      const nextBucket = bucketValues[index + 1];
      // Each bucket spans from its value to the next bucket (or bucketSize if it's the last)
      const bucketEnd = nextBucket ? nextBucket : bucket + bucketSize;
      return { start: bucket, end: bucketEnd };
    });

    // Determine opacity for each bar based on whether it overlaps with selected price range
    const backgroundColor = bucketRanges.map((range) => {
      // Check if this bucket overlaps with the selected price range
      // A bucket overlaps if: bucketStart <= priceRange[1] AND bucketEnd >= priceRange[0]
      const overlaps = range.start <= priceRange[1] && range.end >= priceRange[0];
      // Use opacity-100 (1.0) if within range, opacity-30 (0.3) if outside
      const opacity = overlaps ? 1.0 : 0.3;
      return `rgba(90, 143, 169, ${opacity})`; // #5a8fa9 with opacity
    });

    const borderColor = bucketRanges.map((range) => {
      const overlaps = range.start <= priceRange[1] && range.end >= priceRange[0];
      const opacity = overlaps ? 1.0 : 0.3;
      return `rgba(74, 127, 153, ${opacity})`; // #4a7f99 with opacity
    });

    return {
      labels: priceDistribution.labels,
      datasets: [
        {
          label: 'Number of Flights',
          data: priceDistribution.data,
          backgroundColor: backgroundColor,
          borderColor: borderColor,
          borderWidth: 1,
        },
      ],
    };
  }, [priceDistribution, priceRange, flights]);
  
  const priceChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: true,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        display: false, // Hide y-axis
        grid: {
          display: false, // Remove y-axis grid lines
        },
        ticks: {
          display: false, // Hide y-axis labels
        },
      },
      x: {
        display: true, // Show x-axis baseline
        grid: {
          display: false, // Remove x-axis grid lines
          drawBorder: true, // Keep only the baseline
        },
        ticks: {
          maxRotation: 45,
          minRotation: 45,
          color: '#6B7280', // Gray color for labels
        },
        border: {
          display: true, // Show baseline
          color: '#E5E7EB', // Light gray baseline
        },
      },
    },
  };
  const [collapsedFilters, setCollapsedFilters] = useState({
    stop: false,
    price: false,
    airlines: false,
    duration: false,
    baggage: false,
    airports: false,
    quality: true,
    aircraft: true,
    booking: true
  });

  const toggleFilter = (filterName) => {
    setCollapsedFilters(prev => ({
      ...prev,
      [filterName]: !prev[filterName]
    }));
  };

  const toggleStop = (stop) => {
    setSelectedStops(prev => 
      prev.includes(stop) 
        ? prev.filter(s => s !== stop)
        : [...prev, stop]
    );
  };

  const toggleAirline = (airline) => {
    setSelectedAirlines(prev => 
      prev.includes(airline) 
        ? prev.filter(a => a !== airline)
        : [...prev, airline]
    );
  };

  const toggleAirport = (airport) => {
    setSelectedAirports(prev => 
      prev.includes(airport) 
        ? prev.filter(a => a !== airport)
        : [...prev, airport]
    );
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="text-2xl font-bold text-[#5a8fa9] tracking-tight font-sans">
              FLY
            </div>
            <a href="#" className="text-gray-600 hover:text-[#5a8fa9] transition-colors text-sm">
              Login
            </a>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex items-center gap-1">
            <button className="px-6 py-4 flex items-center gap-2 bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
              <Bed className="w-5 h-5" />
              <span>Stay</span>
            </button>
            <button className="px-6 py-4 flex items-center gap-2 bg-[#5a8fa9] text-white">
              <Plane className="w-5 h-5" />
              <span>Flight</span>
            </button>
            <button className="px-6 py-4 flex items-center gap-2 bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
              <Car className="w-5 h-5" />
              <span>Car</span>
            </button>
            <button className="px-6 py-4 flex items-center gap-2 bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
              <Briefcase className="w-5 h-5" />
              <span>Holiday Package</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-gray-100 border-b">
        <div className="max-w-7xl mx-auto px-8 py-4">
          <div className="bg-white rounded-lg p-4 flex items-center gap-4">
            <div className="flex-1 flex items-center gap-4">
              <div className="flex-1">
                <AirportInput
                  placeholder="From"
                  value={departure}
                  code={departureCode}
                  onChange={handleDepartureChange}
                />
              </div>
              <ArrowLeftRight className="w-5 h-5 text-gray-400" />
              <div className="flex-1">
                <AirportInput
                  placeholder="To"
                  value={arrival}
                  code={arrivalCode}
                  onChange={handleArrivalChange}
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <input
                    type="date"
                    value={departureDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => {
                      setDepartureDate(e.target.value);
                      if (arrivalDate && e.target.value && arrivalDate < e.target.value) {
                        setArrivalDate("");
                      }
                    }}
                    className="text-sm text-gray-700 border-none outline-none bg-transparent w-32"
                  />
                </div>
                {tripType === "Round-trip" && (
                  <div className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      value={arrivalDate}
                      min={departureDate || new Date().toISOString().split('T')[0]}
                      onChange={(e) => setArrivalDate(e.target.value)}
                      className="text-sm text-gray-700 border-none outline-none bg-transparent w-32"
                    />
                  </div>
                )}
              </div>
              <PassengerSelector
                initialPassengers={passengers}
                onChange={handlePassengersChange}
              />
            </div>
            <button 
              onClick={searchFlights}
              className="px-6 py-2 bg-[#5a8fa9] text-white rounded hover:bg-[#4a7f99] transition-colors"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Trip Type and Class Selection */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-8 py-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="tripType" 
                  value="Round-trip"
                  checked={tripType === "Round-trip"}
                  onChange={(e) => setTripType(e.target.value)}
                  className="w-4 h-4 text-[#5a8fa9] focus:ring-[#5a8fa9]"
                />
                <span className="text-sm text-gray-700">Round-trip</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="tripType" 
                  value="One-way"
                  checked={tripType === "One-way"}
                  onChange={(e) => setTripType(e.target.value)}
                  className="w-4 h-4 text-[#5a8fa9] focus:ring-[#5a8fa9]"
                />
                <span className="text-sm text-gray-700">One-way</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="tripType" 
                  value="Multi-city"
                  checked={tripType === "Multi-city"}
                  onChange={(e) => setTripType(e.target.value)}
                  className="w-4 h-4 text-[#5a8fa9] focus:ring-[#5a8fa9]"
                />
                <span className="text-sm text-gray-700">Multi-city</span>
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setTravelClass("Economy")}
                className={`px-4 py-2 rounded-full text-sm transition-colors ${
                  travelClass === "Economy" 
                    ? "bg-[#5a8fa9] text-white" 
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Economy
              </button>
              <button 
                onClick={() => setTravelClass("Business class")}
                className={`px-4 py-2 rounded-full text-sm transition-colors ${
                  travelClass === "Business class" 
                    ? "bg-[#5a8fa9] text-white" 
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Business class
              </button>
              <button 
                onClick={() => setTravelClass("First Class")}
                className={`px-4 py-2 rounded-full text-sm transition-colors ${
                  travelClass === "First Class" 
                    ? "bg-[#5a8fa9] text-white" 
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                First Class
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Sidebar - Filters */}
          <div className="w-full lg:w-80 flex-shrink-0 lg:sticky lg:top-6 lg:self-start">
            <div className="bg-white rounded-lg p-6 shadow-sm overflow-hidden">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Filter by</h2>
              
              {/* Stop Filter */}
              <div className="mb-6">
                <div 
                  className="flex items-center justify-between cursor-pointer mb-3"
                  onClick={() => toggleFilter("stop")}
                >
                  <h3 className="font-medium text-gray-700">Stop</h3>
                  {collapsedFilters.stop ? (
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  )}
                </div>
                {!collapsedFilters.stop && (
                  <div className="space-y-2">
                    {selectedStops.length > 0 && (
                      <button 
                        onClick={() => setSelectedStops([])}
                        className="text-[#5a8fa9] text-sm block mb-2 hover:underline"
                      >
                        Reset
                      </button>
                    )}
                    {[
                      { label: "Direct", value: "Direct", match: "Non Stop" },
                      { label: "1 Stop", value: "1 Stop", match: "1 Stop" },
                      { label: "2 Stop", value: "2 Stop", match: "2" }
                    ].map((stopOption) => {
                      const stopFlights = flights.filter(f => f.stops === stopOption.match || f.stops.includes(stopOption.match));
                      const cheapestPrice = stopFlights.length > 0 
                        ? Math.min(...stopFlights.map(f => f.price || 0))
                        : null;
                      
                      return (
                        <label key={stopOption.value} className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={selectedStops.includes(stopOption.value)}
                            onChange={() => toggleStop(stopOption.value)}
                            className="w-4 h-4 text-[#5a8fa9] rounded"
                          />
                          <span className="text-sm text-gray-700 flex-1">{stopOption.label}</span>
                          {cheapestPrice && (
                            <span className="text-sm text-gray-500">£{cheapestPrice}</span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Price Filter */}
              <div className="mb-6">
                <div 
                  className="flex items-center justify-between cursor-pointer mb-3"
                  onClick={() => toggleFilter("price")}
                >
                  <h3 className="font-medium text-gray-700">Price</h3>
                  {collapsedFilters.price ? (
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  )}
                </div>
                {!collapsedFilters.price && (
                  <div className="space-y-3">
                    {/* Price Histogram Chart */}
                    {priceDistribution.labels.length > 0 && (
                      <div className="h-24 mb-3 -mx-2">
                        <Bar data={priceChartData} options={priceChartOptions} />
                      </div>
                    )}
                    {/* Dual Range Slider */}
                    <div className="relative py-3 px-1" id="price-slider-container">
                      {/* Track background */}
                      <div className="absolute top-1/2 left-0 right-0 h-2 bg-gray-200 rounded-lg transform -translate-y-1/2"></div>
                      {/* Active range (highlighted segment between the two thumbs) */}
                      <div 
                        className="absolute top-1/2 h-2 bg-[#5a8fa9] rounded-lg transform -translate-y-1/2 pointer-events-none"
                        style={{
                          left: actualPriceRange[1] !== actualPriceRange[0] 
                            ? `${((priceRange[0] - actualPriceRange[0]) / (actualPriceRange[1] - actualPriceRange[0])) * 100}%`
                            : '0%',
                          width: actualPriceRange[1] !== actualPriceRange[0]
                            ? `${((priceRange[1] - priceRange[0]) / (actualPriceRange[1] - actualPriceRange[0])) * 100}%`
                            : '100%',
                        }}
                      ></div>
                      {/* Min thumb (left selector) */}
                      <input 
                        type="range" 
                        id="price-range-min"
                        min={actualPriceRange[0] || 0} 
                        max={actualPriceRange[1] || 10000} 
                        value={priceRange[0]}
                        onChange={(e) => {
                          const newMin = parseInt(e.target.value);
                          const currentMax = priceRange[1];
                          // Ensure min doesn't exceed max
                          if (newMin <= currentMax) {
                            setPriceRange([newMin, currentMax]);
                          }
                        }}
                        className="absolute top-1/2 left-0 w-full h-2 bg-transparent appearance-none cursor-pointer transform -translate-y-1/2 z-20"
                        style={{
                          background: 'transparent',
                        }}
                      />
                      {/* Max thumb (right selector) */}
                      <input 
                        type="range" 
                        id="price-range-max"
                        min={actualPriceRange[0] || 0} 
                        max={actualPriceRange[1] || 10000} 
                        value={priceRange[1]}
                        onChange={(e) => {
                          const newMax = parseInt(e.target.value);
                          const currentMin = priceRange[0];
                          // Ensure max doesn't go below min
                          if (newMax >= currentMin) {
                            setPriceRange([currentMin, newMax]);
                          }
                        }}
                        className="absolute top-1/2 left-0 w-full h-2 bg-transparent appearance-none cursor-pointer transform -translate-y-1/2 z-20"
                        style={{
                          background: 'transparent',
                        }}
                      />
                      <style>{`
                        #price-slider-container input[type="range"] {
                          -webkit-appearance: none;
                          appearance: none;
                          background: transparent;
                        }
                        #price-slider-container input[type="range"]::-webkit-slider-thumb {
                          -webkit-appearance: none;
                          appearance: none;
                          width: 18px;
                          height: 18px;
                          border-radius: 50%;
                          background: #5a8fa9;
                          border: 2px solid white;
                          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                          cursor: pointer;
                          margin-top: -8px;
                          position: relative;
                          z-index: 30;
                        }
                        #price-slider-container input[type="range"]::-moz-range-thumb {
                          width: 18px;
                          height: 18px;
                          border-radius: 50%;
                          background: #5a8fa9;
                          border: 2px solid white;
                          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                          cursor: pointer;
                          border: none;
                          position: relative;
                          z-index: 30;
                        }
                        #price-slider-container input[type="range"]::-webkit-slider-runnable-track {
                          background: transparent;
                          height: 2px;
                          width: 100%;
                        }
                        #price-slider-container input[type="range"]::-moz-range-track {
                          background: transparent;
                          height: 2px;
                          border: none;
                          width: 100%;
                        }
                      `}</style>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600 mt-1">
                      <span>{flights[0]?.currency === 'EUR' ? '€' : flights[0]?.currency === 'USD' ? '$' : '£'}{priceRange[0]}</span>
                      <span>{flights[0]?.currency === 'EUR' ? '€' : flights[0]?.currency === 'USD' ? '$' : '£'}{priceRange[1]}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Airlines Filter */}
              <div className="mb-6">
                <div 
                  className="flex items-center justify-between cursor-pointer mb-3"
                  onClick={() => toggleFilter("airlines")}
                >
                  <h3 className="font-medium text-gray-700">Airlines</h3>
                  {collapsedFilters.airlines ? (
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  )}
                </div>
                {!collapsedFilters.airlines && (
                  <div className="space-y-2">
                    {availableAirlines.map((airline) => {
                      // Get cheapest price for this airline
                      const airlineFlights = flights.filter(f => f.airline === airline);
                      const cheapestPrice = airlineFlights.length > 0 
                        ? Math.min(...airlineFlights.map(f => f.price || 0))
                        : 0;
                      
                      return (
                        <label key={airline} className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={selectedAirlines.includes(airline)}
                            onChange={() => toggleAirline(airline)}
                            className="w-4 h-4 text-[#5a8fa9] rounded"
                          />
                          <span className="text-sm text-gray-700 flex-1">{airline}</span>
                          {cheapestPrice > 0 && (
                            <span className="text-sm text-gray-500">£{cheapestPrice}</span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Duration Filter */}
              <div className="mb-6">
                <div 
                  className="flex items-center justify-between cursor-pointer mb-3"
                  onClick={() => toggleFilter("duration")}
                >
                  <h3 className="font-medium text-gray-700">Duration</h3>
                  {collapsedFilters.duration ? (
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  )}
                </div>
                {!collapsedFilters.duration && (
                  <div className="space-y-3">
                    {/* Dual Range Slider */}
                    <div className="relative py-3 px-1" id="duration-slider-container">
                      {/* Track background */}
                      <div className="absolute top-1/2 left-0 right-0 h-2 bg-gray-200 rounded-lg transform -translate-y-1/2"></div>
                      {/* Active range (highlighted segment between the two thumbs) */}
                      <div 
                        className="absolute top-1/2 h-2 bg-[#5a8fa9] rounded-lg transform -translate-y-1/2 pointer-events-none"
                        style={{
                          left: `${((durationRange[0] - calculatedDurationRange[0]) / (calculatedDurationRange[1] - calculatedDurationRange[0])) * 100}%`,
                          width: `${((durationRange[1] - durationRange[0]) / (calculatedDurationRange[1] - calculatedDurationRange[0])) * 100}%`,
                        }}
                      ></div>
                      {/* Min thumb (left selector) */}
                      <input 
                        type="range" 
                        id="duration-range-min"
                        min={calculatedDurationRange[0]} 
                        max={calculatedDurationRange[1]} 
                        value={durationRange[0]}
                        onChange={(e) => {
                          const newMin = parseInt(e.target.value);
                          if (newMin < durationRange[1]) {
                            setDurationRange([newMin, durationRange[1]]);
                          }
                        }}
                        className="absolute top-1/2 left-0 w-full h-2 bg-transparent appearance-none cursor-pointer transform -translate-y-1/2 z-20"
                        style={{
                          background: 'transparent',
                        }}
                      />
                      {/* Max thumb (right selector) */}
                      <input 
                        type="range" 
                        id="duration-range-max"
                        min={calculatedDurationRange[0]} 
                        max={calculatedDurationRange[1]} 
                        value={durationRange[1]}
                        onChange={(e) => {
                          const newMax = parseInt(e.target.value);
                          if (newMax > durationRange[0]) {
                            setDurationRange([durationRange[0], newMax]);
                          }
                        }}
                        className="absolute top-1/2 left-0 w-full h-2 bg-transparent appearance-none cursor-pointer transform -translate-y-1/2 z-20"
                        style={{
                          background: 'transparent',
                        }}
                      />
                      <style>{`
                        #duration-slider-container input[type="range"] {
                          -webkit-appearance: none;
                          appearance: none;
                          background: transparent;
                        }
                        #duration-slider-container input[type="range"]::-webkit-slider-thumb {
                          -webkit-appearance: none;
                          appearance: none;
                          width: 18px;
                          height: 18px;
                          border-radius: 50%;
                          background: #5a8fa9;
                          border: 2px solid white;
                          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                          cursor: pointer;
                          margin-top: -8px;
                          position: relative;
                          z-index: 30;
                        }
                        #duration-slider-container input[type="range"]::-moz-range-thumb {
                          width: 18px;
                          height: 18px;
                          border-radius: 50%;
                          background: #5a8fa9;
                          border: 2px solid white;
                          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                          cursor: pointer;
                          border: none;
                          position: relative;
                          z-index: 30;
                        }
                        #duration-slider-container input[type="range"]::-webkit-slider-runnable-track {
                          background: transparent;
                          height: 2px;
                          width: 100%;
                        }
                        #duration-slider-container input[type="range"]::-moz-range-track {
                          background: transparent;
                          height: 2px;
                          border: none;
                          width: 100%;
                        }
                      `}</style>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600 mt-1">
                      <span>{formatDuration(durationRange[0])}</span>
                      <span>{formatDuration(durationRange[1])}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Baggage Allowance Filter */}
              <div className="mb-6">
                <div 
                  className="flex items-center justify-between cursor-pointer mb-3"
                  onClick={() => toggleFilter("baggage")}
                >
                  <h3 className="font-medium text-gray-700">Baggage Allowance</h3>
                  {collapsedFilters.baggage ? (
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  )}
                </div>
                {!collapsedFilters.baggage && (
                  <div className="space-y-2">
                    {["25 KG", "32 KG", "40 KG"].map((weight) => (
                      <label key={weight} className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="radio" 
                          name="baggage"
                          value={weight}
                          checked={selectedBaggage === weight}
                          onChange={(e) => setSelectedBaggage(e.target.value)}
                          className="w-4 h-4 text-[#5a8fa9]"
                        />
                        <span className="text-sm text-gray-700">{weight} - 1 luggage</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Arrival Airports Filter */}
              <div className="mb-6">
                <div 
                  className="flex items-center justify-between cursor-pointer mb-3"
                  onClick={() => toggleFilter("airports")}
                >
                  <h3 className="font-medium text-gray-700">Arrival Airports</h3>
                  {collapsedFilters.airports ? (
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  )}
                </div>
                {!collapsedFilters.airports && (
                  <div className="space-y-2">
                    {availableAirports.map((airport) => {
                      const airportFlights = flights.filter(f => f.to === airport);
                      const cheapestPrice = airportFlights.length > 0 
                        ? Math.min(...airportFlights.map(f => f.price || 0))
                        : null;
                      
                      return (
                        <label key={airport} className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={selectedAirports.includes(airport)}
                            onChange={() => toggleAirport(airport)}
                            className="w-4 h-4 text-[#5a8fa9] rounded"
                          />
                          <span className="text-sm text-gray-700 flex-1">{airport}</span>
                          {cheapestPrice && (
                            <span className="text-sm text-gray-500">£{cheapestPrice}</span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

          
            </div>
          </div>

          {/* Right Content - Flight Results */}
          <div className="flex-1 min-w-0 overflow-hidden">
            {/* Results Header */}
            <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <span className="text-sm text-gray-600">
                  {loading ? 'Searching flights...' : error ? 'Error loading flights' : `${filteredFlights.length} of ${flights.length} Result`}
                </span>
                <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full sm:w-auto">
                  <div className="relative sort-dropdown-container">
                    {(() => {
                      const recommendedPrice = filteredFlights.length > 0 ? Math.min(...filteredFlights.map(f => f.price || 0)) : 0;
                      const cheapestPrice = filteredFlights.length > 0 ? Math.min(...filteredFlights.map(f => f.price || 0)) : 0;
                      const fastestPrice = filteredFlights.length > 0 ? Math.min(...filteredFlights.map(f => f.price || 0)) : 0;
                      
                      const getSortLabel = () => {
                        switch(sortBy) {
                          case "Cheapest":
                            return `Cheapest ${cheapestPrice > 0 ? `(£${cheapestPrice})` : ''}`;
                          case "Fastest":
                            return `Fastest ${fastestPrice > 0 ? `(£${fastestPrice})` : ''}`;
                          default:
                            return `Recommended ${recommendedPrice > 0 ? `(£${recommendedPrice})` : ''}`;
                        }
                      };
                      
                      return (
                        <>
                          <button 
                            onClick={() => setShowSortDropdown(!showSortDropdown)}
                            className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#5a8fa9] whitespace-nowrap"
                          >
                            <span>Sort by: {getSortLabel()}</span>
                            <Menu className="w-4 h-4" />
                          </button>
                          {showSortDropdown && (
                            <div className="absolute top-full right-0 mt-1 bg-white rounded-lg shadow-lg z-50 min-w-[200px] border border-gray-100">
                              <button
                                onClick={() => {
                                  setSortBy("Recommended");
                                  setShowSortDropdown(false);
                                }}
                                className={`w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm transition-colors ${
                                  sortBy === "Recommended" 
                                    ? "text-[#5a8fa9] bg-blue-50" 
                                    : "text-gray-700"
                                }`}
                              >
                                Recommended {recommendedPrice > 0 && `(£${recommendedPrice})`}
                              </button>
                              <button
                                onClick={() => {
                                  setSortBy("Cheapest");
                                  setShowSortDropdown(false);
                                }}
                                className={`w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm transition-colors ${
                                  sortBy === "Cheapest" 
                                    ? "text-[#5a8fa9] bg-blue-50" 
                                    : "text-gray-700"
                                }`}
                              >
                                Cheapest {cheapestPrice > 0 && `(£${cheapestPrice})`}
                              </button>
                              <button
                                onClick={() => {
                                  setSortBy("Fastest");
                                  setShowSortDropdown(false);
                                }}
                                className={`w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm transition-colors rounded-b-lg ${
                                  sortBy === "Fastest" 
                                    ? "text-[#5a8fa9] bg-blue-50" 
                                    : "text-gray-700"
                                }`}
                              >
                                Fastest {fastestPrice > 0 && `(£${fastestPrice})`}
                              </button>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>

            {/* Flight Cards */}
            <div className="space-y-4">
              {loading && (
                <div className="bg-white rounded-lg p-12 shadow-sm text-center">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#5a8fa9]"></div>
                  <p className="mt-4 text-gray-600">Searching for flights...</p>
                </div>
              )}
              
              {error && !loading && (
                <div className="bg-white rounded-lg p-12 shadow-sm text-center">
                  <p className="text-red-600 mb-2">{error}</p>
                  <button 
                    onClick={searchFlights}
                    className="px-4 py-2 bg-[#5a8fa9] text-white rounded hover:bg-[#4a7f99] transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              )}
              
              {!loading && !error && filteredFlights.length === 0 && flights.length > 0 && (
                <div className="bg-white rounded-lg p-12 shadow-sm text-center">
                  <p className="text-gray-600">No flights match your filters. Please adjust your search criteria.</p>
                </div>
              )}
              
              {!loading && !error && filteredFlights.length === 0 && flights.length === 0 && (
                <div className="bg-white rounded-lg p-12 shadow-sm text-center">
                  <p className="text-gray-600">No flights found. Please try different search criteria.</p>
                </div>
              )}
              
              {!loading && !error && filteredFlights.map((flight) => (
                <div key={flight.id || `${flight.airline}-${flight.from}-${flight.to}-${flight.departure}-${flight.price}`} className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                  {/* Header with stops and price */}
                  <div className="flex items-center justify-between mb-6 pb-4 border-b">
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-medium text-gray-700">
                        {tripType === "Round-trip" && flight.returnDeparture 
                          ? `${flight.stops} • ${flight.returnStops}`
                          : `${flight.stops}`}
                      </span>
                      <span className="text-sm text-gray-600">
                        {flight.from} {flight.departure} → {flight.to} {flight.arrival}
                        {tripType === "Round-trip" && flight.returnDeparture && (
                          <> • {flight.to} {flight.returnDeparture} → {flight.from} {flight.returnArrival}</>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-800">
                          {flight.currency === 'USD' ? '$' : flight.currency === 'EUR' ? '€' : '£'}{flight.price}
                        </div>
                        <div className="text-xs text-gray-500">{flight.class}</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* Outbound Flight */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-gray-800">Outbound Flight</h3>
                          <span className="text-xs text-gray-500">• {flight.duration}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-xs text-gray-600">
                            {flight.from} {flight.departure} → {flight.to} {flight.arrival}
                          </div>
                          {tripType === "Round-trip" && (
                            <div className="text-sm font-semibold text-gray-800">
                              {flight.currency === 'USD' ? '$' : flight.currency === 'EUR' ? '€' : '£'}{flight.outboundPrice ?? (flight.price ? Math.round(flight.price / 2) : 0)}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-start gap-4">
                        {/* Airline Logo */}
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center border border-gray-200 overflow-hidden">
                            <img 
                              src={getAirlineLogo(flight.logo)} 
                              alt={flight.airline}
                              className="w-full h-full object-contain p-1"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                const fallback = e.target.parentElement.querySelector('.logo-fallback');
                                if (fallback) {
                                  fallback.classList.remove('hidden');
                                  fallback.classList.add('flex');
                                }
                              }}
                            />
                            <div className="logo-fallback hidden absolute inset-0 items-center justify-center bg-gray-100 rounded-lg">
                              <span className="text-xs font-bold text-[#5a8fa9]">{flight.logo}</span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Flight Segments */}
                        <div className="flex-1">
                          {flight.outboundSegments.map((segment, segIndex) => {
                            const isLast = segIndex === flight.outboundSegments.length - 1;
                            const isFirst = segIndex === 0;
                            const segmentDuration = segment.duration || 'PT0H0M';
                            const segDurationMatch = segmentDuration.match(/PT(\d+)H(\d+)M/);
                            const segHours = segDurationMatch ? parseInt(segDurationMatch[1]) : 0;
                            const segMinutes = segDurationMatch ? parseInt(segDurationMatch[2]) : 0;
                            const segDurationStr = segHours > 0 ? `${segHours}hr ${segMinutes}min` : `${segMinutes}min`;
                            
                            const dotColor = isFirst ? 'bg-[#5a8fa9]' : 'bg-orange-500';
                            
                            return (
                              <div key={segIndex} className="mb-4 last:mb-0">
                                <div className="flex items-start gap-4">
                                  <div className="flex flex-col items-center pt-1">
                                    <div className={`w-3 h-3 rounded-full ${dotColor}`}></div>
                                    {!isLast ? (
                                      <div className="w-0.5 h-12 bg-gray-300 my-1"></div>
                                    ) : (
                                      <>
                                        <div className="w-0.5 h-12 bg-gray-300 my-1"></div>
                                        <div className="w-3 h-3 rounded-full bg-[#5a8fa9]"></div>
                                      </>
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center justify-between mb-2">
                                      <div>
                                        <div className="text-sm font-semibold text-gray-800">
                                          {new Date(segment.departure.at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                                          {' → '}
                                          {new Date(segment.arrival.at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                                        </div>
                                        <div className="text-xs text-gray-600 mt-1">
                                          {segment.departure.iataCode} • {new Date(segment.departure.at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                                          {' → '}
                                          {segment.arrival.iataCode} • {new Date(segment.arrival.at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </div>
                                      </div>
                                      <div className="text-right">
                                        <div className="text-xs font-medium text-gray-700">{flight.airline}</div>
                                        <div className="text-xs text-gray-500">{segDurationStr}</div>
                                      </div>
                                    </div>
                                    {/* Show final destination label for last segment */}
                                    {isLast && (
                                      <div className="ml-4 mt-2">
                                        <div className="text-xs text-[#5a8fa9] font-medium">{segment.arrival.iataCode}</div>
                                        <div className="text-xs text-gray-500">
                                          {new Date(segment.arrival.at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Return Flight - Only show for round trips */}
                    {tripType === "Round-trip" && flight.returnDeparture && flight.returnSegments.length > 0 && (
                      <>
                        <div className="border-t pt-6">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-semibold text-gray-800">Return Flight</h3>
                              <span className="text-xs text-gray-500">• {flight.returnDuration}</span>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-xs text-gray-600">
                                {flight.to} {flight.returnDeparture} → {flight.from} {flight.returnArrival}
                              </div>
                              <div className="text-sm font-semibold text-gray-800">
                                {flight.currency === 'USD' ? '$' : flight.currency === 'EUR' ? '€' : '£'}{flight.returnPrice ?? (flight.price ? Math.round(flight.price / 2) : 0)}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-start gap-4">
                            {/* Airline Logo */}
                            <div className="flex-shrink-0">
                              <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center border border-gray-200 overflow-hidden">
                                <img 
                                  src={getAirlineLogo(flight.returnLogo)} 
                                  alt={flight.returnAirline}
                                  className="w-full h-full object-contain p-1"
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                    const fallback = e.target.parentElement.querySelector('.return-logo-fallback');
                                    if (fallback) {
                                      fallback.classList.remove('hidden');
                                      fallback.classList.add('flex');
                                    }
                                  }}
                                />
                                <div className="return-logo-fallback hidden absolute inset-0 items-center justify-center bg-gray-100 rounded-lg">
                                  <span className="text-xs font-bold text-[#5a8fa9]">{flight.returnLogo}</span>
                                </div>
                              </div>
                            </div>
                            
                            {/* Return Flight Segments */}
                            <div className="flex-1">
                              {flight.returnSegments.map((segment, segIndex) => {
                                const isLast = segIndex === flight.returnSegments.length - 1;
                                const isFirst = segIndex === 0;
                                const segmentDuration = segment.duration || 'PT0H0M';
                                const segDurationMatch = segmentDuration.match(/PT(\d+)H(\d+)M/);
                                const segHours = segDurationMatch ? parseInt(segDurationMatch[1]) : 0;
                                const segMinutes = segDurationMatch ? parseInt(segDurationMatch[2]) : 0;
                                const segDurationStr = segHours > 0 ? `${segHours}hr ${segMinutes}min` : `${segMinutes}min`;
                                
                                const dotColor = isFirst ? 'bg-[#5a8fa9]' : 'bg-orange-500';
                                
                                return (
                                  <div key={segIndex} className="mb-4 last:mb-0">
                                    <div className="flex items-start gap-4">
                                      <div className="flex flex-col items-center pt-1">
                                        {/* Dot at segment start */}
                                        <div className={`w-3 h-3 rounded-full ${dotColor}`}></div>
                                        {!isLast ? (
                                          <div className="w-0.5 h-12 bg-gray-300 my-1"></div>
                                        ) : (
                                          <>
                                            <div className="w-0.5 h-12 bg-gray-300 my-1"></div>
                                            <div className="w-3 h-3 rounded-full bg-[#5a8fa9]"></div>
                                          </>
                                        )}
                                      </div>
                                      <div className="flex-1">
                                        <div className="flex items-center justify-between mb-2">
                                          <div>
                                            <div className="text-sm font-semibold text-gray-800">
                                              {new Date(segment.departure.at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                                              {' → '}
                                              {new Date(segment.arrival.at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                                            </div>
                                            <div className="text-xs text-gray-600 mt-1">
                                              {segment.departure.iataCode} • {new Date(segment.departure.at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                                              {' → '}
                                              {segment.arrival.iataCode} • {new Date(segment.arrival.at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </div>
                                          </div>
                                          <div className="text-right">
                                            <div className="text-xs font-medium text-gray-700">{flight.returnAirline}</div>
                                            <div className="text-xs text-gray-500">{segDurationStr}</div>
                                          </div>
                                        </div>
                                        {/* Show final destination label for last segment */}
                                        {isLast && (
                                          <div className="ml-4 mt-2">
                                            <div className="text-xs text-[#5a8fa9] font-medium">{segment.arrival.iataCode}</div>
                                            <div className="text-xs text-gray-500">
                                              {new Date(segment.arrival.at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Footer with tag and refundable info */}
                  <div className="mt-6 pt-4 border-t flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {flight.tag && (
                        <div className={`text-xs px-2 py-1 rounded ${
                          flight.tag === "Cheapest" 
                            ? "bg-gray-100 text-gray-700" 
                            : "bg-yellow-100 text-yellow-700"
                        }`}>
                          {flight.tag}
                        </div>
                      )}
                      <div className={`text-xs px-2 py-1 rounded ${
                        flight.refundable === "Partially Refundable" 
                          ? "bg-blue-100 text-blue-700" 
                          : "bg-red-100 text-red-700"
                      }`}>
                        {flight.refundable}
                      </div>
                    </div>
                    <button 
                      onClick={() => navigate('/flight-details', { 
                        state: { 
                          flight: flight,
                          searchParams: {
                            tripType,
                            travelClass,
                            departure,
                            arrival,
                            departureCode,
                            arrivalCode,
                            departureDate,
                            arrivalDate,
                            passengers
                          }
                        } 
                      })}
                      className="px-4 py-2 border-2 border-[#5a8fa9] text-[#5a8fa9] rounded hover:bg-[#5a8fa9] hover:text-white transition-colors text-sm font-medium"
                    >
                      Flight Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Promotional Banner */}
      <div className="mt-12 bg-gradient-to-r from-[#5a8fa9] to-white rounded-t-3xl overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-8 py-12">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h2 className="text-3xl font-bold text-white mb-4">Don't miss a great deal</h2>
              <p className="text-white/90 mb-6 max-w-md">
                Stay one step ahead. Find the best value travel with the latest deal, tips and news.
              </p>
              <div className="flex items-center gap-3 mb-4">
                <input 
                  type="email" 
                  placeholder="Email address" 
                  className="px-4 py-2 rounded-lg bg-white/90 border-none focus:outline-none focus:ring-2 focus:ring-white text-gray-800"
                />
                <button className="px-6 py-2 bg-white text-[#5a8fa9] rounded-lg font-medium hover:bg-gray-100 transition-colors">
                  Get email alert
                </button>
              </div>
              <p className="text-white/80 text-sm">
                You can unsubscribe any time, Read our{" "}
                <a href="#" className="text-white underline">Privacy & Policy</a> for more info.
              </p>
            </div>
            <div className="flex-shrink-0 ml-8">
              <div className="w-64 h-64 flex items-center justify-center">
                <Plane className="w-full h-full text-white/20" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Links */}
      <div className="bg-white border-t">
        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="grid grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-gray-800 mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-[#5a8fa9]">About Us</a></li>
                <li><a href="#" className="hover:text-[#5a8fa9]">Careers</a></li>
                <li><a href="#" className="hover:text-[#5a8fa9]">Press</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-4">Contact</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-[#5a8fa9]">Help</a></li>
                <li><a href="#" className="hover:text-[#5a8fa9]">Support</a></li>
                <li><a href="#" className="hover:text-[#5a8fa9]">Contact Us</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-4">Explore</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-[#5a8fa9]">Destinations</a></li>
                <li><a href="#" className="hover:text-[#5a8fa9]">Travel Guides</a></li>
                <li><a href="#" className="hover:text-[#5a8fa9]">Blog</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-4">Get the FLY App</h3>
              <div className="space-y-2">
                <button className="w-full px-4 py-2 bg-gray-800 text-white rounded flex items-center justify-center gap-2 hover:bg-gray-700 transition-colors">
                  <span className="text-sm font-medium">GET IT ON</span>
                  <span className="text-xs">Google Play</span>
                </button>
                <button className="w-full px-4 py-2 bg-gray-800 text-white rounded flex items-center justify-center gap-2 hover:bg-gray-700 transition-colors">
                  <span className="text-sm font-medium">GET IT ON</span>
                  <span className="text-xs">App Store</span>
                </button>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              © 2024 FLY, Inc., an FLY Group company. All rights reserved
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-gray-500 hover:text-[#5a8fa9] transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-500 hover:text-[#5a8fa9] transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-500 hover:text-[#5a8fa9] transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
