import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

const s = (size = 16) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.65,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export const BrandMarkIcon: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg {...s(size)} className={className} viewBox="0 0 32 32">
    <path d="M16 28V15" stroke="#DC2626" strokeWidth="2.2" />
    <path d="M12 28h8" stroke="#E7E2D8" strokeWidth="1.8" />
    <circle cx="16" cy="14" r="1.8" fill="#DC2626" stroke="none" />
    <path d="M16 11C13 8.5 19.5 6.8 16.5 3.5" stroke="#E7E2D8" strokeWidth="1.6" strokeOpacity="0.9" />
    <path d="M12.5 12C9 9.5 12 6.5 9.5 4.2" stroke="#D97706" strokeWidth="1.1" strokeOpacity="0.7" />
    <path d="M19.5 12C22.8 9.2 19.8 6.4 22.5 4.4" stroke="#E7E2D8" strokeWidth="1.0" strokeOpacity="0.45" />
    <rect x="4" y="4" width="24" height="24" rx="2" stroke="#DC2626" strokeOpacity="0.32" strokeWidth="1" />
  </svg>
);

export const BookIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
    <path d="M4 19.5V5.5M8 7h8M8 11h6" />
  </svg>
);

export const HouseIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="M2 11 12 3l10 8" />
    <path d="M5 9.5V21h14V9.5" />
    <path d="M9.5 21v-6.5h5V21" />
    <path d="M2 11h20" strokeOpacity="0.35" />
  </svg>
);

export const CubeIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="M12 2.5 20.5 7.2v9.6L12 21.5l-8.5-4.7V7.2z" />
    <path d="M12 12 20.5 7.2M12 12 3.5 7.2M12 12v9.5" />
  </svg>
);

export const FlameIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="M12 22c4 0 6.5-2.9 6.5-6.5 0-4.2-3.4-6.8-4.7-11-1.3 1.4-2 3-2.1 4.6-.8-.6-1.5-1.5-1.9-2.7C7 8.8 5.5 11.9 5.5 15.5 5.5 19.1 8 22 12 22z" />
  </svg>
);

export const CodeIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5M13.5 5l-3 14" />
  </svg>
);

export const FlashlightIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="M14 4h6l-1 4-4 2-6 6-4-4 6-6 2-4z" />
    <path d="m7 17-3 3M19 10l2 1M17 13l1 2" />
  </svg>
);

export const VolumeOnIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="M11 5 6 9H3v6h3l5 4z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18.8 5.8a9 9 0 0 1 0 12.4" />
  </svg>
);

export const VolumeOffIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="M11 5 6 9H3v6h3l5 4z" />
    <path d="m21 9-6 6M15 9l6 6" />
  </svg>
);

export const DownloadIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="M12 4v11m0 0-4-4m4 4 4-4" />
    <path d="M4 19h16" />
  </svg>
);

export const CameraIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="M4 8h3l2-2.5h6L17 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z" />
    <circle cx="12" cy="14" r="3.5" />
  </svg>
);

export const EyeIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="M2.5 12s3.6-6.5 9.5-6.5S21.5 12 21.5 12 17.9 18.5 12 18.5 2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="2.8" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const LayersIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="m12 3 9 4.5-9 4.5-9-4.5z" />
    <path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" />
  </svg>
);

export const CopyIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <path d="m5 12 4.5 4.5L19 7" />
  </svg>
);

export const CompassIcon: React.FC<IconProps> = ({ size, className }) => (
  <svg {...s(size)} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="m15.5 8.5-2 5-5 2 2-5z" />
  </svg>
);
