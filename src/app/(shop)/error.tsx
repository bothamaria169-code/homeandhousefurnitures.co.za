"use client";
import { TriangleAlert } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/misc";
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]); // TODO(production): report to Sentry or similar
  return <div className="pt-6"><EmptyState icon={<TriangleAlert />} title="Something wobbled" body="This page didn't load. Your cart is safe."><Button className="mt-5" onClick={reset}>Try again</Button></EmptyState></div>;
}
