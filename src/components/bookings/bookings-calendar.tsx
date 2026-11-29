'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { formatPragueDate, formatTimeRange } from '@/lib/availability';
import { toPragueDateKey } from '@/lib/bookings';
import {
	formatMonthLabel,
	sessionTypeColor,
	shiftMonth,
	type CalendarDay,
	type Month
} from '@/lib/calendar';
import { cn } from '@/lib/cn';
import type { MonthBooking } from '@/server/bookings';

import { BookingDetails } from './booking-details';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

type BookingChipProps = {
	booking: MonthBooking;
	isTherapist: boolean;
	onSelect: () => void;
};

const BookingChip = ({ booking, isTherapist, onSelect }: BookingChipProps) => {
	const color = sessionTypeColor(booking.sessionType.id);

	return (
		<button
			type="button"
			onClick={onSelect}
			className={cn(
				'hover:bg-muted flex w-full flex-col gap-0.5 rounded-md border px-1.5 py-1 text-left text-xs transition-colors',
				color.chip,
				booking.status === 'cancelled' && 'line-through opacity-60'
			)}
		>
			<span className="flex items-center gap-1">
				<span className={cn('size-2 shrink-0 rounded-full', color.swatch)} />
				<span className="truncate font-medium">
					{isTherapist ? booking.client.name : booking.sessionType.name}
				</span>
			</span>
			<span className="text-muted-foreground">
				{formatTimeRange(booking.startsAt, booking.endsAt)}
			</span>
		</button>
	);
};

type BookingsCalendarProps = {
	month: Month;
	days: CalendarDay[];
	bookings: MonthBooking[];
	todayMonthKey: string;
	isTherapist: boolean;
};

export const BookingsCalendar = ({
	month,
	days,
	bookings,
	todayMonthKey,
	isTherapist
}: BookingsCalendarProps) => {
	const [selectedId, setSelectedId] = useState<string | null>(null);

	const baseUrl = isTherapist ? '/dashboard/bookings' : '/my-bookings';

	const bookingsByDay = useMemo(() => {
		const grouped = new Map<string, MonthBooking[]>();

		for (const booking of bookings) {
			const key = toPragueDateKey(booking.startsAt);
			const dayBookings = grouped.get(key) ?? [];
			dayBookings.push(booking);
			grouped.set(key, dayBookings);
		}

		return grouped;
	}, [bookings]);

	const legend = useMemo(() => {
		const seen = new Set<string>();

		return bookings.filter(booking => {
			if (seen.has(booking.sessionType.id)) return false;
			seen.add(booking.sessionType.id);
			return true;
		});
	}, [bookings]);

	// for the mobile list: only the days of this month that have bookings
	const daysWithBookings = days.filter(
		day => day.inMonth && bookingsByDay.has(day.date)
	);

	const selected = bookings.find(booking => booking.id === selectedId);

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="flex items-center gap-1">
					<Button asChild variant="outline" size="icon">
						<Link
							href={`${baseUrl}?month=${shiftMonth(month, -1).key}`}
							aria-label="Previous month"
						>
							<ChevronLeft />
						</Link>
					</Button>
					<Button asChild variant="outline" size="icon">
						<Link
							href={`${baseUrl}?month=${shiftMonth(month, 1).key}`}
							aria-label="Next month"
						>
							<ChevronRight />
						</Link>
					</Button>
					<h2 className="ml-2 text-lg font-semibold">
						{formatMonthLabel(month)}
					</h2>
				</div>
				{month.key !== todayMonthKey && (
					<Button asChild variant="outline" size="sm">
						<Link href={`${baseUrl}?month=${todayMonthKey}`}>Today</Link>
					</Button>
				)}
			</div>

			{legend.length > 0 && (
				<ul className="flex flex-wrap gap-x-4 gap-y-1">
					{legend.map(booking => (
						<li
							key={booking.sessionType.id}
							className="text-muted-foreground flex items-center gap-2 text-sm"
						>
							<span
								className={cn(
									'size-2.5 rounded-full',
									sessionTypeColor(booking.sessionType.id).swatch
								)}
							/>
							{booking.sessionType.name}
						</li>
					))}
				</ul>
			)}

			{/* desktop: month grid */}
			<div className="bg-border hidden grid-cols-7 gap-px overflow-hidden rounded-xl border sm:grid">
				{WEEKDAYS.map(weekday => (
					<div
						key={weekday}
						className="bg-muted text-muted-foreground px-2 py-1.5 text-center text-xs font-medium"
					>
						{weekday}
					</div>
				))}
				{days.map(day => (
					<div
						key={day.date}
						className={cn(
							'bg-card min-h-28 p-1.5',
							!day.inMonth && 'bg-muted/50 text-muted-foreground'
						)}
					>
						<span
							className={cn(
								'inline-flex size-6 items-center justify-center rounded-full text-xs',
								day.isToday &&
									'bg-primary text-primary-foreground font-semibold'
							)}
						>
							{day.day}
						</span>
						<ul className="mt-1 flex flex-col gap-1">
							{(bookingsByDay.get(day.date) ?? []).map(booking => (
								<li key={booking.id}>
									<BookingChip
										booking={booking}
										isTherapist={isTherapist}
										onSelect={() => setSelectedId(booking.id)}
									/>
								</li>
							))}
						</ul>
					</div>
				))}
			</div>

			{/* mobile: list of days that have bookings */}
			<div className="flex flex-col gap-4 sm:hidden">
				{daysWithBookings.length === 0 ? (
					<p className="text-muted-foreground rounded-xl border border-dashed p-6 text-center text-sm">
						No bookings this month.
					</p>
				) : (
					daysWithBookings.map(day => {
						const dayBookings = bookingsByDay.get(day.date) ?? [];

						return (
							<section key={day.date} className="flex flex-col gap-2">
								<h3
									className={cn(
										'text-sm font-medium',
										day.isToday && 'text-primary'
									)}
								>
									{formatPragueDate(dayBookings[0].startsAt)}
								</h3>
								<ul className="flex flex-col gap-2">
									{dayBookings.map(booking => (
										<li key={booking.id}>
											<BookingChip
												booking={booking}
												isTherapist={isTherapist}
												onSelect={() => setSelectedId(booking.id)}
											/>
										</li>
									))}
								</ul>
							</section>
						);
					})
				)}
			</div>

			<Dialog
				open={Boolean(selected)}
				onOpenChange={open => {
					if (!open) setSelectedId(null);
				}}
			>
				<DialogContent className="sm:max-w-lg">
					{selected && (
						<BookingDetails
							key={selected.id}
							booking={selected}
							isTherapist={isTherapist}
						/>
					)}
				</DialogContent>
			</Dialog>
		</div>
	);
};
