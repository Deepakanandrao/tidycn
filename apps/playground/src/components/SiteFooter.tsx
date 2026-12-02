import { BuyMeACoffeeButton } from "./BuyMeACoffeeButton";

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t pt-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm text-foreground">
            Sponsored by{" "}
            <a
              href="https://arktiscode.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline underline-offset-4 hover:opacity-80"
            >
              Arktis (arktiscode.com)
            </a>
          </p>
          <p className="text-xs text-muted-foreground">
            TidyCN · Open-source Base UI shadcn GitHub Registry ·{" "}
            <a
              href="https://github.com/Deepakanandrao/tidycn"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground hover:underline underline-offset-2"
            >
              GitHub
            </a>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <BuyMeACoffeeButton compact />
        </div>
      </div>
    </footer>
  );
}
