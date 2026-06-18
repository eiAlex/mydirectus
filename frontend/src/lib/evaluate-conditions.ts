import { FieldCondition } from '@/components/form/field-renderer';

interface ConditionResult {
	hidden: boolean;
	readonly: boolean;
	required: boolean;
}

export function evaluateConditions(
	conditions: FieldCondition[] | null | undefined,
	values: Record<string, unknown>,
): ConditionResult {
	const result: ConditionResult = {
		hidden: false,
		readonly: false,
		required: false,
	};

	if (!conditions || conditions.length === 0) return result;

	for (const condition of conditions) {
		if (matchesRule(condition.rule, values)) {
			if (condition.hidden !== undefined) result.hidden = condition.hidden;
			if (condition.readonly !== undefined) result.readonly = condition.readonly;
			if (condition.required !== undefined) result.required = condition.required;
		}
	}

	return result;
}

function matchesRule(rule: Record<string, unknown>, values: Record<string, unknown>): boolean {
	if ('_and' in rule) {
		const conditions = rule._and as Record<string, unknown>[];
		return conditions.every((r) => matchesRule(r, values));
	}

	if ('_or' in rule) {
		const conditions = rule._or as Record<string, unknown>[];
		return conditions.some((r) => matchesRule(r, values));
	}

	for (const [field, operators] of Object.entries(rule)) {
		if (field.startsWith('_')) continue;

		const fieldValue = values[field];
		if (typeof operators !== 'object' || operators === null) continue;

		for (const [op, expected] of Object.entries(operators as Record<string, unknown>)) {
			if (!evaluateOperator(op, fieldValue, expected)) {
				return false;
			}
		}
	}

	return true;
}

function evaluateOperator(operator: string, actual: unknown, expected: unknown): boolean {
	switch (operator) {
		case '_eq':
			return actual === expected;
		case '_neq':
			return actual !== expected;
		case '_gt':
			return Number(actual) > Number(expected);
		case '_gte':
			return Number(actual) >= Number(expected);
		case '_lt':
			return Number(actual) < Number(expected);
		case '_lte':
			return Number(actual) <= Number(expected);
		case '_null':
			return actual === null || actual === undefined || actual === '';
		case '_nnull':
			return actual !== null && actual !== undefined && actual !== '';
		case '_in':
			return Array.isArray(expected) && expected.includes(actual);
		case '_nin':
			return Array.isArray(expected) && !expected.includes(actual);
		case '_contains':
			return typeof actual === 'string' && actual.includes(String(expected));
		case '_starts_with':
			return typeof actual === 'string' && actual.startsWith(String(expected));
		case '_ends_with':
			return typeof actual === 'string' && actual.endsWith(String(expected));
		case '_empty':
			return actual === null || actual === undefined || actual === '' || (Array.isArray(actual) && actual.length === 0);
		case '_nempty':
			return (
				actual !== null && actual !== undefined && actual !== '' && !(Array.isArray(actual) && actual.length === 0)
			);
		default:
			return true;
	}
}
