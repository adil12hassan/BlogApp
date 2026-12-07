import { useEffect, useState } from "react";
import { publicFetch, invalidatePublicCache } from "../lib/publicCache";

export default function usePublicCollection(resource) {
  const [result, setResult] = useState(null);
  const [version, setVersion] = useState(0);
  const key = `${resource}:${version}`;
  useEffect(() => {
    const controller = new AbortController();
    publicFetch(`/api/${resource}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok || !Array.isArray(data))
          throw new Error(
            response.status === 429
              ? "Please wait a few minutes before trying again."
              : "We couldn’t load this collection. Please try again.",
          );
        if (!controller.signal.aborted)
          setResult({ key, items: data, error: "" });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({ key, items: [], error: error.message });
      });
    return () => controller.abort();
  }, [resource, key]);
  return {
    items: result?.key === key ? result.items : [],
    loading: result?.key !== key,
    error: result?.key === key ? result.error : "",
    retry: () => {
      invalidatePublicCache();
      setVersion((v) => v + 1);
    },
  };
}
