# ✈️ Flight Booking Application

A modern, responsive flight booking web application built with React and Vite. This application provides a seamless user experience for searching flights, viewing results, and completing bookings with an intuitive interface.

![React](https://img.shields.io/badge/React-19.1.1-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7.1.7-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.18-38B2AC?logo=tailwind-css&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

## 🌟 Features

### 🔍 Flight Search
- **Smart Airport Autocomplete**: Real-time airport search with IATA code suggestions
- **Flexible Trip Options**: Support for Round Trip and One-Way flights
- **Dual Month Calendar**: Beautiful calendar component with conditional rendering
  - Single month view for one-way trips
  - Dual month view for round trips
- **Passenger Management**: Comprehensive passenger selector with support for:
  - Adults
  - Children
  - Infants (in seat and on lap)
- **Travel Class Selection**: Choose from Economy, Premium Economy, Business, or First Class
- **Form Validation**: Real-time validation ensuring all required fields are completed before search

### 📊 Flight Results
- **Interactive Results Display**: View available flights with detailed information
- **Price Comparison Charts**: Visual data representation using Chart.js
- **Filtering & Sorting**: Easy-to-use filters for refining search results
- **Responsive Design**: Optimized for all screen sizes

### 🎫 Flight Details
- **Comprehensive Flight Information**: Detailed view of selected flight
- **Seat Selection**: Interactive seat map (if applicable)
- **Additional Services**: Add-ons and extras selection

### 💳 Checkout
- **Secure Checkout Process**: Streamlined booking flow
- **Payment Integration Ready**: Structured for payment gateway integration
- **Booking Confirmation**: Clear confirmation and summary

## 🛠️ Tech Stack

- **Frontend Framework**: React 19.1.1
- **Build Tool**: Vite 7.1.7
- **Styling**: Tailwind CSS 3.4.18
- **Routing**: React Router DOM 7.9.5
- **Icons**: Lucide React
- **Charts**: Chart.js & React Chart.js 2
- **Code Highlighting**: React Syntax Highlighter
- **Development**: ESLint, PostCSS, Autoprefixer

## 📁 Project Structure

```
flights/
├── public/                 # Static assets
├── src/
│   ├── assets/            # Images and media files
│   │   ├── dashboard.jpg
│   │   ├── travel.jpg
│   │   └── ...
│   ├── components/        # Reusable components
│   │   ├── AirportInput.jsx
│   │   ├── DualMonthCalendar.jsx
│   │   └── PassengerSelector.jsx
│   ├── hooks/             # Custom React hooks
│   │   ├── useAirportAutocomplete.js
│   │   └── usePassengers.js
│   ├── posts/             # Page components
│   │   ├── FlightSearch.jsx
│   │   ├── FlightResults.jsx
│   │   ├── FlightDetails.jsx
│   │   └── Checkout.jsx
│   ├── App.jsx            # Main app component with routing
│   ├── main.jsx           # Entry point
│   └── index.css          # Global styles
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd flights
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` to view the application

### Available Scripts

- `npm run dev` - Start development server with hot module replacement
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint to check code quality

## 🎨 Key Components

### AirportInput
Autocomplete input component for airport selection with IATA code support.

### DualMonthCalendar
Custom calendar component that adapts based on trip type:
- **One-way**: Single month view
- **Round trip**: Dual month view for easy date range selection

### PassengerSelector
Comprehensive passenger selection component with support for multiple passenger types and age groups.

## 🎯 Routes

- `/` - Redirects to `/flight-search`
- `/flight-search` - Main flight search page
- `/flight-results` - Display search results
- `/flight-details` - Detailed flight information
- `/checkout` - Booking checkout process

## 🎨 Design Features

- **Modern UI**: Clean, minimalist design with teal color scheme
- **Responsive Layout**: Mobile-first approach ensuring great UX on all devices
- **Smooth Animations**: Transitions and hover effects for better interactivity
- **Accessible**: Semantic HTML and ARIA-friendly components
- **Image Overlays**: Beautiful background images with overlay effects

## 🔧 Configuration

### Tailwind CSS
The project uses Tailwind CSS for styling. Configuration can be found in `tailwind.config.js`.

### Vite
Build configuration is in `vite.config.js`. The project uses Vite's React plugin for fast development and optimized builds.

## 📝 Development Notes

- The application uses React Router for client-side routing
- State management is handled with React hooks (useState, useEffect)
- Custom hooks are used for reusable logic (airport autocomplete, passenger management)
- Form validation ensures data integrity before navigation
- Calendar component supports conditional rendering based on trip type

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Built with ❤️ for modern flight booking experiences.

---

**Note**: This is a frontend application. Backend API integration would be required for production use.
