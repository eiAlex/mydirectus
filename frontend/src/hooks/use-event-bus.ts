'use client';

import { useEffect, useRef } from 'react';

type EventHandler = (...args: unknown[]) => void;

class EventBus {
	private listeners = new Map<string, Set<EventHandler>>();

	on(event: string, handler: EventHandler) {
		if (!this.listeners.has(event)) {
			this.listeners.set(event, new Set());
		}

		this.listeners.get(event)!.add(handler);
		return () => this.off(event, handler);
	}

	off(event: string, handler: EventHandler) {
		this.listeners.get(event)?.delete(handler);
	}

	emit(event: string, ...args: unknown[]) {
		this.listeners.get(event)?.forEach((handler) => handler(...args));
	}
}

const bus = new EventBus();

export function useEventBus(event: string, handler: EventHandler) {
	const handlerRef = useRef(handler);
	handlerRef.current = handler;

	useEffect(() => {
		const wrappedHandler: EventHandler = (...args) => handlerRef.current(...args);
		return bus.on(event, wrappedHandler);
	}, [event]);
}

export function emitEvent(event: string, ...args: unknown[]) {
	bus.emit(event, ...args);
}
