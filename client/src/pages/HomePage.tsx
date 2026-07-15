import axios from "axios";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ErrorAlert from "@/components/ErrorAlert";
import {
  TicketIcon,
  CircleDot,
  Sparkles,
  TrendingUp,
  Clock,
} from "lucide-react";
import {
  agentTicketStatuses,
  statusLabel,
  statusVariant,
  type TicketStatus,
} from "core/constants/ticket-status.ts";
import {
  ticketCategories,
  categoryLabel,
  type TicketCategory,
} from "core/constants/ticket-category.ts";

interface Stats {
  totalTickets: number;
  openTickets: number;
  resolvedByAI: number;
  aiResolutionRate: number;
  avgResolutionTime: number;
}

interface DailyVolume {
  data: { date: string; tickets: number }[];
}

interface CategoryBreakdown {
  counts: Record<TicketCategory, number>;
}

interface RecentTicket {
  id: number;
  subject: string;
  status: TicketStatus;
  senderName: string;
  createdAt: string;
}

interface RecentTicketsResponse {
  tickets: RecentTicket[];
}

function formatDuration(seconds: number): string {
  if (seconds <= 0) return "N/A";

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

const chartConfig = {
  tickets: {
    label: "Tickets",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

export default function HomePage() {
  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
  } = useQuery<Stats>({
    queryKey: ["ticket-stats"],
    queryFn: async () => {
      const res = await axios.get("/api/tickets/stats");
      return res.data;
    },
  });

  const {
    data: volume,
    isLoading: volumeLoading,
    error: volumeError,
  } = useQuery<DailyVolume>({
    queryKey: ["ticket-daily-volume"],
    queryFn: async () => {
      const res = await axios.get("/api/tickets/stats/daily-volume");
      return res.data;
    },
  });

  const {
    data: categoryBreakdown,
    isLoading: categoryLoading,
    error: categoryError,
  } = useQuery<CategoryBreakdown>({
    queryKey: ["ticket-stats-by-category"],
    queryFn: async () => {
      const res = await axios.get("/api/tickets/stats/by-category");
      return res.data;
    },
  });

  const {
    data: recentTickets,
    isLoading: recentLoading,
    error: recentError,
  } = useQuery<RecentTicketsResponse>({
    queryKey: ["recent-tickets"],
    queryFn: async () => {
      const res = await axios.get("/api/tickets", {
        params: { sortBy: "createdAt", sortOrder: "desc", pageSize: 5 },
      });
      return res.data;
    },
  });

  if (statsError) {
    return (
      <div>
        <h1 className="text-2xl font-semibold tracking-tight mb-6">
          Dashboard
        </h1>
        <ErrorAlert
          error={statsError}
          fallback="Failed to load dashboard stats"
        />
      </div>
    );
  }

  const cards = [
    { title: "Total Tickets", value: stats?.totalTickets, icon: TicketIcon },
    { title: "Open Tickets", value: stats?.openTickets, icon: CircleDot },
    { title: "Resolved by AI", value: stats?.resolvedByAI, icon: Sparkles },
    {
      title: "AI Resolution Rate",
      value: stats ? `${stats.aiResolutionRate}%` : undefined,
      icon: TrendingUp,
    },
    {
      title: "Avg Resolution Time",
      value: stats ? formatDuration(stats.avgResolutionTime) : undefined,
      icon: Clock,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {cards.map((card) => (
          <Card
            key={card.title}
            className=""
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-[13px] font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
                <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
                  <card.icon className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-9 w-20" />
              ) : (
                <p className="text-3xl font-semibold tracking-tight">
                  {card.value}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Tickets Per Day</CardTitle>
          <CardDescription>Last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          {volumeError ? (
            <ErrorAlert
              error={volumeError}
              fallback="Failed to load chart data"
            />
          ) : volumeLoading ? (
            <Skeleton className="h-[300px] w-full" />
          ) : (
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <BarChart accessibilityLayer data={volume?.data}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={(value: string) => {
                    const d = new Date(value + "T00:00:00");
                    return d.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    });
                  }}
                  interval="preserveStartEnd"
                  minTickGap={40}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value: string) => {
                        const d = new Date(value + "T00:00:00");
                        return d.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        });
                      }}
                    />
                  }
                />
                <Bar
                  dataKey="tickets"
                  fill="var(--color-tickets)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Tickets by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryError ? (
              <ErrorAlert
                error={categoryError}
                fallback="Failed to load category breakdown"
              />
            ) : categoryLoading ? (
              <div className="space-y-3">
                {ticketCategories.map((c) => (
                  <Skeleton key={c} className="h-5 w-full" />
                ))}
              </div>
            ) : (
              <ul className="space-y-3">
                {ticketCategories.map((c) => (
                  <li key={c} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {categoryLabel[c]}
                    </span>
                    <span className="text-sm font-medium">
                      {categoryBreakdown?.counts[c] ?? 0}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Tickets</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link to="/tickets">View all</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentError ? (
              <ErrorAlert
                error={recentError}
                fallback="Failed to load recent tickets"
              />
            ) : recentLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : recentTickets?.tickets.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tickets yet.</p>
            ) : (
              <ul className="space-y-3">
                {recentTickets?.tickets.map((ticket) => (
                  <li key={ticket.id}>
                    <Link
                      to={`/tickets/${ticket.id}`}
                      className="flex items-center justify-between gap-4 hover:underline"
                    >
                      <span className="text-sm truncate flex-1">
                        {ticket.subject}
                      </span>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {ticket.senderName}
                      </span>
                      <Badge variant={statusVariant[ticket.status]}>
                        {statusLabel[ticket.status]}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Quick Filters</CardTitle>
          <CardDescription>Jump to a filtered ticket list</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {agentTicketStatuses.map((s) => (
            <Button key={s} asChild variant="outline" size="sm">
              <Link to={`/tickets?status=${s}`}>{statusLabel[s]}</Link>
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
