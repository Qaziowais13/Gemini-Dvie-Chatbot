import {
  Box,
  CheckCircle2,
  Compass,
  Cpu,
  Database,
  FileCode,
  Folder,
  GitBranch,
  Globe,
  Layers,
  Lock,
  MessageSquare,
  Monitor,
  Network,
  Package,
  Server,
  Shield,
  Sparkles,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const ASSET_ICON_MAP: Readonly<Record<string, LucideIcon>> = {
  layers: Layers,
  server: Server,
  database: Database,
  monitor: Monitor,
  sparkles: Sparkles,
  cpu: Cpu,
  network: Network,
  workflow: Workflow,
  'git-branch': GitBranch,
  shield: Shield,
  'file-code': FileCode,
  package: Package,
  folder: Folder,
  globe: Globe,
  lock: Lock,
  zap: Zap,
  'message-square': MessageSquare,
  'check-circle': CheckCircle2,
  box: Box,
  compass: Compass,
};

export function resolveAssetIcon(assetKey?: string): LucideIcon {
  if (!assetKey) return Box;
  return ASSET_ICON_MAP[assetKey] ?? Box;
}
