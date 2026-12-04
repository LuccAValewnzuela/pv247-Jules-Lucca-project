export type IcsStatus = 'TENTATIVE' | 'CONFIRMED' | 'CANCELLED';

export type IcsEvent = {
	uid: string;
	startsAt: Date;
	endsAt: Date;
	summary: string;
	description?: string;
	location?: string;
	url?: string;
	status?: IcsStatus;
};

export type BuildIcsOptions = {
	calendarName?: string;
	now?: Date;
};

const CRLF = '\r\n';
const MAX_LINE_OCTETS = 75;
const PRODID = '-//PV247 Therapist Booking//EN';
const TIMEZONE = 'Europe/Prague';
const STATUSES: readonly IcsStatus[] = ['TENTATIVE', 'CONFIRMED', 'CANCELLED'];
const CONTROL_CHARACTER_PATTERN =
	/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const INVALID_URL_CHARACTER_PATTERN = /[\u0000-\u001F\u007F]/;

const textEncoder = new TextEncoder();

const byteLength = (value: string) => textEncoder.encode(value).length;

const escapeIcsText = (value: string): string =>
	value
		.replace(/\\/g, '\\\\')
		.replace(/;/g, '\\;')
		.replace(/,/g, '\\,')
		.replace(/\r\n|\r|\n/g, '\\n')
		.replace(CONTROL_CHARACTER_PATTERN, '');

const formatIcsDateTime = (date: Date): string =>
	date
		.toISOString()
		.replace(/[-:]/g, '')
		.replace(/\.\d{3}/, '');

const isValidDate = (date: Date) => !Number.isNaN(date.getTime());

const isHttpUrl = (value: string): boolean => {
	if (INVALID_URL_CHARACTER_PATTERN.test(value)) return false;

	try {
		const url = new URL(value);
		return url.protocol === 'http:' || url.protocol === 'https:';
	} catch {
		return false;
	}
};

const foldIcsLine = (line: string): string => {
	if (byteLength(line) <= MAX_LINE_OCTETS) return line;

	const segments: string[] = [];
	let current = '';
	let currentBytes = 0;

	for (const character of line) {
		const characterBytes = byteLength(character);
		const limit = segments.length === 0 ? MAX_LINE_OCTETS : MAX_LINE_OCTETS - 1;

		if (currentBytes > 0 && currentBytes + characterBytes > limit) {
			segments.push(current);
			current = character;
			currentBytes = characterBytes;
		} else {
			current += character;
			currentBytes += characterBytes;
		}
	}

	segments.push(current);

	return segments.join(`${CRLF} `);
};

const isExportableEvent = (event: IcsEvent): boolean =>
	event.uid.trim().length > 0 &&
	isValidDate(event.startsAt) &&
	isValidDate(event.endsAt) &&
	event.endsAt.getTime() > event.startsAt.getTime();

const buildEventLines = (event: IcsEvent, dtstamp: string): string[] => {
	const lines = [
		'BEGIN:VEVENT',
		`UID:${escapeIcsText(event.uid)}`,
		`DTSTAMP:${dtstamp}`,
		`DTSTART:${formatIcsDateTime(event.startsAt)}`,
		`DTEND:${formatIcsDateTime(event.endsAt)}`,
		`SUMMARY:${escapeIcsText(event.summary)}`
	];

	if (event.description) {
		lines.push(`DESCRIPTION:${escapeIcsText(event.description)}`);
	}

	if (event.location) {
		lines.push(`LOCATION:${escapeIcsText(event.location)}`);
	}

	if (event.url && isHttpUrl(event.url)) {
		lines.push(`URL:${event.url}`);
	}

	if (event.status && STATUSES.includes(event.status)) {
		lines.push(`STATUS:${event.status}`);
	}

	lines.push('END:VEVENT');

	return lines;
};

export const buildIcs = (
	events: IcsEvent[],
	{ calendarName, now = new Date() }: BuildIcsOptions = {}
): string => {
	const dtstamp = formatIcsDateTime(isValidDate(now) ? now : new Date());
	const lines = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		`PRODID:${PRODID}`,
		'CALSCALE:GREGORIAN',
		'METHOD:PUBLISH',
		...(calendarName ? [`X-WR-CALNAME:${escapeIcsText(calendarName)}`] : []),
		`X-WR-TIMEZONE:${TIMEZONE}`
	];

	for (const event of events) {
		if (!isExportableEvent(event)) continue;
		lines.push(...buildEventLines(event, dtstamp));
	}

	lines.push('END:VCALENDAR');

	return `${lines.map(foldIcsLine).join(CRLF)}${CRLF}`;
};
