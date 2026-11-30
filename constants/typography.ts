import type { TextStyle } from 'react-native';
import { HunterTheme } from './theme';

/** Loaded via expo-font in app/_layout.tsx */
export const Fonts = {
  headline: 'BebasNeue',
  body: 'Montserrat',
  bodyBold: 'MontserratBold',
  mono: 'SpaceMono',
  /** Rajdhani — big dashboard numbers */
  stats: 'Rajdhani_600SemiBold',
  /** Orbitron — compact digital readouts */
  digital: 'Orbitron_700Bold',
} as const;

/** Shared text styles — use across all tabs for consistency */
export const Type = {
  screenTitle: {
    fontFamily: Fonts.headline,
    fontSize: 28,
    letterSpacing: 2,
    color: HunterTheme.accent,
    textShadowColor: HunterTheme.accentGlow,
    textShadowRadius: 10,
  } satisfies TextStyle,
  section: {
    fontFamily: Fonts.headline,
    fontSize: 20,
    letterSpacing: 1.2,
    color: HunterTheme.text,
    marginBottom: 8,
    marginTop: 4,
  } satisfies TextStyle,
  sectionFlair: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: HunterTheme.textMuted,
    marginBottom: 10,
  } satisfies TextStyle,
  statHero: {
    fontFamily: Fonts.stats,
    fontSize: 36,
    color: HunterTheme.text,
  } satisfies TextStyle,
  statLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: HunterTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  } satisfies TextStyle,
  digital: {
    fontFamily: Fonts.digital,
    fontSize: 22,
    color: HunterTheme.accent,
    letterSpacing: 1,
  } satisfies TextStyle,
  body: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: HunterTheme.text,
    lineHeight: 20,
  } satisfies TextStyle,
  caption: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: HunterTheme.textMuted,
    lineHeight: 16,
  } satisfies TextStyle,
  chip: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
  } satisfies TextStyle,
  /** Blue notification box — System voice */
  systemLabel: {
    fontFamily: Fonts.digital,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: HunterTheme.accent,
  } satisfies TextStyle,
  systemBody: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: HunterTheme.text,
  } satisfies TextStyle,
  systemQuote: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    lineHeight: 19,
    color: HunterTheme.accent,
    fontStyle: 'italic',
  } satisfies TextStyle,
  rankEpithet: {
    fontFamily: Fonts.headline,
    fontSize: 14,
    letterSpacing: 1.5,
    color: HunterTheme.textMuted,
  } satisfies TextStyle,
} as const;