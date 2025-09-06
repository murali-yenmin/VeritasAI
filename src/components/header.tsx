import { Icons } from "@/components/icons";

export function Header() {
  return (
    <header className="flex justify-center">
      <div className="flex items-center gap-3">
        <Icons.Logo className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Veritas AI
        </h1>
      </div>
    </header>
  );
}
