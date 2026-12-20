import { searchIndexJson } from "../lib/searchIndex";

export const GET = () =>
  new Response(searchIndexJson, { headers: { "Content-Type": "application/json; charset=utf-8" } });
