"use client";

import { TextInput } from "./fields/text-input";
import { Textarea } from "./fields/textarea";
import { NumberInput } from "./fields/number-input";
import { BooleanToggle } from "./fields/boolean-toggle";
import { CodeEditor } from "./fields/code-editor";
import { ColorInput } from "./fields/color-input";
import { ColorPicker } from "./fields/color-picker";
import { DatetimePicker } from "./fields/datetime-picker";
import { FileInput } from "./fields/file-input";
import { MapPicker } from "./fields/map-picker";
import { Markdown } from "./fields/markdown";
import { Rating } from "./fields/rating";
import { SelectDropdown } from "./fields/select-dropdown";
import { SelectMultiple } from "./fields/select-multiple";
import { JsonEditor } from "./fields/json-editor";
import { FileImage } from "./fields/file-image";
import { RelationM2M } from "./fields/relation-m2m";
import { RelationM2O } from "./fields/relation-m2o";
import { RelationO2M } from "./fields/relation-o2m";
import { Repeater } from "./fields/repeater";
import { Slider } from "./fields/slider";
import { SlugInput } from "./fields/slug-input";
import { TagsInput } from "./fields/tags-input";
import { TranslatableInput } from "./fields/translatable-input";
import { Wysiwyg } from "./fields/wysiwyg";

export interface FieldMeta {
  field: string;
  type: string;
  schema: {
    is_nullable: boolean;
    is_primary_key: boolean;
    has_auto_increment: boolean;
    default_value: unknown;
    is_generated: boolean;
  } | null;
  meta: {
    interface: string | null;
    options: Record<string, unknown> | null;
    display: string | null;
    readonly: boolean;
    hidden: boolean;
    required: boolean;
    note: string | null;
    special: string[] | null;
    conditions?: FieldCondition[] | null;
    width?: string | null;
    group?: string | null;
  } | null;
  relation?: {
    related_collection: string;
  } | null;
}

export interface FieldCondition {
  name: string;
  rule: Record<string, unknown>;
  hidden?: boolean;
  readonly?: boolean;
  required?: boolean;
  options?: Record<string, unknown>;
}

interface FieldRendererProps {
  field: FieldMeta;
  value: unknown;
  onChange: (fieldName: string, value: unknown) => void;
  disabled?: boolean;
  collection?: string;
  itemId?: string | number;
}

export function FieldRenderer({
  field,
  value,
  onChange,
  disabled,
  collection,
  itemId,
}: FieldRendererProps) {
  const isReadonly = field.meta?.readonly || disabled;
  const isRequired = field.meta?.required ?? false;
  const label = field.field.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  if (field.meta?.hidden) return null;
  if (field.schema?.is_primary_key && field.schema?.has_auto_increment) return null;
  if (field.schema?.is_generated) return null;

  if (field.meta?.interface === "presentation-divider") {
    const title = (field.meta?.options?.title as string) || label;
    return (
      <div className="col-span-full border-b border-gray-200 pb-2 pt-4 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">{title}</h3>
        {field.meta?.note && (
          <p className="mt-0.5 text-xs text-gray-500">{field.meta.note}</p>
        )}
      </div>
    );
  }

  if (field.meta?.interface === "presentation-notice") {
    const color = (field.meta?.options?.color as string) || "info";
    const colorClasses: Record<string, string> = {
      info: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-300",
      warning: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-300",
      danger: "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300",
      success: "border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300",
    };
    return (
      <div className={`col-span-full rounded-lg border p-3 text-sm ${colorClasses[color] || colorClasses.info}`}>
        {field.meta?.note || label}
      </div>
    );
  }

  if (field.meta?.interface === "presentation-links") {
    return null;
  }

  const special = field.meta?.special || [];

  if (field.meta?.interface === "file-image" || field.meta?.interface === "file") {
    return (
      <FileImage
        label={label}
        value={(value as string) || null}
        onChange={(v) => onChange(field.field, v)}
        disabled={isReadonly}
      />
    );
  }

  if (field.meta?.interface === "file") {
    return (
      <FileInput
        label={label}
        value={(value as string) || null}
        onChange={(v) => onChange(field.field, v)}
        disabled={isReadonly}
      />
    );
  }

  if (special.includes("m2m") && field.relation?.related_collection) {
    return (
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <RelationM2M
          value={Array.isArray(value) ? value : []}
          onChange={(v) => onChange(field.field, v)}
          relatedCollection={field.relation.related_collection}
          junctionCollection={`${field.field}_junction`}
          junctionField={field.field}
        />
      </div>
    );
  }

  if (special.includes("o2m") && field.relation?.related_collection && collection && itemId) {
    return (
      <RelationO2M
        label={label}
        collection={collection}
        field={field.field}
        parentId={itemId}
        relatedCollection={field.relation.related_collection}
        disabled={isReadonly}
      />
    );
  }

  if (field.meta?.interface === "select-color" || field.meta?.interface === "input-color") {
    return (
      <ColorInput
        label={label}
        value={(value as string) || ""}
        onChange={(v) => onChange(field.field, v)}
        disabled={isReadonly}
      />
    );
  }

  if (special.includes("m2o") || field.relation?.related_collection) {
    return (
      <RelationM2O
        label={label}
        value={value as string | number | null}
        onChange={(v) => onChange(field.field, v)}
        relatedCollection={field.relation?.related_collection || ""}
        required={isRequired}
        disabled={isReadonly}
      />
    );
  }

  if (field.type === "json" || special.includes("json")) {
    return (
      <JsonEditor
        label={label}
        value={value}
        onChange={(v) => onChange(field.field, v)}
        required={isRequired}
        disabled={isReadonly}
      />
    );
  }

  if (field.type === "boolean") {
    return (
      <BooleanToggle
        label={label}
        value={Boolean(value)}
        onChange={(v) => onChange(field.field, v)}
        disabled={isReadonly}
      />
    );
  }

  if (field.meta?.interface === "slider") {
    const opts = field.meta.options || {};
    return (
      <Slider
        label={label}
        value={(value as number) || 0}
        onChange={(v) => onChange(field.field, v)}
        min={(opts.minValue as number) || 0}
        max={(opts.maxValue as number) || 100}
        step={(opts.stepInterval as number) || 1}
        disabled={isReadonly}
      />
    );
  }

  if (field.meta?.interface === "select-color") {
    return (
      <ColorPicker
        label={label}
        value={(value as string) || ""}
        onChange={(v) => onChange(field.field, v)}
        disabled={isReadonly}
      />
    );
  }

  if (field.type === "integer" || field.type === "bigInteger" || field.type === "float" || field.type === "decimal") {
    return (
      <NumberInput
        label={label}
        value={value as number | null}
        onChange={(v) => onChange(field.field, v)}
        required={isRequired}
        disabled={isReadonly}
      />
    );
  }

  if (field.type === "timestamp" || field.type === "dateTime") {
    return (
      <DatetimePicker
        label={label}
        value={(value as string) || ""}
        onChange={(v) => onChange(field.field, v)}
        required={isRequired}
        disabled={isReadonly}
        type="datetime-local"
      />
    );
  }

  if (field.type === "date") {
    return (
      <DatetimePicker
        label={label}
        value={(value as string) || ""}
        onChange={(v) => onChange(field.field, v)}
        required={isRequired}
        disabled={isReadonly}
        type="date"
      />
    );
  }

  if (field.type === "time") {
    return (
      <DatetimePicker
        label={label}
        value={(value as string) || ""}
        onChange={(v) => onChange(field.field, v)}
        required={isRequired}
        disabled={isReadonly}
        type="time"
      />
    );
  }

  if (field.meta?.interface === "select-multiple-dropdown" && field.meta?.options) {
    const choices = (field.meta.options.choices as { text: string; value: string }[]) || [];
    return (
      <SelectMultiple
        label={label}
        value={Array.isArray(value) ? (value as string[]) : []}
        onChange={(v) => onChange(field.field, v)}
        options={choices.map((c) => ({ value: c.value, label: c.text }))}
        required={isRequired}
        disabled={isReadonly}
      />
    );
  }

  if (field.meta?.interface === "select-dropdown" && field.meta?.options) {
    const choices = (field.meta.options.choices as { text: string; value: string }[]) || [];
    return (
      <SelectDropdown
        label={label}
        value={(value as string) || ""}
        onChange={(v) => onChange(field.field, v)}
        options={choices.map((c) => ({ value: c.value, label: c.text }))}
        required={isRequired}
        disabled={isReadonly}
      />
    );
  }

  if (field.meta?.interface === "input-hash") {
    return (
      <TextInput
        label={label}
        value={(value as string) || ""}
        onChange={(v) => onChange(field.field, v)}
        required={isRequired}
        disabled={isReadonly}
        placeholder="••••••••"
        type="password"
      />
    );
  }

  if (field.meta?.interface === "input-rich-text-html") {
    return (
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <Wysiwyg
          value={(value as string) || ""}
          onChange={(v) => onChange(field.field, v)}
        />
      </div>
    );
  }

  if (field.meta?.interface === "input-rich-text-md") {
    return (
      <Markdown
        label={label}
        value={(value as string) || ""}
        onChange={(v) => onChange(field.field, v)}
        disabled={isReadonly}
      />
    );
  }

  if (field.meta?.interface === "input-code") {
    const lang = (field.meta?.options?.language as string) || "json";
    return (
      <CodeEditor
        label={label}
        value={(value as string) || ""}
        onChange={(v) => onChange(field.field, v)}
        language={lang}
        disabled={isReadonly}
      />
    );
  }

  if (field.meta?.interface === "input-slug") {
    return (
      <SlugInput
        label={label}
        value={(value as string) || ""}
        onChange={(v) => onChange(field.field, v)}
        disabled={isReadonly}
      />
    );
  }

  if (field.meta?.interface === "select-radio" && field.meta?.options) {
    const choices = (field.meta.options.choices as { text: string; value: string }[]) || [];
    return (
      <SelectDropdown
        label={label}
        value={(value as string) || ""}
        onChange={(v) => onChange(field.field, v)}
        options={choices.map((c) => ({ value: c.value, label: c.text }))}
        required={isRequired}
        disabled={isReadonly}
      />
    );
  }

  if (field.meta?.interface === "input-rating") {
    const max = (field.meta?.options?.maxValue as number) || 5;
    return (
      <Rating
        label={label}
        value={(value as number) || 0}
        onChange={(v) => onChange(field.field, v)}
        max={max}
        disabled={isReadonly}
      />
    );
  }

  if (field.meta?.interface === "map" || field.meta?.interface === "input-map") {
    return (
      <MapPicker
        label={label}
        value={value as { lat: number; lng: number } | null}
        onChange={(v) => onChange(field.field, v)}
      />
    );
  }

  if (field.meta?.interface === "list") {
    return (
      <Repeater
        label={label}
        value={Array.isArray(value) ? (value as Record<string, unknown>[]) : []}
        onChange={(v) => onChange(field.field, v)}
        disabled={isReadonly}
      />
    );
  }

  if (field.meta?.interface === "translations") {
    return (
      <TranslatableInput
        label={label}
        value={(value as Record<string, string>) || {}}
        onChange={(v) => onChange(field.field, v)}
      />
    );
  }

  if (field.meta?.interface === "tags" || (special.includes("cast-json") && Array.isArray(value))) {
    return (
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <TagsInput
          value={Array.isArray(value) ? (value as string[]) : []}
          onChange={(v) => onChange(field.field, v)}
        />
      </div>
    );
  }

  if (field.type === "text" || field.meta?.interface === "input-multiline") {
    return (
      <Textarea
        label={label}
        value={(value as string) || ""}
        onChange={(v) => onChange(field.field, v)}
        required={isRequired}
        disabled={isReadonly}
      />
    );
  }

  return (
    <TextInput
      label={label}
      value={(value as string) || ""}
      onChange={(v) => onChange(field.field, v)}
      required={isRequired}
      disabled={isReadonly}
      placeholder={field.meta?.note || undefined}
    />
  );
}
