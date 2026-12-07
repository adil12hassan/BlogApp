import { useCallback, useEffect, useState } from "react";
import { userRequest } from "./userApi";

export default function useUserCollection(path) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    userRequest(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted)
          setResult({
            path,
            revision,
            items: Array.isArray(data)
              ? data
              : data?.items || data?.posts || [],
            error: "",
          });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({
            path,
            revision,
            items: [],
            error: error.message || "Could not load this section.",
          });
      });
    return () => controller.abort();
  }, [path, revision]);

  const current = result?.path === path && result?.revision === revision;
  return {
    items: current ? result.items : [],
    loading: !current,
    error: current ? result.error : "",
    refresh,
  };
}
