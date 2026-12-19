"use client";

import {
  Briefcase,
  Calendar,
  Camera,
  Code,
  Coffee,
  Download,
  ExternalLink,
  Flame,
  Gift,
  Globe,
  Headphones,
  Heart,
  Layers,
  Leaf,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  Mic,
  Music,
  Palette,
  Play,
  Podcast,
  Rocket,
  ShoppingBag,
  Sparkles,
  Star,
  Terminal,
  Ticket,
  Trophy,
  Video,
  Zap,
} from "lucide-react";

export const ICON_CHOICES = [
  { id: "", label: "None" },
  { id: "sparkles", label: "Sparkles" },
  { id: "globe", label: "Globe" },
  { id: "link", label: "Link" },
  { id: "music", label: "Music" },
  { id: "video", label: "Video" },
  { id: "play", label: "Play" },
  { id: "camera", label: "Camera" },
  { id: "shopping-bag", label: "Shop" },
  { id: "briefcase", label: "Work" },
  { id: "calendar", label: "Calendar" },
  { id: "code", label: "Code" },
  { id: "terminal", label: "Terminal" },
  { id: "download", label: "Download" },
  { id: "palette", label: "Art" },
  { id: "headphones", label: "Audio" },
  { id: "podcast", label: "Podcast" },
  { id: "mic", label: "Mic" },
  { id: "heart", label: "Heart" },
  { id: "star", label: "Star" },
  { id: "flame", label: "Flame" },
  { id: "zap", label: "Zap" },
  { id: "rocket", label: "Rocket" },
  { id: "gift", label: "Gift" },
  { id: "ticket", label: "Ticket" },
  { id: "trophy", label: "Trophy" },
  { id: "coffee", label: "Coffee" },
  { id: "leaf", label: "Leaf" },
  { id: "layers", label: "Layers" },
  { id: "map-pin", label: "Pin" },
  { id: "mail", label: "Mail" },
  { id: "message", label: "Chat" },
] as const;

export function LinkIcon({
  name,
  className = "w-4 h-4",
}: {
  name?: string;
  className?: string;
}) {
  switch (name) {
    case "sparkles":
      return <Sparkles className={className} />;
    case "globe":
      return <Globe className={className} />;
    case "music":
      return <Music className={className} />;
    case "video":
      return <Video className={className} />;
    case "play":
      return <Play className={className} />;
    case "camera":
      return <Camera className={className} />;
    case "shopping-bag":
      return <ShoppingBag className={className} />;
    case "briefcase":
      return <Briefcase className={className} />;
    case "calendar":
      return <Calendar className={className} />;
    case "code":
      return <Code className={className} />;
    case "terminal":
      return <Terminal className={className} />;
    case "download":
      return <Download className={className} />;
    case "palette":
      return <Palette className={className} />;
    case "headphones":
      return <Headphones className={className} />;
    case "podcast":
      return <Podcast className={className} />;
    case "mic":
      return <Mic className={className} />;
    case "heart":
      return <Heart className={className} />;
    case "star":
      return <Star className={className} />;
    case "flame":
      return <Flame className={className} />;
    case "zap":
      return <Zap className={className} />;
    case "rocket":
      return <Rocket className={className} />;
    case "gift":
      return <Gift className={className} />;
    case "ticket":
      return <Ticket className={className} />;
    case "trophy":
      return <Trophy className={className} />;
    case "coffee":
      return <Coffee className={className} />;
    case "leaf":
      return <Leaf className={className} />;
    case "layers":
      return <Layers className={className} />;
    case "map-pin":
      return <MapPin className={className} />;
    case "mail":
      return <Mail className={className} />;
    case "message":
      return <MessageCircle className={className} />;
    case "external":
      return <ExternalLink className={className} />;
    case "link":
    default:
      return <Link2 className={className} />;
  }
}
