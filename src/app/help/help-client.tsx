"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  BookOpen,
  UserPlus,
  LogIn,
  Home,
  FileText,
  Upload,
  Star,
  Share2,
  Search,
  Eye,
  Trash2,
  User,
  Settings,
  Shield,
  Bell,
  UserCog,
  Lightbulb,
} from "lucide-react";

import { IntroSection } from "./sections/intro";
import { RegisterSection } from "./sections/register";
import { LoginSection } from "./sections/login";
import { HomeSection } from "./sections/home";
import { FilesSection } from "./sections/files";
import { UploadSection } from "./sections/upload";
import { FavoritesSection } from "./sections/favorites";
import { SharedSection } from "./sections/shared";
import { SearchSection } from "./sections/search";
import { PreviewSection } from "./sections/preview";
import { TrashSection } from "./sections/trash";
import { ProfileSection } from "./sections/profile";
import { SettingsSection } from "./sections/settings";
import { SecuritySection } from "./sections/security";
import { NotificationsSection } from "./sections/notifications";
import { AdminSection } from "./sections/admin";
import { TipsSection } from "./sections/tips";

const sections = [
  { id: "intro", title: "Introduction", icon: BookOpen, component: IntroSection },
  {
    id: "register",
    title: "Create account",
    icon: UserPlus,
    component: RegisterSection,
  },
  { id: "login", title: "Login", icon: LogIn, component: LoginSection },
  { id: "home", title: "Home", icon: Home, component: HomeSection },
  {
    id: "files",
    title: "Files management",
    icon: FileText,
    component: FilesSection,
  },
  {
    id: "upload",
    title: "Upload files",
    icon: Upload,
    component: UploadSection,
  },
  {
    id: "favorites",
    title: "Favorites",
    icon: Star,
    component: FavoritesSection,
  },
  {
    id: "shared",
    title: "Shared files",
    icon: Share2,
    component: SharedSection,
  },
  { id: "search", title: "Search", icon: Search, component: SearchSection },
  {
    id: "preview",
    title: "File preview",
    icon: Eye,
    component: PreviewSection,
  },
  { id: "trash", title: "Trash", icon: Trash2, component: TrashSection },
  {
    id: "profile",
    title: "Profile",
    icon: User,
    component: ProfileSection,
  },
  {
    id: "settings",
    title: "Settings",
    icon: Settings,
    component: SettingsSection,
  },
  { id: "security", title: "Security", icon: Shield, component: SecuritySection },
  {
    id: "notifications",
    title: "Notifications",
    icon: Bell,
    component: NotificationsSection,
  },
  {
    id: "admin",
    title: "Admin dashboard",
    icon: UserCog,
    component: AdminSection,
  },
  {
    id: "tips",
    title: "Tips and guides",
    icon: Lightbulb,
    component: TipsSection,
  },
];

export function HelpClient() {
  const [activeSection, setActiveSection] = useState("intro");
  const ActiveComponent =
    sections.find((s) => s.id === activeSection)?.component || IntroSection;

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-left" dir="ltr">
          Help center
        </h1>
        <p className="text-muted-foreground text-left mt-2" dir="ltr">
          Your comprehensive guide to using the Platinum Drive platform
        </p>
      </div>
      <div className="flex flex-col md:flex-row gap-6">
        
        <Card className="md:w-1/4 md:order-1 p-4 h-fit">
          <ScrollArea className="h-[calc(100vh-200px)]">
            <nav className="space-y-2">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <Button
                    key={section.id}
                    variant={activeSection === section.id ? "default" : "ghost"}
                    className="w-full justify-start text-left"
                    dir="ltr"
                    onClick={() => setActiveSection(section.id)}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    {section.title}
                  </Button>
                );
              })}
            </nav>
          </ScrollArea>
        </Card>
        <Card className="md:flex-1 md:order-2 p-6">
          <ScrollArea className="h-[calc(100vh-200px)] pr-4">
            <ActiveComponent />
          </ScrollArea>
        </Card>
      </div>
    </div>
  );
}
