import { requireAuth } from "@/lib/auth";
import { BuilderService } from "@/lib/services/builder.service";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    try {
        const { user, response } = await requireAuth(request);

        // If authentication failed, return the error response
        if (response) {
            return response;
        }

        const { searchParams } = new URL(request.url);

        const email = searchParams.get('email');
        const pan = searchParams.get('pan');
        const gst = searchParams.get('gst');
        const cin = searchParams.get('cin');

        let result = false;

        if (email) {
            result = await BuilderService.builderWithEmailExists(email);
        } else if (pan) {
            result = await BuilderService.builderWithPanExists(pan);
        } else if (gst) {
            result = await BuilderService.builderWithGstExists(gst);
        } else if (cin) {
            result = await BuilderService.builderWithCinExists(cin);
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