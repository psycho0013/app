import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, Animated, I18nManager } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useFonts, Nunito_700Bold, Nunito_400Regular } from '@expo-google-fonts/nunito';
import { LinearGradient } from 'expo-linear-gradient';

import HomeScreen from './src/screens/HomeScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import DiagnosisScreen from './src/screens/DiagnosisScreen';
import AwarenessScreen from './src/screens/AwarenessScreen';
import CustomTabBar from './src/components/CustomTabBar';
import { GuideScreen } from './src/screens/PlaceholderScreens';
import LabScreen from './src/screens/LabScreen';
import { Colors } from './src/constants/theme';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { useAppTheme } from './src/hooks/useAppTheme';
import OnboardingScreen, { checkOnboardingStatus } from './src/screens/OnboardingScreen';
import { DefaultTheme } from '@react-navigation/native';

const Tab = createBottomTabNavigator();

if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

// Light Medical Splash Screen
const SimpleSplashScreen = ({ onFinish }: { onFinish: () => void }) => {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setTimeout(onFinish, 1200);
    });
  }, []);

  return (
    <View style={splashStyles.container}>
      <LinearGradient
        colors={['#F0FDFA', '#F8FAFC', '#EFF6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[splashStyles.textContainer, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <View style={splashStyles.textCard}>
          <View style={splashStyles.logoCircle}>
            <LinearGradient
              colors={[Colors.primary, Colors.primaryDark]}
              style={StyleSheet.absoluteFill}
            />
            <Text style={splashStyles.logoIcon}>🏥</Text>
          </View>
          <Text style={splashStyles.title}>سمارت تشخيص</Text>
          <Text style={splashStyles.subtitle}>التشخيص الذكي</Text>
        </View>
      </Animated.View>
    </View>
  );
};

const splashStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
  },
  textCard: {
    paddingVertical: 40,
    paddingHorizontal: 48,
    borderRadius: 32,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    alignItems: 'center',
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 8,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    // Shadow for logo
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  logoIcon: {
    fontSize: 36,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textMuted,
    textAlign: 'center',
  },
});

export default function App() {
  const [splashFinished, setSplashFinished] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState<boolean | null>(null);

  // Load Expo Fonts
  const [fontsLoaded] = useFonts({
    Nunito_700Bold,
    Nunito_400Regular,
  });

  // Check onboarding status on mount
  useEffect(() => {
    const checkOnboarding = async () => {
      const hasSeenOnboarding = await checkOnboardingStatus();
      setOnboardingComplete(hasSeenOnboarding);
    };
    checkOnboarding();
  }, []);

  if (!fontsLoaded || onboardingComplete === null) {
    return null;
  }

  if (!splashFinished) {
    return <SimpleSplashScreen onFinish={() => setSplashFinished(true)} />;
  }

  // Show onboarding if user hasn't seen it
  if (!onboardingComplete) {
    return <OnboardingScreen onComplete={() => setOnboardingComplete(true)} />;
  }

  return (
    <ThemeProvider>
      <ThemedNavigator />
    </ThemeProvider>
  );
}

// Themed Navigator Component - uses theme context
const ThemedNavigator = () => {
  const { isDarkMode, colors } = useAppTheme();

  // Navigation theme based on dark mode
  const navigationTheme = {
    ...DefaultTheme,
    dark: isDarkMode,
    colors: {
      ...DefaultTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.cardBackground,
      text: colors.textPrimary,
      border: colors.divider,
      notification: colors.primary,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Tab.Navigator
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: 'none' },
        }}
      >
        <Tab.Screen name="الرئيسية" component={HomeScreen} />
        <Tab.Screen name="التشخيص" component={DiagnosisScreen} />
        <Tab.Screen name="المختبر" component={LabScreen} />
        <Tab.Screen name="التوعية" component={AwarenessScreen} />
        <Tab.Screen name="الدليل" component={GuideScreen} />
        <Tab.Screen name="الإعدادات" component={SettingsScreen} />
      </Tab.Navigator>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
    </NavigationContainer>
  );
}
