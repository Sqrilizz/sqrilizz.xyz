import { useEffect, useState } from "react";

export function useLocalTime(timeZone = "Europe/Tallinn") {
  const format = () =>
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone,
    }).format(new Date());

  const [time, setTime] = useState(format);

  useEffect(() => {
    setTime(format());
    const interval = window.setInterval(() => setTime(format()), 30000);
    return () => window.clearInterval(interval);
  }, [timeZone]);

  return time;
}
