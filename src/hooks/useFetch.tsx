import { useEffect, useState } from "react";
import { fetchDataFromApi } from "../utils/api";
import { decodeEventsResponse, sortEventsByDate } from "../utils/functions";
const useFetch = (url: string) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setData(null);
    setError("");

    fetchDataFromApi(url)
      .then((res: any) => {
        setTimeout(() => {
          setLoading(false);
          if (res?.name === "AxiosError") {
            setData(null);
            return;
          }
          const decoded = decodeEventsResponse(res);
          // Event lists: events still to come first, soonest first
          if (
            decoded &&
            Array.isArray(decoded.data) &&
            decoded.data.length > 0 &&
            decoded.data[0] &&
            decoded.data[0].from_date
          ) {
            setData({ ...decoded, data: sortEventsByDate(decoded.data) });
          } else {
            setData(decoded);
          }
        }, 3000 * 1);
      })
      .catch((err: any) => {
        setLoading(false);
        setError("Une erreur est survenue !");
      });
  }, [url]);

  return { data, loading, error };
};

export default useFetch;
