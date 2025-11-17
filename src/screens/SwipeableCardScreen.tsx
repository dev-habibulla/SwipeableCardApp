import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import SwipeableCard from '../components/SwipeableCard';

const SCREEN_WIDTH = Dimensions.get('window').width;

const SwipeableCardScreen: React.FC = () => {
  const [cardKey, setCardKey] = useState(0);
  const [dismissCount, setDismissCount] = useState(0);

  const handleCardDismiss = () => {
    setDismissCount((prev) => prev + 1);
    setTimeout(() => {
      setCardKey((prev) => prev + 1);
    }, 500);
  };

  const handleReset = () => {
    setCardKey((prev) => prev + 1);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Swipeable Card App</Text>
        <Text style={styles.subtitle}>
          Interactive Animations & Gestures
        </Text>
      </View>

      <View style={styles.cardContainer}>
        <SwipeableCard
          key={cardKey}
          title="Swipe Me!"
          content="Drag left or right to see the animations. The card will rotate, fade, and move with your finger. Swipe far enough to dismiss!"
          onDismiss={handleCardDismiss}
        />
      </View>

      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          Cards Dismissed: {dismissCount}
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.resetButton}
          onPress={handleReset}
          activeOpacity={0.8}
        >
          <Text style={styles.resetButtonText}>Reset Card</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>Features:</Text>
        <Text style={styles.infoText}>• Pan gesture with finger following</Text>
        <Text style={styles.infoText}>• Rotation based on drag amount</Text>
        <Text style={styles.infoText}>• Opacity fade during drag</Text>
        <Text style={styles.infoText}>• Spring back on short swipe</Text>
        <Text style={styles.infoText}>• Dismiss animation on long swipe</Text>
        <Text style={styles.infoText}>• Tap to bounce effect</Text>
        <Text style={styles.infoText}>• Double-tap to zoom the card</Text>
        <Text style={styles.infoText}>• Velocity-aware rotation & decay</Text>
        <Text style={styles.infoText}>• Overscroll resistance for smoother edges</Text>
        <Text style={styles.infoText}>• Animated shadow intensity tied to drag</Text>
        <Text style={styles.infoText}>• Uses Reanimated v2 + Animated API</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  statsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  resetButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  resetButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    padding: 20,
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#666',
    marginVertical: 2,
    lineHeight: 20,
  },
});

export default SwipeableCardScreen;

