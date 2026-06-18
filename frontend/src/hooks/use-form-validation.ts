'use client';

import { useCallback, useState } from 'react';

type ValidationRule<T> = {
	required?: boolean;
	minLength?: number;
	maxLength?: number;
	pattern?: RegExp;
	custom?: (value: T[keyof T], values: T) => string | null;
	message?: string;
};

type ValidationRules<T> = {
	[K in keyof T]?: ValidationRule<T>;
};

type ValidationErrors<T> = {
	[K in keyof T]?: string;
};

export function useFormValidation<T extends Record<string, unknown>>(rules: ValidationRules<T>) {
	const [errors, setErrors] = useState<ValidationErrors<T>>({});

	const validate = useCallback(
		(values: T): boolean => {
			const newErrors: ValidationErrors<T> = {};

			for (const key of Object.keys(rules) as Array<keyof T>) {
				const rule = rules[key];
				if (!rule) continue;

				const value = values[key];

				if (rule.required && (value === undefined || value === null || value === '')) {
					newErrors[key] = rule.message || 'Campo obrigatório';
					continue;
				}

				if (value === undefined || value === null || value === '') continue;

				const strValue = String(value);

				if (rule.minLength && strValue.length < rule.minLength) {
					newErrors[key] = rule.message || `Mínimo de ${rule.minLength} caracteres`;
					continue;
				}

				if (rule.maxLength && strValue.length > rule.maxLength) {
					newErrors[key] = rule.message || `Máximo de ${rule.maxLength} caracteres`;
					continue;
				}

				if (rule.pattern && !rule.pattern.test(strValue)) {
					newErrors[key] = rule.message || 'Formato inválido';
					continue;
				}

				if (rule.custom) {
					const customError = rule.custom(value, values);

					if (customError) {
						newErrors[key] = customError;
						continue;
					}
				}
			}

			setErrors(newErrors);
			return Object.keys(newErrors).length === 0;
		},
		[rules],
	);

	const clearError = useCallback((field: keyof T) => {
		setErrors((prev) => {
			const next = { ...prev };
			delete next[field];
			return next;
		});
	}, []);

	const clearAll = useCallback(() => setErrors({}), []);

	return { errors, validate, clearError, clearAll, hasErrors: Object.keys(errors).length > 0 };
}
