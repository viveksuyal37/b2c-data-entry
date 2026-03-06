import { requireAuth } from "@/lib/auth";
import { BrokerService } from "@/lib/services/broker.service";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    try {
        const { response } = await requireAuth(request);

        // If authentication failed, return the error response
        if (response) {
            return response;
        }

        const { searchParams } = new URL(request.url);

        const email = searchParams.get('email');
        const agencyName = searchParams.get('agencyName');

        let result = false;

        if (email) {
            result = await BrokerService.brokerWithEmailExists(email);
        } else if (agencyName) {
            result = await BrokerService.brokerWithAgencyNameExists(agencyName);
        }

        return NextResponse.json({ exists: result }, { status: 200 });

    } catch (error) {
        console.error("Error checking builder existence:", error);
        return NextResponse.json(
            { error: "Failed to check builder existence" },
            { status: 500 }
        );
    }
}