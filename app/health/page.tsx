import { currentUser } from "@clerk/nextjs/server";
import { neon } from "@neondatabase/serverless";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

async function checkDatabase() {
  if (!process.env.DATABASE_URL) {
    return { ok: false, message: "DATABASE_URL is not set." };
  }
  try {
    const sql = neon(process.env.DATABASE_URL);
    const result = await sql`select now() as now`;
    return { ok: true, message: `Connected. Server time: ${result[0].now}` };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Unknown error.",
    };
  }
}

function checkClerkConfig() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );
}

export default async function HealthPage() {
  const [db, user] = await Promise.all([checkDatabase(), currentUser()]);
  const clerkConfigured = checkClerkConfig();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-12">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          System health
        </h1>
        <p className="text-sm text-muted-foreground">
          Confirms the database connection and Clerk authentication are wired
          up correctly.
        </p>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Database</CardTitle>
            <CardDescription>Neon Postgres via Drizzle</CardDescription>
          </div>
          <Badge variant={db.ok ? "default" : "destructive"}>
            {db.ok ? "Connected" : "Not connected"}
          </Badge>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          {db.message}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Clerk</CardTitle>
            <CardDescription>Authentication</CardDescription>
          </div>
          <Badge variant={clerkConfigured ? "default" : "destructive"}>
            {clerkConfigured ? "Configured" : "Missing keys"}
          </Badge>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          {clerkConfigured
            ? `Signed in as ${user?.primaryEmailAddress?.emailAddress ?? user?.id ?? "unknown user"}.`
            : "Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY to .env.local."}
        </CardContent>
      </Card>
    </div>
  );
}
