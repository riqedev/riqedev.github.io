import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";
import { Search } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

/** Adaptado de shadcn/ui `command` (cmdk), con tokens del HUD. Sin CommandDialog: el contenedor lo pone CommandMenu. */

function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn("flex h-full w-full flex-col overflow-hidden bg-card text-card-foreground", className)}
      {...props}
    />
  );
}

/**
 * `lead` reemplaza la lupa (el MENU usa el prompt de la terminal). El texto va a 16px en móvil: con menos,
 * Safari en iOS hace zoom a toda la página al enfocar el campo.
 */
function CommandInput({
  className,
  lead,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input> & { lead?: React.ReactNode }) {
  return (
    <div data-slot="command-input-wrapper" className="flex h-12 items-center gap-3 border-b border-border px-4">
      {lead ?? <Search className="size-4 shrink-0 text-hud" aria-hidden="true" />}
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          "flex h-full w-full min-w-0 bg-transparent text-base outline-hidden placeholder:text-hud-faint disabled:cursor-not-allowed disabled:opacity-50 sm:text-[15px]",
          className,
        )}
        {...props}
      />
    </div>
  );
}

/**
 * La lista se recorre dentro del `ScrollArea` del sitio: la misma barra que las ventanas y el borde difuminado
 * mientras queda algo abajo (sin eso, Canales y Sistema quedaban escondidos bajo un corte limpio). El alto va
 * en `className`. El `scroll-padding` deja la fila elegida con las flechas fuera del difuminado.
 */
function CommandList({ className, children, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <ScrollArea
      fade
      className={cn(
        "min-h-0 [&_[data-slot=scroll-area-viewport]]:scroll-pt-8 [&_[data-slot=scroll-area-viewport]]:scroll-pb-12 [&_[data-slot=scroll-area-viewport]]:overscroll-contain",
        className,
      )}
    >
      <CommandPrimitive.List data-slot="command-list" {...props}>
        {children}
      </CommandPrimitive.List>
    </ScrollArea>
  );
}

function CommandEmpty({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("py-10 text-center font-mono text-xs text-hud", className)}
      {...props}
    />
  );
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden p-1.5 [&_[cmdk-group-heading]]:osd [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:text-hud",
        className,
      )}
      {...props}
    />
  );
}

function CommandSeparator({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return <CommandPrimitive.Separator data-slot="command-separator" className={cn("h-px bg-border", className)} {...props} />;
}

/**
 * Fila elegida: el mismo tono de hover que el dock y un filo a la izquierda. El color del filo lo pone quien usa
 * el ítem (`before:bg-*`, la señal de lo que abre); sin color, el filo no se ve.
 *
 * En táctil (44px de alto) no se marca la fila elegida: cmdk elige la primera al abrir y, sin teclado, ese
 * resaltado parecía decir "estás aquí". Ahí la fila responde al presionarla.
 */
function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "relative flex h-10 cursor-default items-center gap-3 rounded-md px-2.5 text-sm text-muted-foreground outline-hidden select-none pointer-coarse:h-11",
        "before:absolute before:inset-y-2.5 before:left-0 before:w-0.5 before:rounded-full before:opacity-0",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
        "not-pointer-coarse:data-[selected=true]:bg-foreground/[0.07] not-pointer-coarse:data-[selected=true]:text-foreground not-pointer-coarse:data-[selected=true]:before:opacity-100",
        "pointer-coarse:active:bg-foreground/[0.07] pointer-coarse:active:text-foreground",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="command-shortcut" className={cn("ml-auto flex items-center gap-1 text-hud-faint", className)} {...props} />;
}

export { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut, CommandSeparator };
