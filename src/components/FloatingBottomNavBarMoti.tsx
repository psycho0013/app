import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    Dimensions,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ===== DESIGN CONSTANTS =====
const ACTIVE_COLOR = '#5B3E96'; // Main purple
const GRADIENT_COLORS = ['#8E54E9', '#4776E6'] as const; // Purple to Blue gradient
const INACTIVE_COLOR = '#6B7280'; // Dark grey for inactive icons
const GLOW_COLOR_PRIMARY = 'rgba(142, 84, 233, 0.3)';
const GLOW_COLOR_SECONDARY = 'rgba(71, 118, 230, 0.2)';

interface TabItem {
    key: string;
    label: string;
    labelAr: string;
    icon: string;
    iconOutline: string;
    iconFamily: 'Ionicons' | 'MaterialCommunityIcons';
}

const TAB_ITEMS: TabItem[] = [
    {
        key: 'home',
        label: 'Home',
        labelAr: 'الرئيسية',
        icon: 'home',
        iconOutline: 'home-outline',
        iconFamily: 'Ionicons',
    },
    {
        key: 'payments',
        label: 'Payments',
        labelAr: 'المدفوعات',
        icon: 'wallet',
        iconOutline: 'wallet-outline',
        iconFamily: 'Ionicons',
    },
    {
        key: 'shop',
        label: 'Shop',
        labelAr: 'المتجر',
        icon: 'storefront',
        iconOutline: 'storefront-outline',
        iconFamily: 'Ionicons',
    },
    {
        key: 'more',
        label: 'More',
        labelAr: 'المزيد',
        icon: 'apps',
        iconOutline: 'apps-outline',
        iconFamily: 'Ionicons',
    },
];

interface FloatingBottomNavBarMotiProps {
    activeTab: string;
    onTabPress: (tabKey: string) => void;
}

/**
 * Floating Bottom Navigation Bar with Moti Animations
 * 
 * Features:
 * - VisionOS / Liquid Glass inspired design
 * - White pill-shaped floating container
 * - Gradient glow effect for active tabs
 * - Smooth spring animations using Moti
 * - RTL support with Arabic labels
 */
const FloatingBottomNavBarMoti: React.FC<FloatingBottomNavBarMotiProps> = ({
    activeTab,
    onTabPress,
}) => {
    return (
        <View style={styles.container}>
            {/* Floating Capsule Navigation Bar */}
            <MotiView
                from={{ translateY: 100, opacity: 0 }}
                animate={{ translateY: 0, opacity: 1 }}
                transition={{
                    type: 'spring',
                    damping: 15,
                    stiffness: 150,
                }}
                style={styles.navBar}
            >
                {TAB_ITEMS.map((tab) => (
                    <TabItemMoti
                        key={tab.key}
                        tab={tab}
                        isActive={activeTab === tab.key}
                        onPress={() => onTabPress(tab.key)}
                    />
                ))}
            </MotiView>
        </View>
    );
};

// ===== TAB ITEM COMPONENT WITH MOTI =====
interface TabItemMotiProps {
    tab: TabItem;
    isActive: boolean;
    onPress: () => void;
}

const TabItemMoti: React.FC<TabItemMotiProps> = ({ tab, isActive, onPress }) => {
    const IconComponent =
        tab.iconFamily === 'MaterialCommunityIcons'
            ? MaterialCommunityIcons
            : Ionicons;

    const iconName = isActive ? tab.icon : tab.iconOutline;

    return (
        <Pressable
            style={styles.tabItem}
            onPress={onPress}
        >
            {({ pressed }) => (
                <>
                    {/* Liquid Glass Glow Effect - Background */}
                    <MotiView
                        animate={{
                            opacity: isActive ? 1 : 0,
                            scale: isActive ? 1 : 0.8,
                        }}
                        transition={{
                            type: 'timing',
                            duration: 300,
                        }}
                        style={styles.glowContainer}
                        pointerEvents="none"
                    >
                        {/* Outer soft glow */}
                        <LinearGradient
                            colors={[
                                'transparent',
                                GLOW_COLOR_SECONDARY,
                                GLOW_COLOR_PRIMARY,
                                GLOW_COLOR_SECONDARY,
                                'transparent',
                            ]}
                            start={{ x: 0.5, y: 1 }}
                            end={{ x: 0.5, y: 0 }}
                            style={styles.glowOuter}
                        />
                        {/* Inner intense glow */}
                        <View style={styles.glowInner} />
                    </MotiView>

                    {/* Icon Container with Scale Animation */}
                    <MotiView
                        animate={{
                            scale: isActive ? 1.15 : pressed ? 0.95 : 1,
                        }}
                        transition={{
                            type: 'spring',
                            damping: 12,
                            stiffness: 200,
                        }}
                        style={styles.iconContainer}
                    >
                        {isActive ? (
                            // Active: Gradient background with white icon
                            <LinearGradient
                                colors={GRADIENT_COLORS}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.activeIconBg}
                            >
                                <IconComponent
                                    name={iconName as any}
                                    size={22}
                                    color="#FFFFFF"
                                />
                            </LinearGradient>
                        ) : (
                            // Inactive: Simple outline icon
                            <View style={styles.inactiveIconBg}>
                                <IconComponent
                                    name={iconName as any}
                                    size={20}
                                    color={INACTIVE_COLOR}
                                />
                            </View>
                        )}
                    </MotiView>

                    {/* Label with Fade Animation */}
                    <MotiView
                        animate={{
                            opacity: 1,
                            translateY: isActive ? 0 : 2,
                        }}
                        transition={{
                            type: 'timing',
                            duration: 200,
                        }}
                    >
                        <Text
                            style={[
                                styles.label,
                                isActive ? styles.activeLabel : styles.inactiveLabel,
                            ]}
                            numberOfLines={1}
                        >
                            {tab.labelAr}
                        </Text>
                    </MotiView>
                </>
            )}
        </Pressable>
    );
};

// ===== STYLES =====
const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 28,
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
    },
    navBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-evenly',
        backgroundColor: '#FFFFFF',
        borderRadius: 50,
        paddingVertical: 10,
        paddingHorizontal: 16,
        minWidth: SCREEN_WIDTH * 0.82,
        maxWidth: 380,
        // VisionOS-style elevated soft shadow
        ...Platform.select({
            ios: {
                shadowColor: '#000000',
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.08,
                shadowRadius: 28,
            },
            android: {
                elevation: 12,
            },
        }),
        // Subtle border for glass effect
        borderWidth: 0.5,
        borderColor: 'rgba(0, 0, 0, 0.04)',
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 6,
        position: 'relative',
        minHeight: 52,
    },
    glowContainer: {
        position: 'absolute',
        top: -8,
        left: 4,
        right: 4,
        bottom: -4,
        borderRadius: 24,
        overflow: 'visible',
        zIndex: -1,
    },
    glowOuter: {
        position: 'absolute',
        top: -6,
        left: -10,
        right: -10,
        bottom: -2,
        borderRadius: 28,
    },
    glowInner: {
        position: 'absolute',
        top: 8,
        left: 8,
        right: 8,
        height: 24,
        backgroundColor: GLOW_COLOR_PRIMARY,
        borderRadius: 16,
        // Blur effect simulation
        ...Platform.select({
            ios: {
                shadowColor: '#8E54E9',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.6,
                shadowRadius: 12,
            },
            android: {
                elevation: 6,
            },
        }),
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 2,
    },
    activeIconBg: {
        width: 38,
        height: 38,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        // Subtle inner shadow
        ...Platform.select({
            ios: {
                shadowColor: '#4776E6',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    inactiveIconBg: {
        width: 36,
        height: 36,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: {
        fontSize: 10,
        marginTop: 2,
        textAlign: 'center',
        letterSpacing: 0.2,
    },
    activeLabel: {
        color: ACTIVE_COLOR,
        fontWeight: '700',
    },
    inactiveLabel: {
        color: INACTIVE_COLOR,
        fontWeight: '500',
    },
});

export default FloatingBottomNavBarMoti;
