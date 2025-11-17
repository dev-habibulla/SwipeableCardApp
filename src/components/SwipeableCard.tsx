import React from 'react';
import { View, Text, StyleSheet, Dimensions, Animated as RNAnimated } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { useSwipeableCard } from '../hooks/useSwipeableCard';

const CARD_WIDTH = Dimensions.get('window').width * 0.9;
const CARD_HEIGHT = 300;

interface SwipeableCardProps {
  title?: string;
  content?: string;
  onDismiss?: () => void;
}

const SwipeableCard: React.FC<SwipeableCardProps> = ({
  title = 'Swipeable Card',
  content = 'Swipe me left or right! Tap to bounce.',
  onDismiss,
}) => {
  const {
    animatedStyle,
    classicAnimatedStyle,
    panGesture,
  } = useSwipeableCard(onDismiss);

  return (
    <GestureDetector gesture={panGesture}>
      <RNAnimated.View
        style={[
          styles.card,
          classicAnimatedStyle,
        ]}
      >
        <Animated.View
          style={[
            styles.reanimatedContainer,
            animatedStyle,
          ]}
        >
          <View style={styles.cardContent}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.content}>{content}</Text>
            <View style={styles.hintContainer}>
              <Text style={styles.hint}>← Swipe left or right →</Text>
              <Text style={styles.hint}>Tap to bounce</Text>
              <Text style={styles.hint}>Double tap to zoom</Text>
            </View>
          </View>
        </Animated.View>
      </RNAnimated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  reanimatedContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  content: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  hintContainer: {
    marginTop: 'auto',
    alignItems: 'center',
  },
  hint: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    marginVertical: 4,
  },
});

export default SwipeableCard;

