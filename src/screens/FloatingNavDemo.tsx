import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FloatingBottomNavBarMoti from '../components/FloatingBottomNavBarMoti';

/**
 * Demo screen to showcase the Floating Bottom Navigation Bar
 * with VisionOS / Liquid Glass aesthetics
 */
const FloatingNavDemo: React.FC = () => {
    const [activeTab, setActiveTab] = useState('home');

    const getScreenTitle = () => {
        switch (activeTab) {
            case 'home':
                return 'الرئيسية';
            case 'payments':
                return 'المدفوعات';
            case 'shop':
                return 'المتجر';
            case 'more':
                return 'المزيد';
            default:
                return 'الرئيسية';
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Background Gradient */}
            <LinearGradient
                colors={['#F8FAFC', '#EEF2FF', '#F5F3FF']}
                style={StyleSheet.absoluteFill}
            />

            <SafeAreaView style={styles.safeArea}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>{getScreenTitle()}</Text>
                    <Text style={styles.subtitle}>
                        Floating Navigation Demo
                    </Text>
                </View>

                {/* Content Area */}
                <View style={styles.content}>
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Active Tab</Text>
                        <Text style={styles.cardValue}>{activeTab}</Text>
                    </View>

                    <Text style={styles.instructions}>
                        Tap on the navigation items below to see the liquid glass animation effect
                    </Text>
                </View>
            </SafeAreaView>

            {/* Floating Bottom Navigation Bar */}
            <FloatingBottomNavBarMoti
                activeTab={activeTab}
                onTabPress={setActiveTab}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    safeArea: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 16,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: '#1F2937',
        textAlign: 'right',
    },
    subtitle: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 4,
        textAlign: 'right',
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 32,
        alignItems: 'center',
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 24,
        width: '100%',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 4,
        marginBottom: 24,
    },
    cardTitle: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 8,
    },
    cardValue: {
        fontSize: 28,
        fontWeight: '700',
        color: '#5B3E96',
        textTransform: 'capitalize',
    },
    instructions: {
        fontSize: 14,
        color: '#9CA3AF',
        textAlign: 'center',
        paddingHorizontal: 32,
        lineHeight: 22,
    },
});

export default FloatingNavDemo;
