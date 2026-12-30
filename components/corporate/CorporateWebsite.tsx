"use client";

import * as React from "react";
import type { EnquiryDivisionOption } from "@/lib/enquiry/types";
import { HeroSection } from "./HeroSection";
import { AboutSection } from "./AboutSection";
import { DivisionsSection } from "./DivisionsSection";
import { ServicesSection } from "./ServicesSection";
import { WhyChooseSection } from "./WhyChooseSection";
import { ApproachSection } from "./ApproachSection";
import { ContactSection } from "./ContactSection";

/**
 * Interactive orchestrator for the PKM CORPORATIONS public homepage.
 *
 * Connects division "Request quotation" / "Explore Division" CTAs directly
 * to the enquiry form's selected division dropdown.
 */
export function CorporateWebsite() {
  const [selectedDivision, setSelectedDivision] =
    React.useState<EnquiryDivisionOption>("general");

  return (
    <main className="flex-1">
      <HeroSection />
      <AboutSection />
      <DivisionsSection onSelectEnquiryDivision={setSelectedDivision} />
      <ServicesSection onSelectEnquiryDivision={setSelectedDivision} />
      <WhyChooseSection />
      <ApproachSection />
      <ContactSection
        selectedDivision={selectedDivision}
        onDivisionChange={setSelectedDivision}
      />
    </main>
  );
}
