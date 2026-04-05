import React, { useCallback, useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, Text } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { WalletIcon } from '../components/icons/AppIcons';
import { spacing } from '../theme/theme';

type Props = {
    onFinish: () => void;
};

export function SplashScreen({ onFinish }: Props) {
    const { theme } = useTheme();
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.8)).current;

    // Animation values for the three dots
    const dot1Opacity = useRef(new Animated.Value(0.3)).current;
    const dot2Opacity = useRef(new Animated.Value(0.3)).current;
    const dot3Opacity = useRef(new Animated.Value(0.3)).current;
    const dot1Scale = useRef(new Animated.Value(1)).current;
    const dot2Scale = useRef(new Animated.Value(1)).current;
    const dot3Scale = useRef(new Animated.Value(1)).current;

    const startDotAnimation = useCallback(() => {
        const animateDot = (opacity: Animated.Value, scale: Animated.Value, _delay: number) => {
            Animated.loop(
                Animated.sequence([
                    Animated.parallel([
                        Animated.timing(opacity, {
                            toValue: 1,
                            duration: 400,
                            useNativeDriver: true,
                        }),
                        Animated.timing(scale, {
                            toValue: 1.2,
                            duration: 400,
                            useNativeDriver: true,
                        }),
                    ]),
                    Animated.parallel([
                        Animated.timing(opacity, {
                            toValue: 0.3,
                            duration: 400,
                            useNativeDriver: true,
                        }),
                        Animated.timing(scale, {
                            toValue: 1,
                            duration: 400,
                            useNativeDriver: true,
                        }),
                    ]),
                ])
            ).start();
        };

        animateDot(dot1Opacity, dot1Scale, 0);
        setTimeout(() => animateDot(dot2Opacity, dot2Scale, 0), 200);
        setTimeout(() => animateDot(dot3Opacity, dot3Scale, 0), 400);
    }, [dot1Opacity, dot1Scale, dot2Opacity, dot2Scale, dot3Opacity, dot3Scale]);

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
        ]).start();

        startDotAnimation();

        // Minimum branding time; RootNavigator waits for auth + onboarding flag before leaving splash
        const timer = setTimeout(onFinish, 2600);
        return () => clearTimeout(timer);
    }, [fadeAnim, scaleAnim, onFinish, startDotAnimation]);

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.primary }]}>
            <Animated.View
                style={[
                    styles.content,
                    {
                        opacity: fadeAnim,
                        transform: [{ scale: scaleAnim }],
                    },
                ]}>
                <View style={[styles.logo, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]}>
                    <View style={styles.logoInner}>
                        <WalletIcon color={theme.colors.primary} size={34} />
                    </View>
                </View>
                <Text style={[styles.appName, { color: '#FFFFFF' }]}>ExpenseTracker</Text>
                <Text style={[styles.tagline, { color: 'rgba(255, 255, 255, 0.72)' }]}>Smart Money Management</Text>
                <View style={styles.loaderRow}>
                    <Animated.View
                        style={[
                            styles.loaderDot,
                            { opacity: dot1Opacity, transform: [{ scale: dot1Scale }] }
                        ]}
                    />
                    <Animated.View
                        style={[
                            styles.loaderDot,
                            { opacity: dot2Opacity, transform: [{ scale: dot2Scale }] }
                        ]}
                    />
                    <Animated.View
                        style={[
                            styles.loaderDot,
                            { opacity: dot3Opacity, transform: [{ scale: dot3Scale }] }
                        ]}
                    />
                </View>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
    },
    logo: {
        width: 96,
        height: 96,
        borderRadius: 48,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    logoInner: {
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 32,
        height: 64,
        justifyContent: 'center',
        width: 64,
    },
    appName: {
        fontSize: 24,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: spacing.sm,
    },
    tagline: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
    },
    loaderRow: {
        flexDirection: 'row',
        gap: 6,
        marginTop: spacing.xl,
    },
    loaderDot: {
        backgroundColor: 'rgba(255,255,255,0.6)',
        borderRadius: 4,
        height: 8,
        width: 8,
    },
});
