import React, { useEffect, useMemo } from 'react';
import { Dimensions } from 'react-native';
import { Canvas, Group, Text, Blur, ColorMatrix, Paint, SkFont, vec } from '@shopify/react-native-skia';
import { useSharedValue, withSpring, useDerivedValue, withSequence, withTiming, runOnJS, Easing } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');
const TEXT = "SmartTashkhees";

interface SplashScreenProps {
    onFinish: () => void;
    font: SkFont | null;
}

const SplashScreen = ({ onFinish, font }: SplashScreenProps) => {
    const progress = useSharedValue(0);
    const shineProgress = useSharedValue(-1);

    useEffect(() => {
        progress.value = withSequence(
            withTiming(0, { duration: 300 }), // initial pause
            withSpring(1, { damping: 12, stiffness: 90, mass: 1 }, (finished) => {
                if (finished) {
                    // Trigger shine
                    shineProgress.value = withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }, (finishedShine) => {
                        if (finishedShine && onFinish) {
                            runOnJS(onFinish)();
                        }
                    });
                }
            })
        );
    }, []);

    // Liquid / Gooey Effect Layer
    // High alpha contrast
    const layer = useMemo(() => (
        <Paint>
            <Blur blur={8} />
            <ColorMatrix
                matrix={[
                    1, 0, 0, 0, 0,
                    0, 1, 0, 0, 0,
                    0, 0, 1, 0, 0,
                    0, 0, 0, 25, -10,
                ]}
            />
        </Paint>
    ), []);

    if (!font) {
        return null;
    }

    const textWidth = font.getTextWidth(TEXT);
    const startX = (width - textWidth) / 2;
    const centerY = height / 2;

    // Create character data
    // We want them to start scattered and merge.
    const characters = useMemo(() => {
        let currentX = startX;
        return TEXT.split('').map((char, i) => {
            const charWidth = font.getTextWidth(char);
            const targetX = currentX;
            currentX += charWidth;

            // Random start offsets
            const angle = Math.random() * Math.PI * 2;
            const dist = 150 + Math.random() * 200;
            const offsetX = Math.cos(angle) * dist;
            const offsetY = Math.sin(angle) * dist;

            return { char, targetX, targetY: centerY, offsetX, offsetY };
        });
    }, [font, startX, centerY]);

    return (
        <Canvas style={{ flex: 1, backgroundColor: '#05070A' }}>
            <Group layer={layer}>
                {characters.map((data, index) => (
                    <AnimatedChar
                        key={index}
                        data={data}
                        font={font}
                        progress={progress}
                    />
                ))}
            </Group>
            {/* Shine effect overlay (visual only, non-liquid) */}
            {/* Could be added here if needed, but liquid effect usually handles the main visual interest */}
        </Canvas>
    );
};

const AnimatedChar = ({ data, font, progress }: { data: any, font: SkFont, progress: any }) => {
    const x = useDerivedValue(() => {
        return data.targetX + data.offsetX * (1 - progress.value);
    });
    const y = useDerivedValue(() => {
        return data.targetY + data.offsetY * (1 - progress.value);
    });

    // Opacity helps the fade in match the liquid merge
    // But skia text color is solid. Liquid effect comes from alpha threshold.
    // We keep alpha high. 

    return (
        <Text
            text={data.char}
            x={x}
            y={y}
            font={font}
            color="#00d2ff"
        />
    );
};

export default SplashScreen;
