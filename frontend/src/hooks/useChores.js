import { useState, useEffect, useCallback } from "react";
import client from "../api/client";

export function useChores() {
  const [chores, setChores] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    const res = await client.get("/chores");
    setChores(res.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const create = async (data) => {
    const res = await client.post("/chores", { chore: data });
    setChores((prev) => [...prev, res.data]);
    return res.data;
  };

  const update = async (id, data) => {
    const res = await client.patch(`/chores/${id}`, { chore: data });
    setChores((prev) => prev.map((c) => (c.id === id ? res.data : c)));
    return res.data;
  };

  const remove = async (id) => {
    await client.delete(`/chores/${id}`);
    setChores((prev) => prev.filter((c) => c.id !== id));
  };

  return { chores, loading, create, update, remove, refresh: fetch };
}
