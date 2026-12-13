import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Canopy } from "@/components/quiz-art";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { cn } from "@/lib/utils";
import "@fontsource-variable/figtree";
import "@fontsource-variable/plus-jakarta-sans";
import "@/app/learning.css";

export function LearningShell({ paused, inQuestion, sidebar, navigation, controls, account, children, mainClassName }: {
  paused: boolean;
  inQuestion?: boolean;
  sidebar?: React.ReactNode;
  navigation: React.ReactNode;
  controls: React.ReactNode;
  account?: React.ReactNode;
  children: React.ReactNode;
  mainClassName?: string;
}) {
  return (
    <div className={cn("app-shell", paused && "motion-paused", inQuestion && "in-question")}>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <aside className="sidebar">
        <Canopy paused={paused} question={!!inQuestion} />
        <Link className="brand" href="/" aria-label="Happy Chameleon home">
          <Image src="/happy-chameleon-green-pointed.png" alt="" width={48} height={58} />
          <span>Happy<br />Chameleon</span>
        </Link>
        {sidebar}
      </aside>
      <div className="workspace">
        <header className="topbar">
          {navigation}
          <div className="topbar-right">
            {controls}
            <ThemeSwitcher />
            {account}
          </div>
        </header>
        <main id="main-content" className={cn("main-content", mainClassName)}>
          {children}
        </main>
      </div>
    </div>
  );
}

export function MotionButton({ paused, toggleMotion }: {
  paused: boolean;
  toggleMotion: () => void;
}) {
  return (
    <Button variant="ghost" size="icon" onClick={toggleMotion}
      title={paused ? "Play motion" : "Pause motion"}
      aria-label={paused ? "Play motion" : "Pause motion"}>
      {paused ? <Play /> : <Pause />}
    </Button>
  );
}
