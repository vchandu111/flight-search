import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function DualMonthCalendar({ 
  checkInDate, 
  checkOutDate, 
  onCheckInSelect, 
  onCheckOutSelect,
  minDate,
  onClose,
  singleMonth = false
}) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    if (checkInDate) {
      const date = new Date(checkInDate);
      return new Date(date.getFullYear(), date.getMonth(), 1);
    }
    return new Date();
  });

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const formatMonthYear = (date) => {
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  const isSameDay = (date1, date2) => {
    if (!date1 || !date2) return false;
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    d1.setHours(0, 0, 0, 0);
    d2.setHours(0, 0, 0, 0);
    return d1.getTime() === d2.getTime();
  };

  const isDateInRange = (date, start, end) => {
    if (!start || !end) return false;
    const d = new Date(date);
    const s = new Date(start);
    const e = new Date(end);
    d.setHours(0, 0, 0, 0);
    s.setHours(0, 0, 0, 0);
    e.setHours(0, 0, 0, 0);
    return d.getTime() > s.getTime() && d.getTime() < e.getTime();
  };

  const isDateDisabled = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Disable dates before today
    if (date < today) {
      return true;
    }
    
    if (minDate) {
      const min = new Date(minDate);
      min.setHours(0, 0, 0, 0);
      return date < min;
    }
    return false;
  };

  const handleDateClick = (day, month, year) => {
    const selectedDate = new Date(year, month, day);
    selectedDate.setHours(0, 0, 0, 0);

    if (isDateDisabled(selectedDate)) return;

    const checkIn = checkInDate ? new Date(checkInDate) : null;
    const checkOut = checkOutDate ? new Date(checkOutDate) : null;
    
    if (checkIn) checkIn.setHours(0, 0, 0, 0);
    if (checkOut) checkOut.setHours(0, 0, 0, 0);

    const dateString = selectedDate.toISOString().split('T')[0];
    const selectedTime = selectedDate.getTime();

    // If no check-in date, set check-in
    if (!checkIn) {
      onCheckInSelect(dateString);
    } 
    // If check-in exists but no check-out, set check-out if after check-in
    else if (!checkOut) {
      if (selectedTime >= checkIn.getTime()) {
        onCheckOutSelect(dateString);
        // Close calendar when both dates are selected
        setTimeout(() => {
          if (onClose) onClose();
        }, 100);
      } else {
        // If selected date is before check-in, set as new check-in
        onCheckInSelect(dateString);
        onCheckOutSelect(null);
      }
    }
    // If both dates exist, clicking a date resets to that date as check-in
    else {
      if (selectedTime < checkIn.getTime()) {
        // Before current check-in - set as new check-in
        onCheckInSelect(dateString);
        onCheckOutSelect(null);
      } else if (selectedTime >= checkIn.getTime() && selectedTime <= checkOut.getTime()) {
        // Between check-in and check-out - set as new check-out
        onCheckOutSelect(dateString);
        // Close calendar when both dates are selected
        setTimeout(() => {
          if (onClose) onClose();
        }, 100);
      } else {
        // After check-out - set as new check-in
        onCheckInSelect(dateString);
        onCheckOutSelect(null);
      }
    }
  };

  const renderCalendar = (monthOffset = 0, showNavigation = false) => {
    const month = new Date(currentMonth);
    month.setMonth(month.getMonth() + monthOffset);
    
    const daysInMonth = getDaysInMonth(month);
    const firstDay = getFirstDayOfMonth(month);
    const days = [];
    
    // Adjust first day (Monday = 0, Sunday = 6)
    const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1;
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < adjustedFirstDay; i++) {
      days.push(<div key={`empty-${i}`} className="w-8 h-8 sm:w-10 sm:h-10"></div>);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(month.getFullYear(), month.getMonth(), day);
      date.setHours(0, 0, 0, 0);
      
      // Parse check-in and check-out dates properly
      let checkIn = null;
      let checkOut = null;
      
      if (checkInDate) {
        checkIn = new Date(checkInDate);
        checkIn.setHours(0, 0, 0, 0);
      }
      
      if (checkOutDate) {
        checkOut = new Date(checkOutDate);
        checkOut.setHours(0, 0, 0, 0);
      }
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const dateTime = date.getTime();
      const checkInTime = checkIn ? checkIn.getTime() : null;
      const checkOutTime = checkOut ? checkOut.getTime() : null;
      const todayTime = today.getTime();
      
      const isCheckIn = checkInTime !== null && dateTime === checkInTime;
      const isCheckOut = checkOutTime !== null && dateTime === checkOutTime;
      const isInRange = checkInTime !== null && checkOutTime !== null && 
                        dateTime > checkInTime && dateTime < checkOutTime;
      const isDisabled = isDateDisabled(date);
      const isToday = dateTime === todayTime;
      
      days.push(
        <button
          key={day}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!isDisabled) {
              handleDateClick(day, month.getMonth(), month.getFullYear());
            }
          }}
          disabled={isDisabled}
          className={`
            w-8 h-8 sm:w-10 sm:h-10 rounded-lg text-xs sm:text-sm font-medium transition-colors
            ${isDisabled 
              ? 'text-gray-300 cursor-not-allowed opacity-50' 
              : isCheckIn || isCheckOut
              ? 'bg-blue-600 text-white hover:bg-blue-700 font-semibold'
              : isInRange
              ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
              : isToday
              ? 'bg-gray-200 text-gray-900 hover:bg-gray-300 font-semibold border-2 border-gray-400'
              : 'text-gray-700 hover:bg-gray-100'
            }
          `}
        >
          {day}
        </button>
      );
    }
    
    return (
      <>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
            <div key={day} className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-xs font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-1">
          {days}
        </div>
      </>
    );
  };

  // Calculate next month for display
  const nextMonth = new Date(currentMonth);
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  return (
    <div className="bg-white rounded-xl shadow-2xl border border-gray-200 p-4 sm:p-6 z-[1000]">
      {/* Header with options */}
      <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6 pb-3 sm:pb-4 border-b">
        <button className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg text-xs sm:text-sm font-medium">
          Calendar
        </button>
        <button className="px-3 sm:px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg text-xs sm:text-sm font-medium transition-colors">
          I'm flexible
        </button>
      </div>

      {/* Calendar - Single or Dual Month */}
      {singleMonth ? (
        <div className="flex-1 max-w-md mx-auto">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => {
                const newMonth = new Date(currentMonth);
                newMonth.setMonth(newMonth.getMonth() - 1);
                setCurrentMonth(newMonth);
              }}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
            </button>
            <h3 className="text-xs sm:text-sm font-semibold text-gray-800">
              {formatMonthYear(currentMonth)}
            </h3>
            <button
              onClick={() => {
                const newMonth = new Date(currentMonth);
                newMonth.setMonth(newMonth.getMonth() + 1);
                setCurrentMonth(newMonth);
              }}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
            </button>
          </div>
          {renderCalendar(0, false)}
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => {
                  const newMonth = new Date(currentMonth);
                  newMonth.setMonth(newMonth.getMonth() - 1);
                  setCurrentMonth(newMonth);
                }}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
              </button>
              <h3 className="text-xs sm:text-sm font-semibold text-gray-800">
                {formatMonthYear(currentMonth)}
              </h3>
              <div className="w-8 sm:w-10"></div>
            </div>
            {renderCalendar(0, false)}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-8 sm:w-10"></div>
              <h3 className="text-xs sm:text-sm font-semibold text-gray-800">
                {formatMonthYear(nextMonth)}
              </h3>
              <button
                onClick={() => {
                  const newMonth = new Date(currentMonth);
                  newMonth.setMonth(newMonth.getMonth() + 1);
                  setCurrentMonth(newMonth);
                }}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
              </button>
            </div>
            {renderCalendar(1, false)}
          </div>
        </div>
      )}
    </div>
  );
}
