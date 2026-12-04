import { getSession, isTherapist } from "@/auth/session";
import { buildIcs, type IcsStatus } from "@/lib/ics";
import { getBookingsForCalendar } from "@/server/bookings";
import { NextResponse } from "next/server";

const parseFormat = (format: "in_person" | "online") => {
    return format === "in_person" ? "In person" : "Online";
};

export async function GET(_request: Request) {
    const session = await getSession();

    if(!session) {
        return Response.json({ error: "Not authorized" }, { status: 401 });
    }

    if(!isTherapist(session)) {
        return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const events = await getBookingsForCalendar();
    if(!events) {
        return Response.json({ error: "No bookings to export" }, { status: 404 });
    }
    const icsEvents = events.map((event) => ({
        uid: event.id,
        startsAt: event.startsAt,
        endsAt: event.endsAt,
        summary: `${event.client.name} - ${event.sessionType.name}`,
        description: `Notes: ${event.notes ?? "No notes"}\nPrice: ${(event.priceCents / 100).toFixed(2)}€\nSession: ${event.sessionType.description}\nFormat: ${parseFormat(event.format)}\nClient: ${event.client.name}`,
        location: parseFormat(event.format),
        url: event.videoCallUrl ?? undefined,
        status: event.status === "pending" ? "TENTATIVE" : event.status === "confirmed" ? "CONFIRMED" : "CANCELLED" as IcsStatus
    }));

    const calendarIcs = buildIcs(icsEvents, { calendarName: 'Bookings calendar' });

    return new NextResponse(calendarIcs, {
        headers: {
            'Content-Type' : 'text/calendar; charset=utf-8',
            'Content-Disposition' : 'attachment; filename="bookings.ics"',
            'Cache-Control' : 'no-store'
        }
    });
}