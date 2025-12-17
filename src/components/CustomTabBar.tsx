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
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ===== DESIGN CONSTANTS (VisionOS / Liquid Glass) =====
const ACTIVE_COLOR = '#5B3E96';
const GRADIENT_COLORS = ['#8E54E9', '#4776E6'] as const;
const INACTIVE_COLOR = '#6B7280';
const GLOW_COLOR = 'rgba(142, 84, 233, 0.35)';

/**
 * Custom Tab Bar - VisionOS / Liquid Glass Design
 * Using standard React Native Animated API (no Moti/Worklets)
 */
const CustomTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
    const slideAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.spring(slideAnim, {
            toValue: 1,
            friction: 8,
            tension: 50,
            useNativeDriver: true,
        }).start();
    }, []);

    return (
        <View style={styles.container}>
            <Animated.View
                style={[
                    styles.navBar,
                    {
                        transform: [
                            {
                                translateY: slideAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [100, 0],
                                }),
                            },
                        ],
                        opacity: slideAnim,
                    },
                ]}
            >
                {state.routes.map((route, index) => {
                    const isFocused = state.index === index;

                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };

                    return (
                        <TabItem
                            key={route.key}
                            name={route.name}
                            isActive={isFocused}
                            onPress={onPress}
                        />
                    );
                })}
            </Animated.View>
        </View>
    );
};

// ===== TAB ITEM COMPONENT =====
interface TabItemProps {
    name: string;
    isActive: boolean;
    onPress: () => void;
}

const TabItem: React.FC<TabItemProps> = ({ name, isActive, onPress }) => {
    const scaleAnim = useRef(new Animated.Value(isActive ? 1.12 : 1)).current;
    const glowAnim = useRef(new Animated.Value(isActive ? 1 : 0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.spring(scaleAnim, {
                toValue: isActive ? 1.12 : 1,
                friction: 6,
                tension: 120,
                useNativeDriver: true,
            }),
            Animated.timing(glowAnim, {
                toValue: isActive ? 1 : 0,
                duration: 250,
                useNativeDriver: true,
            }),
        ]).start();
    }, [isActive]);

    // Icon mapping
    let iconName = 'ellipse-outline';
    let iconNameActive = 'ellipse';
    let IconComponent: typeof Ionicons | typeof MaterialCommunityIcons = Ionicons;

    switch (name) {
        case 'الرئيسية':
            iconName = 'home-outline';
            iconNameActive = 'home';
            break;
        case 'التشخيص':
            iconName = 'brain';
            iconNameActive = 'brain';
            IconComponent = MaterialCommunityIcons;
            break;
        case 'المختبر':
            iconName = 'flask-outline';
            iconNameActive = 'flask';
            break;
        case 'التوعية':
            iconName = 'heart-outline';
            iconNameActive = 'heart';
            break;
        case 'الدليل':
            iconName = 'book-outline';
            iconNameActive = 'book';
            break;
        case 'الإعدادات':
            iconName = 'settings-outline';
            iconNameActive = 'settings';
            break;
    }

    const displayIcon = isActive ? iconNameActive : iconName;

    return (
        <TouchableOpacity
            style={styles.tabItem}
            onPress={onPress}
            activeOpacity={0.7}
        >
            {/* Liquid Glass Glow Effect */}
            <Animated.View
                style={[
                    styles.glowContainer,
                    {
                        opacity: glowAnim,
                        transform: [
                            {
                                scale: glowAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0.7, 1],
                                }),
                            },
                        ],
                    },
                ]}
                pointerEvents="none"
            >
                <LinearGradient
                    colors={[
                        'transparent',
                        'rgba(71, 118, 230, 0.25)',
                        GLOW_COLOR,
                        'rgba(71, 118, 230, 0.25)',
                        'transparent',
                    ]}
                    start={{ x: 0.5, y: 1 }}
                    end={{ x: 0.5, y: 0 }}
                    style={styles.glowGradient}
                />
                <View style={styles.glowInner} />
            </Animated.View>

            {/* Icon with Scale Animation */}
            <Animated.View
                style={[
                    styles.iconContainer,
                    { transform: [{ scale: scaleAnim }] },
                ]}
            >
                {isActive ? (
                    <LinearGradient
                        colors={GRADIENT_COLORS}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.activeIconBg}
                    >
                        <IconComponent
                            name={displayIcon as any}
                            size={20}
                            color="#FFFFFF"
                        />
                    </LinearGradient>
                ) : (
                    <View style={styles.inactiveIconBg}>
                        <IconComponent
                            name={displayIcon as any}
                            size={18}
                            color={INACTIVE_COLOR}
                        />
                    </View>
                )}
            </Animated.View>

            {/* Label */}
            <Text
                style={[
                    styles.label,
                    isActive ? styles.activeLabel : styles.inactiveLabel,
                ]}
                numberOfLines={1}
            >
                {name}
            </Text>
        </TouchableOpacity>
    );
};

// ===== STYLES =====
const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 20,
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
    },
    navBar: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-evenly',
        backgroundColor: '#FFFFFF',
        borderRadius: 40,
        paddingVertical: 8,
        paddingHorizontal: 8,
        marginHorizontal: 12,
        minWidth: SCREEN_WIDTH - 24,
        maxWidth: 500,
        ...Platform.select({
            ios: {
                shadowColor: '#000000',
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.08,
                shadowRadius: 24,
            },
            android: {
                elevation: 10,
            },
        }),
        borderWidth: 0.5,
        borderColor: 'rgba(0, 0, 0, 0.04)',
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 4,
        position: 'relative',
        minHeight: 48,
    },
    glowContainer: {
        position: 'absolute',
        top: -6,
        left: 2,
        right: 2,
        bottom: -2,
        borderRadius: 20,
        overflow: 'visible',
        zIndex: -1,
    },
    glowGradient: {
        position: 'absolute',
        top: -4,
        left: -6,
        right: -6,
        bottom: 0,
        borderRadius: 24,
    },
    glowInner: {
        position: 'absolute',
        top: 6,
        left: 6,
        right: 6,
        height: 20,
        backgroundColor: GLOW_COLOR,
        borderRadius: 14,
        ...Platform.select({
            ios: {
                shadowColor: '#8E54E9',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.5,
                shadowRadius: 10,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 2,
    },
    activeIconBg: {
        width: 34,
        height: 34,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        ...Platform.select({
            ios: {
                shadowColor: '#4776E6',
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.25,
                shadowRadius: 6,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    inactiveIconBg: {
        width: 32,
        height: 32,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: {
        fontSize: 9,
        marginTop: 1,
        textAlign: 'center',
        letterSpacing: 0.1,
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

export default CustomTabBar;
