import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
    Animated,
    Dimensions,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Gradients, Shadows, getThemeColors, getThemeGradients } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

const { width } = Dimensions.get('window');

// Animation hook for press effect
const useAnimatedPress = () => {
    const scale = React.useRef(new Animated.Value(1)).current;

    const onPressIn = () => {
        Animated.spring(scale, {
            toValue: 0.97,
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

// Setting Item Component
const SettingItem = ({
    icon,
    title,
    subtitle,
    value,
    onPress,
    isSwitch,
    switchValue,
    onSwitchChange,
    iconColor = Colors.primary,
}: {
    icon: string;
    title: string;
    subtitle?: string;
    value?: string;
    onPress?: () => void;
    isSwitch?: boolean;
    switchValue?: boolean;
    onSwitchChange?: (value: boolean) => void;
    iconColor?: string;
}) => {
    const { scale, onPressIn, onPressOut } = useAnimatedPress();

    return (
        <Animated.View style={[{ transform: [{ scale }] }]}>
            <TouchableOpacity
                activeOpacity={0.85}
                onPressIn={onPressIn}
                onPressOut={onPressOut}
                onPress={onPress}
                disabled={isSwitch}
            >
                <View style={styles.settingItem}>
                    <View style={styles.settingContent}>
                        <View style={[styles.iconContainer, { backgroundColor: iconColor + '15' }]}>
                            <Ionicons name={icon as any} size={22} color={iconColor} />
                        </View>
                        <View style={styles.textContainer}>
                            <Text style={styles.settingTitle}>{title}</Text>
                            {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
                        </View>
                    </View>
                    {isSwitch ? (
                        <Switch
                            value={switchValue}
                            onValueChange={onSwitchChange}
                            trackColor={{ false: '#E2E8F0', true: Colors.primary + '50' }}
                            thumbColor={switchValue ? Colors.primary : '#F1F5F9'}
                            ios_backgroundColor="#E2E8F0"
                        />
                    ) : (
                        <View style={styles.valueContainer}>
                            {value && <Text style={styles.valueText}>{value}</Text>}
                            <Ionicons name="chevron-back" size={20} color={Colors.textMuted} />
                        </View>
                    )}
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
};

// Section Header
const SectionHeader = ({ title }: { title: string }) => (
    <Text style={styles.sectionHeader}>{title}</Text>
);

const SettingsScreen = () => {
    // Theme Context
    const { isDarkMode, toggleTheme } = useTheme();
    const colors = getThemeColors(isDarkMode);
    const gradients = getThemeGradients(isDarkMode);

    // State for switches
    const [notifications, setNotifications] = useState(true);
    const [biometrics, setBiometrics] = useState(false);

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
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>الإعدادات</Text>
                    <Text style={styles.headerSubtitle}>تخصيص تجربتك</Text>
                </View>

                {/* Profile Card */}
                <TouchableOpacity activeOpacity={0.9}>
                    <View style={styles.profileCard}>
                        <View style={styles.profileAvatar}>
                            <LinearGradient
                                colors={[Colors.primary, Colors.primaryDark]}
                                style={styles.avatarGradient}
                            >
                                <Ionicons name="person" size={32} color="#fff" />
                            </LinearGradient>
                        </View>
                        <View style={styles.profileInfo}>
                            <Text style={styles.profileName}>محمد أحمد</Text>
                            <Text style={styles.profileEmail}>mohammed@example.com</Text>
                        </View>
                        <Ionicons name="chevron-back" size={24} color={Colors.textMuted} />
                    </View>
                </TouchableOpacity>

                {/* General Settings */}
                <SectionHeader title="عام" />

                <SettingItem
                    icon="language"
                    title="اللغة"
                    subtitle="لغة التطبيق"
                    value="العربية"
                    iconColor={Colors.secondary}
                />

                <SettingItem
                    icon="moon"
                    title="الوضع الداكن"
                    subtitle="مظهر التطبيق"
                    isSwitch
                    switchValue={isDarkMode}
                    onSwitchChange={toggleTheme}
                    iconColor="#8B5CF6"
                />

                <SettingItem
                    icon="notifications"
                    title="الإشعارات"
                    subtitle="تنبيهات وتذكيرات"
                    isSwitch
                    switchValue={notifications}
                    onSwitchChange={setNotifications}
                    iconColor={Colors.warning}
                />

                {/* Privacy & Security */}
                <SectionHeader title="الخصوصية والأمان" />

                <SettingItem
                    icon="finger-print"
                    title="بصمة الإصبع"
                    subtitle="تسجيل الدخول بالبصمة"
                    isSwitch
                    switchValue={biometrics}
                    onSwitchChange={setBiometrics}
                    iconColor={Colors.success}
                />

                <SettingItem
                    icon="lock-closed"
                    title="تغيير كلمة المرور"
                    iconColor={Colors.error}
                />

                <SettingItem
                    icon="shield-checkmark"
                    title="الخصوصية"
                    subtitle="إدارة بياناتك"
                    iconColor={Colors.primary}
                />

                {/* Support */}
                <SectionHeader title="الدعم" />

                <SettingItem
                    icon="help-circle"
                    title="مركز المساعدة"
                    iconColor={Colors.secondary}
                />

                <SettingItem
                    icon="chatbubble-ellipses"
                    title="تواصل معنا"
                    iconColor={Colors.success}
                />

                <SettingItem
                    icon="star"
                    title="قيّم التطبيق"
                    iconColor={Colors.warning}
                />

                {/* About */}
                <SectionHeader title="حول التطبيق" />

                <SettingItem
                    icon="information-circle"
                    title="عن سمارت تشخيص"
                    value="v1.0.0"
                    iconColor={Colors.primary}
                />

                <SettingItem
                    icon="document-text"
                    title="الشروط والأحكام"
                    iconColor={Colors.textMuted}
                />

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton}>
                    <View style={styles.logoutInner}>
                        <Ionicons name="log-out" size={22} color={Colors.error} />
                        <Text style={styles.logoutText}>تسجيل الخروج</Text>
                    </View>
                </TouchableOpacity>

                {/* Version Footer */}
                <Text style={styles.versionText}>سمارت تشخيص © 2024</Text>

            </ScrollView>
        </View>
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
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 120,
    },
    header: {
        marginBottom: 30,
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        color: Colors.textPrimary,
        textAlign: 'right',
        marginBottom: 6,
    },
    headerSubtitle: {
        fontSize: 16,
        color: Colors.textMuted,
        textAlign: 'right',
    },

    // Profile Card
    profileCard: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        padding: 18,
        borderRadius: 24,
        marginBottom: 30,
        backgroundColor: Colors.cardBackground,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        ...Shadows.cardShadow,
    },
    profileAvatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        overflow: 'hidden',
        ...Shadows.subtleShadow,
    },
    avatarGradient: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    profileInfo: {
        flex: 1,
        marginRight: 16,
    },
    profileName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.textPrimary,
        textAlign: 'right',
        marginBottom: 4,
    },
    profileEmail: {
        fontSize: 14,
        color: Colors.textMuted,
        textAlign: 'right',
    },

    // Section
    sectionHeader: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textMuted,
        textAlign: 'right',
        marginBottom: 12,
        marginTop: 8,
        marginRight: 4,
    },

    // Setting Item
    settingItem: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 18,
        marginBottom: 10,
        backgroundColor: Colors.cardBackground,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        ...Shadows.subtleShadow,
    },
    settingContent: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 42,
        height: 42,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textContainer: {
        marginRight: 14,
        flex: 1,
    },
    settingTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.textPrimary,
        textAlign: 'right',
    },
    settingSubtitle: {
        fontSize: 13,
        color: Colors.textMuted,
        textAlign: 'right',
        marginTop: 2,
    },
    valueContainer: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
    },
    valueText: {
        fontSize: 14,
        color: Colors.textMuted,
        marginLeft: 6,
    },

    // Logout
    logoutButton: {
        marginTop: 20,
        borderRadius: 18,
        overflow: 'hidden',
    },
    logoutInner: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        backgroundColor: Colors.errorLight + '30',
        borderWidth: 1,
        borderColor: Colors.error + '20',
        borderRadius: 18,
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.error,
        marginRight: 10,
    },

    // Footer
    versionText: {
        textAlign: 'center',
        color: Colors.textMuted,
        fontSize: 13,
        marginTop: 30,
    },
});

export default SettingsScreen;
