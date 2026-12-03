import { cn } from "cn";
import { buttonVariants as tidyButtonVariants } from "../../../../registry/ui/button";
import { buttonVariants as upstreamButtonVariants } from "../upstream/button";

// The class lists the two real components produce for the same props. Site
// copy quotes these, so the numbers follow upstream instead of going stale.
export const BUTTON_SAMPLE_PROPS = { variant: "destructive", size: "sm" } as const;
export const BUTTON_SAMPLE_JSX = '<Button variant="destructive" size="sm">';
export const UPSTREAM_BUTTON_CLASSES = cn(upstreamButtonVariants(BUTTON_SAMPLE_PROPS)).split(/\s+/);
export const TIDYCN_BUTTON_CLASSES = cn(tidyButtonVariants(BUTTON_SAMPLE_PROPS)).split(/\s+/);
