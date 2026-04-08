export const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

export const DAYS_SHORT = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
export const DAYS_LETTER = ["S","M","T","W","T","F","S"];

export const MONTH_THEMES = [
  { name:"Arctic",    primary:"#0D2137", accent:"#4A9FD4", light:"#E6F1FB", dark:"#0C447C", gradient:"135deg,#0D2137,#1A3F6F,#2A6095" },
  { name:"Velvet",    primary:"#3D0B25", accent:"#D45885", light:"#FBEAF0", dark:"#72243E", gradient:"135deg,#3D0B25,#6B1642,#9C2D60" },
  { name:"Verdant",   primary:"#0A2415", accent:"#2BBF7A", light:"#E1F5EE", dark:"#085041", gradient:"135deg,#0A2415,#145C30,#1E8C4A" },
  { name:"Bloom",     primary:"#1A1040", accent:"#9070E0", light:"#EEEDFE", dark:"#3C3489", gradient:"135deg,#1A1040,#342080,#5040B0" },
  { name:"Meadow",    primary:"#0E2A0A", accent:"#5EC43A", light:"#EAF3DE", dark:"#27500A", gradient:"135deg,#0E2A0A,#1E5C12,#308C20" },
  { name:"Solstice",  primary:"#2A1800", accent:"#E09B30", light:"#FEF3E0", dark:"#633806", gradient:"135deg,#2A1800,#5C3800,#8C6000" },
  { name:"Lagoon",    primary:"#001830", accent:"#30A8D8", light:"#E0F4FB", dark:"#0A3C5C", gradient:"135deg,#001830,#003060,#005890" },
  { name:"Ember",     primary:"#2A0A00", accent:"#E05C2A", light:"#FAECE8", dark:"#712B13", gradient:"135deg,#2A0A00,#601800,#983000" },
  { name:"Harvest",   primary:"#1C0800", accent:"#CC7020", light:"#FAF0E0", dark:"#4A2000", gradient:"135deg,#1C0800,#481400,#782800" },
  { name:"Nocturne",  primary:"#100820", accent:"#8058D0", light:"#F0ECFA", dark:"#2A1860", gradient:"135deg,#100820,#281048,#481C78" },
  { name:"Timber",    primary:"#0E0A04", accent:"#8C6030", light:"#F5EFE5", dark:"#3C2810", gradient:"135deg,#0E0A04,#281800,#4C2800" },
  { name:"Midwinter", primary:"#080C18", accent:"#5080C0", light:"#EAF0FA", dark:"#1A2A50", gradient:"135deg,#080C18,#101C38,#203060" },
];

export const HOLIDAYS = {
  "0-1":  { name: "New Year's Day",    emoji: "🎉" },
  "0-20": { name: "MLK Day",           emoji: "✊" },
  "1-14": { name: "Valentine's Day",   emoji: "❤️" },
  "1-17": { name: "Presidents' Day",   emoji: "🇺🇸" },
  "3-5":  { name: "Easter",            emoji: "🐣" },
  "4-12": { name: "Mother's Day",      emoji: "💐" },
  "5-15": { name: "Father's Day",      emoji: "👔" },
  "5-19": { name: "Juneteenth",        emoji: "✊" },
  "6-4":  { name: "Independence Day",  emoji: "🎆" },
  "8-1":  { name: "Labor Day",         emoji: "💼" },
  "9-13": { name: "Columbus Day",      emoji: "⚓" },
  "10-11":{ name: "Veterans Day",      emoji: "🎖️" },
  "10-27":{ name: "Thanksgiving",      emoji: "🦃" },
  "11-24":{ name: "Christmas Eve",     emoji: "🎄" },
  "11-25":{ name: "Christmas Day",     emoji: "🎁" },
  "11-31":{ name: "New Year's Eve",    emoji: "🥂" },
};

export const EVENT_CATEGORIES = [
  { id: "work",     label: "Work",      color: "#378ADD" },
  { id: "personal", label: "Personal",  color: "#E06090" },
  { id: "health",   label: "Health",    color: "#2BBF7A" },
  { id: "birthday", label: "Birthday",  color: "#E09B30" },
  { id: "travel",   label: "Travel",    color: "#9070E0" },
  { id: "other",    label: "Other",     color: "#888780" },
];

export const MOCK_WEATHER = [
  { icon: "☀️",  high: 72, low: 58, desc: "Sunny" },
  { icon: "⛅",  high: 68, low: 55, desc: "Partly cloudy" },
  { icon: "🌧️", high: 61, low: 50, desc: "Rainy" },
  { icon: "⛈️", high: 64, low: 52, desc: "Thunderstorm" },
  { icon: "🌤️", high: 70, low: 56, desc: "Mostly sunny" },
  { icon: "❄️",  high: 34, low: 24, desc: "Snowy" },
  { icon: "🌫️", high: 58, low: 48, desc: "Foggy" },
  { icon: "🌬️", high: 65, low: 52, desc: "Windy" },
];
