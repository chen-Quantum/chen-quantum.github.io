// The deployed entry point stays independent of storage, authentication and the active handler.
Deno.serve(() => Response.json(
  { error: "hub_paused", message: "The Student Hub is temporarily closed." },
  { status: 503, headers: { "Cache-Control": "no-store" } },
));
