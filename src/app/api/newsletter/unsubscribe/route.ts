import { type NextRequest, NextResponse } from "next/server";
import { connectToSalesforce } from "@/lib/salesforce-auth";
import { ApiError, type ApiResponse, createErrorResponse } from "../lib";

// GET /api/newsletter/unsubscribe?address=<...>&uuid=<...>

// Esempio sito vecchio:
// https://padigitale2026.gov.it/annulla-iscrizione
// ?address=user@example.org
// &uuid=<...>

export async function GET(
  request: NextRequest,
): Promise<NextResponse<ApiResponse>> {
  try {
    const address = request.nextUrl.searchParams.get("address");
    const uuid = request.nextUrl.searchParams.get("uuid");

    if (!address || !uuid) {
      throw new ApiError("address or uuid not specified", 400);
    }

    const salesforceClient = await connectToSalesforce();

    await salesforceClient
      .sobject("Contact")
      .find({ UUID__c: uuid })
      .update({ isActive__c: false });

    return NextResponse.json({ message: "ok" });
  } catch (error) {
    if (error instanceof ApiError) {
      return createErrorResponse(error, error.statusCode);
    }

    console.error("Unexpected error:", error);

    return createErrorResponse(new ApiError("An unexpected error occurred"));
  }
}
