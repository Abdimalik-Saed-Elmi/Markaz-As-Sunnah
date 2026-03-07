import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, BookOpen, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getResources } from "@/lib/resourcesData";

const colors = {
  navy: "#1D3B6C",
  green: "#2E7D32",
  cream: "#F5F7FA",
  white: "#FFFFFF",
  textMuted: "#5C6B7A",
  border: "#E2E8F0",
};

export const metadata = {
  title: "Resources | RIDWAN FOUNDATION",
  description: "Guides, articles, and recommended reading from RIDWAN FOUNDATION.",
};

export default function ResourcesPage() {
  const resources = getResources();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.cream }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="flex items-center justify-between gap-4 mb-8">
          <Link
            href="/#resources"
            className="inline-flex items-center gap-2 text-sm font-medium hover:opacity-80 transition-opacity"
            style={{ color: colors.navy }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>

        <div className="flex items-center gap-4 mb-10">
          <Image
            src="/logo.jpeg"
            alt="RIDWAN FOUNDATION"
            width={56}
            height={56}
            className="rounded-xl"
          />
          <div>
            <h1 className="text-2xl font-bold" style={{ color: colors.navy }}>
              Resources
            </h1>
            <p className="text-sm mt-0.5" style={{ color: colors.textMuted }}>
              Guides, articles, and recommended reading
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6 mb-8">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${colors.green}20` }}
          >
            <BookOpen className="w-6 h-6" style={{ color: colors.green }} />
          </div>
          <div>
            <p className="text-lg" style={{ color: colors.textMuted }}>
              Content to support students, parents, and the community. Links and PDFs can be added or updated here as the Markaz grows.
            </p>
          </div>
        </div>

        <ul className="space-y-4">
          {resources.map((resource) => (
            <li key={resource.id}>
              <Link
                href={resource.href}
                className="group flex flex-col sm:flex-row sm:items-start gap-3 rounded-2xl border p-6 transition-all duration-200 hover:shadow-md"
                style={{
                  backgroundColor: colors.white,
                  borderColor: colors.border,
                }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${colors.green}18` }}
                >
                  <FileText className="w-6 h-6" style={{ color: colors.green }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h2
                    className="text-lg font-semibold group-hover:opacity-90"
                    style={{ color: colors.navy }}
                  >
                    {resource.title}
                  </h2>
                  <p
                    className="mt-1 text-sm leading-relaxed"
                    style={{ color: colors.textMuted }}
                  >
                    {resource.description}
                  </p>
                  <span
                    className="inline-flex items-center gap-1 mt-2 text-sm font-medium"
                    style={{ color: colors.green }}
                  >
                    Read more
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-10 text-center">
          <Link href="/#resources">
            <Button
              variant="outline"
              size="lg"
              className="rounded-xl font-semibold border-2"
              style={{ borderColor: colors.navy, color: colors.navy }}
            >
              Back to home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
