import React, {useState, useRef} from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {PrimaryButton} from '../../components/PrimaryButton';
import {PlusIcon, UsersIcon, ChartIcon} from '../../components/icons/AppIcons';
import {colors} from '../../theme/colors';
import {spacing} from '../../theme/theme';

const {width} = Dimensions.get('window');

type Props = {
  onComplete: () => void;
};

const onboardingSlides = [
  {
    id: 1,
    title: 'Track Expenses',
    description: 'Easily log your daily expenses and categorize them for better tracking.',
    icon: PlusIcon,
    color: colors.chart1,
  },
  {
    id: 2,
    title: 'Split Bills',
    description: 'Split expenses with friends and settle up instantly.',
    icon: UsersIcon,
    color: colors.chart2,
  },
  {
    id: 3,
    title: 'Smart Insights',
    description: 'Get AI-powered insights to optimize your spending habits.',
    icon: ChartIcon,
    color: colors.chart3,
  },
];

export function OnboardingScreen({onComplete}: Props) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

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

  const slide = onboardingSlides[currentSlide];
  const IconComponent = slide.icon;

  return (
    <SafeAreaView style={[styles.safeArea, {backgroundColor: colors.background}]}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleSkip}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={e => {
            const index = Math.round(e.nativeEvent.contentOffset.x / width);
            setCurrentSlide(index);
          }}>
          {onboardingSlides.map(() => (
            <View key={slide.id} style={styles.slide}>
              <View style={[styles.iconContainer, {backgroundColor: slide.color}]}>
                <IconComponent size={64} color="#FFFFFF" />
              </View>
              <Text style={styles.title}>{slide.title}</Text>
              <Text style={styles.description}>{slide.description}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.dots}>
            {onboardingSlides.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  index === currentSlide && styles.activeDot,
                ]}
              />
            ))}
          </View>

          <PrimaryButton
            label={
              currentSlide === onboardingSlides.length - 1 ? 'Get Started' : 'Next'
            }
            onPress={handleNext}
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: spacing.xl,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textMuted,
  },
  slide: {
    width,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xxxl,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.xxxl,
  },
  footer: {
    marginTop: spacing.xl,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
    marginHorizontal: spacing.sm,
  },
  activeDot: {
    width: 24,
    backgroundColor: colors.primary,
  },
});
