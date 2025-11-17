import { useRef, useEffect } from 'react';
import { Animated, Dimensions } from 'react-native';
import { useSharedValue, useAnimatedStyle, withSpring, withTiming, withDecay, interpolate, runOnJS } from 'react-native-reanimated';
import { Gesture } from 'react-native-gesture-handler';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;
const ROTATION_LIMIT = 15;
const VELOCITY_ROTATION_LIMIT = 10;
const MAX_VELOCITY = 2000;
const ZOOM_SCALE = 1.15;
const BASE_SHADOW_INTENSITY = 0.35;

interface UseSwipeableCardReturn {
  translateX: Animated.Value;
  opacity: Animated.Value;
  scale: Animated.Value;
  reanimatedTranslateX: ReturnType<typeof useSharedValue<number>>;
  reanimatedOpacity: ReturnType<typeof useSharedValue<number>>;
  reanimatedRotation: ReturnType<typeof useSharedValue<number>>;
  reanimatedScale: ReturnType<typeof useSharedValue<number>>;
  tapScale: ReturnType<typeof useSharedValue<number>>;
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  classicAnimatedStyle: {
    opacity: Animated.AnimatedInterpolation<number>;
    transform: Array<{
      scale: Animated.AnimatedInterpolation<number>;
    }>;
  };
  panGesture: ReturnType<typeof Gesture.Simultaneous>;
  resetCard: () => void;
}

export const useSwipeableCard = (
  onDismiss?: () => void
): UseSwipeableCardReturn => {
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;
  const reanimatedTranslateX = useSharedValue(0);
  const reanimatedOpacity = useSharedValue(1);
  const reanimatedRotation = useSharedValue(0);
  const reanimatedScale = useSharedValue(1);
  const tapScale = useSharedValue(1);
  const doubleTapScale = useSharedValue(1);
  const zoomed = useSharedValue(0);
  const shadowIntensity = useSharedValue(BASE_SHADOW_INTENSITY);

  const handleDismiss = () => {
    if (onDismiss) {
      onDismiss();
    }
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      'worklet';
      const limitedTranslation = getResistedPosition(event.translationX);
      reanimatedTranslateX.value = limitedTranslation;

      const rotationValue = interpolate(
        limitedTranslation,
        [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
        [-ROTATION_LIMIT, 0, ROTATION_LIMIT]
      );
      const velocityRotation = interpolate(
        event.velocityX,
        [-MAX_VELOCITY, 0, MAX_VELOCITY],
        [-VELOCITY_ROTATION_LIMIT, 0, VELOCITY_ROTATION_LIMIT],
        'clamp'
      );
      reanimatedRotation.value = rotationValue + velocityRotation;

      const opacityValue = interpolate(
        Math.abs(limitedTranslation),
        [0, SCREEN_WIDTH * 0.5],
        [1, 0.3],
        'clamp'
      );
      reanimatedOpacity.value = opacityValue;

      const scaleValue = interpolate(
        Math.abs(limitedTranslation),
        [0, SCREEN_WIDTH * 0.3],
        [1, 0.95],
        'clamp'
      );
      reanimatedScale.value = scaleValue;

      const intensityValue = interpolate(
        Math.abs(limitedTranslation),
        [0, SCREEN_WIDTH * 0.6],
        [BASE_SHADOW_INTENSITY, 0.85],
        'clamp'
      );
      shadowIntensity.value = intensityValue;
    })
    .onEnd((event) => {
      'worklet';
      const shouldDismiss = Math.abs(event.translationX) > SWIPE_THRESHOLD;

      if (shouldDismiss) {
        const direction = event.translationX > 0 ? 1 : -1;
        reanimatedTranslateX.value = withDecay({
          velocity: event.velocityX,
          clamp: [direction * SCREEN_WIDTH * 1.5, direction * SCREEN_WIDTH * 1.5],
        });

        reanimatedOpacity.value = withTiming(0, { duration: 300 });
        reanimatedRotation.value = withTiming(direction * ROTATION_LIMIT * 1.5, { duration: 300 });
        shadowIntensity.value = withTiming(0.1, { duration: 250 });

        const velocity = event.velocityX;
        runOnJS((vel: number) => {
          Animated.parallel([
            Animated.timing(opacity, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.decay(translateX, {
              velocity: vel / 1000,
              deceleration: 0.997,
              useNativeDriver: true,
            }),
          ]).start(() => {
            if (onDismiss) {
              handleDismiss();
            }
          });
        })(velocity);
      } else {
        reanimatedTranslateX.value = withSpring(0, {
          damping: 15,
          stiffness: 150,
        });
        reanimatedOpacity.value = withSpring(1, {
          damping: 15,
          stiffness: 150,
        });
        reanimatedRotation.value = withSpring(0, {
          damping: 15,
          stiffness: 150,
        });
        reanimatedScale.value = withSpring(1, {
          damping: 15,
          stiffness: 150,
        });
        shadowIntensity.value = withSpring(BASE_SHADOW_INTENSITY, {
          damping: 15,
          stiffness: 150,
        });
      }
    });

  const tapGesture = Gesture.Tap()
    .numberOfTaps(1)
    .maxDuration(220)
    .onEnd(() => {
      'worklet';
      tapScale.value = withSpring(0.95, {
        damping: 10,
        stiffness: 300,
      }, () => {
        tapScale.value = withSpring(1, {
          damping: 10,
          stiffness: 300,
        });
      });
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .maxDuration(250)
    .onEnd(() => {
      'worklet';
      const nextValue = zoomed.value ? 0 : 1;
      zoomed.value = nextValue;
      doubleTapScale.value = withSpring(
        nextValue ? ZOOM_SCALE : 1,
        {
          damping: 12,
          stiffness: 220,
        }
      );
    });

  const tapGestures = Gesture.Exclusive(doubleTapGesture, tapGesture);
  const composedGesture = Gesture.Simultaneous(panGesture, tapGestures);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: reanimatedTranslateX.value },
        {
          rotate: `${reanimatedRotation.value}deg`,
        },
        { scale: reanimatedScale.value * tapScale.value * doubleTapScale.value },
      ],
      opacity: reanimatedOpacity.value,
      shadowOpacity: shadowIntensity.value,
      shadowRadius: shadowIntensity.value * 20,
      shadowOffset: {
        width: 0,
        height: shadowIntensity.value * 20,
      },
      elevation: 6 + shadowIntensity.value * 10,
    };
  });

  const classicAnimatedStyle = {
    opacity: opacity,
    transform: [
      {
        scale: scale,
      },
    ],
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const resetCard = () => {
    reanimatedTranslateX.value = withSpring(0, {
      damping: 15,
      stiffness: 150,
    });
    reanimatedOpacity.value = withSpring(1, {
      damping: 15,
      stiffness: 150,
    });
    reanimatedRotation.value = withSpring(0, {
      damping: 15,
      stiffness: 150,
    });
    reanimatedScale.value = withSpring(1, {
      damping: 15,
      stiffness: 150,
    });
    tapScale.value = withSpring(1, {
      damping: 15,
      stiffness: 150,
    });
    doubleTapScale.value = withSpring(1, {
      damping: 15,
      stiffness: 150,
    });
    zoomed.value = 0;
    shadowIntensity.value = withSpring(BASE_SHADOW_INTENSITY, {
      damping: 15,
      stiffness: 150,
    });

    Animated.parallel([
      Animated.spring(translateX, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return {
    translateX,
    opacity,
    scale,
    reanimatedTranslateX,
    reanimatedOpacity,
    reanimatedRotation,
    reanimatedScale,
    tapScale,
    animatedStyle,
    classicAnimatedStyle,
    panGesture: composedGesture,
    resetCard,
  };
};

const getResistedPosition = (value: number) => {
  const resistance = 1 + Math.abs(value) / (SCREEN_WIDTH * 0.8);
  return value / resistance;
};

