import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { fetchMaterialSlides } from '../services/api';
import { BWButton } from '../components/BWButton';
import { COLORS } from '../constants/theme';

export default function PdfViewerScreen() {
  const { file, title } = useLocalSearchParams<{ file?: string; title?: string }>();
  const { serverUrl } = useAuth();

  const [slides, setSlides] = useState<string[]>([]);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileName = file || 'pt0.pdf';
  const slideTitle = title || 'Presentation Slides';

  useEffect(() => {
    let isMounted = true;

    const loadSlides = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);
        const data = await fetchMaterialSlides(fileName);
        if (isMounted) {
          if (data && data.slides && data.slides.length > 0) {
            setSlides(data.slides);
            setCurrentSlideIndex(0);
          } else {
            setErrorMessage('No slide images found for this presentation.');
          }
        }
      } catch (err: any) {
        if (isMounted) {
          setErrorMessage(err.message || 'Could not load presentation slides.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSlides();

    return () => {
      isMounted = false;
    };
  }, [fileName]);

  const currentSlideRelative = slides[currentSlideIndex];
  const fullSlideUrl = currentSlideRelative
    ? `${serverUrl}${currentSlideRelative}`
    : null;

  const handlePrev = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (currentSlideIndex < slides.length - 1) {
      setCurrentSlideIndex((prev) => prev + 1);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.maroon} />
          <Text style={styles.backButtonText}>BACK</Text>
        </TouchableOpacity>

        <View style={styles.titleContainer}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {slideTitle}
          </Text>
          <Text style={styles.headerSubtitle}>{fileName}</Text>
        </View>

        <View style={styles.slideCounterBadge}>
          <Text style={styles.slideCounterText}>
            {slides.length > 0
              ? `${currentSlideIndex + 1}/${slides.length}`
              : 'SLIDES'}
          </Text>
        </View>
      </View>

      {/* Main Slide Viewer Content */}
      <View style={styles.viewerContainer}>
        {loading ? (
          <View style={styles.centeredContainer}>
            <ActivityIndicator size="large" color={COLORS.maroon} />
            <Text style={styles.loadingText}>LOADING SLIDES...</Text>
          </View>
        ) : errorMessage || !fullSlideUrl ? (
          <View style={styles.centeredContainer}>
            <Ionicons name="alert-circle-outline" size={42} color={COLORS.maroon} />
            <Text style={styles.errorTitle}>SLIDES UNAVAILABLE</Text>
            <Text style={styles.errorText}>
              {errorMessage || 'Slide images could not be loaded.'}
            </Text>
            <BWButton
              title="RETRY"
              onPress={() => {
                setLoading(true);
                setErrorMessage(null);
                fetchMaterialSlides(fileName)
                  .then((d) => {
                    setSlides(d.slides);
                    setCurrentSlideIndex(0);
                  })
                  .catch((e) => setErrorMessage(e.message))
                  .finally(() => setLoading(false));
              }}
            />
          </View>
        ) : (
          <View style={styles.slidePresentationBox}>
            {/* Slide Stage */}
            <View style={styles.slideStage}>
              <Image
                source={{ uri: fullSlideUrl }}
                style={styles.slideImage}
                resizeMode="contain"
              />
            </View>

            {/* Bottom Controls Bar */}
            <View style={styles.controlsBar}>
              <TouchableOpacity
                style={[
                  styles.navBtn,
                  currentSlideIndex === 0 && styles.navBtnDisabled,
                ]}
                onPress={handlePrev}
                disabled={currentSlideIndex === 0}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="chevron-back"
                  size={18}
                  color={currentSlideIndex === 0 ? COLORS.textMuted : COLORS.maroon}
                />
                <Text
                  style={[
                    styles.navBtnText,
                    currentSlideIndex === 0 && styles.navBtnTextDisabled,
                  ]}
                >
                  PREV
                </Text>
              </TouchableOpacity>

              <View style={styles.slideIndicator}>
                <Text style={styles.slideIndicatorText}>
                  SLIDE {currentSlideIndex + 1} OF {slides.length}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.navBtn,
                  currentSlideIndex === slides.length - 1 && styles.navBtnDisabled,
                ]}
                onPress={handleNext}
                disabled={currentSlideIndex === slides.length - 1}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.navBtnText,
                    currentSlideIndex === slides.length - 1 && styles.navBtnTextDisabled,
                  ]}
                >
                  NEXT
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={
                    currentSlideIndex === slides.length - 1
                      ? COLORS.textMuted
                      : COLORS.maroon
                  }
                />
              </TouchableOpacity>
            </View>

            {/* Slide Thumbnails Quick-Jump Strip */}
            <View style={styles.thumbnailStripWrapper}>
              <Text style={styles.thumbnailLabel}>QUICK JUMP TO SLIDE:</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.thumbnailScrollContent}
              >
                {slides.map((slidePath, index) => {
                  const thumbUrl = `${serverUrl}${slidePath}`;
                  const isCurrent = index === currentSlideIndex;
                  return (
                    <TouchableOpacity
                      key={slidePath}
                      style={[
                        styles.thumbCard,
                        isCurrent && styles.thumbCardActive,
                      ]}
                      onPress={() => setCurrentSlideIndex(index)}
                      activeOpacity={0.8}
                    >
                      <Image
                        source={{ uri: thumbUrl }}
                        style={styles.thumbImage}
                        resizeMode="cover"
                      />
                      <Text
                        style={[
                          styles.thumbText,
                          isCurrent && styles.thumbTextActive,
                        ]}
                      >
                        {index + 1}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    minWidth: 64,
  },
  backButtonText: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
    color: COLORS.maroon,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    fontFamily: 'monospace',
  },
  slideCounterBadge: {
    backgroundColor: COLORS.maroon,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  slideCounterText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: COLORS.white,
  },
  viewerContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  centeredContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
    backgroundColor: COLORS.white,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.textPrimary,
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1,
    color: COLORS.maroon,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 8,
  },
  slidePresentationBox: {
    flex: 1,
    justifyContent: 'space-between',
  },
  slideStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  slideImage: {
    width: '100%',
    height: '100%',
  },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    borderTopWidth: 1.5,
    borderTopColor: COLORS.border,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderColor: COLORS.maroon,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
    backgroundColor: COLORS.white,
  },
  navBtnDisabled: {
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
  },
  navBtnText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    color: COLORS.maroon,
  },
  navBtnTextDisabled: {
    color: COLORS.textMuted,
  },
  slideIndicator: {
    paddingHorizontal: 8,
  },
  slideIndicatorText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: COLORS.maroonDark,
  },
  thumbnailStripWrapper: {
    backgroundColor: COLORS.white,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  thumbnailLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.maroon,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  thumbnailScrollContent: {
    paddingHorizontal: 12,
    gap: 8,
  },
  thumbCard: {
    width: 68,
    height: 48,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceAlt,
  },
  thumbCardActive: {
    borderColor: COLORS.maroon,
    borderWidth: 2,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  thumbText: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '800',
    paddingHorizontal: 4,
    borderRadius: 2,
  },
  thumbTextActive: {
    backgroundColor: COLORS.maroon,
  },
});
