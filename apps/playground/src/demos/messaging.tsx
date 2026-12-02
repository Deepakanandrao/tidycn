import { SparklesIcon } from "lucide-react";
import {
  Bubble as TidyBubble,
  BubbleContent as TidyBubbleContent,
  BubbleGroup as TidyBubbleGroup,
} from "../../../../registry/ui/bubble";
import {
  Marker as TidyMarker,
  MarkerContent as TidyMarkerContent,
  MarkerIcon as TidyMarkerIcon,
} from "../../../../registry/ui/marker";
import {
  Bubble as UpstreamBubble,
  BubbleContent as UpstreamBubbleContent,
  BubbleGroup as UpstreamBubbleGroup,
} from "../upstream/bubble";
import {
  Marker as UpstreamMarker,
  MarkerContent as UpstreamMarkerContent,
  MarkerIcon as UpstreamMarkerIcon,
} from "../upstream/marker";
import { getComponentCategory } from "./categories";
import type { ComponentDemo } from "./types";

export const MESSAGING_DEMOS: ComponentDemo[] = [
  {
    name: "bubble",
    title: "Bubble",
    category: getComponentCategory("bubble"),
    renderUpstream: () => (
      <UpstreamBubbleGroup>
        <UpstreamBubble variant="muted">
          <UpstreamBubbleContent>
            Can you convert shadcn Base UI classes into concise Bootstrap-style names?
          </UpstreamBubbleContent>
        </UpstreamBubble>
        <UpstreamBubble variant="default" align="end">
          <UpstreamBubbleContent>
            Done. All 64 Base UI components are mapped to .tcn-* classes.
          </UpstreamBubbleContent>
        </UpstreamBubble>
      </UpstreamBubbleGroup>
    ),
    renderTidy: () => (
      <TidyBubbleGroup>
        <TidyBubble variant="muted">
          <TidyBubbleContent>
            Can you convert shadcn Base UI classes into concise Bootstrap-style names?
          </TidyBubbleContent>
        </TidyBubble>
        <TidyBubble variant="default" align="end">
          <TidyBubbleContent>
            Done. All 64 Base UI components are mapped to .tcn-* classes.
          </TidyBubbleContent>
        </TidyBubble>
      </TidyBubbleGroup>
    ),
  },
  {
    name: "marker",
    title: "Marker",
    category: getComponentCategory("marker"),
    renderUpstream: () => (
      <div className="space-y-3">
        <UpstreamMarker variant="separator">
          <UpstreamMarkerIcon>
            <SparklesIcon />
          </UpstreamMarkerIcon>
          <UpstreamMarkerContent>Today</UpstreamMarkerContent>
        </UpstreamMarker>
        <UpstreamMarker variant="border">
          <UpstreamMarkerContent>New messages</UpstreamMarkerContent>
        </UpstreamMarker>
      </div>
    ),
    renderTidy: () => (
      <div className="space-y-3">
        <TidyMarker variant="separator">
          <TidyMarkerIcon>
            <SparklesIcon />
          </TidyMarkerIcon>
          <TidyMarkerContent>Today</TidyMarkerContent>
        </TidyMarker>
        <TidyMarker variant="border">
          <TidyMarkerContent>New messages</TidyMarkerContent>
        </TidyMarker>
      </div>
    ),
  },
];
