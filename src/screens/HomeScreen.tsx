import React, { useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    ScrollView,
    TouchableOpacity,
    Animated,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Gradients, Shadows, DarkColors, DarkGradients } from '../constants/theme';
import { useAppTheme } from '../hooks/useAppTheme';

const { width } = Dimensions.get('window');

// Animation hook for press effects
const useAnimatedPress = () => {
    const scale = useRef(new Animated.Value(1)).current;

    const onPressIn = () => {
        Animated.spring(scale, {
            toValue: 0.96,
            friction: 8,
            useNativeDriver: true,
        }).start();
    };

    const onPressOut = () => {
        Animated.spring(scale, {
            toValue: 1,
            friction: 5,
            useNativeDriver: true,
        }).start();
    };

    return { scale, onPressIn, onPressOut };
};

// Staggered entry animation
const useStaggeredEntry = (index: number) => {
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(opacity, {
                toValue: 1,
                duration: 500,
                delay: index * 100,
                useNativeDriver: true,
            }),
            Animated.spring(translateY, {
                toValue: 0,
                friction: 8,
                delay: index * 100,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    return { opacity, translateY };
};

const HomeScreen = () => {
    const { isDarkMode, colors, gradients } = useAppTheme();

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={gradients.backgroundMedical}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
            />
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.contentContainer}
                showsVerticalScrollIndicator={false}
            >
                <Header />
                <HealthCard />
                <QuickStats />
                <ServicesGrid />
            </ScrollView>
        </View>
    );
};

const Header = () => {
    const { opacity, translateY } = useStaggeredEntry(0);

    return (
        <Animated.View style={[styles.header, { opacity, transform: [{ translateY }] }]}>
            <View>
                <Text style={styles.greeting}>مساء الخير،</Text>
                <Text style={styles.username}>محمد</Text>
            </View>
            <TouchableOpacity activeOpacity={0.8}>
                <View style={styles.avatarContainer}>
                    <LinearGradient
                        colors={[Colors.primary, Colors.primaryDark]}
                        style={styles.avatarGradient}
                    >
                        <Ionicons name="person" size={22} color="#fff" />
                    </LinearGradient>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
};

const HealthCard = () => {
    const { opacity, translateY } = useStaggeredEntry(1);
    const shimmerAnim = useRef(new Animated.Value(-1)).current;

    useEffect(() => {
        const shimmer = () => {
            shimmerAnim.setValue(-1);
            Animated.timing(shimmerAnim, {
                toValue: 1,
                duration: 2500,
                useNativeDriver: true,
            }).start(() => shimmer());
        };
        shimmer();
    }, []);

    const shimmerTranslate = shimmerAnim.interpolate({
        inputRange: [-1, 1],
        outputRange: [-width, width],
    });

    return (
        <Animated.View style={[styles.cardContainer, { opacity, transform: [{ translateY }] }]}>
            <LinearGradient
                colors={Gradients.healthCard}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardGradient}
            >
                {/* Animated Shimmer Effect */}
                <Animated.View
                    style={[
                        styles.shimmer,
                        { transform: [{ translateX: shimmerTranslate }] }
                    ]}
                >
                    <LinearGradient
                        colors={['transparent', 'rgba(255,255,255,0.25)', 'transparent']}
                        start={{ x: 0, y: 0.5 }}
                        end={{ x: 1, y: 0.5 }}
                        style={StyleSheet.absoluteFill}
                    />
                </Animated.View>

                <View style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                        <View style={styles.cardBadge}>
                            <Ionicons name="shield-checkmark" size={14} color="#fff" />
                            <Text style={styles.cardBadgeText}>مفعّل</Text>
                        </View>
                        <Text style={styles.cardLabel}>الجواز الطبي</Text>
                    </View>

                    <View style={styles.cardRow}>
                        <View>
                            <Text style={styles.cardValue}>محمد أحمد</Text>
                            <Text style={styles.cardLabelSmall}>الرقم: 4829-9292</Text>
                        </View>
                        <View style={styles.bloodTypeContainer}>
                            <Text style={styles.bloodType}>O+</Text>
                            <Text style={styles.cardLabelSmall}>فصيلة الدم</Text>
                        </View>
                    </View>
                </View>
            </LinearGradient>
        </Animated.View>
    );
};

const QuickStats = () => {
    const { opacity, translateY } = useStaggeredEntry(2);

    const stats = [
        { label: 'نبض القلب', value: '72', unit: 'bpm', icon: 'heart', color: Colors.error },
        { label: 'الضغط', value: '120/80', unit: '', icon: 'pulse', color: Colors.primary },
        { label: 'الوزن', value: '75', unit: 'kg', icon: 'fitness', color: Colors.success },
    ];

    return (
        <Animated.View style={[styles.statsContainer, { opacity, transform: [{ translateY }] }]}>
            {stats.map((stat, i) => (
                <View key={i} style={styles.statItem}>
                    <View style={[styles.statIconCircle, { backgroundColor: stat.color + '15' }]}>
                        <Ionicons name={stat.icon as any} size={20} color={stat.color} />
                    </View>
                    <Text style={styles.statValue}>{stat.value}<Text style={styles.statUnit}>{stat.unit}</Text></Text>
                    <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
            ))}
        </Animated.View>
    );
};

const ServicesGrid = () => {
    const services = [
        { name: 'حجز موعد', icon: 'calendar', color: Colors.secondary },
        { name: 'نتائج المختبر', icon: 'flask', color: Colors.primary },
        { name: 'الأدوية', icon: 'medical', color: Colors.success },
        { name: 'استشارة عن بُعد', icon: 'videocam', color: Colors.accent },
    ];

    return (
        <View style={styles.gridContainer}>
            <Text style={styles.sectionTitle}>الخدمات</Text>
            <View style={styles.grid}>
                {services.map((s, i) => (
                    <ServiceCard key={i} service={s} index={i + 3} />
                ))}
            </View>
        </View>
    );
};

const ServiceCard = ({ service, index }: { service: any; index: number }) => {
    const { scale, onPressIn, onPressOut } = useAnimatedPress();
    const { opacity, translateY } = useStaggeredEntry(index);

    return (
        <Animated.View style={[styles.gridItem, { opacity, transform: [{ translateY }, { scale }] }]}>
            <TouchableOpacity
                activeOpacity={0.9}
                onPressIn={onPressIn}
                onPressOut={onPressOut}
                style={styles.gridItemInner}
            >
                <View style={[styles.iconCircle, { backgroundColor: service.color + '15' }]}>
                    <Ionicons name={service.icon as any} size={26} color={service.color} />
                </View>
                <Text style={styles.gridLabel}>{service.name}</Text>
            </TouchableOpacity>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollView: {
        flex: 1,
    },
    contentContainer: {
        paddingBottom: 120,
        paddingTop: 60,
    },

    // Header
    header: {
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 28,
    },
    greeting: {
        color: Colors.textMuted,
        fontSize: 15,
        marginBottom: 4,
        textAlign: 'right',
    },
    username: {
        color: Colors.textPrimary,
        fontSize: 26,
        fontWeight: 'bold',
        textAlign: 'right',
    },
    avatarContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        overflow: 'hidden',
        ...Shadows.cardShadow,
    },
    avatarGradient: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },

    // Health Card
    cardContainer: {
        marginHorizontal: 20,
        height: 180,
        marginBottom: 24,
        borderRadius: 24,
        overflow: 'hidden',
        ...Shadows.elevatedShadow,
    },
    cardGradient: {
        flex: 1,
    },
    shimmer: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: 100,
    },
    cardContent: {
        flex: 1,
        padding: 20,
        justifyContent: 'space-between',
    },
    cardHeader: {
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardLabel: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 13,
        fontWeight: '600',
        textAlign: 'right',
    },
    cardBadge: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    cardBadgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
        marginRight: 4,
    },
    cardRow: {
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    cardValue: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 4,
        textAlign: 'right',
    },
    cardLabelSmall: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 12,
        textAlign: 'right',
    },
    bloodTypeContainer: {
        alignItems: 'center',
    },
    bloodType: {
        color: '#fff',
        fontSize: 32,
        fontWeight: 'bold',
    },

    // Quick Stats
    statsContainer: {
        flexDirection: 'row-reverse',
        paddingHorizontal: 20,
        marginBottom: 28,
        gap: 12,
    },
    statItem: {
        flex: 1,
        backgroundColor: Colors.cardBackground,
        borderRadius: 20,
        padding: 16,
        alignItems: 'center',
        ...Shadows.cardShadow,
    },
    statIconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    statValue: {
        color: Colors.textPrimary,
        fontSize: 18,
        fontWeight: 'bold',
    },
    statUnit: {
        fontSize: 11,
        color: Colors.textMuted,
    },
    statLabel: {
        color: Colors.textMuted,
        fontSize: 11,
        marginTop: 4,
        textAlign: 'center',
    },

    // Services Grid
    gridContainer: {
        paddingHorizontal: 20,
    },
    sectionTitle: {
        color: Colors.textPrimary,
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 18,
        textAlign: 'right',
    },
    grid: {
        flexDirection: 'row-reverse',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    gridItem: {
        width: (width - 55) / 2,
        height: 130,
        marginBottom: 15,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: Colors.cardBackground,
        ...Shadows.cardShadow,
    },
    gridItemInner: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
    },
    iconCircle: {
        width: 54,
        height: 54,
        borderRadius: 27,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    gridLabel: {
        color: Colors.textPrimary,
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
});

export default HomeScreen;
