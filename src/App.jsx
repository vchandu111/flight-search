import { Routes, Route, Navigate } from "react-router-dom";
import FlightSearch from "./posts/FlightSearch";
import FlightSearchNew from "./posts/FlightSearchNew";
import FlightResults from "./posts/FlightResults";
import FlightDetails from "./posts/FlightDetails";
import Checkout from "./posts/Checkout";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/flight-search" replace />} />
      <Route path="/flight-search" element={<FlightSearch />} />
      <Route path="/flight-search-new" element={<FlightSearchNew />} />
      <Route path="/flight-results" element={<FlightResults />} />
      <Route path="/flight-details" element={<FlightDetails />} />
      <Route path="/checkout" element={<Checkout />} />
    </Routes>
  );
}
