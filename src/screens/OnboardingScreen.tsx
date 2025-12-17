import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    Animated,
    FlatList,
    ViewToken,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');
const ONBOARDING_KEY = '@has_seen_onboarding';

// Onboarding Slides Data
const SLIDES = [
    {
        id: '1',
        title: 'مرحباً بك',
        subtitle: 'في سمارت تشخيص',
        description: 'تطبيقك الطبي الذكي للتشخيص والتوعية الصحية',
        iconType: 'stethoscope' as const,
        gradient: ['#0D9488', '#0F766E'] as const,
    },
    {
        id: '2',
        title: 'ميزات متكاملة',
        subtitle: 'كل ما تحتاجه في مكان واحد',
        description: 'تشخيص ذكي • تحاليل مخبرية • توعية صحية • معلومات طبية',
        iconType: 'features' as const,
        gradient: ['#8B5CF6', '#7C3AED'] as const,
    },
    {
        id: '3',
        title: 'ابدأ الآن',
        subtitle: 'صحتك أولاً',
        description: 'اكتشف قوة التشخيص الذكي واحصل على نتائج دقيقة',
        iconType: 'rocket' as const,
        gradient: ['#EC4899', '#DB2777'] as const,
    },
];

interface OnboardingScreenProps {
    onComplete: () => void;
}

const OnboardingScreen = ({ onComplete }: OnboardingScreenProps) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef<FlatList>(null);
    const scrollX = useRef(new Animated.Value(0)).current;

    // Slide animations
    const slideAnim = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.spring(slideAnim, { toValue: 1, friction: 8, useNativeDriver: true }),
            Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        ]).start();
    }, [currentIndex]);

    const handleComplete = async () => {
        try {
            await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
        } catch (error) {
            console.log('Error saving onboarding status:', error);
        }
        onComplete();
    };

    const handleNext = () => {
        if (currentIndex < SLIDES.length - 1) {
            flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
        } else {
            handleComplete();
        }
    };

    const handleSkip = () => {
        handleComplete();
    };

    const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
        if (viewableItems.length > 0 && viewableItems[0].index !== null) {
            setCurrentIndex(viewableItems[0].index);
        }
    }).current;

    const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

    // Render icon based on type
    const renderIcon = (iconType: string) => {
        if (iconType === 'stethoscope') {
            return (
                <View style={styles.iconCircle}>
                    <MaterialCommunityIcons name="stethoscope" size={80} color="#fff" />
                </View>
            );
        } else if (iconType === 'features') {
            return (
                <View style={styles.featuresGrid}>
                    <View style={[styles.featureIcon, { backgroundColor: '#EF4444' }]}>
                        <Ionicons name="pulse" size={28} color="#fff" />
                    </View>
                    <View style={[styles.featureIcon, { backgroundColor: '#3B82F6' }]}>
                        <MaterialCommunityIcons name="flask" size={28} color="#fff" />
                    </View>
                    <View style={[styles.featureIcon, { backgroundColor: '#10B981' }]}>
                        <Ionicons name="book" size={28} color="#fff" />
                    </View>
                    <View style={[styles.featureIcon, { backgroundColor: '#F59E0B' }]}>
                        <Ionicons name="heart" size={28} color="#fff" />
                    </View>
                </View>
            );
        } else {
            return (
                <View style={styles.iconCircle}>
                    <Ionicons name="rocket" size={80} color="#fff" />
                </View>
            );
        }
    };

    const renderSlide = ({ item, index }: { item: typeof SLIDES[0]; index: number }) => {
        const inputRange = [(index - 1) * width, index * width, (index + 1) * width];

        const scale = scrollX.interpolate({
            inputRange,
            outputRange: [0.8, 1, 0.8],
            extrapolate: 'clamp',
        });

        const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.5, 1, 0.5],
            extrapolate: 'clamp',
        });

        return (
            <View style={styles.slide}>
                <LinearGradient colors={item.gradient} style={styles.slideGradient}>
                    <Animated.View style={[styles.iconContainer, { transform: [{ scale }], opacity }]}>
                        {renderIcon(item.iconType)}
                    </Animated.View>

                    <View style={styles.textContainer}>
                        <Text style={styles.title}>{item.title}</Text>
                        <Text style={styles.subtitle}>{item.subtitle}</Text>
                        <Text style={styles.description}>{item.description}</Text>
                    </View>
                </LinearGradient>
            </View>
        );
    };

    const renderPagination = () => (
        <View style={styles.pagination}>
            {SLIDES.map((_, index) => {
                const inputRange = [(index - 1) * width, index * width, (index + 1) * width];

                const dotWidth = scrollX.interpolate({
                    inputRange,
                    outputRange: [10, 30, 10],
                    extrapolate: 'clamp',
                });

                const dotOpacity = scrollX.interpolate({
                    inputRange,
                    outputRange: [0.4, 1, 0.4],
                    extrapolate: 'clamp',
                });

                return (
                    <Animated.View
                        key={index}
                        style={[styles.dot, { width: dotWidth, opacity: dotOpacity }]}
                    />
                );
            })}
        </View>
    );

    return (
        <View style={styles.container}>
            {/* Skip Button */}
            {currentIndex < SLIDES.length - 1 && (
                <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
                    <Text style={styles.skipText}>تخطي</Text>
                </TouchableOpacity>
            )}

            {/* Slides */}
            <Animated.FlatList
                ref={flatListRef}
                data={SLIDES}
                renderItem={renderSlide}
                keyExtractor={item => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: false }
                )}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
            />

            {/* Bottom Section */}
            <View style={styles.bottomSection}>
                {renderPagination()}

                <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
                    <LinearGradient
                        colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
                        style={styles.nextButtonGradient}
                    >
                        <Text style={styles.nextButtonText}>
                            {currentIndex === SLIDES.length - 1 ? 'ابدأ الآن' : 'التالي'}
                        </Text>
                        <Ionicons
                            name={currentIndex === SLIDES.length - 1 ? 'checkmark' : 'arrow-back'}
                            size={22}
                            color="#fff"
                        />
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </View>
    );
};

// Check if user has seen onboarding
export const checkOnboardingStatus = async (): Promise<boolean> => {
    try {
        const value = await AsyncStorage.getItem(ONBOARDING_KEY);
        return value === 'true';
    } catch (error) {
        return false;
    }
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A',
    },
    skipButton: {
        position: 'absolute',
        top: 60,
        left: 20,
        zIndex: 10,
        padding: 12,
    },
    skipText: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 16,
        fontWeight: '500',
    },
    slide: {
        width,
        height,
    },
    slideGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 30,
    },
    iconContainer: {
        marginBottom: 60,
    },
    iconCircle: {
        width: 160,
        height: 160,
        borderRadius: 80,
        backgroundColor: 'rgba(255,255,255,0.15)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    featuresGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 16,
        width: 160,
    },
    featureIcon: {
        width: 64,
        height: 64,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textContainer: {
        alignItems: 'center',
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 20,
        color: 'rgba(255,255,255,0.85)',
        marginBottom: 16,
        textAlign: 'center',
    },
    description: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.7)',
        textAlign: 'center',
        lineHeight: 26,
        paddingHorizontal: 20,
    },
    bottomSection: {
        position: 'absolute',
        bottom: 60,
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 30,
        gap: 8,
    },
    dot: {
        height: 10,
        borderRadius: 5,
        backgroundColor: '#fff',
    },
    nextButton: {
        borderRadius: 16,
        overflow: 'hidden',
    },
    nextButtonGradient: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 40,
        gap: 10,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
        borderRadius: 16,
    },
    nextButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
});

export default OnboardingScreen;
