import { requireAuth } from "@/lib/auth/middleware";
import { GeneralSettingService } from "@/lib/services/general.setting.service";
import { NextRequest, NextResponse } from "next/server";

// GET general settings (Protected)
export async function GET(request: NextRequest) {
    try {
        const { user, response } = await requireAuth(request);

        if (response) return response;

        const settings = await GeneralSettingService.getSettings();
        return NextResponse.json(settings, { status: 200 });

    } catch (error) {
        console.error("Error fetching general settings:", error);
        return NextResponse.json(
            { error: "Failed to fetch general settings" },
            { status: 500 }
        );
    }
}

