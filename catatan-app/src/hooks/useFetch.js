import { useState, useEffect, useCallback, useRef } from "react";

export default function useFetch(url, options = {}, autoRun = true) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const optionsRef = useRef(options);
  optionsRef.current = options;

  const run = useCallback(
    async (overrideOptions) => {
      if (!url) return null;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(url, overrideOptions ?? optionsRef.current);
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();
        setData(json);
        setLoading(false);
        return json;
      } catch (err) {
        setError(err);
        setLoading(false);
        throw err;
      }
    },
    [url]
  );

  useEffect(() => {
    if (autoRun && url) {
      run();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, autoRun]);

  return { data, loading, error, refetch: run };
}