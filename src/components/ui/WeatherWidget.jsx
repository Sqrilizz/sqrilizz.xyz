import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=59.437&longitude=24.7536&current=temperature_2m,weather_code&timezone=auto";
const REFRESH_INTERVAL_MS = 30 * 60 * 1000;

function getWeatherDescription(code, t) {
  if (code <= 1) return t("weatherClear");
  if (code <= 3) return t("weatherCloudy");
  if (code <= 48) return t("weatherFoggy");
  if (code <= 65) return t("weatherRain");
  if (code <= 77) return t("weatherSnow");
  if (code <= 82) return t("weatherShowers");
  return t("weatherStorm");
}

export default function WeatherWidget() {
  const { t } = useTranslation();
  const [temperature, setTemperature] = useState(null);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadWeather = async () => {
      try {
        const response = await fetch(WEATHER_URL, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Weather unavailable");
        const data = await response.json();
        if (!active) return;

        setTemperature(Math.round(data.current.temperature_2m));
        setDescription(
          getWeatherDescription(data.current.weather_code, t),
        );
      } catch {
        if (active) {
          setTemperature(null);
          setDescription("");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadWeather();
    const interval = window.setInterval(
      loadWeather,
      REFRESH_INTERVAL_MS,
    );

    return () => {
      active = false;
      controller.abort();
      window.clearInterval(interval);
    };
  }, [t]);

  if (loading) {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-3 w-24 animate-pulse rounded bg-zinc-800/80"
      />
    );
  }

  if (temperature === null) {
    return <span aria-hidden="true" className="inline-block min-h-4 w-24" />;
  }

  return (
    <span className="text-zinc-500">
      {temperature}°C · {description}
    </span>
  );
}
