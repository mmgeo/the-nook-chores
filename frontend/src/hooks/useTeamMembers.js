import { useState, useEffect, useCallback } from "react";
import client from "../api/client";

export function useTeamMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    const res = await client.get("/team_members");
    setMembers(res.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const create = async (data) => {
    const res = await client.post("/team_members", { team_member: data });
    setMembers((prev) => [...prev, res.data]);
    return res.data;
  };

  const remove = async (id) => {
    await client.delete(`/team_members/${id}`);
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  return { members, loading, create, remove, refresh: fetch };
}
