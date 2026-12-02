import React, { useContext, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Dimensions,
  Linking,
  Platform,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  View
} from 'react-native'
import { MaterialIcons, Ionicons } from '@expo/vector-icons'
import { useLocation } from '../../ui/hooks'
import { LocationContext } from '../../context/Location'
import { FlashMessage } from '../../ui/FlashMessage/FlashMessage'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import { theme } from '../../utils/themeColors'
import styles from './styles'
import TextDefault from '../../components/Text/TextDefault/TextDefault'
import analytics from '../../utils/analytics'
import Spinner from '../../components/Spinner/Spinner'
import { useTranslation } from 'react-i18next'
import OsmMapView from '../../components/OsmMapView/OsmMapView'
import { scale } from '../../utils/scaling'

const { width: SCREEN_WIDTH } = Dimensions.get('window')

const ONBOARDING_HIGHLIGHTS = [
  {
    icon: 'storefront',
    color: '#F72C5B',
    title: 'Live Nearby Kitchens & Stores',
    subtitle: 'Real OpenStreetMap discovery with fresh curated menus & ₹ pricing'
  },
  {
    icon: 'delivery-dining',
    color: '#10B981',
    title: 'Live GPS Tracking & Rider Chat',
    subtitle: 'Follow your delivery partner step-by-step on an interactive map'
  },
  {
    icon: 'account-balance-wallet',
    color: '#6366F1',
    title: 'Instant Free UPI & Card Checkout',
    subtitle: 'Pay seamlessly via GPay, PhonePe, Paytm, Card, or Cash'
  }
]

const QUICK_CITIES = [
  { name: 'New Delhi', address: 'Connaught Place, New Delhi', latitude: 28.6315, longitude: 77.2167 },
  { name: 'Mumbai', address: 'Bandra West, Mumbai', latitude: 19.0596, longitude: 72.8295 },
  { name: 'Bengaluru', address: 'Indiranagar, Bengaluru', latitude: 12.9784, longitude: 77.6408 },
  { name: 'Hyderabad', address: 'Banjara Hills, Hyderabad', latitude: 17.4156, longitude: 78.4347 }
]

export default function CurrentLocation() {
  const Analytics = analytics()
  const { t } = useTranslation()
  const [loading, setLoading] = useState(false)
  const [slideIndex, setSlideIndex] = useState(0)
  const inset = useSafeAreaInsets()
  const navigation = useNavigation()
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]
  const { setLocation } = useContext(LocationContext)
  const { getCurrentLocation, getLocationPermission } = useLocation()
  const slideAnim = useRef(new Animated.Value(36)).current
  const fadeAnim = useRef(new Animated.Value(0)).current
  const carouselRef = useRef(null)

  useEffect(() => {
    async function Track() {
      await Analytics.track(Analytics.events.NAVIGATE_TO_CURRENTLOCATION)
    }
    Track()
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 8, tension: 55, useNativeDriver: true })
    ]).start()
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => {
        const next = (prev + 1) % ONBOARDING_HIGHLIGHTS.length
        carouselRef.current?.scrollTo({
          x: next * (SCREEN_WIDTH - scale(40)),
          animated: true
        })
        return next
      })
    }, 3600)
    return () => clearInterval(timer)
  }, [])

  useFocusEffect(() => {
    if (Platform.OS === 'android') {
      StatusBar.setBackgroundColor(currentTheme.themeBackground)
    }
    StatusBar.setBarStyle(themeContext.ThemeValue === 'Dark' ? 'light-content' : 'dark-content')
  })

  const initialRegion = {
    latitude: 28.6139,
    longitude: 77.209,
    latitudeDelta: 0.06,
    longitudeDelta: 0.06
  }

  const previewMarkers = [
    { latitude: 28.6139, longitude: 77.209, color: '#F72C5B', emoji: '📍', label: 'You' },
    { latitude: 28.628, longitude: 77.219, color: '#F59E0B', emoji: '🍕', label: 'Hot Kitchen' },
    { latitude: 28.606, longitude: 77.199, color: '#10B981', emoji: '🛒', label: 'Fresh Mart' }
  ]

  const setCurrentLocation = async () => {
    setLoading(true)
    const { status, canAskAgain } = await getLocationPermission()
    if (status !== 'granted' && !canAskAgain) {
      FlashMessage({
        message: t('locationPermissionMessage'),
        onPress: async () => {
          await Linking.openSettings()
        }
      })
      setLoading(false)
      return
    }
    const { error, coords, message } = await getCurrentLocation()
    if (error) {
      FlashMessage({ message })
      setLoading(false)
      return
    }
    setLoading(false)
    navigation.navigate('AddNewAddress', {
      latitude: coords.latitude,
      longitude: coords.longitude
    })
  }

  const handleQuickCity = (city) => {
    setLocation({
      label: city.name,
      latitude: city.latitude,
      longitude: city.longitude,
      deliveryAddress: city.address,
      details: city.name
    })
    FlashMessage({ message: `Exploring live places in ${city.name}` })
  }

  return (
    <View
      style={[
        styles().flex,
        {
          backgroundColor: currentTheme.themeBackground,
          paddingTop: inset.top,
          paddingBottom: inset.bottom
        }
      ]}
    >
      <View style={[styles().mapView, { height: '46%', position: 'relative' }]}>
        <OsmMapView
          style={styles().flex}
          darkMode={themeContext.ThemeValue === 'Dark'}
          initialRegion={initialRegion}
          markers={previewMarkers}
        />
        <View
          style={{
            position: 'absolute',
            top: scale(14),
            left: scale(16),
            right: scale(16),
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: 'rgba(17, 24, 39, 0.86)',
              paddingHorizontal: scale(12),
              paddingVertical: scale(7),
              borderRadius: scale(20),
              gap: scale(6)
            }}
          >
            <Ionicons name='flash' size={scale(14)} color='#F72C5B' />
            <TextDefault small bolder textColor='#FFFFFF'>
              Folk Live
            </TextDefault>
          </View>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => handleQuickCity(QUICK_CITIES[0])}
            style={{
              backgroundColor: 'rgba(255,255,255,0.94)',
              paddingHorizontal: scale(12),
              paddingVertical: scale(7),
              borderRadius: scale(20)
            }}
          >
            <TextDefault small bolder textColor='#111827'>
              Skip to Home →
            </TextDefault>
          </TouchableOpacity>
        </View>
      </View>

      <Animated.View
        style={[
          styles(currentTheme).subContainerImage,
          {
            paddingHorizontal: scale(20),
            paddingTop: scale(18),
            paddingBottom: scale(14),
            justifyContent: 'space-between',
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <View style={{ width: '100%' }}>
          <View
            style={{
              width: scale(40),
              height: scale(4),
              borderRadius: 2,
              backgroundColor: currentTheme.borderColor || '#E5E7EB',
              alignSelf: 'center',
              marginBottom: scale(12)
            }}
          />
          <TextDefault textColor={currentTheme.fontMainColor} center bolder H2>
            {t('welcomeScreen') || 'Cravings Delivered Fast'}
          </TextDefault>
          <TextDefault
            textColor={currentTheme.secondaryText}
            center
            small
            style={{ marginTop: scale(4), lineHeight: scale(17) }}
          >
            Choose your city or GPS to discover real kitchens & stores nearby
          </TextDefault>

          <ScrollView
            ref={carouselRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const cardW = SCREEN_WIDTH - scale(40)
              const idx = Math.round(e.nativeEvent.contentOffset.x / cardW)
              setSlideIndex(idx)
            }}
            style={{ marginTop: scale(12) }}
          >
            {ONBOARDING_HIGHLIGHTS.map((slide, idx) => (
              <View
                key={idx}
                style={{
                  width: SCREEN_WIDTH - scale(40),
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: currentTheme.gray100 || '#F3F4F6',
                  borderRadius: scale(14),
                  padding: scale(12),
                  gap: scale(12)
                }}
              >
                <View
                  style={{
                    width: scale(42),
                    height: scale(42),
                    borderRadius: scale(12),
                    backgroundColor: slide.color,
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <MaterialIcons name={slide.icon} size={scale(22)} color='#FFFFFF' />
                </View>
                <View style={{ flex: 1 }}>
                  <TextDefault bolder textColor={currentTheme.fontMainColor} numberOfLines={1}>
                    {slide.title}
                  </TextDefault>
                  <TextDefault small textColor={currentTheme.secondaryText} numberOfLines={2}>
                    {slide.subtitle}
                  </TextDefault>
                </View>
              </View>
            ))}
          </ScrollView>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              gap: scale(6),
              marginTop: scale(8)
            }}
          >
            {ONBOARDING_HIGHLIGHTS.map((_, i) => (
              <View
                key={i}
                style={{
                  width: slideIndex === i ? scale(18) : scale(6),
                  height: scale(6),
                  borderRadius: scale(3),
                  backgroundColor:
                    slideIndex === i ? currentTheme.main : currentTheme.borderColor || '#D1D5DB'
                }}
              />
            ))}
          </View>

          <View style={{ marginTop: scale(12) }}>
            <TextDefault small bolder textColor={currentTheme.fontSecondColor} style={{ marginBottom: scale(6) }}>
              POPULAR LIVE CITIES
            </TextDefault>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: scale(8) }}>
                {QUICK_CITIES.map((city) => (
                  <TouchableOpacity
                    key={city.name}
                    activeOpacity={0.8}
                    onPress={() => handleQuickCity(city)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: scale(4),
                      paddingHorizontal: scale(12),
                      paddingVertical: scale(7),
                      borderRadius: scale(18),
                      borderWidth: 1,
                      borderColor: currentTheme.main,
                      backgroundColor: 'rgba(247, 44, 91, 0.08)'
                    }}
                  >
                    <MaterialIcons name='location-city' size={scale(14)} color={currentTheme.main} />
                    <TextDefault small bolder textColor={currentTheme.main}>
                      {city.name}
                    </TextDefault>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>

        <View style={{ width: '100%', gap: scale(10), marginTop: scale(12) }}>
          <TouchableOpacity
            activeOpacity={0.85}
            disabled={loading}
            style={{
              height: scale(48),
              borderRadius: scale(14),
              backgroundColor: currentTheme.main,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: scale(8)
            }}
            onPress={setCurrentLocation}
          >
            {loading ? (
              <Spinner size='small' backColor='transparent' spinnerColor='#FFFFFF' />
            ) : (
              <>
                <MaterialIcons name='my-location' size={scale(19)} color='#FFFFFF' />
                <TextDefault textColor='#FFFFFF' H5 bolder>
                  {t('useCurrentLocation')}
                </TextDefault>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={{
              height: scale(46),
              borderRadius: scale(14),
              borderWidth: 1.5,
              borderColor: currentTheme.borderColor || '#D1D5DB',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: scale(8)
            }}
            onPress={() => navigation.navigate('SelectLocation')}
          >
            <MaterialIcons name='search' size={scale(19)} color={currentTheme.fontMainColor} />
            <TextDefault textColor={currentTheme.fontMainColor} H5 bold>
              {t('selectAnotherLocation')}
            </TextDefault>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  )
}
