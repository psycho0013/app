// Shared hook for easy theme access across all screens
import { useTheme } from '../contexts/ThemeContext';
import { getThemeColors, getThemeGradients, Colors, DarkColors, Gradients, DarkGradients } from '../constants/theme';

export const useAppTheme = () => {
    const { isDarkMode, themeMode, setThemeMode, toggleTheme } = useTheme();

    const colors = isDarkMode ? DarkColors : Colors;
    const gradients = isDarkMode ? DarkGradients : Gradients;

    return {
        isDarkMode,
        themeMode,
        setThemeMode,
        toggleTheme,
        colors,
        gradients,
    };
};

export default useAppTheme;
