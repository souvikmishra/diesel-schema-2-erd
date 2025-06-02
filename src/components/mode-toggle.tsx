'use client';

import * as React from 'react';
import { Moon, Sun, Palette, Monitor } from 'lucide-react';
import { useTheme } from 'next-themes';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const themes = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'monokai', label: 'Monokai', icon: Palette },
  { id: 'catppuccin', label: 'Catppuccin', icon: Palette },
  { id: 'claude', label: 'Claude', icon: Palette },
  { id: 'system', label: 'System', icon: Monitor },
] as const;

export function ModeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // After mounting, we have access to the theme
  React.useEffect(() => setMounted(true), []);

  const getThemeIcon = () => {
    if (!mounted) {
      return (
        <Monitor className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all text-foreground group-hover:text-accent-foreground" />
      );
    }

    const currentTheme =
      themes.find((t) => t.id === theme) || themes[themes.length - 1];
    const Icon = currentTheme.icon;
    return (
      <Icon className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all text-foreground group-hover:text-accent-foreground" />
    );
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="group" size="icon" variant="outline">
          {getThemeIcon()}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {themes.map(({ id, label, icon: Icon }) => (
          <DropdownMenuItem
            className="group"
            key={id}
            onClick={() => setTheme(id)}
          >
            <Icon className="text-foreground group-focus:text-accent-foreground w-4 h-4 mr-2" />
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
