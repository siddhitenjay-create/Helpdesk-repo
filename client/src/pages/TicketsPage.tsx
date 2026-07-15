import { useState } from "react";
import { useSearchParams } from "react-router";
import { agentTicketStatuses, type TicketStatus } from "core/constants/ticket-status.ts";
import { type TicketCategory } from "core/constants/ticket-category.ts";
import TicketsTable from "./TicketsTable";
import TicketsFilters from "./TicketsFilters";

export interface TicketFilters {
  status?: TicketStatus;
  category?: TicketCategory;
  search?: string;
}

function isAgentTicketStatus(value: string): value is TicketStatus {
  return (agentTicketStatuses as readonly string[]).includes(value);
}

function filtersFromSearchParams(params: URLSearchParams): TicketFilters {
  const status = params.get("status");
  return status && isAgentTicketStatus(status) ? { status } : {};
}

export default function TicketsPage() {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<TicketFilters>(() =>
    filtersFromSearchParams(searchParams)
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Tickets</h1>
      </div>
      <TicketsFilters filters={filters} onChange={setFilters} />
      <TicketsTable filters={filters} />
    </div>
  );
}
