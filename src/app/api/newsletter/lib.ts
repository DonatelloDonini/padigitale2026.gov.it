import { errors, jwtVerify } from "jose";
import { NextResponse } from "next/server";

// Tipi e costanti

export const HTTP_STATUS = {
  OK_RANGE_START: 200,
  OK_RANGE_END: 299,
  BAD_REQUEST: 400,
  INTERNAL_SERVER_ERROR: 500,
};

export interface ApiResponse {
  message: string;
  [key: string]: unknown;
}

// Classe per la gestione degli errori. Estende una normale eccezione.

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function createErrorResponse(
  error: Error,
  status: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
) {
  return NextResponse.json({ message: error.message }, { status });
}

export async function verifyConfirmationToken(
  token: string | null,
): Promise<string> {
  if (!token) {
    throw new ApiError("Missing JWT token", HTTP_STATUS.BAD_REQUEST);
  }

  const secret = process.env.JWT_KEY;
  if (!secret) {
    throw new Error("Missing JWT_KEY for newsletter confirmation");
  }

  try {
    const {
      payload: { uuid },
    } = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ["HS256"],
      requiredClaims: ["exp"],
    });
    if (typeof uuid !== "string" || !uuid) {
      throw new ApiError("Invalid JWT token", HTTP_STATUS.BAD_REQUEST);
    }
    return uuid;
  } catch (error) {
    if (error instanceof errors.JOSEError) {
      throw new ApiError(
        "Invalid or expired JWT token",
        HTTP_STATUS.BAD_REQUEST,
      );
    }
    throw error;
  }
}
