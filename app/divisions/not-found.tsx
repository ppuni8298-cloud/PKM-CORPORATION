import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DIVISIONS } from "@/lib/config/brand";
import { DIVISION_CATALOGUE_ROUTES } from "@/lib/catalogue/types";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/button";

export default function DivisionNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="lg">
          <Container size="narrow" className="space-y-6 text-center">
            <p className="pkm-eyebrow">404 &bull; Not Found</p>
            <h1
              className="font-display font-bold text-foreground"
              style={{ fontSize: "var(--text-h1)" }}
            >
              Division Item Not Found
            </h1>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
              The requested catalogue entry or division page could not be found.
              Explore one of our official PKM divisions below.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {DIVISIONS.map((division) => (
                <Button key={division.id} asChild variant="outline" size="sm">
                  <Link href={DIVISION_CATALOGUE_ROUTES[division.id]}>
                    {division.shortName}
                  </Link>
                </Button>
              ))}
            </div>
            <div className="pt-4">
              <Button asChild variant="primary">
                <Link href="/">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to PKM CORPORATIONS
                </Link>
              </Button>
            </div>
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
