import Link from "next/link";
import type { InstitutionSlug } from "@/lib/institutions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export function InstitutionSetupRequired({ slug }: { slug: InstitutionSlug }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2 text-amber-600">
            <AlertCircle className="h-5 w-5" />
            <CardTitle>Institution not set up</CardTitle>
          </div>
          <CardDescription>
            The branch for this institution is missing in the database. Run the seed to create
            branches for Al-Mehrah, RIDWAN FOUNDATION, and Al-Ixsaan.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            In your project directory, run:
          </p>
          <pre className="rounded-md bg-muted px-3 py-2 text-sm">
            npx prisma db seed
          </pre>
          <p className="text-sm text-muted-foreground">
            This creates the three branches (Dugsi/Quraan, Masjid/School, Jaamacad) so each
            institution route can load data correctly.
          </p>
          <div className="flex gap-2">
            <Button asChild variant="default">
              <Link href="/dashboard/admin">Go to Admin</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
