import { useContext, useEffect, useState } from "react";
import { UserContext } from "../context/user.context";
import mixpanel from "../libs/mixpanel";

export function useDebounce<T>(value: T, delay?: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  const { canvaId, user } = useContext(UserContext);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);

      if (value?.length > 0) {
        mixpanel.track("Canva user search on gallery", {
          searchTerm: value,
          distinct_id: user?.uid && user?.uid,
          userId: user?.uid,
          canvaUserId: user?.canvaId || canvaId,
        });
      }
    }, delay || 500);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
