// SmartTashkhees Design System
// Light Medical Theme - Clean & Professional

export const Colors = {
    // Background (Light & Clean)
    background: '#F8FAFC',        // Very light grey-blue
    backgroundAlt: '#F1F5F9',     // Slightly darker for cards
    backgroundPure: '#FFFFFF',    // Pure white for elevated elements

    // Medical Primary (Calm Teal/Cyan)
    primary: '#0D9488',           // Professional teal
    primaryLight: '#14B8A6',      // Lighter teal
    primaryDark: '#0F766E',       // Darker teal

    // Medical Secondary (Soft Blue)
    secondary: '#3B82F6',         // Clean blue
    secondaryLight: '#60A5FA',    // Light blue
    secondaryDark: '#2563EB',     // Dark blue

    // Accent (Purple - matches navbar)
    accent: '#8B5CF6',            // Soft purple
    accentLight: '#A78BFA',       // Light purple
    accentDark: '#7C3AED',        // Dark purple

    // Success (Health Green)
    success: '#10B981',           // Emerald green
    successLight: '#34D399',      // Light emerald

    // Warning (Soft Orange)
    warning: '#F59E0B',           // Amber

    // Error/Danger (Soft Red)
    error: '#EF4444',
    errorLight: '#FCA5A5',

    // Text (Dark on Light)
    textPrimary: '#1E293B',       // Dark slate
    textSecondary: '#475569',     // Medium slate
    textMuted: '#94A3B8',         // Light slate
    textOnPrimary: '#FFFFFF',     // White text on colored backgrounds

    // Card & Glass Effects (Light theme)
    cardBackground: '#FFFFFF',
    cardBorder: 'rgba(0, 0, 0, 0.06)',
    cardShadowColor: 'rgba(0, 0, 0, 0.08)',

    // Glass Effects (for overlays)
    glassBackground: 'rgba(255, 255, 255, 0.85)',
    glassBorder: 'rgba(0, 0, 0, 0.08)',
    glassHighlight: 'rgba(255, 255, 255, 0.9)',

    // Dividers
    divider: '#E2E8F0',
};

// Dark Theme Colors
export const DarkColors = {
    // Background (Dark & Premium)
    background: '#0F172A',           // Dark slate
    backgroundAlt: '#1E293B',        // Slightly lighter for cards
    backgroundPure: '#020617',       // Pure dark for elevated elements

    // Medical Primary (Calm Teal/Cyan)
    primary: '#14B8A6',              // Brighter teal for dark mode
    primaryLight: '#2DD4BF',         // Even lighter teal
    primaryDark: '#0D9488',          // Original teal

    // Medical Secondary (Soft Blue)
    secondary: '#60A5FA',            // Lighter blue for dark mode
    secondaryLight: '#93C5FD',       // Light blue
    secondaryDark: '#3B82F6',        // Original blue

    // Accent (Purple)
    accent: '#A78BFA',               // Lighter purple
    accentLight: '#C4B5FD',          // Light purple
    accentDark: '#8B5CF6',           // Original purple

    // Success (Health Green)
    success: '#34D399',              // Brighter emerald
    successLight: '#6EE7B7',         // Light emerald

    // Warning (Soft Orange)
    warning: '#FBBF24',              // Brighter amber

    // Error/Danger (Soft Red)
    error: '#F87171',                // Lighter red
    errorLight: '#FCA5A5',           // Light red

    // Text (Light on Dark)
    textPrimary: '#F8FAFC',          // Almost white
    textSecondary: '#CBD5E1',        // Light slate
    textMuted: '#64748B',            // Medium slate
    textOnPrimary: '#FFFFFF',        // White text

    // Card & Glass Effects (Dark theme)
    cardBackground: 'rgba(30, 41, 59, 0.8)',
    cardBorder: 'rgba(255, 255, 255, 0.08)',
    cardShadowColor: 'rgba(0, 0, 0, 0.3)',

    // Glass Effects (for overlays)
    glassBackground: 'rgba(15, 23, 42, 0.85)',
    glassBorder: 'rgba(255, 255, 255, 0.1)',
    glassHighlight: 'rgba(255, 255, 255, 0.05)',

    // Dividers
    divider: '#334155',
};

// Dark Gradients
export const DarkGradients = {
    // Background gradients (dark)
    background: ['#0F172A', '#1E293B', '#0F172A'] as const,
    backgroundMedical: ['#0F172A', '#1E293B', '#0F172A'] as const,

    // Card gradients (Medical feel)
    healthCard: ['#14B8A6', '#0D9488'] as const,
    healthCardLight: ['#2DD4BF', '#14B8A6'] as const,

    // Feature cards
    primary: ['#14B8A6', '#0D9488'] as const,
    secondary: ['#60A5FA', '#3B82F6'] as const,
    accent: ['#A78BFA', '#8B5CF6'] as const,

    // Status gradients
    success: ['#34D399', '#10B981'] as const,
    warning: ['#FBBF24', '#F59E0B'] as const,
    error: ['#F87171', '#EF4444'] as const,
};

export const Gradients = {
    // Background gradients (light)
    background: ['#F8FAFC', '#EEF2FF', '#F8FAFC'] as const,
    backgroundMedical: ['#F0FDFA', '#F8FAFC', '#EFF6FF'] as const,

    // Card gradients (Medical feel - subtle)
    healthCard: ['#0D9488', '#0F766E'] as const,
    healthCardLight: ['#14B8A6', '#0D9488'] as const,

    // Feature cards
    primary: ['#0D9488', '#0F766E'] as const,
    secondary: ['#3B82F6', '#2563EB'] as const,
    accent: ['#8B5CF6', '#7C3AED'] as const,

    // Status gradients
    success: ['#10B981', '#059669'] as const,
    warning: ['#F59E0B', '#D97706'] as const,
    error: ['#EF4444', '#DC2626'] as const,
};

export const Shadows = {
    // Card shadow (soft)
    cardShadow: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 4,
    },
    // Elevated shadow (buttons, floating elements)
    elevatedShadow: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 8,
    },
    // Subtle shadow
    subtleShadow: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    // Colored shadow (for primary buttons)
    primaryShadow: {
        shadowColor: '#0D9488',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6,
    },
};

export const Glass = {
    // Standard glass card (light theme)
    card: {
        backgroundColor: Colors.cardBackground,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        borderRadius: 20,
    },
    // Intense (for prominent elements)
    intense: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: 'rgba(0, 0, 0, 0.08)',
        borderRadius: 24,
    },
    // Subtle (for sections)
    subtle: {
        backgroundColor: 'rgba(255, 255, 255, 0.6)',
        borderWidth: 1,
        borderColor: 'rgba(0, 0, 0, 0.04)',
        borderRadius: 16,
    },
    // Frosted (overlay style)
    frosted: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.8)',
        borderRadius: 20,
    },
};

export const Typography = {
    title: {
        fontSize: 28,
        fontWeight: 'bold' as const,
        color: Colors.textPrimary,
    },
    subtitle: {
        fontSize: 20,
        fontWeight: '600' as const,
        color: Colors.textPrimary,
    },
    body: {
        fontSize: 16,
        color: Colors.textSecondary,
    },
    caption: {
        fontSize: 13,
        color: Colors.textMuted,
    },
    label: {
        fontSize: 14,
        fontWeight: '500' as const,
        color: Colors.textSecondary,
    },
};

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

// Border Radius
export const BorderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 28,
    full: 9999,
};

// Helper function to get theme colors
export const getThemeColors = (isDarkMode: boolean) => isDarkMode ? DarkColors : Colors;
export const getThemeGradients = (isDarkMode: boolean) => isDarkMode ? DarkGradients : Gradients;

