import React, { useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Dimensions,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ===== DESIGN CONSTANTS =====
const ACTIVE_COLOR = '#5B3E96'; // Main purple
const GRADIENT_COLORS = ['#8E54E9', '#4776E6'] as const; // Purple to Blue gradient
const INACTIVE_COLOR = '#4A4A4A'; // Dark grey for inactive icons
const GLOW_COLOR = '#B794F4'; // Light purple for glow effect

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

interface FloatingBottomNavBarProps {
    activeTab: string;
    onTabPress: (tabKey: string) => void;
}

const FloatingBottomNavBar: React.FC<FloatingBottomNavBarProps> = ({
    activeTab,
    onTabPress,
}) => {
    return (
        <View style={styles.container}>
            <View style={styles.navBar}>
                {TAB_ITEMS.map((tab) => (
                    <TabItem
                        key={tab.key}
                        tab={tab}
                        isActive={activeTab === tab.key}
                        onPress={() => onTabPress(tab.key)}
                    />
                ))}
            </View>
        </View>
    );
};

// ===== TAB ITEM COMPONENT =====
interface TabItemProps {
    tab: TabItem;
    isActive: boolean;
    onPress: () => void;
}

const TabItem: React.FC<TabItemProps> = ({ tab, isActive, onPress }) => {
    // Animation values
    const scaleAnim = useRef(new Animated.Value(isActive ? 1.1 : 1)).current;
    const glowOpacity = useRef(new Animated.Value(isActive ? 1 : 0)).current;
    const iconColorAnim = useRef(new Animated.Value(isActive ? 1 : 0)).current;

    useEffect(() => {
        // Animate scale with spring for bouncy effect
        Animated.spring(scaleAnim, {
            toValue: isActive ? 1.1 : 1,
            friction: 5,
            tension: 150,
            useNativeDriver: true,
        }).start();

        // Animate glow opacity
        Animated.timing(glowOpacity, {
            toValue: isActive ? 1 : 0,
            duration: 250,
            useNativeDriver: true,
        }).start();

        // Animate color transition
        Animated.timing(iconColorAnim, {
            toValue: isActive ? 1 : 0,
            duration: 200,
            useNativeDriver: false,
        }).start();
    }, [isActive, scaleAnim, glowOpacity, iconColorAnim]);

    const IconComponent =
        tab.iconFamily === 'MaterialCommunityIcons'
            ? MaterialCommunityIcons
            : Ionicons;

    const iconName = isActive ? tab.icon : tab.iconOutline;

    return (
        <TouchableOpacity
            style={styles.tabItem}
            onPress={onPress}
            activeOpacity={0.7}
        >
            {/* Glow / Blur Background Effect for Active State */}
            <Animated.View
                style={[
                    styles.glowBackground,
                    {
                        opacity: glowOpacity,
                    },
                ]}
                pointerEvents="none"
            >
                {/* Soft gradient blur effect */}
                <LinearGradient
                    colors={['rgba(142, 84, 233, 0.35)', 'rgba(71, 118, 230, 0.25)', 'transparent']}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={styles.glowGradient}
                />
                {/* Additional soft radial-like glow */}
                <View style={styles.softGlow} />
            </Animated.View>

            {/* Icon with Scale Animation */}
            <Animated.View
                style={[
                    styles.iconContainer,
                    {
                        transform: [{ scale: scaleAnim }],
                    },
                ]}
            >
                {isActive ? (
                    // Gradient Icon for Active State
                    <View style={styles.gradientIconWrapper}>
                        <LinearGradient
                            colors={GRADIENT_COLORS}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.gradientIconMask}
                        >
                            <IconComponent
                                name={iconName as any}
                                size={24}
                                color="#FFFFFF"
                            />
                        </LinearGradient>
                    </View>
                ) : (
                    // Outline Icon for Inactive State
                    <IconComponent
                        name={iconName as any}
                        size={22}
                        color={INACTIVE_COLOR}
                    />
                )}
            </Animated.View>

            {/* Label */}
            <Animated.Text
                style={[
                    styles.label,
                    isActive ? styles.activeLabel : styles.inactiveLabel,
                    {
                        transform: [
                            {
                                scale: scaleAnim.interpolate({
                                    inputRange: [1, 1.1],
                                    outputRange: [1, 1.02],
                                }),
                            },
                        ],
                    },
                ]}
            >
                {tab.labelAr}
            </Animated.Text>
        </TouchableOpacity>
    );
};

// ===== STYLES =====
const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 24,
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
    },
    navBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        backgroundColor: '#FFFFFF',
        borderRadius: 50,
        paddingVertical: 12,
        paddingHorizontal: 20,
        minWidth: SCREEN_WIDTH * 0.85,
        maxWidth: 400,
        // VisionOS-style soft shadow
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.1,
                shadowRadius: 24,
            },
            android: {
                elevation: 10,
            },
        }),
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 4,
        position: 'relative',
    },
    glowBackground: {
        position: 'absolute',
        top: -10,
        left: '15%',
        right: '15%',
        bottom: -4,
        borderRadius: 20,
        overflow: 'hidden',
        zIndex: -1,
    },
    glowGradient: {
        position: 'absolute',
        top: 0,
        left: -8,
        right: -8,
        bottom: 0,
        borderRadius: 20,
    },
    softGlow: {
        position: 'absolute',
        top: '20%',
        left: '10%',
        right: '10%',
        height: 30,
        backgroundColor: GLOW_COLOR,
        borderRadius: 20,
        opacity: 0.2,
        // Blur simulation with shadows
        ...Platform.select({
            ios: {
                shadowColor: GLOW_COLOR,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.5,
                shadowRadius: 15,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 28,
        width: 28,
    },
    gradientIconWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    gradientIconMask: {
        borderRadius: 12,
        padding: 4,
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: {
        fontSize: 10,
        marginTop: 4,
        textAlign: 'center',
        fontWeight: '500',
    },
    activeLabel: {
        color: ACTIVE_COLOR,
        fontWeight: '600',
    },
    inactiveLabel: {
        color: INACTIVE_COLOR,
    },
});

export default FloatingBottomNavBar;
