import { AlertCircleIcon } from "lucide-react";
import { useState } from "react";
import {
  Alert as TidyAlert,
  AlertDescription as TidyAlertDescription,
  AlertTitle as TidyAlertTitle,
} from "../../../registry/ui/alert";
import { Badge as TidyBadge } from "../../../registry/ui/badge";
import { Button as TidyButton } from "../../../registry/ui/button";
import {
  Card as TidyCard,
  CardAction as TidyCardAction,
  CardContent as TidyCardContent,
  CardDescription as TidyCardDescription,
  CardFooter as TidyCardFooter,
  CardHeader as TidyCardHeader,
  CardTitle as TidyCardTitle,
} from "../../../registry/ui/card";
import {
  Dialog as TidyDialog,
  DialogContent as TidyDialogContent,
  DialogDescription as TidyDialogDescription,
  DialogFooter as TidyDialogFooter,
  DialogHeader as TidyDialogHeader,
  DialogTitle as TidyDialogTitle,
  DialogTrigger as TidyDialogTrigger,
} from "../../../registry/ui/dialog";
import { Input as TidyInput } from "../../../registry/ui/input";
import {
  Tabs as TidyTabs,
  TabsContent as TidyTabsContent,
  TabsList as TidyTabsList,
  TabsTrigger as TidyTabsTrigger,
} from "../../../registry/ui/tabs";
import {
  Alert as UpstreamAlert,
  AlertDescription as UpstreamAlertDescription,
  AlertTitle as UpstreamAlertTitle,
} from "./upstream/alert";
import { Badge as UpstreamBadge } from "./upstream/badge";
import { Button as UpstreamButton } from "./upstream/button";
import {
  Card as UpstreamCard,
  CardAction as UpstreamCardAction,
  CardContent as UpstreamCardContent,
  CardDescription as UpstreamCardDescription,
  CardFooter as UpstreamCardFooter,
  CardHeader as UpstreamCardHeader,
  CardTitle as UpstreamCardTitle,
} from "./upstream/card";
import {
  Dialog as UpstreamDialog,
  DialogContent as UpstreamDialogContent,
  DialogDescription as UpstreamDialogDescription,
  DialogFooter as UpstreamDialogFooter,
  DialogHeader as UpstreamDialogHeader,
  DialogTitle as UpstreamDialogTitle,
  DialogTrigger as UpstreamDialogTrigger,
} from "./upstream/dialog";
import { Input as UpstreamInput } from "./upstream/input";
import {
  Tabs as UpstreamTabs,
  TabsContent as UpstreamTabsContent,
  TabsList as UpstreamTabsList,
  TabsTrigger as UpstreamTabsTrigger,
} from "./upstream/tabs";

const BUTTON_VARIANTS = [
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
  "link",
] as const;

const BUTTON_SIZES = ["xs", "sm", "default", "lg"] as const;

const BADGE_VARIANTS = [
  "default",
  "secondary",
  "destructive",
  "outline",
  "ghost",
  "link",
] as const;

export function App() {
  const [dark, setDark] = useState(false);

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-background text-foreground p-8 space-y-10">
        <header className="flex items-center justify-between border-b pb-4">
          <div>
            <h1 className="text-2xl font-semibold">TidyCN Visual Diff Playground</h1>
            <p className="text-sm text-muted-foreground">
              Side-by-side comparison: upstream shadcn Base UI (base-nova) vs TidyCN (.tcn-*)
            </p>
          </div>
          <TidyButton variant="outline" onClick={() => setDark((d) => !d)}>
            {dark ? "Switch to Light" : "Switch to Dark"}
          </TidyButton>
        </header>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">1. Button Variants, Sizes & Overrides</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4 rounded-xl border p-5">
              <h3 className="text-sm font-medium text-muted-foreground">Upstream Base UI</h3>
              <div className="flex flex-wrap gap-2">
                {BUTTON_VARIANTS.map((variant) => (
                  <UpstreamButton key={variant} variant={variant}>
                    {variant}
                  </UpstreamButton>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {BUTTON_SIZES.map((size) => (
                  <UpstreamButton key={size} size={size} variant="outline">
                    size={size}
                  </UpstreamButton>
                ))}
              </div>
            </div>

            <div className="space-y-4 rounded-xl border p-5">
              <h3 className="text-sm font-medium text-muted-foreground">TidyCN (.tcn-btn-*)</h3>
              <div className="flex flex-wrap gap-2">
                {BUTTON_VARIANTS.map((variant) => (
                  <TidyButton key={variant} variant={variant}>
                    {variant}
                  </TidyButton>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {BUTTON_SIZES.map((size) => (
                  <TidyButton key={size} size={size} variant="outline">
                    size={size}
                  </TidyButton>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
                <TidyButton className="bg-blue-600 text-white hover:bg-blue-700">
                  Utility Override
                </TidyButton>
                <button type="button" className="tcn-btn tcn-btn-danger tcn-btn-md">
                  .tcn-btn-danger alias
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">2. Badge & Input</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4 rounded-xl border p-5">
              <h3 className="text-sm font-medium text-muted-foreground">Upstream Base UI</h3>
              <div className="flex flex-wrap gap-2">
                {BADGE_VARIANTS.map((variant) => (
                  <UpstreamBadge key={variant} variant={variant}>
                    {variant}
                  </UpstreamBadge>
                ))}
              </div>
              <UpstreamInput placeholder="Upstream email@example.com" />
              <UpstreamInput aria-invalid="true" defaultValue="Invalid value" />
            </div>

            <div className="space-y-4 rounded-xl border p-5">
              <h3 className="text-sm font-medium text-muted-foreground">
                TidyCN (.tcn-badge-*, .tcn-form-control)
              </h3>
              <div className="flex flex-wrap gap-2">
                {BADGE_VARIANTS.map((variant) => (
                  <TidyBadge key={variant} variant={variant}>
                    {variant}
                  </TidyBadge>
                ))}
              </div>
              <TidyInput placeholder="TidyCN email@example.com" />
              <TidyInput aria-invalid="true" defaultValue="Invalid value" />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">3. Alert</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3 rounded-xl border p-5">
              <h3 className="text-sm font-medium text-muted-foreground">Upstream Base UI</h3>
              <UpstreamAlert>
                <AlertCircleIcon />
                <UpstreamAlertTitle>Heads up!</UpstreamAlertTitle>
                <UpstreamAlertDescription>
                  Upstream Base UI alert banner description.
                </UpstreamAlertDescription>
              </UpstreamAlert>
              <UpstreamAlert variant="destructive">
                <AlertCircleIcon />
                <UpstreamAlertTitle>Error</UpstreamAlertTitle>
                <UpstreamAlertDescription>
                  Something went wrong with your request.
                </UpstreamAlertDescription>
              </UpstreamAlert>
            </div>

            <div className="space-y-3 rounded-xl border p-5">
              <h3 className="text-sm font-medium text-muted-foreground">TidyCN (.tcn-alert-*)</h3>
              <TidyAlert>
                <AlertCircleIcon />
                <TidyAlertTitle>Heads up!</TidyAlertTitle>
                <TidyAlertDescription>
                  TidyCN alert banner description.
                </TidyAlertDescription>
              </TidyAlert>
              <TidyAlert variant="destructive">
                <AlertCircleIcon />
                <TidyAlertTitle>Error</TidyAlertTitle>
                <TidyAlertDescription>
                  Something went wrong with your request.
                </TidyAlertDescription>
              </TidyAlert>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">4. Tabs & Dialog</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4 rounded-xl border p-5">
              <h3 className="text-sm font-medium text-muted-foreground">Upstream Base UI</h3>
              <UpstreamTabs defaultValue="account">
                <UpstreamTabsList>
                  <UpstreamTabsTrigger value="account">Account</UpstreamTabsTrigger>
                  <UpstreamTabsTrigger value="password">Password</UpstreamTabsTrigger>
                </UpstreamTabsList>
                <UpstreamTabsContent value="account" className="pt-2">
                  Upstream account panel.
                </UpstreamTabsContent>
                <UpstreamTabsContent value="password" className="pt-2">
                  Upstream password panel.
                </UpstreamTabsContent>
              </UpstreamTabs>
              <UpstreamDialog>
                <UpstreamDialogTrigger render={<UpstreamButton variant="outline" />}>
                  Open Upstream Dialog
                </UpstreamDialogTrigger>
                <UpstreamDialogContent>
                  <UpstreamDialogHeader>
                    <UpstreamDialogTitle>Upstream Dialog</UpstreamDialogTitle>
                    <UpstreamDialogDescription>
                      Rendered with Base UI Dialog primitives.
                    </UpstreamDialogDescription>
                  </UpstreamDialogHeader>
                  <UpstreamDialogFooter showCloseButton />
                </UpstreamDialogContent>
              </UpstreamDialog>
            </div>

            <div className="space-y-4 rounded-xl border p-5">
              <h3 className="text-sm font-medium text-muted-foreground">
                TidyCN (.tcn-tabs-*, .tcn-modal-*)
              </h3>
              <TidyTabs defaultValue="account">
                <TidyTabsList>
                  <TidyTabsTrigger value="account">Account</TidyTabsTrigger>
                  <TidyTabsTrigger value="password">Password</TidyTabsTrigger>
                </TidyTabsList>
                <TidyTabsContent value="account" className="pt-2">
                  TidyCN account panel.
                </TidyTabsContent>
                <TidyTabsContent value="password" className="pt-2">
                  TidyCN password panel.
                </TidyTabsContent>
              </TidyTabs>
              <TidyDialog>
                <TidyDialogTrigger render={<TidyButton variant="outline" />}>
                  Open TidyCN Dialog
                </TidyDialogTrigger>
                <TidyDialogContent>
                  <TidyDialogHeader>
                    <TidyDialogTitle>TidyCN Dialog</TidyDialogTitle>
                    <TidyDialogDescription>
                      Rendered with .tcn-modal-* classes and Base UI primitives.
                    </TidyDialogDescription>
                  </TidyDialogHeader>
                  <TidyDialogFooter showCloseButton />
                </TidyDialogContent>
              </TidyDialog>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">5. Card (Default & Compact size=&quot;sm&quot;)</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground">Upstream Base UI</h3>
              <UpstreamCard>
                <UpstreamCardHeader>
                  <UpstreamCardTitle>Upstream Card</UpstreamCardTitle>
                  <UpstreamCardDescription>
                    Default spacing with action slot and footer.
                  </UpstreamCardDescription>
                  <UpstreamCardAction>
                    <UpstreamButton size="xs" variant="outline">
                      Action
                    </UpstreamButton>
                  </UpstreamCardAction>
                </UpstreamCardHeader>
                <UpstreamCardContent>
                  <p>Card body content rendered with upstream Base UI utility classes.</p>
                </UpstreamCardContent>
                <UpstreamCardFooter className="justify-end gap-2">
                  <UpstreamButton variant="ghost">Cancel</UpstreamButton>
                  <UpstreamButton>Save</UpstreamButton>
                </UpstreamCardFooter>
              </UpstreamCard>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground">TidyCN (.tcn-card-*)</h3>
              <TidyCard>
                <TidyCardHeader>
                  <TidyCardTitle>TidyCN Card</TidyCardTitle>
                  <TidyCardDescription>
                    Default spacing with action slot and footer.
                  </TidyCardDescription>
                  <TidyCardAction>
                    <TidyButton size="xs" variant="outline">
                      Action
                    </TidyButton>
                  </TidyCardAction>
                </TidyCardHeader>
                <TidyCardContent>
                  <p>Card body content rendered with concise .tcn-card classes.</p>
                </TidyCardContent>
                <TidyCardFooter className="justify-end gap-2">
                  <TidyButton variant="ghost">Cancel</TidyButton>
                  <TidyButton>Save</TidyButton>
                </TidyCardFooter>
              </TidyCard>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
