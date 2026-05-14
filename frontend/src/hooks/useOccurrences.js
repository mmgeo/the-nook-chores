import { useState, useCallback } from "react";
import client from "../api/client";

export function useOccurrences() {
  const [occurrences, setOccurrences] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRange = useCallback(async (start, end) => {
    setLoading(true);
    const res = await client.get("/chore_occurrences", {
      params: { start, end },
    });
    setOccurrences(res.data);
    setLoading(false);
    return res.data;
  }, []);

  const updateStatus = async (id, status, notes = "") => {
    const res = await client.patch(`/chore_occurrences/${id}`, {
      chore_occurrence: { status, notes },
    });
    setOccurrences((prev) =>
      prev.map((o) => (o.id === id ? res.data : o))
    );
    return res.data;
  };

  return { occurrences, loading, fetchRange, updateStatus };
}
