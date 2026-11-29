import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Separator } from "@/shared/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/sheet";

import { difficultyLabel } from "../difficulty";
import type { Challenge } from "../schema";
import { RequirementsBriefSection } from "./requirements-brief-section";
import { RequirementsFailureSection } from "./requirements-failure-section";
import { RequirementsLoadProfileSection } from "./requirements-load-profile-section";
import { RequirementsNumbersSection } from "./requirements-numbers-section";
import { RequirementsReferenceSection } from "./requirements-reference-section";

export function RequirementsSheet({ challenge }: { readonly challenge: Challenge }) {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" size="sm" />}>Requirements</SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-mono text-[10px] uppercase">
              {difficultyLabel(challenge.difficulty)}
            </Badge>
            <span className="font-mono text-[10px] text-muted-foreground">
              Level {challenge.difficulty}
            </span>
          </div>
          <SheetTitle>{challenge.title}</SheetTitle>
          <SheetDescription>{challenge.concepts.slice(0, 4).join(" · ")}</SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-6">
          <RequirementsBriefSection briefMd={challenge.briefMd} />

          <Separator />

          <RequirementsNumbersSection requirements={challenge.requirements} />

          <Separator />

          <RequirementsLoadProfileSection loadProfile={challenge.loadProfile} />

          {challenge.failureScenarios && challenge.failureScenarios.length > 0 ? (
            <>
              <Separator />
              <RequirementsFailureSection challenge={challenge} />
            </>
          ) : null}

          <Separator />

          <RequirementsReferenceSection
            allowedComponents={challenge.allowedComponents}
            learningGoals={challenge.learningGoals}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
