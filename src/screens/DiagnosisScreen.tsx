import React from 'react';
import { View, StyleSheet } from 'react-native';
import DiagnosisWizard from '../components/DiagnosisWizard';

/**
 * Diagnosis Screen - Multi-Step Wizard
 * 
 * Features VisionOS / Liquid Glass aesthetics:
 * - Animated mesh gradient background
 * - Frosted glass container
 * - Morphing forms with LayoutAnimation
 * - Liquid temperature slider
 * - Shimmering diagnose button
 */
const DiagnosisScreen = () => {
    return (
        <View style={styles.container}>
            <DiagnosisWizard />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});

export default DiagnosisScreen;
