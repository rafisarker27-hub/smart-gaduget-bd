import {
  BatteryCharging,
  Cable,
  Camera,
  Car,
  Fan,
  Headphones,
  Keyboard,
  LampDesk,
  Layers,
  Mic,
  PlugZap,
  Shield,
  Smartphone,
  Speaker,
  Usb,
  Video,
  Watch,
} from 'lucide-react';
import { SubCategory } from '../types';

interface CategoryIconProps {
  id: SubCategory;
  className?: string;
}

export function CategoryIcon({ id, className = 'w-6 h-6' }: CategoryIconProps) {
  switch (id) {
    case 'mobile':
      return <Smartphone className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'action_camera':
      return <Video className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'earphone':
      return <Cable className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'iphone_back':
      return <Layers className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'phone_case':
      return <Shield className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'smart_tech':
      return <Mic className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'watch':
      return <Watch className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'earbuds':
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M7 10a3 3 0 1 1 3-3v9a2 2 0 1 1-4 0v-6.1A3 3 0 0 1 7 10Z" />
          <path d="M17 10a3 3 0 1 0-3-3v9a2 2 0 1 0 4 0v-6.1A3 3 0 0 0 17 10Z" />
        </svg>
      );
    case 'headphones':
      return <Headphones className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'powerbank':
      return <BatteryCharging className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'speaker':
      return <Speaker className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'charger':
      return <PlugZap className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'keyboard':
      return <Keyboard className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'hub':
      return <Usb className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'tripod':
      return <Camera className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'lamp':
      return <LampDesk className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'car':
      return <Car className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'cooling':
      return <Fan className={className} strokeWidth={1.9} aria-hidden="true" />;
  }
}
