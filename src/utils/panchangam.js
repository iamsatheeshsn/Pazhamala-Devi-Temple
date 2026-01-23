export const getRahuKalam = (date) => {
  const day = date.getDay(); // 0 = Sunday, 1 = Monday, etc.
  
  // Standard Rahu Kalam times (approximate for standard 6AM sunrise)
  const rahulTimes = {
    0: { start: "16:30", end: "18:00" }, // Sunday
    1: { start: "07:30", end: "09:00" }, // Monday
    2: { start: "15:00", end: "16:30" }, // Tuesday
    3: { start: "12:00", end: "13:30" }, // Wednesday
    4: { start: "13:30", end: "15:00" }, // Thursday
    5: { start: "10:30", end: "12:00" }, // Friday
    6: { start: "09:00", end: "10:30" }  // Saturday
  };

  return rahulTimes[day];
};

export const getSunTimes = (date) => {
  // Mock data - in a real app, calculate based on lat/long or API
  return { sunrise: "06:00 AM", sunset: "06:30 PM" };
};

export const getEvents = (date) => {
  const month = date.getMonth();
  const d = date.getDate();
  const year = date.getFullYear();
  
  // Static events for demo (Recurring or specific)
  const events = [];

  // Example: Pournami (Full Moon) - Mock logic (every 29 days from a base date) or hardcoded
  // Let's hardcode a few for demonstration
  const specialDays = [
    { d: 25, m: 0, title: "Pournami" }, // Jan 25
    { d: 10, m: 1, title: "Amavasya" }, // Feb 10
    { d: 8, m: 2, title: "Maha Shivaratri" }, // Mar 8
    { d: 14, m: 3, title: "Vishu" }, // Apr 14
    { d: 23, m: 4, title: "Pournami" },
    { d: 12, m: 9, title: "Vijayadashami" }, // Oct 12
    { d: 1, m: 10, title: "Deepavali" } // Nov 1
  ];

  const match = specialDays.find(e => e.d === d && e.m === month);
  if (match) events.push(match.title);

  // Weekly special
  if (date.getDay() === 5) { // Friday
    events.push("Special Devi Pooja");
  }

  return events;
};

export const getPanchangamData = (date) => {
    return {
        rahuKalam: getRahuKalam(date),
        sunData: getSunTimes(date),
        events: getEvents(date),
        nakshatra: "Karthika", // Mock
        tithi: "Shukla Paksha Dashami" // Mock
    };
};
