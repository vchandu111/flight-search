import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, CreditCard, Calendar, Eye, EyeOff, Plane } from "lucide-react";

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const flightData = location.state?.flight || null;
  const selectedSeats = location.state?.selectedSeats || {};
  const searchParams = location.state?.searchParams || {};
  const passengers = searchParams.passengers || { adults: 1, children: 0, infantsInSeat: 0, infantsOnLap: 0 };

  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardNumber, setCardNumber] = useState("322 0000 0000 0000");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [nameOnCard, setNameOnCard] = useState("");
  const [showCvv, setShowCvv] = useState(false);
  const [saveCard, setSaveCard] = useState(false);

  const totalPassengers = (passengers.adults || 0) + (passengers.children || 0) + (passengers.infantsInSeat || 0) + (passengers.infantsOnLap || 0);

  // Get currency from flight data
  const currency = flightData?.currency || 'USD';
  const currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : currency === 'INR' ? '₹' : currency;

  const tripType = searchParams.tripType || "One-way";
  const isRoundTrip = tripType === "Round-trip" || tripType === "Round trip";

  // Calculate pricing
  const baseFare = flightData?.price || 0;
  const outboundPrice = flightData?.outboundPrice ?? (isRoundTrip ? Math.round(baseFare / 2) : baseFare);
  const returnPrice = flightData?.returnPrice ?? (isRoundTrip ? Math.round(baseFare / 2) : 0);
  
  const baseFareOriginal = Math.round(baseFare * 1.075); // 7.5% markup for "original" price
  const outboundPriceOriginal = Math.round(outboundPrice * 1.075);
  const returnPriceOriginal = Math.round(returnPrice * 1.075);
  
  const taxes = Math.round(baseFare * 0.025); // 2.5% taxes
  const outboundTaxes = Math.round(outboundPrice * 0.025);
  const returnTaxes = Math.round(returnPrice * 0.025);
  
  const taxesOriginal = Math.round(taxes * 1.1); // 10% markup
  const outboundTaxesOriginal = Math.round(outboundTaxes * 1.1);
  const returnTaxesOriginal = Math.round(returnTaxes * 1.1);
  
  const convenienceFee = 50;
  const flexMax = 50;
  const totalAmount = baseFare + taxes + convenienceFee + flexMax;

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\D/g, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 6);
    }
    return v;
  };

  if (!flightData) {
    return (
      <div className="min-h-screen bg-[#84acbf] flex items-center justify-center">
        <div className="text-center">
          <p className="text-white mb-4">No flight data available</p>
          <button
            onClick={() => navigate('/flight-results')}
            className="px-4 py-2 bg-white text-[#5a8fa9] rounded-lg hover:bg-gray-50 transition-colors"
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
      <div className="text-center pt-8 pb-4">
        <h1 className="text-xl font-medium text-[#5a8fa9]">
          Checkout
        </h1>
      </div>

      {/* Navigation Bar */}
      <nav className="bg-white px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          {/* Logo */}
          <div className="text-2xl font-bold text-[#5a8fa9] tracking-tight font-sans">
            FLY
          </div>
          
          {/* Navigation Links */}
          <div className="flex items-center gap-6">
            <a href="#" className="text-gray-600 hover:text-[#5a8fa9] transition-colors text-sm">
              Packages
            </a>
            <a href="#" className="text-gray-600 hover:text-[#5a8fa9] transition-colors text-sm">
              Tours & Activites
            </a>
            <a href="#" className="text-[#5a8fa9] font-medium border-b-2 border-[#5a8fa9] pb-1 text-sm">
              Flights
            </a>
          </div>
        </div>
        
        {/* Login Link */}
        <a href="#" className="text-gray-600 hover:text-[#5a8fa9] transition-colors text-sm">
          Login
        </a>
      </nav>

      {/* Breadcrumb */}
      <div className="px-8 py-4">
        <div className="text-sm text-white/80">
          Homepage / Flights / My Cart / <span className="underline">Checkout</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-8 pb-12">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Payment Method */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              {/* Payment Method Header */}
              <div className="bg-[#5a8fa9] text-white px-6 py-4">
                <h2 className="text-xl font-semibold">Payment Method</h2>
              </div>

              <div className="p-6 space-y-6">
                {/* Payment Options */}
                <div className="space-y-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      value="netbanking"
                      checked={paymentMethod === "netbanking"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-5 h-5 text-[#5a8fa9]"
                    />
                    <span className="text-gray-700">Netbanking</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      value="card"
                      checked={paymentMethod === "card"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-5 h-5 text-[#5a8fa9]"
                    />
                    <span className="text-gray-700">Credit / Debit Card</span>
                    <div className="flex items-center gap-2 ml-auto">
                      <img src="https://logos-world.net/wp-content/uploads/2020/04/RuPay-Logo.png" alt="RuPay" className="h-6" />
                      <img src="https://logos-world.net/wp-content/uploads/2020/04/Visa-Logo.png" alt="VISA" className="h-6" />
                      <img src="https://logos-world.net/wp-content/uploads/2020/04/Mastercard-Logo.png" alt="Mastercard" className="h-6" />
                    </div>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      value="upi"
                      checked={paymentMethod === "upi"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-5 h-5 text-[#5a8fa9]"
                    />
                    <span className="text-gray-700">UPI</span>
                  </label>
                </div>

                {/* Card Details Form */}
                {paymentMethod === "card" && (
                  <div className="space-y-4 pt-4 border-t">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Credit Card Number*
                      </label>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                          maxLength={19}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5a8fa9] focus:border-transparent"
                          placeholder="322 0000 0000 0000"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Expiry*
                        </label>
                        <div className="relative">
                          <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="text"
                            value={expiry}
                            onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                            maxLength={7}
                            className="w-full pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5a8fa9] focus:border-transparent"
                            placeholder="mm/yyyy"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          CVV/CVC*
                        </label>
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setShowCvv(!showCvv)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2"
                          >
                            {showCvv ? (
                              <EyeOff className="w-5 h-5 text-gray-400" />
                            ) : (
                              <Eye className="w-5 h-5 text-gray-400" />
                            )}
                          </button>
                          <input
                            type={showCvv ? "text" : "password"}
                            value={cvv}
                            onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                            maxLength={3}
                            className="w-full pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5a8fa9] focus:border-transparent"
                            placeholder="..."
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Name on Card
                      </label>
                      <input
                        type="text"
                        value={nameOnCard}
                        onChange={(e) => setNameOnCard(e.target.value)}
                        className="w-full py-3 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5a8fa9] focus:border-transparent"
                        placeholder="XXXXXXXXXXX"
                      />
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveCard}
                        onChange={(e) => setSaveCard(e.target.checked)}
                        className="w-4 h-4 text-[#5a8fa9] rounded"
                      />
                      <span className="text-sm text-gray-600">Save card as per RBI guidelines</span>
                    </label>
                  </div>
                )}

                {/* Pay Now Button */}
                <div className="flex justify-end pt-4 border-t">
                  <button
                    onClick={() => {
                      // Handle payment processing
                      alert('Payment processed successfully!');
                    }}
                    className="px-8 py-3 bg-[#5a8fa9] text-white rounded-lg hover:bg-[#4a7f99] transition-colors font-semibold"
                  >
                    Pay Now
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Summary */}
          <div className="lg:col-span-1 space-y-6">
            {/* You Pay */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">You Pay</h3>
              <div className="space-y-3">
                {isRoundTrip ? (
                  <>
                    {/* Outbound Flight Pricing */}
                    <div className="pb-3 border-b">
                      <div className="text-xs font-medium text-gray-500 mb-2">Outbound Flight</div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-600">Base Fare ({totalPassengers} Traveller{totalPassengers > 1 ? 's' : ''})</span>
                        <div className="text-right">
                          <span className="text-sm text-gray-400 line-through mr-2">{currencySymbol}{outboundPriceOriginal.toLocaleString()}</span>
                          <span className="text-sm font-semibold text-gray-800">{currencySymbol}{outboundPrice.toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Taxes And Fees</span>
                        <div className="text-right">
                          <span className="text-sm text-gray-400 line-through mr-2">{currencySymbol}{outboundTaxesOriginal.toLocaleString()}</span>
                          <span className="text-sm font-semibold text-gray-800">{currencySymbol}{outboundTaxes.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Return Flight Pricing */}
                    <div className="pb-3 border-b">
                      <div className="text-xs font-medium text-gray-500 mb-2">Return Flight</div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-600">Base Fare ({totalPassengers} Traveller{totalPassengers > 1 ? 's' : ''})</span>
                        <div className="text-right">
                          <span className="text-sm text-gray-400 line-through mr-2">{currencySymbol}{returnPriceOriginal.toLocaleString()}</span>
                          <span className="text-sm font-semibold text-gray-800">{currencySymbol}{returnPrice.toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Taxes And Fees</span>
                        <div className="text-right">
                          <span className="text-sm text-gray-400 line-through mr-2">{currencySymbol}{returnTaxesOriginal.toLocaleString()}</span>
                          <span className="text-sm font-semibold text-gray-800">{currencySymbol}{returnTaxes.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {/* One-way Flight Pricing */}
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Base Fare ({totalPassengers} Traveller{totalPassengers > 1 ? 's' : ''})</span>
                      <div className="text-right">
                        <span className="text-sm text-gray-400 line-through mr-2">{currencySymbol}{baseFareOriginal.toLocaleString()}</span>
                        <span className="text-sm font-semibold text-gray-800">{currencySymbol}{baseFare.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Taxes And Fees</span>
                      <div className="text-right">
                        <span className="text-sm text-gray-400 line-through mr-2">{currencySymbol}{taxesOriginal.toLocaleString()}</span>
                        <span className="text-sm font-semibold text-gray-800">{currencySymbol}{taxes.toLocaleString()}</span>
                      </div>
                    </div>
                  </>
                )}

                {/* Additional Fees */}
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">CT FlexMax</span>
                  <span className="text-sm font-semibold text-gray-800">{currencySymbol}{flexMax}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Convenience Fee</span>
                  <span className="text-sm font-semibold text-gray-800">{currencySymbol}{convenienceFee}</span>
                </div>
                <div className="pt-3 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-800">Total</span>
                    <span className="text-lg font-bold text-[#5a8fa9]">{currencySymbol}{totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Booking Summary */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Booking Summary</h3>
              <div className="space-y-4">
                {/* Outbound Flight */}
                <div>
                  <div className="flex items-start gap-2 mb-2">
                    <Plane className="w-4 h-4 text-[#5a8fa9] mt-1" />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-800">
                        {flightData.from} ({flightData.from}) → {flightData.to} ({flightData.to})
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        {flightData.departure}, {flightData.departureDate} - {flightData.arrival}, {flightData.arrivalDate}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Return Flight */}
                {searchParams.tripType === "Round-trip" && flightData.returnDeparture && (
                  <div>
                    <div className="flex items-start gap-2 mb-2">
                      <Plane className="w-4 h-4 text-[#5a8fa9] mt-1" />
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-800">
                          {flightData.to} ({flightData.to}) → {flightData.from} ({flightData.from})
                        </div>
                        <div className="text-xs text-gray-600 mt-1">
                          {flightData.returnDeparture}, {flightData.returnDepartureDate} - {flightData.returnArrival}, {flightData.returnArrivalDate}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Traveller Info */}
                <div className="pt-3 border-t">
                  <div className="text-sm text-gray-600">
                    {totalPassengers} Traveller{totalPassengers > 1 ? 's' : ''}
                  </div>
                  {Object.keys(selectedSeats).length > 0 && (
                    <div className="text-xs text-gray-500 mt-1">
                      Seats: {Object.keys(selectedSeats).join(', ')}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Billing Details */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Billing Details</h3>
                <button className="text-sm text-[#5a8fa9] hover:underline">Edit</button>
              </div>
              <div className="text-sm text-gray-600">
                Karnataka, 560300
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
