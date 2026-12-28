import React, { useEffect, useState } from 'react';
import { PropertyArchetype, PropertyListing } from '../types/property';

interface ArtworkProps {
  archetype: PropertyArchetype;
  variant?: PropertyListing['paletteVariant'];
  mode?: 'elevation' | 'blueprint' | 'map';
  imageUrl?: string;
  altText?: string;
  district?: string;
  refCode?: string;
  mapCoords?: { x: number; y: number };
  className?: string;
}

const PALETTES: Record<
  PropertyListing['paletteVariant'],
  { skyTop: string; skyBot: string; ground: string; accent: string; trim: string }
> = {
  sage: {
    skyTop: '#EBF3EC',
    skyBot: '#F7F9F7',
    ground: '#DDE4DE',
    accent: '#1B4332',
    trim: '#D4AF37',
  },
  pine: {
    skyTop: '#E2ECE5',
    skyBot: '#F4F7F4',
    ground: '#CBD5CE',
    accent: '#143326',
    trim: '#C9A227',
  },
  sand: {
    skyTop: '#F6F3EA',
    skyBot: '#FAF9F5',
    ground: '#E6E1D3',
    accent: '#1B4332',
    trim: '#B89220',
  },
  stone: {
    skyTop: '#ECEFEC',
    skyBot: '#F7F8F7',
    ground: '#DAE0DB',
    accent: '#274E3D',
    trim: '#D4AF37',
  },
  'gold-tint': {
    skyTop: '#FAF4E1',
    skyBot: '#FCFBF6',
    ground: '#E8E2CE',
    accent: '#1B4332',
    trim: '#D4AF37',
  },
  mist: {
    skyTop: '#E6EFEA',
    skyBot: '#F5F8F6',
    ground: '#D5E0DA',
    accent: '#1B4332',
    trim: '#C8A430',
  },
};

export const PropertyArtwork: React.FC<ArtworkProps> = ({
  archetype,
  variant = 'sage',
  mode = 'elevation',
  imageUrl,
  altText,
  district = 'Abuja',
  refCode = 'HN-ABJ',
  mapCoords = { x: 50, y: 45 },
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const p = PALETTES[variant];
  const gradId = `sky-${variant}-${archetype}-${mode}`;

  if (mode === 'elevation' && imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={altText ?? `${archetype} property in ${district}, Abuja`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover block ${className}`}
      />
    );
  }

  if (mode === 'blueprint') {
    if (archetype === 'land') {
      return (
        <svg
          viewBox="0 0 400 300"
          className={`w-full h-full block ${className}`}
          role="img"
          aria-label={`Survey beacon plot layout for ${district}`}
        >
          <rect width="400" height="300" fill="#1B4332" />
          <defs>
            <pattern id={`lgrid-${refCode}`} width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#CFFBE2" strokeOpacity="0.12" strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="400" height="300" fill={`url(#lgrid-${refCode})`} />
          <rect x="20" y="20" width="360" height="260" fill="none" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1" />
          {/* Tarred corner roads */}
          <rect x="285" y="28" width="54" height="220" fill="#FFFFFF" fillOpacity="0.1" />
          <line x1="312" y1="36" x2="312" y2="240" stroke="#FFFFFF" strokeOpacity="0.35" strokeDasharray="6 6" />
          <rect x="52" y="198" width="287" height="44" fill="#FFFFFF" fillOpacity="0.1" />
          <line x1="60" y1="220" x2="290" y2="220" stroke="#FFFFFF" strokeOpacity="0.35" strokeDasharray="6 6" />
          {/* Plot parcel */}
          <polygon points="78,66 268,66 268,184 78,184" fill="#274E3D" fillOpacity="0.6" stroke="#D4AF37" strokeWidth="2.5" />
          {/* 4 corner survey beacons */}
          {[[78, 66, 'B1'], [268, 66, 'B2'], [268, 184, 'B3'], [78, 184, 'B4']].map(([cx, cy, label]) => (
            <g key={String(label)}>
              <circle cx={Number(cx)} cy={Number(cy)} r="5" fill="#D4AF37" />
              <text x={Number(cx) + (cx === 78 ? -16 : 9)} y={Number(cy) + 4} fill="#CFFBE2" fontSize="9" fontFamily="Source Code Pro, monospace">
                {label}
              </text>
            </g>
          ))}
          <text x="173" y="122" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontFamily="Source Code Pro, monospace" fontWeight="600">
            1,200 SQM
          </text>
          <text x="173" y="140" textAnchor="middle" fill="#CFFBE2" fontSize="9" fontFamily="Source Code Pro, monospace">
            40m × 30m · RESIDENTIAL
          </text>
          <text x="173" y="56" textAnchor="middle" fill="#CFFBE2" fontSize="8.5" fontFamily="Source Code Pro, monospace">
            40.00m
          </text>
          <text x="64" y="128" textAnchor="middle" fill="#CFFBE2" fontSize="8.5" fontFamily="Source Code Pro, monospace" transform="rotate(-90 64 128)">
            30.00m
          </text>
          <text x="312" y="140" textAnchor="middle" fill="#FFFFFF" opacity="0.7" fontSize="8" fontFamily="Source Code Pro, monospace" transform="rotate(-90 312 140)">
            ASPHALT ACCESS ROAD
          </text>
          <text x="34" y="268" fill="#D4AF37" fontSize="9" fontFamily="Source Code Pro, monospace">
            REF {refCode} · {district.toUpperCase()}
          </text>
          <text x="366" y="268" textAnchor="end" fill="#CFFBE2" fontSize="9" fontFamily="Source Code Pro, monospace" opacity="0.8">
            SURVEY BEACON PLAN · N↑
          </text>
        </svg>
      );
    }

    return (
      <svg
        viewBox="0 0 400 300"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label={`Architectural floorplan layout for ${district} ${archetype}`}
      >
        <rect width="400" height="300" fill="#1B4332" />
        {/* Subtle blueprint grid */}
        <defs>
          <pattern id={`grid-${refCode}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#CFFBE2" strokeOpacity="0.12" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill={`url(#grid-${refCode})`} />
        <rect x="20" y="20" width="360" height="260" fill="none" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1" />

        {/* Architectural Floorplan Layout */}
        <g transform="translate(56, 48)" stroke="#CFFBE2" strokeWidth="2" fill="none">
          {/* Outer wall */}
          <rect x="0" y="0" width="288" height="196" stroke="#FFFFFF" strokeWidth="2.5" />
          {/* Living Salon */}
          <rect x="0" y="0" width="150" height="120" fill="#274E3D" fillOpacity="0.55" />
          {/* Kitchen */}
          <rect x="150" y="0" width="138" height="82" />
          {/* Dining / Corridor */}
          <rect x="150" y="82" width="138" height="38" strokeDasharray="4 3" strokeOpacity="0.6" />
          {/* Primary Suite */}
          <rect x="0" y="120" width="120" height="76" fill="#274E3D" fillOpacity="0.35" />
          {/* Bedroom 2 */}
          <rect x="120" y="120" width="88" height="76" />
          {/* Bedroom 3 / Study */}
          <rect x="208" y="120" width="80" height="76" />

          {/* Door arcs */}
          <path d="M 60 120 A 20 20 0 0 1 80 140" stroke="#D4AF37" strokeWidth="1.2" />
          <path d="M 150 40 A 18 18 0 0 1 168 58" stroke="#D4AF37" strokeWidth="1.2" />
          <path d="M 120 148 A 18 18 0 0 1 138 166" stroke="#D4AF37" strokeWidth="1.2" />
          <path d="M 208 148 A 18 18 0 0 1 226 166" stroke="#D4AF37" strokeWidth="1.2" />

          {/* Entrance step */}
          <line x1="65" y1="0" x2="105" y2="0" stroke="#D4AF37" strokeWidth="4" />
          <line x1="58" y1="-10" x2="112" y2="-10" stroke="#D4AF37" strokeWidth="1" strokeDasharray="3 2" />

          {/* Minimalist furniture symbols */}
          <rect x="18" y="24" width="66" height="22" stroke="#CFFBE2" strokeOpacity="0.5" strokeWidth="1" />
          <rect x="18" y="64" width="46" height="26" stroke="#CFFBE2" strokeOpacity="0.5" strokeWidth="1" />
          <rect x="18" y="144" width="48" height="36" stroke="#CFFBE2" strokeOpacity="0.5" strokeWidth="1" />
          <rect x="142" y="144" width="42" height="32" stroke="#CFFBE2" strokeOpacity="0.5" strokeWidth="1" />
          <rect x="228" y="146" width="38" height="30" stroke="#CFFBE2" strokeOpacity="0.5" strokeWidth="1" />

          {/* Labels */}
          <text x="75" y="106" textAnchor="middle" fill="#FFFFFF" stroke="none" fontSize="9" fontFamily="Source Code Pro, monospace" opacity="0.9">
            LIVING SALON
          </text>
          <text x="219" y="46" textAnchor="middle" fill="#FFFFFF" stroke="none" fontSize="9" fontFamily="Source Code Pro, monospace" opacity="0.9">
            KITCHEN
          </text>
          <text x="219" y="105" textAnchor="middle" fill="#D4AF37" stroke="none" fontSize="8" fontFamily="Source Code Pro, monospace">
            DINING / HALL
          </text>
          <text x="60" y="136" textAnchor="middle" fill="#CFFBE2" stroke="none" fontSize="8" fontFamily="Source Code Pro, monospace">
            MASTER
          </text>
          <text x="164" y="136" textAnchor="middle" fill="#CFFBE2" stroke="none" fontSize="8" fontFamily="Source Code Pro, monospace">
            BED 02
          </text>
          <text x="248" y="136" textAnchor="middle" fill="#CFFBE2" stroke="none" fontSize="8" fontFamily="Source Code Pro, monospace">
            BED 03
          </text>
        </g>

        {/* Title block */}
        <text x="34" y="268" fill="#D4AF37" fontSize="9" fontFamily="Source Code Pro, monospace">
          REF {refCode} · {district.toUpperCase()}
        </text>
        <text x="366" y="268" textAnchor="end" fill="#CFFBE2" fontSize="9" fontFamily="Source Code Pro, monospace" opacity="0.8">
          SCHEMATIC LAYOUT · N↑
        </text>
      </svg>
    );
  }

  if (mode === 'map') {
    const px = 40 + (mapCoords.x / 100) * 320;
    const py = 30 + (mapCoords.y / 100) * 230;
    return (
      <svg
        viewBox="0 0 400 300"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label={`Abuja AMAC schematic map highlighting ${district}`}
      >
        <rect width="400" height="300" fill="#EBF3EC" />
        {/* Topographic subtle contours */}
        <path d="M-20 220 Q 120 170 220 210 T 430 175 L 430 320 L -20 320 Z" fill="#DDE4DE" fillOpacity="0.6" />
        <path d="M-10 90 Q 90 130 190 65 T 420 95" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.8" />
        {/* Major Abuja road arteries */}
        <g stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M 0 150 Q 150 120 400 135" />
          <path d="M 140 0 Q 185 140 215 300" />
          <path d="M 275 0 L 240 300" />
          <path d="M 30 250 Q 200 205 385 240" />
          <path d="M 65 40 L 350 90" />
        </g>
        <g stroke="#C1C8C2" strokeWidth="1.2" strokeDasharray="4 4" fill="none">
          <path d="M 0 150 Q 150 120 400 135" />
          <path d="M 140 0 Q 185 140 215 300" />
        </g>
        {/* Jabi Lake silhouette */}
        <ellipse cx="148" cy="116" rx="22" ry="12" fill="#B8D4C8" stroke="#1B4332" strokeOpacity="0.25" strokeWidth="1" />
        {/* District labels */}
        <g fill="#414844" fontSize="9" fontFamily="Source Code Pro, monospace">
          <text x="148" y="96" textAnchor="middle">JABI</text>
          <text x="220" y="72" textAnchor="middle">MAITAMA</text>
          <text x="208" y="156" textAnchor="middle">WUSE II</text>
          <text x="115" y="68" textAnchor="middle">GWARINPA</text>
          <text x="315" y="180" textAnchor="middle">GUZAPE</text>
          <text x="108" y="218" textAnchor="middle">LUGBE</text>
          <text x="222" y="252" textAnchor="middle">LOKOGOMA</text>
        </g>
        {/* Active District Marker */}
        <circle cx={px} cy={py} r="24" fill="#D4AF37" fillOpacity="0.22" />
        <circle cx={px} cy={py} r="10" fill="#1B4332" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx={px} cy={py} r="3" fill="#D4AF37" />
        {/* Map legend footer */}
        <rect x="20" y="258" width="360" height="28" rx="6" fill="#FFFFFF" fillOpacity="0.92" />
        <text x="34" y="276" fill="#1B4332" fontSize="10" fontFamily="Source Code Pro, monospace" fontWeight="500">
          {district.toUpperCase()} · AMAC, ABUJA
        </text>
        <text x="366" y="276" textAnchor="end" fill="#414844" fontSize="9" fontFamily="Source Code Pro, monospace">
          {refCode}
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 400 300"
      className={`w-full h-full block ${className}`}
      role="img"
      aria-label={`Architectural elevation illustration of ${archetype} in ${district}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="100%" stopColor={p.skyBot} />
        </linearGradient>
      </defs>

      {/* Sky & atmospheric horizon */}
      <rect width="400" height="300" fill={`url(#${gradId})`} />
      {/* Warm Abuja sun disc */}
      <circle cx="322" cy="68" r="24" fill={p.trim} fillOpacity="0.22" />
      <circle cx="322" cy="68" r="14" fill={p.trim} fillOpacity="0.32" />

      {/* Distant gentle Aso Rock / ridge contour */}
      <path
        d="M 0 218 Q 75 182 148 198 T 308 188 Q 360 178 400 198 L 400 245 L 0 245 Z"
        fill={p.ground}
        fillOpacity="0.65"
      />

      {/* Ground plane */}
      <rect x="0" y="236" width="400" height="64" fill={p.ground} />
      <line x1="0" y1="236" x2="400" y2="236" stroke={p.accent} strokeOpacity="0.16" strokeWidth="1" />

      {/* Stylized Architectural Archetype */}
      {archetype === 'terrace' && (
        <g>
          {/* Main 2-story terrace mass */}
          <rect x="66" y="102" width="128" height="134" fill="#FFFFFF" stroke={p.accent} strokeWidth="1.2" />
          <rect x="194" y="102" width="132" height="134" fill="#F2F6F3" stroke={p.accent} strokeWidth="1.2" />
          {/* Parapet fascia */}
          <rect x="58" y="92" width="276" height="12" fill={p.accent} />
          <rect x="58" y="104" width="276" height="3" fill={p.trim} />
          {/* Cantilevered balcony slab */}
          <rect x="78" y="164" width="104" height="8" fill={p.accent} />
          <rect x="208" y="164" width="104" height="8" fill={p.accent} />
          {/* Glass railings */}
          <rect x="82" y="150" width="96" height="14" fill="#CFFBE2" fillOpacity="0.55" stroke={p.accent} strokeOpacity="0.4" />
          <rect x="212" y="150" width="96" height="14" fill="#CFFBE2" fillOpacity="0.55" stroke={p.accent} strokeOpacity="0.4" />
          {/* Windows upper */}
          <rect x="86" y="118" width="42" height="32" fill={p.accent} fillOpacity="0.88" />
          <rect x="136" y="118" width="38" height="32" fill={p.accent} fillOpacity="0.72" />
          <rect x="216" y="118" width="42" height="32" fill={p.accent} fillOpacity="0.88" />
          <rect x="266" y="118" width="38" height="32" fill={p.accent} fillOpacity="0.72" />
          {/* Ground floor openings */}
          <rect x="86" y="182" width="54" height="54" fill="#274E3D" />
          <rect x="148" y="186" width="28" height="50" fill={p.trim} fillOpacity="0.85" />
          <rect x="216" y="182" width="54" height="54" fill="#274E3D" />
          <rect x="278" y="186" width="28" height="50" fill={p.trim} fillOpacity="0.85" />
          {/* Courtyard lawn strip */}
          <rect x="44" y="236" width="312" height="7" fill={p.accent} fillOpacity="0.18" />
        </g>
      )}

      {archetype === 'villa' && (
        <g>
          {/* Left wing */}
          <rect x="42" y="128" width="110" height="108" fill="#F2F6F3" stroke={p.accent} strokeWidth="1.2" />
          {/* Double-volume central pavilion */}
          <rect x="138" y="84" width="136" height="152" fill="#FFFFFF" stroke={p.accent} strokeWidth="1.2" />
          {/* Right wing */}
          <rect x="264" y="138" width="94" height="98" fill="#F4F7F4" stroke={p.accent} strokeWidth="1.2" />
          {/* Flat architectural roofs */}
          <rect x="128" y="76" width="156" height="10" fill={p.accent} />
          <rect x="128" y="86" width="156" height="3" fill={p.trim} />
          <rect x="34" y="122" width="110" height="7" fill={p.accent} />
          <rect x="266" y="132" width="100" height="7" fill={p.accent} />
          {/* Monumental glazing */}
          <rect x="158" y="106" width="96" height="130" fill={p.accent} fillOpacity="0.85" />
          <line x1="190" y1="106" x2="190" y2="236" stroke="#F7F9F7" strokeWidth="2" />
          <line x1="222" y1="106" x2="222" y2="236" stroke="#F7F9F7" strokeWidth="2" />
          <line x1="158" y1="170" x2="254" y2="170" stroke={p.trim} strokeWidth="2.5" />
          {/* Side windows */}
          <rect x="58" y="148" width="62" height="28" fill="#274E3D" />
          <rect x="58" y="190" width="62" height="46" fill="#274E3D" fillOpacity="0.82" />
          <rect x="284" y="156" width="54" height="26" fill="#274E3D" />
          <rect x="284" y="196" width="54" height="40" fill={p.trim} fillOpacity="0.72" />
          {/* Reflecting pool */}
          <rect x="116" y="246" width="180" height="12" rx="2" fill="#274E3D" fillOpacity="0.18" />
        </g>
      )}

      {archetype === 'duplex' && (
        <g>
          {/* Elevated podium */}
          <rect x="58" y="222" width="284" height="14" fill={p.accent} fillOpacity="0.16" />
          {/* Main block */}
          <rect x="82" y="100" width="236" height="122" fill="#FFFFFF" stroke={p.accent} strokeWidth="1.2" />
          {/* Cantilevered upper volume */}
          <rect x="64" y="88" width="166" height="70" fill="#F2F6F3" stroke={p.accent} strokeWidth="1.2" />
          <rect x="58" y="80" width="268" height="10" fill={p.accent} />
          <rect x="58" y="90" width="268" height="3" fill={p.trim} />
          {/* Upper window ribbon */}
          <rect x="80" y="106" width="128" height="36" fill={p.accent} fillOpacity="0.88" />
          <line x1="122" y1="106" x2="122" y2="142" stroke="#FFFFFF" strokeWidth="1.5" />
          <line x1="164" y1="106" x2="164" y2="142" stroke="#FFFFFF" strokeWidth="1.5" />
          {/* Right vertical screen louvers */}
          {[246, 256, 266, 276, 286, 296].map((x) => (
            <line key={x} x1={x} y1="102" x2={x} y2="158" stroke={p.trim} strokeWidth="3" />
          ))}
          {/* Ground floor recessed lounge */}
          <rect x="102" y="172" width="118" height="50" fill="#274E3D" />
          <rect x="242" y="176" width="52" height="46" fill={p.trim} fillOpacity="0.8" />
          {/* Columns */}
          <rect x="74" y="158" width="6" height="64" fill={p.accent} />
          <rect x="222" y="158" width="6" height="64" fill={p.accent} />
        </g>
      )}

      {archetype === 'apartment' && (
        <g>
          {/* Mid-rise contemporary block */}
          <rect x="92" y="54" width="216" height="182" fill="#FFFFFF" stroke={p.accent} strokeWidth="1.2" />
          <rect x="86" y="46" width="228" height="10" fill={p.accent} />
          <rect x="86" y="56" width="228" height="3" fill={p.trim} />
          {/* Horizontal balcony floors */}
          {[98, 144, 190].map((y) => (
            <g key={y}>
              <rect x="84" y={y} width="232" height="7" fill={p.accent} />
              <rect x="104" y={y - 30} width="54" height="30" fill="#274E3D" fillOpacity="0.85" />
              <rect x="173" y={y - 30} width="54" height="30" fill="#274E3D" fillOpacity="0.72" />
              <rect x="242" y={y - 30} width="54" height="30" fill="#CFFBE2" fillOpacity="0.7" stroke={p.accent} strokeOpacity="0.5" />
              <rect x="100" y={y - 10} width="128" height="10" fill="#F7F9F7" fillOpacity="0.78" stroke={p.accent} strokeOpacity="0.28" />
            </g>
          ))}
          {/* Ground lobby */}
          <rect x="152" y="198" width="96" height="38" fill={p.accent} />
          <rect x="176" y="204" width="48" height="32" fill={p.trim} fillOpacity="0.8" />
          {/* Planters */}
          <rect x="106" y="220" width="32" height="16" fill="#274E3D" fillOpacity="0.25" />
          <rect x="262" y="220" width="32" height="16" fill="#274E3D" fillOpacity="0.25" />
        </g>
      )}

      {archetype === 'penthouse' && (
        <g>
          {/* Base tower podium */}
          <rect x="52" y="138" width="296" height="98" fill="#EBF3EC" stroke={p.accent} strokeWidth="1.2" />
          {/* Glass crown penthouse */}
          <rect x="88" y="68" width="224" height="70" fill="#FFFFFF" stroke={p.accent} strokeWidth="1.2" />
          <rect x="74" y="60" width="252" height="10" fill={p.accent} />
          <rect x="74" y="70" width="252" height="3" fill={p.trim} />
          {/* Wide wraparound panorama window */}
          <rect x="104" y="84" width="192" height="44" fill={p.accent} fillOpacity="0.9" />
          <line x1="152" y1="84" x2="152" y2="128" stroke={p.trim} strokeWidth="1.5" />
          <line x1="200" y1="84" x2="200" y2="128" stroke={p.trim} strokeWidth="1.5" />
          <line x1="248" y1="84" x2="248" y2="128" stroke={p.trim} strokeWidth="1.5" />
          {/* Terrace balustrade */}
          <rect x="52" y="124" width="296" height="14" fill="#CFFBE2" fillOpacity="0.5" stroke={p.accent} strokeOpacity="0.4" />
          {/* Lower facade rhythmic openings */}
          {[76, 138, 200, 262].map((x) => (
            <rect key={x} x={x} y="162" width="42" height="48" fill="#274E3D" fillOpacity="0.78" />
          ))}
        </g>
      )}

      {archetype === 'bungalow' && (
        <g>
          {/* Warm low-slung hipped roof */}
          <polygon points="46,162 110,118 290,118 354,162" fill={p.accent} />
          <line x1="46" y1="162" x2="354" y2="162" stroke={p.trim} strokeWidth="3.5" />
          {/* Main wall volume */}
          <rect x="64" y="162" width="272" height="74" fill="#FFFFFF" stroke={p.accent} strokeWidth="1.2" />
          {/* Veranda recessed porch */}
          <rect x="148" y="162" width="104" height="74" fill="#EBF3EC" />
          {/* Porch columns */}
          <rect x="150" y="162" width="8" height="74" fill={p.accent} />
          <rect x="242" y="162" width="8" height="74" fill={p.accent} />
          {/* Entry door & side windows */}
          <rect x="184" y="182" width="32" height="54" fill={p.trim} fillOpacity="0.88" />
          <rect x="86" y="180" width="46" height="32" fill="#274E3D" />
          <rect x="268" y="180" width="46" height="32" fill="#274E3D" />
          {/* Garden hedges */}
          <circle cx="48" cy="222" r="18" fill="#274E3D" fillOpacity="0.32" />
          <circle cx="352" cy="220" r="20" fill="#274E3D" fillOpacity="0.28" />
        </g>
      )}

      {/* Minimalist architectural trees */}
      <g fill={p.accent} fillOpacity="0.22">
        <circle cx="30" cy="206" r="18" />
        <line x1="30" y1="206" x2="30" y2="236" stroke={p.accent} strokeOpacity="0.45" strokeWidth="2" />
        <circle cx="372" cy="202" r="21" />
        <line x1="372" y1="202" x2="372" y2="236" stroke={p.accent} strokeOpacity="0.45" strokeWidth="2" />
      </g>

      {/* Subtle architectural baseline caption */}
      <text
        x="18"
        y="282"
        fill={p.accent}
        fillOpacity="0.55"
        fontSize="9.5"
        fontFamily="Source Code Pro, monospace"
      >
        {district.toUpperCase()} · {refCode}
      </text>
    </svg>
  );
};
