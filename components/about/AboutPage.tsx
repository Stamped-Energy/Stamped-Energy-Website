"use client";

import { AboutStory } from "@/components/about/AboutStory";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { aboutContent } from "@/lib/content/about";
import { AboutTeam } from "@/components/about/AboutTeam";
import { AboutValues } from "@/components/about/AboutValues";

export function AboutPageView() {
  return (
    <>
      <EditorialPageHero
        index="ABOUT"
        title={aboutContent.hero.title}
        description={aboutContent.hero.description}
      />
      <AboutStory />
      <AboutTeam />
      <AboutValues />
    </>
  );
}
