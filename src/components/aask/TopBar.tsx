import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { 
  Moon, 
  Sun, 
  Type, 
  LogOut, 
  Shield,
  AlertTriangle 
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TopBarProps {
  darkMode: boolean;
  onDarkModeToggle: () => void;
  largeFont: boolean;
  onLargeFontToggle: () => void;
  currentEmotion: string;
  isEmergencyMode: boolean;
}

export function TopBar({ 
  darkMode, 
  onDarkModeToggle, 
  largeFont, 
  onLargeFontToggle,
  currentEmotion,
  isEmergencyMode
}: TopBarProps) {
  const [user] = useState({
    name: 'Alex Chen',
    avatar: '',
    initials: 'AC'
  });

  return (
    <div className="h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex items-center justify-between px-4">
      {/* Logo and Brand */}
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-sm">A</span>
        </div>
        <div className="flex flex-col">
          <h1 className={`font-bold text-foreground ${largeFont ? 'text-xl' : 'text-lg'}`}>
            Aask AI
          </h1>
          <span className="text-xs text-muted-foreground">Mental Health Support</span>
        </div>
        
        {/* Emergency Mode Indicator */}
        {isEmergencyMode && (
          <Badge variant="destructive" className="ml-2 animate-pulse">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Emergency Mode
          </Badge>
        )}
      </div>

      {/* Center - Current Emotion */}
      <div className="hidden md:flex items-center space-x-2">
        <span className="text-sm text-muted-foreground">Current mood:</span>
        <Badge variant="outline" className="capitalize">
          {currentEmotion}
        </Badge>
      </div>

      {/* Right Side Controls */}
      <div className="flex items-center space-x-4">
        {/* Dark Mode Toggle */}
        <div className="flex items-center space-x-2">
          <Sun className="h-4 w-4" />
          <Switch
            checked={darkMode}
            onCheckedChange={onDarkModeToggle}
            aria-label="Toggle dark mode"
          />
          <Moon className="h-4 w-4" />
        </div>

        {/* Large Font Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onLargeFontToggle}
          className={largeFont ? 'bg-accent' : ''}
          aria-label="Toggle large font"
        >
          <Type className="h-4 w-4" />
        </Button>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>{user.initials}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <div className="flex flex-col space-y-1 p-2">
              <p className="text-sm font-medium leading-none">{user.name}</p>
              <p className="text-xs leading-none text-muted-foreground">
                alex.chen@example.com
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Shield className="mr-2 h-4 w-4" />
              <span>Privacy Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Type className="mr-2 h-4 w-4" />
              <span>Accessibility</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600">
              <AlertTriangle className="mr-2 h-4 w-4" />
              <span>Exit/Disconnect</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}