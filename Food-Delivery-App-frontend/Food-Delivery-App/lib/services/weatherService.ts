export type WeatherInfo = {
  weather: string;
  temperature: number;
  humidity: number;
  rainMm: number;
};

const OPENWEATHER_API_KEY = process.env.EXPO_PUBLIC_WEATHER_API_KEY;

const mapWeather = (apiWeather: string) => {
  switch (apiWeather) {
    case "Clear":
      return "Sunny";
    case "Clouds":
      return "Cloudy";
    case "Rain":
    case "Drizzle":
    case "Thunderstorm":
      return "Rainy";
    case "Mist":
    case "Fog":
    case "Haze":
      return "Cloudy";
    default:
      return "Cloudy";
  }
};

export const getWeatherByCoordinates = async (
  latitude: number,
  longitude: number,
): Promise<WeatherInfo> => {
  try {
    if (!OPENWEATHER_API_KEY) {
      throw new Error("Missing EXPO_PUBLIC_WEATHER_API_KEY");
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${OPENWEATHER_API_KEY}&units=metric`;

    const res = await fetch(url);

    if (!res.ok) {
      throw new Error(`Weather API Error (${res.status})`);
    }

    const data = await res.json();

    return {
      weather: mapWeather(data?.weather?.[0]?.main),
      temperature: Number(data?.main?.temp ?? 28),
      humidity: Number(data?.main?.humidity ?? 70),
      rainMm: Number(data?.rain?.["1h"] ?? 0),
    };
  } catch (error) {
    console.log("WEATHER ERROR:", error);

    return {
      weather: "Cloudy",
      temperature: 28,
      humidity: 70,
      rainMm: 0,
    };
  }
};
