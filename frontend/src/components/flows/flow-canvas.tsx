"use client";

import { ArrowDown, Play } from "lucide-react";

import { OperationNode } from "./operation-node";

interface Operation {
  id: string;
  name: string | null;
  type: string;
  key: string;
  position_x: number;
  position_y: number;
  options: Record<string, unknown> | null;
  resolve: string | null;
  reject: string | null;
}

interface Flow {
  id: string;
  name: string;
  trigger: string | null;
  options: Record<string, unknown> | null;
  operation: string | null;
  operations: Operation[];
}

function buildChain(operations: Operation[], firstId: string | null): Operation[] {
  if (!firstId || operations.length === 0) return [];

  const byId = new Map(operations.map((op) => [op.id, op]));
  const chain: Operation[] = [];
  let currentId: string | null = firstId;

  while (currentId) {
    const op = byId.get(currentId);
    if (!op || chain.includes(op)) break;
    chain.push(op);
    currentId = op.resolve;
  }

  return chain;
}

export function FlowCanvas({ flow }: { flow: Flow }) {
  const chain = buildChain(flow.operations, flow.operation);
  const unlinked = flow.operations.filter(
    (op) => !chain.find((c) => c.id === op.id),
  );

  return (
    <div className="flex flex-col items-center gap-2 py-8">
      {/* Trigger node */}
      <div className="flex items-center gap-2 rounded-lg border-2 border-directus-purple bg-directus-purple/5 px-4 py-3">
        <Play size={16} className="text-directus-purple" />
        <span className="text-sm font-medium text-directus-purple">
          Trigger: {flow.trigger || "manual"}
        </span>
      </div>

      {chain.length > 0 && (
        <ArrowDown size={20} className="text-gray-300" />
      )}

      {/* Operation chain */}
      {chain.map((op, i) => (
        <div key={op.id} className="flex flex-col items-center gap-2">
          <OperationNode operation={op} isFirst={i === 0} />
          {i < chain.length - 1 && (
            <ArrowDown size={20} className="text-gray-300" />
          )}
        </div>
      ))}

      {/* Unlinked operations */}
      {unlinked.length > 0 && (
        <div className="mt-8 w-full">
          <p className="mb-3 text-center text-xs text-gray-400">
            Operações não conectadas
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {unlinked.map((op) => (
              <OperationNode key={op.id} operation={op} />
            ))}
          </div>
        </div>
      )}

      {flow.operations.length === 0 && (
        <p className="mt-4 text-sm text-gray-400">
          Nenhuma operação neste flow
        </p>
      )}
    </div>
  );
}
