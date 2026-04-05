import React, { useState, useRef } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    StatusBar,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ChevronRightIcon, ChartIcon, TrendingUpIcon, WalletIcon } from '../../components/icons/AppIcons';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/theme';

const { width } = Dimensions.get('window');

type Props = {
    onComplete: () => void;
};

export function OnboardingScreen({ onComplete }: Props) {
    const { theme } = useTheme();
    const [currentSlide, setCurrentSlide] = useState(0);
    const scrollRef = useRef<ScrollView>(null);

    const onboardingSlides = [
        {
            id: 1,
            title: 'Track Expenses',
            description: 'Easily log your daily spending and keep your finances organized in one place.',
            icon: WalletIcon,
            color: theme.colors.chart1,
        },
        {
            id: 2,
            title: 'Monthly budgets',
            description: 'Set a spending cap, watch the progress bar, and catch overspend before it snowballs.',
            icon: TrendingUpIcon,
            color: theme.colors.chart2,
        },
        {
            id: 3,
            title: 'Smart Insights',
            description: 'Get AI-powered insights to understand your spending habits and save more.',
            icon: ChartIcon,
            color: theme.colors.chart3,
        },
    ];

    const handleNext = () => {
        if (currentSlide < onboardingSlides.length - 1) {
            const nextSlide = currentSlide + 1;
            setCurrentSlide(nextSlide);
            scrollRef.current?.scrollTo({
                x: nextSlide * width,
                animated: true,
            });
        } else {
            onComplete();
        }
    };

    const handleSkip = () => {
        onComplete();
    };

    const handleDotPress = (index: number) => {
        setCurrentSlide(index);
        scrollRef.current?.scrollTo({
            x: index * width,
            animated: true,
        });
    };

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
            <StatusBar barStyle={theme.mode === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.colors.background} />

            <View style={styles.container}>
                <View style={[styles.header, { paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 16) : 16 }]}>
                    <TouchableOpacity onPress={handleSkip}>
                        <Text style={[styles.skipText, { color: theme.colors.primary }]}>Skip</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView
                    ref={scrollRef}
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    scrollEventThrottle={16}
                    onMomentumScrollEnd={e => {
                        const index = Math.round(e.nativeEvent.contentOffset.x / width);
                        setCurrentSlide(index);
                    }}>
                    {onboardingSlides.map((slide) => (
                        <View key={slide.id} style={{ width }}>
                            <View style={styles.slideContent}>
                                <View style={[styles.iconContainer, { backgroundColor: slide.color }]}>
                                    <View style={styles.iconInner}>
                                        <slide.icon size={64} color="#FFFFFF" />
                                    </View>
                                </View>

                                <Text style={[styles.title, { color: theme.colors.text }]}>{slide.title}</Text>

                                <Text style={[styles.description, { color: theme.colors.textMuted }]}>
                                    {slide.description}
                                </Text>
                            </View>
                        </View>
                    ))}
                </ScrollView>

                <View
                  style={[
                    styles.footer,
                    {
                      backgroundColor: theme.colors.background,
                      borderTopColor: theme.colors.border,
                    },
                  ]}>
                    <View style={styles.dotsContainer}>
                        {onboardingSlides.map((_, index) => (
                            <TouchableOpacity
                                key={index}
                                onPress={() => handleDotPress(index)}
                                activeOpacity={0.7}>
                                <View
                                    style={[
                                        styles.dot,
                                        { backgroundColor: theme.colors.border },
                                        index === currentSlide && {
                                            backgroundColor: theme.colors.primary,
                                            width: 28,
                                        },
                                    ]}
                                />
                            </TouchableOpacity>
                        ))}
                    </View>


                    <PrimaryButton
                        label={currentSlide === onboardingSlides.length - 1 ? 'Get Started' : 'Next'}
                        onPress={handleNext}
                        icon={currentSlide === onboardingSlides.length - 1 ? undefined : <ChevronRightIcon color="#FFFFFF" size={18} />}
                    />
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 160,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.lg,
    },
    skipButton: {
        borderWidth: 1,
        borderRadius: radius.lg,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        backgroundColor: 'rgba(0, 0, 0, 0.05)',
    },
    skipText: {
        fontSize: 16,
        fontWeight: '700',
    },
    slideContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.xxl,
    },
    iconContainer: {
        width: 160,
        height: 160,
        borderRadius: 80,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.xxxl,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
    },
    iconInner: {
        width: 112,
        height: 112,
        borderRadius: 56,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.18)',
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        marginBottom: spacing.lg,
        textAlign: 'center',
    },
    description: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: spacing.xxl,
        maxWidth: width - spacing.lg * 2,
    },
    footer: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.lg,
        paddingBottom: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 20) + 20 : 24,
        gap: spacing.lg,
        borderTopWidth: 1,
        zIndex: 1,
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: spacing.md,
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    progressText: {
        alignItems: 'center',
    },
    slideCounter: {
        fontSize: 13,
        fontWeight: '600',
    },
});
