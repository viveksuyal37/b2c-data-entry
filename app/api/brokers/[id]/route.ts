import { requireAuth } from "@/lib/auth/middleware";
import { BrokerService } from "@/lib/services/broker.service";
import { updateBrokerSchema } from "@/zodSchemas/broker-api.schema";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

// GET broker by ID (Protected)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const { id } = await params;
    const broker = await BrokerService.getBrokerById(id);

    if (!broker) {
      return NextResponse.json({ error: "Broker not found" }, { status: 404 });
    }

    return NextResponse.json(broker, { status: 200 });
  } catch (error) {
    console.error("Error fetching broker:", error);
    return NextResponse.json(
      { error: "Failed to fetch broker" },
      { status: 500 }
    );
  }
}

// PUT update broker (Protected)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const { id } = await params;
    const body = await request.json();

    // Validate request body
    try {
      const validatedData = updateBrokerSchema.parse(body);
      
      // Update broker with audit info
      const broker = await BrokerService.updateBroker(id, {
        ...validatedData,
        updatedBy: authenticatedUser.id,
      });

      return NextResponse.json(broker, { status: 200 });
    } catch (validationError) {
      if (validationError instanceof ZodError) {
        return NextResponse.json(
          { 
            error: "Validation failed", 
            details: validationError.issues.map((issue) => issue.message)
          },
          { status: 400 }
        );
      }
      throw validationError;
    }
  } catch (error: any) {
    console.error("Error updating broker:", error);
    
    // Handle specific business logic errors
    if (error.message === 'Broker not found') {
      return NextResponse.json(
        { error: "Broker not found" },
        { status: 404 }
      );
    }
    
    if (error.message.includes('already exists')) {
      return NextResponse.json(
        { error: error.message },
        { status: 409 }
      );
    }
    
    if (error.message === 'User not found') {
      return NextResponse.json(
        { error: "Invalid user" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to update broker" },
      { status: 500 }
    );
  }
}

// DELETE broker (Protected)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const { id } = await params;
    
    // Delete broker with audit info
    await BrokerService.deleteBroker(id, authenticatedUser.id);

    return NextResponse.json({ message: "Broker deleted successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("Error deleting broker:", error);
    
    // Handle specific business logic errors
    if (error.message === 'Broker not found') {
      return NextResponse.json(
        { error: "Broker not found" },
        { status: 404 }
      );
    }
    
    if (error.message === 'User not found') {
      return NextResponse.json(
        { error: "Invalid user" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to delete broker" },
      { status: 500 }
    );
  }
}
