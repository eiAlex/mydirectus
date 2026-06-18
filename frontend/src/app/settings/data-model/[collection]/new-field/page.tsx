"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

const FIELD_TYPES = [
  { value: "string", label: "String", description: "Texto curto" },
  { value: "text", label: "Text", description: "Texto longo" },
  { value: "integer", label: "Integer", description: "Número inteiro" },
  { value: "bigInteger", label: "Big Integer", description: "Número inteiro grande" },
  { value: "float", label: "Float", description: "Número decimal" },
  { value: "decimal", label: "Decimal", description: "Decimal de precisão" },
  { value: "boolean", label: "Boolean", description: "Verdadeiro/Falso" },
  { value: "json", label: "JSON", description: "Dados estruturados" },
  { value: "uuid", label: "UUID", description: "Identificador único" },
  { value: "date", label: "Date", description: "Apenas data" },
  { value: "time", label: "Time", description: "Apenas hora" },
  { value: "dateTime", label: "DateTime", description: "Data e hora" },
  { value: "timestamp", label: "Timestamp", description: "Timestamp com timezone" },
];

const INTERFACES = [
  { value: "input", label: "Text Input" },
  { value: "input-multiline", label: "Textarea" },
  { value: "input-rich-text-html", label: "WYSIWYG" },
  { value: "input-rich-text-md", label: "Markdown" },
  { value: "select-dropdown", label: "Dropdown" },
  { value: "select-color", label: "Color Picker" },
  { value: "slider", label: "Slider" },
  { value: "toggle", label: "Toggle" },
  { value: "datetime", label: "Datetime" },
  { value: "file-image", label: "Image" },
  { value: "tags", label: "Tags" },
  { value: "list", label: "Repeater" },
  { value: "input-hash", label: "Hash (Password)" },
];

export default function CreateFieldPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const collection = params.collection as string;

  const [saving, setSaving] = useState(false);
  const [fieldName, setFieldName] = useState("");
  const [fieldType, setFieldType] = useState("string");
  const [fieldInterface, setFieldInterface] = useState("input");
  const [required, setRequired] = useState(false);
  const [nullable, setNullable] = useState(true);
  const [unique, setUnique] = useState(false);
  const [defaultValue, setDefaultValue] = useState("");
  const [note, setNote] = useState("");
  const [maxLength, setMaxLength] = useState("");
  const [validation, setValidation] = useState("");
  const [validationMessage, setValidationMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fieldName.trim()) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/fields/${collection}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          field: fieldName.trim(),
          type: fieldType,
          schema: {
            is_nullable: nullable,
            is_unique: unique,
            default_value: defaultValue || null,
            max_length: maxLength ? Number(maxLength) : null,
          },
          meta: {
            interface: fieldInterface,
            required,
            note: note || null,
            hidden: false,
            readonly: false,
            validation: validation ? { _regex: validation } : null,
            validation_message: validationMessage || null,
          },
        }),
      });

      if (res.ok) {
        showToast(`Campo "${fieldName}" criado!`, "success");
        router.push(`/settings/data-model/${collection}`);
      } else {
        const data = await res.json();
        showToast(data.error || "Erro ao criar campo", "error");
      }
    } catch {
      showToast("Erro ao criar campo", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title={`Novo Campo — ${collection}`} />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6">
            <Link
              href={`/settings/data-model/${collection}`}
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
            >
              <ArrowLeft size={14} />
              Voltar para {collection}
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-6">
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                Configuração do Campo
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Nome do Campo *
                  </label>
                  <input
                    type="text"
                    value={fieldName}
                    onChange={(e) => setFieldName(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_"))}
                    placeholder="ex: title, description, price"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Tipo
                  </label>
                  <select
                    value={fieldType}
                    onChange={(e) => setFieldType(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  >
                    {FIELD_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label} — {t.description}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Interface
                  </label>
                  <select
                    value={fieldInterface}
                    onChange={(e) => setFieldInterface(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  >
                    {INTERFACES.map((i) => (
                      <option key={i.value} value={i.value}>
                        {i.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Valor Padrão
                  </label>
                  <input
                    type="text"
                    value={defaultValue}
                    onChange={(e) => setDefaultValue(e.target.value)}
                    placeholder="Deixe vazio para nenhum"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Nota
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Texto de ajuda exibido no formulário"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Opções do Schema
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="required"
                    checked={required}
                    onChange={(e) => setRequired(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                  />
                  <label htmlFor="required" className="text-sm text-gray-700 dark:text-gray-300">
                    Obrigatório
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="nullable"
                    checked={nullable}
                    onChange={(e) => setNullable(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                  />
                  <label htmlFor="nullable" className="text-sm text-gray-700 dark:text-gray-300">
                    Nullable (aceita valor nulo)
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="unique"
                    checked={unique}
                    onChange={(e) => setUnique(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                  />
                  <label htmlFor="unique" className="text-sm text-gray-700 dark:text-gray-300">
                    Único (sem valores duplicados)
                  </label>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Validação
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Comprimento Máximo
                  </label>
                  <input
                    type="number"
                    value={maxLength}
                    onChange={(e) => setMaxLength(e.target.value)}
                    placeholder="ex: 255"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Padrão Regex
                  </label>
                  <input
                    type="text"
                    value={validation}
                    onChange={(e) => setValidation(e.target.value)}
                    placeholder="ex: ^[a-zA-Z0-9]+$"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 font-mono text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
                {validation && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Mensagem de Validação
                    </label>
                    <input
                      type="text"
                      value={validationMessage}
                      onChange={(e) => setValidationMessage(e.target.value)}
                      placeholder="Mensagem quando a validação falhar"
                      className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Link href={`/settings/data-model/${collection}`}>
                <Button variant="secondary" type="button">Cancelar</Button>
              </Link>
              <Button type="submit" disabled={saving || !fieldName.trim()}>
                {saving ? "Criando..." : "Criar Campo"}
              </Button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
