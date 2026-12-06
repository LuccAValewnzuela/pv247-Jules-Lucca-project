'use client';

import { useActionState, useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { FieldError } from '@/components/ui/field-error';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { initialContactActionState } from '@/lib/contact';
import { sendContactMessage } from '@/server/contact-actions';

export const ContactForm = () => {
	const [state, formAction, pending] = useActionState(
		sendContactMessage,
		initialContactActionState
	);
	const formRef = useRef<HTMLFormElement>(null);

	useEffect(() => {
		if (state.success) formRef.current?.reset();
	}, [state]);

	const nameError = Boolean(state.errors?.name?.length);
	const emailError = Boolean(state.errors?.email?.length);
	const messageError = Boolean(state.errors?.message?.length);

	return (
		<form ref={formRef} action={formAction} className="flex flex-col gap-5">
			<Field data-invalid={nameError}>
				<FieldLabel htmlFor="name">Name</FieldLabel>
				<Input
					id="name"
					name="name"
					autoComplete="name"
					disabled={pending}
					required
					aria-invalid={nameError}
					aria-describedby={nameError ? 'name-error' : undefined}
				/>
				<FieldError
					id={nameError ? 'name-error' : undefined}
					messages={state.errors?.name}
				/>
			</Field>

			<Field data-invalid={emailError}>
				<FieldLabel htmlFor="email">Email</FieldLabel>
				<Input
					id="email"
					name="email"
					type="email"
					autoComplete="email"
					disabled={pending}
					required
					aria-invalid={emailError}
					aria-describedby={emailError ? 'email-error' : undefined}
				/>
				<FieldError
					id={emailError ? 'email-error' : undefined}
					messages={state.errors?.email}
				/>
			</Field>

			<Field data-invalid={messageError}>
				<FieldLabel htmlFor="message">Message</FieldLabel>
				<Textarea
					id="message"
					name="message"
					rows={6}
					disabled={pending}
					required
					aria-invalid={messageError}
					aria-describedby={messageError ? 'message-error' : undefined}
				/>
				<FieldError
					id={messageError ? 'message-error' : undefined}
					messages={state.errors?.message}
				/>
			</Field>

			{state.success && (
				<p role="status" className="text-primary text-sm">
					Thank you, your message has been sent. I will reply by email.
				</p>
			)}

			<Button type="submit" disabled={pending} className="self-end">
				{pending ? 'Sending...' : 'Send message'}
			</Button>
		</form>
	);
};
