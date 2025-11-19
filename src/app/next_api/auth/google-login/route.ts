
import { requestMiddleware } from "@/lib/api-utils";
import { createErrorResponse } from "@/lib/create-response";

export const GET = requestMiddleware(async () => {
  return createErrorResponse({
    errorCode: "GOOGLE_AUTH_DISABLED",
    errorMessage: "Google login is disabled",
    status: 404,
  });
}, false);

export const POST = requestMiddleware(async () => {
  return createErrorResponse({
    errorCode: "GOOGLE_AUTH_DISABLED",
    errorMessage: "Google login is disabled",
    status: 404,
  });
}, false);
