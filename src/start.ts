import { createStart, createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

import { renderErrorPage } from "./lib/error-page";
import { guardRequest } from "./lib/bot-guard";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";

const botMiddleware = createMiddleware().server(async ({ next }) => {
  const request = getRequest();
  if (request) {
    const blocked = guardRequest(request);
    if (blocked) return blocked;
  }
  return next();
});

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});


export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [botMiddleware, errorMiddleware],
}));

