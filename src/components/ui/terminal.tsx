import { Children, createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { motion, type MotionProps, useInView } from "motion/react";

import { cn } from "@/lib/utils";
import { EASE_OUT } from "@/lib/motion";
import { WindowBar } from "@/components/shared/TerminalCard";
import { ScrollArea } from "@/components/ui/scroll-area";

interface SequenceContextValue {
  completeItem: (index: number) => void;
  activeIndex: number;
  sequenceStarted: boolean;
}

const SequenceContext = createContext<SequenceContextValue | null>(null);

const useSequence = () => useContext(SequenceContext);

const ItemIndexContext = createContext<number | null>(null);
const useItemIndex = () => useContext(ItemIndexContext);

/** La terminal ya se reprodujo en la sesión: todo aparece impreso, sin tipear ni secuenciar. */
const PlayedContext = createContext(false);

interface AnimatedSpanProps extends MotionProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  startOnView?: boolean;
}

export const AnimatedSpan = ({ children, delay = 0, className, startOnView = false, ...props }: AnimatedSpanProps) => {
  const elementRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(elementRef as React.RefObject<Element>, {
    amount: 0.3,
    once: true,
  });

  const sequence = useSequence();
  const itemIndex = useItemIndex();
  const [hasStarted, setHasStarted] = useState(false);
  useEffect(() => {
    if (!sequence || itemIndex === null) return;
    if (!sequence.sequenceStarted) return;
    if (hasStarted) return;
    if (sequence.activeIndex === itemIndex) {
      setHasStarted(true);
    }
  }, [sequence?.activeIndex, sequence?.sequenceStarted, hasStarted, itemIndex]);

  const played = useContext(PlayedContext);
  const shouldAnimate = played || (sequence ? hasStarted : startOnView ? isInView : true);

  // Una terminal imprime la línea de golpe: solo opacidad y corta, sin desplazamiento.
  return (
    <motion.div
      ref={elementRef}
      initial={played ? false : { opacity: 0 }}
      animate={{ opacity: shouldAnimate ? 1 : 0 }}
      // En secuencia, `delay` es la pausa antes de imprimir la línea: el log llega con ritmo, no de golpe.
      transition={{ duration: sequence ? 0.08 : 0.3, delay: delay / 1000, ease: EASE_OUT }}
      className={cn("grid text-sm font-normal tracking-tight", className)}
      onAnimationComplete={() => {
        if (!sequence) return;
        if (itemIndex === null) return;
        sequence.completeItem(itemIndex);
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

interface TypingAnimationProps extends MotionProps {
  children: string;
  /** El mismo texto partido en tramos con su color de sintaxis. Se tipea igual, carácter a carácter. */
  tokens?: { text: string; className?: string }[];
  className?: string;
  duration?: number;
  delay?: number;
  as?: React.ElementType;
  startOnView?: boolean;
}

export const TypingAnimation = ({
  children,
  tokens,
  className,
  duration = 60,
  delay = 0,
  as: Component = "span",
  startOnView = true,
  ...props
}: TypingAnimationProps) => {
  if (typeof children !== "string") {
    throw new Error("TypingAnimation: children must be a string. Received:");
  }

  const MotionComponent = useMemo(
    () =>
      motion.create(Component, {
        forwardMotionProps: true,
      }),
    [Component]
  );

  const played = useContext(PlayedContext);
  const [displayedText, setDisplayedText] = useState<string>(played ? children : "");
  const [started, setStarted] = useState(false);
  const elementRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(elementRef as React.RefObject<Element>, {
    amount: 0.3,
    once: true,
  });

  const sequence = useSequence();
  const itemIndex = useItemIndex();

  useEffect(() => {
    if (played) return;
    if (sequence && itemIndex !== null) {
      if (!sequence.sequenceStarted) return;
      if (started) return;
      if (sequence.activeIndex === itemIndex) {
        setStarted(true);
      }
      return;
    }

    if (!startOnView) {
      const startTimeout = setTimeout(() => setStarted(true), delay);
      return () => clearTimeout(startTimeout);
    }

    if (!isInView) return;

    const startTimeout = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(startTimeout);
  }, [played, delay, startOnView, isInView, started, sequence?.activeIndex, sequence?.sequenceStarted, itemIndex]);

  useEffect(() => {
    if (!started) return;

    let i = 0;
    const typingEffect = setInterval(() => {
      if (i < children.length) {
        setDisplayedText(children.substring(0, i + 1));
        i++;
      } else {
        clearInterval(typingEffect);
        if (sequence && itemIndex !== null) {
          sequence.completeItem(itemIndex);
        }
      }
    }, duration);

    return () => {
      clearInterval(typingEffect);
    };
  }, [children, duration, started]);

  let rest = displayedText.length;
  const content = tokens
    ? tokens.map((tok, i) => {
        const shown = tok.text.slice(0, Math.max(0, rest));
        rest -= tok.text.length;
        return shown ? (
          <span key={i} className={tok.className}>
            {shown}
          </span>
        ) : null;
      })
    : displayedText;

  return (
    <MotionComponent ref={elementRef} className={cn("text-sm font-normal tracking-tight", className)} {...props}>
      {content}
    </MotionComponent>
  );
};

interface TerminalProps {
  children: React.ReactNode;
  title: string;
  /** Tipo de archivo en la pestaña (ver `WindowBar`). */
  glyph?: React.ReactNode;
  meta?: React.ReactNode;
  /** Fijo al pie, fuera del scroll: el prompt a la espera, como el input de Warp. */
  footer?: React.ReactNode;
  className?: string;
  sequence?: boolean;
  startOnView?: boolean;
  /** Ya se reprodujo en la sesión: aparece todo impreso (ver `useFirstVisit`). */
  played?: boolean;
}

export const Terminal = ({
  children,
  title,
  glyph,
  meta,
  footer,
  className,
  sequence: sequenceProp = true,
  startOnView = true,
  played = false,
}: TerminalProps) => {
  const sequence = sequenceProp && !played;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(containerRef as React.RefObject<Element>, {
    amount: 0.3,
    once: true,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const sequenceHasStarted = sequence ? !startOnView || isInView : false;

  const contextValue = useMemo<SequenceContextValue | null>(() => {
    if (!sequence) return null;
    return {
      completeItem: (index: number) => {
        setActiveIndex((current) => (index === current ? current + 1 : current));
      },
      activeIndex,
      sequenceStarted: sequenceHasStarted,
    };
  }, [sequence, activeIndex, sequenceHasStarted]);

  const wrappedChildren = useMemo(() => {
    if (!sequence) return children;
    const array = Children.toArray(children);
    return array.map((child, index) => (
      <ItemIndexContext.Provider key={index} value={index}>
        {child as React.ReactNode}
      </ItemIndexContext.Provider>
    ));
  }, [children, sequence]);

  const content = (
    <div
      ref={containerRef}
      className={cn("group/card window z-0 flex h-full w-full flex-col overflow-hidden rounded-xl", className)}
    >
      <WindowBar title={title} glyph={glyph} meta={meta} />
      <ScrollArea hint className="min-h-0 flex-1">
        <div className="font-mono">{wrappedChildren}</div>
      </ScrollArea>
      {footer}
    </div>
  );

  if (!sequence) return <PlayedContext.Provider value={played}>{content}</PlayedContext.Provider>;

  return <SequenceContext.Provider value={contextValue}>{content}</SequenceContext.Provider>;
};
