import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Gradients, Colors, Shadows } from '../constants/theme';

const Placeholder = ({ name, icon }: { name: string; icon: string }) => (
    <View style={styles.container}>
        <LinearGradient
            colors={Gradients.backgroundMedical}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
        />
        <View style={styles.card}>
            <View style={styles.iconCircle}>
                <Ionicons name={icon as any} size={32} color={Colors.primary} />
            </View>
            <Text style={styles.text}>{name}</Text>
            <Text style={styles.subtext}>قريباً</Text>
        </View>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        alignItems: 'center',
        justifyContent: 'center'
    },
    card: {
        paddingVertical: 32,
        paddingHorizontal: 40,
        borderRadius: 24,
        backgroundColor: Colors.cardBackground,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        minWidth: 220,
        alignItems: 'center',
        ...Shadows.cardShadow,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: Colors.primary + '15',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    text: {
        color: Colors.textPrimary,
        fontSize: 20,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 8,
    },
    subtext: {
        color: Colors.textMuted,
        fontSize: 14,
    }
});

export const GuideScreen = () => <Placeholder name="الدليل الطبي" icon="book" />;
