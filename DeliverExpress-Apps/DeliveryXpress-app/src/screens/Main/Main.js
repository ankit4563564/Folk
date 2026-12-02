/* eslint-disable react/display-name */
import React, {
  useRef,
  useContext,
  useLayoutEffect,
  useState,
  useEffect
} from 'react'
import {
  View,
  SafeAreaView,
  TouchableOpacity,
  StatusBar,
  Platform,
  Image,
  ScrollView,
  Animated,
  RefreshControl
} from 'react-native'
import {
  MaterialIcons,
  AntDesign,
  SimpleLineIcons
} from '@expo/vector-icons'
import { useMutation, useQuery, gql } from '@apollo/client'
import { useCollapsibleSubHeader } from 'react-navigation-collapsible'
import { Placeholder, PlaceholderLine, Fade } from 'rn-placeholder'
import { useLocation } from '../../ui/hooks'
import Search from '../../components/Main/Search/Search'
import UserContext from '../../context/User'
import { restaurantList, restaurantListPreview } from '../../apollo/queries'
import { selectAddress } from '../../apollo/mutations'
import { scale } from '../../utils/scaling'
import styles from './styles'
import { useNavigation, useFocusEffect } from '@react-navigation/native'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import { theme } from '../../utils/themeColors'
import navigationOptions from './navigationOptions'
import TextDefault from '../../components/Text/TextDefault/TextDefault'
import { LocationContext } from '../../context/Location'
import { alignment } from '../../utils/alignment'
import analytics from '../../utils/analytics'
import { useTranslation } from 'react-i18next'
import MainRestaurantCard from '../../components/Main/MainRestaurantCard/MainRestaurantCard'
import { TopBrands } from '../../components/Main/TopBrands'
import Item from '../../components/Main/Item/Item'
import CustomHomeIcon from '../../assets/SVG/imageComponents/CustomHomeIcon'
import CustomOtherIcon from '../../assets/SVG/imageComponents/CustomOtherIcon'
import CustomWorkIcon from '../../assets/SVG/imageComponents/CustomWorkIcon'
import useHomeRestaurants from '../../ui/hooks/useRestaurantOrderInfo'
import ErrorView from '../../components/ErrorView/ErrorView'
import ActiveOrders from '../../components/Main/ActiveOrders/ActiveOrders'
import MainLoadingUI from '../../components/Main/LoadingUI/MainLoadingUI'
import TopBrandsLoadingUI from '../../components/Main/LoadingUI/TopBrandsLoadingUI'
import Spinner from '../../components/Spinner/Spinner'
import CustomApartmentIcon from '../../assets/SVG/imageComponents/CustomApartmentIcon'
import MainModalize from '../../components/Main/Modalize/MainModalize'

import AsyncStorage from '@react-native-async-storage/async-storage'
import FallbackImage from '../../components/FallbackImage/FallbackImage'
import FloatingCartBar from '../../components/FloatingCartBar/FloatingCartBar'
import { IMAGES, SEED_RESTAURANTS } from '../../localBackend/seedData'
import { getAllRegisteredRestaurants } from '../../localBackend/livePlaces'
import { lightImpact, selectionTick } from '../../utils/haptics'
import { FlashMessage } from '../../ui/FlashMessage/FlashMessage'
import { escapeRegExp } from '../../utils/regex'

const RESTAURANTS = gql`
  ${restaurantListPreview}
`
const SELECT_ADDRESS = gql`
  ${selectAddress}
`
function Main(props) {
  const Analytics = analytics()

  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const { loadingOrders, isLoggedIn, profile } = useContext(UserContext)
  const { location, setLocation } = useContext(LocationContext)
  const [search, setSearch] = useState('')
  const modalRef = useRef(null)
  const navigation = useNavigation()
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]
  const { getCurrentLocation } = useLocation()
  const locationData = location
  const [hasActiveOrders, setHasActiveOrders] = useState(false)
  const { data, refetch, networkStatus, loading, error } = useQuery(
    RESTAURANTS,
    {
      variables: {
        longitude: location.longitude || null,
        latitude: location.latitude || null,
        shopType: null,
        ip: null
      },
      fetchPolicy: 'network-only'
    }
  )
  const { orderLoading, orderError, orderData } = useHomeRestaurants()
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [activeChip, setActiveChip] = useState('All')
  const [appliedPromo, setAppliedPromo] = useState(null)

  const PROMO_CARDS = [
    {
      code: 'WELCOME20',
      badge: 'WELCOME OFFER',
      title: 'Flat 20% OFF First Order',
      subtitle: 'Valid on all nearby kitchens & groceries',
      bg: '#F72C5B'
    },
    {
      code: 'DELIVER50',
      badge: 'MEGA DEAL',
      title: 'Instant ₹50 Savings',
      subtitle: 'Apply seamlessly at Checkout • No min fee',
      bg: '#4F46E5'
    },
    {
      code: 'FREEDEL',
      badge: 'EXPRESS PASS',
      title: 'Free Express Delivery',
      subtitle: 'Zero delivery fee on orders above ₹199',
      bg: '#059669'
    }
  ]

  const CRAVING_CATEGORIES = [
    { key: 'All', label: 'Explore All', image: IMAGES.indian1 },
    { key: 'Biryani', label: 'Biryani', image: IMAGES.indian2 },
    { key: 'Pizza', label: 'Pizza', image: IMAGES.pizza1 },
    { key: 'Burger', label: 'Burgers', image: IMAGES.burger1 },
    { key: 'Healthy', label: 'Bowls', image: IMAGES.salad1 },
    { key: 'Sushi', label: 'Asian', image: IMAGES.sushi1 },
    { key: 'Dessert', label: 'Desserts', image: IMAGES.dessert1 },
    { key: 'Grocery', label: 'Grocery', image: IMAGES.grocery1 }
  ]

  const FILTER_CHIPS = [
    { key: 'All', label: 'All Live' },
    { key: 'fast', label: '⚡ Under 30m' },
    { key: 'topRated', label: '★ 4.4+ Rated' },
    { key: 'veg', label: '🥗 Veg Picks' },
    { key: 'grocery', label: '🛒 Fresh Mart' },
    { key: 'deals', label: '🏷️ Deals' }
  ]

  const getGreeting = () => {
    const h = new Date().getHours()
    const first = profile?.name ? `, ${profile.name.split(' ')[0]}` : ''
    if (h < 12) return `Good Morning${first}`
    if (h < 17) return `Good Afternoon${first}`
    return `Good Evening${first}`
  }

  const handleSelectPromo = async (promo) => {
    lightImpact()
    setAppliedPromo(promo.code)
    try {
      await AsyncStorage.setItem('@deliverxpress_saved_promo', promo.code)
    } catch (e) {}
    FlashMessage({
      message: `${promo.code} activated! It will auto-apply in Checkout`
    })
  }

  const [mutate, { loading: mutationLoading }] = useMutation(SELECT_ADDRESS, {
    onError
  })
  const recentOrderRestaurantsVar = orderData?.recentOrderRestaurants
  const mostOrderedRestaurantsVar = orderData?.mostOrderedRestaurants
  const newheaderColor = currentTheme.newheaderColor

  const handleActiveOrdersChange = (activeOrdersExist) => {
    setHasActiveOrders(activeOrdersExist)
  }

  useFocusEffect(() => {
    if (Platform.OS === 'android') {
      StatusBar.setBackgroundColor(currentTheme.newheaderColor)
    }
    StatusBar.setBarStyle('dark-content')
  })
  useEffect(() => {
    async function Track() {
      await Analytics.track(Analytics.events.NAVIGATE_TO_MAIN)
    }
    Track()
  }, [])
  useLayoutEffect(() => {
    navigation.setOptions(
      navigationOptions({
        headerMenuBackground: currentTheme.newheaderColor,
        fontMainColor: currentTheme.darkBgFont,
        iconColorPink: currentTheme.black,
        open: onOpen,
        navigation
      })
    )
  }, [navigation, currentTheme])

  const onOpen = () => {
    const modal = modalRef.current
    if (modal) {
      modal.open()
    }
  }

  function onError(error) {
    console.log(error)
  }

  const addressIcons = {
    House: CustomHomeIcon,
    Office: CustomWorkIcon,
    Apartment: CustomApartmentIcon,
    Other: CustomOtherIcon
  }

  const {
    onScroll /* Event handler */,
    containerPaddingTop /* number */,
    scrollIndicatorInsetTop /* number */
  } = useCollapsibleSubHeader()

  const setAddressLocation = async (address) => {
    setLocation({
      _id: address._id,
      label: address.label,
      latitude: Number(address.location.coordinates[1]),
      longitude: Number(address.location.coordinates[0]),
      deliveryAddress: address.deliveryAddress,
      details: address.details
    })
    mutate({ variables: { id: address._id } })
    modalRef.current.close()
  }

  const setCurrentLocation = async () => {
    setBusy(true)
    const { error, coords } = await getCurrentLocation()

    const apiUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.latitude}&lon=${coords.longitude}`
    fetch(apiUrl)
      .then((response) => response.json())
      .then((data) => {
        if (data.error) {
          console.log('Reverse geocoding request failed:', data.error)
        } else {
          let address = data.display_name
          if (address.length > 21) {
            address = address.substring(0, 21) + '...'
          }

          if (error) navigation.navigate('SelectLocation')
          else {
            modalRef.current.close()
            setLocation({
              label: 'currentLocation',
              latitude: coords.latitude,
              longitude: coords.longitude,
              deliveryAddress: address
            })
            setBusy(false)
          }
          console.log(address)
        }
      })
      .catch((error) => {
        console.error('Error fetching reverse geocoding data:', error)
      })
  }

  const modalHeader = () => (
    <View style={[styles().addNewAddressbtn]}>
      <View style={styles(currentTheme).addressContainer}>
        <TouchableOpacity
          style={[styles(currentTheme).addButton]}
          activeOpacity={0.7}
          onPress={setCurrentLocation}
          disabled={busy}
        >
          <View style={styles().addressSubContainer}>
            {
              busy ? <Spinner size='small' /> : (
                <>
                  <SimpleLineIcons name="target" size={scale(18)} color={currentTheme.black} />
                  <View style={styles().mL5p} />
                  <TextDefault bold>{t('currentLocation')}</TextDefault>
                </>
              )
            }
          </View>
        </TouchableOpacity>
      </View>
    </View>
  )

  const emptyView = () => {
    if (loading || mutationLoading || loadingOrders) return <MainLoadingUI />
    else {
      return (
        <View style={styles(currentTheme).emptyViewContainer}>
          <View style={styles(currentTheme).emptyViewBox}>
            <TextDefault bold H4 center textColor={currentTheme.fontMainColor}>
              {t('notAvailableinYourArea')}
            </TextDefault>
            <TextDefault textColor={currentTheme.fontGrayNew} center>
              {t('noRestaurant')}
            </TextDefault>
          </View>
        </View>
      )
    }
  }

  const modalFooter = () => (
    <View style={styles().addNewAddressbtn}>
      <View style={styles(currentTheme).addressContainer}>
        <TouchableOpacity
          activeOpacity={0.5}
          style={styles(currentTheme).addButton}
          onPress={() => {
            if (isLoggedIn) {
              navigation.navigate('AddNewAddress', {
                ...locationData
              })
            } else {
              const modal = modalRef.current
              modal?.close()
              props.navigation.navigate({
                name: 'CreateAccount'
              })
            }
          }}
        >
          <View style={styles().addressSubContainer}>
            <AntDesign
              name='pluscircleo'
              size={scale(20)}
              color={currentTheme.white}
            />
            <View style={styles().mL5p} />
            <TextDefault bold>{t('addAddress')}</TextDefault>
          </View>
        </TouchableOpacity>
      </View>
      <View style={styles().addressTick}></View>
    </View>
  )

  const restaurants = data?.nearByRestaurantsPreview?.restaurants || []

  const filteredHomeRestaurants = restaurants.filter((rest) => {
    if (selectedCategory !== 'All') {
      const cat = selectedCategory.toLowerCase()
      const categoryFoodText = (rest.categories || [])
        .flatMap((c) => [c.title, ...(c.foods || []).map((f) => f.title)])
        .join(' ')
      const hay = [
        rest.name,
        rest.shopType,
        ...(rest.cuisines || []),
        ...(rest.tags || []),
        ...(rest.keywords || []),
        categoryFoodText
      ]
        .join(' ')
        .toLowerCase()
      const aliasMap = {
        pizza: ['pizza', 'italian', 'pasta', 'margherita'],
        burger: ['burger', 'fast food', 'american', 'grill', 'fries'],
        biryani: ['biryani', 'mughlai', 'indian', 'tandoor', 'kebab'],
        indian: ['indian', 'north indian', 'south indian', 'paneer', 'dosa', 'dal'],
        dessert: ['dessert', 'bakery', 'cafe', 'sweet', 'cake', 'waffle', 'donut', 'mithai'],
        asian: ['asian', 'chinese', 'sushi', 'momos', 'noodles', 'thai']
      }
      const terms = aliasMap[cat] || [cat]
      if (!terms.some((term) => hay.includes(term))) return false
    }
    if (activeChip === 'fast') return Number(rest.deliveryTime || 30) <= 30
    if (activeChip === 'topRated') return Number(rest.reviewAverage || 0) >= 4.4
    if (activeChip === 'veg') {
      const hay = [rest.name, ...(rest.tags || []), ...(rest.keywords || [])]
        .join(' ')
        .toLowerCase()
      return (
        hay.includes('veg') ||
        hay.includes('paneer') ||
        hay.includes('pizza') ||
        hay.includes('healthy') ||
        hay.includes('dessert') ||
        hay.includes('grocery') ||
        hay.includes('indian')
      )
    }
    if (activeChip === 'grocery') return rest.shopType === 'grocery'
    if (activeChip === 'deals') return Number(rest.minimumOrder || 0) <= 150
    return true
  })

  const searchAllShops = (searchText) => {
    const matches = []
    const escapedSearchText = escapeRegExp(searchText)
    const regex = new RegExp(escapedSearchText, 'i')
    restaurants?.forEach((restaurant) => {
      const hay = [
        restaurant.name,
        ...(restaurant.tags || []),
        ...(restaurant.keywords || [])
      ]
      const matched = hay.some((keyword) => keyword && keyword.search(regex) > -1)
      if (matched) matches.push(restaurant)
    })
    return matches
  }

  const searchAllDishes = (searchText) => {
    const q = (searchText || '').trim().toLowerCase()
    if (!q) return []
    const livePool = getAllRegisteredRestaurants()
    const pool = livePool.length > 0 ? livePool : SEED_RESTAURANTS
    const results = []
    const seen = new Set()
    pool.forEach((rest) => {
      ;(rest.categories || []).forEach((cat) => {
        ;(cat.foods || []).forEach((food) => {
          const text = `${food.title} ${food.description || ''}`.toLowerCase()
          const dedupKey = `${rest._id}_${food._id}`
          if (text.includes(q) && !seen.has(dedupKey)) {
            seen.add(dedupKey)
            results.push({
              dish: food,
              restaurant: rest
            })
          }
        })
      })
    })
    return results.slice(0, 12)
  }

  if (error) return <ErrorView />

  return (
    <>
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles().flex}>
        <View style={[styles().flex, styles(currentTheme).screenBackground]}>
          <View style={styles().flex}>
            <View style={styles().mainContentContainer}>
              <View style={[styles().flex, styles().subContainer]}>
                <View style={styles(currentTheme).searchbar}>
                  <Search
                    setSearch={setSearch}
                    search={search}
                    newheaderColor={newheaderColor}
                    placeHolder={t('searchRestaurant')}
                  />
                </View>
                {search ? (
                  <View style={styles().searchList}>
                    <Animated.FlatList
                      contentInset={{
                        top: containerPaddingTop
                      }}
                      contentContainerStyle={{
                        paddingTop:
                          Platform.OS === 'ios' ? 0 : containerPaddingTop
                      }}
                      contentOffset={{
                        y: -containerPaddingTop
                      }}
                      onScroll={onScroll}
                      scrollIndicatorInsets={{
                        top: scrollIndicatorInsetTop
                      }}
                      showsVerticalScrollIndicator={false}
                      ListEmptyComponent={emptyView()}
                      keyExtractor={(item, index) => index.toString()}
                      refreshControl={
                        <RefreshControl
                          progressViewOffset={containerPaddingTop}
                          colors={[currentTheme.iconColorPink]}
                          refreshing={networkStatus === 4}
                          onRefresh={() => {
                            if (networkStatus === 7) {
                              refetch()
                            }
                          }}
                        />
                      }
                      data={searchAllShops(search)}
                      ListHeaderComponent={() => {
                        const dishHits = searchAllDishes(search)
                        if (!dishHits.length) return null
                        return (
                          <View style={{ paddingHorizontal: scale(14), paddingTop: scale(8), paddingBottom: scale(6) }}>
                            <TextDefault H5 bolder textColor={currentTheme.fontMainColor} style={{ marginBottom: scale(8) }}>
                              Matching Dishes ({dishHits.length})
                            </TextDefault>
                            <ScrollView
                              horizontal
                              showsHorizontalScrollIndicator={false}
                              contentContainerStyle={{ gap: scale(10) }}
                            >
                              {dishHits.map(({ dish, restaurant }) => (
                                <TouchableOpacity
                                  key={`${restaurant._id}_${dish._id}`}
                                  activeOpacity={0.85}
                                  onPress={() => {
                                    selectionTick()
                                    navigation.navigate('Restaurant', { ...restaurant })
                                  }}
                                  style={{
                                    width: scale(155),
                                    borderRadius: scale(12),
                                    padding: scale(8),
                                    backgroundColor: themeContext.ThemeValue === 'Dark' ? '#18181B' : '#FFFFFF',
                                    borderWidth: 1,
                                    borderColor: themeContext.ThemeValue === 'Dark' ? '#27272A' : '#E5E7EB'
                                  }}
                                >
                                  <FallbackImage
                                    source={{ uri: dish.image || restaurant.image }}
                                    style={{ width: '100%', height: scale(78), borderRadius: scale(8) }}
                                    resizeMode='cover'
                                  />
                                  <TextDefault small bolder numberOfLines={1} textColor={currentTheme.fontMainColor} style={{ marginTop: scale(6) }}>
                                    {dish.title}
                                  </TextDefault>
                                  <TextDefault small numberOfLines={1} textColor={currentTheme.secondaryText}>
                                    {restaurant.name}
                                  </TextDefault>
                                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: scale(4) }}>
                                    <TextDefault small bolder textColor={currentTheme.main}>
                                      ₹{dish.variations?.[0]?.price || 149}
                                    </TextDefault>
                                    <TextDefault small bolder textColor='#10B981'>
                                      Order →
                                    </TextDefault>
                                  </View>
                                </TouchableOpacity>
                              ))}
                            </ScrollView>
                          </View>
                        )
                      }}
                      renderItem={({ item }) => <Item item={item} />}
                    />
                  </View>
                ) : (
                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    showsHorizontalScrollIndicator={false}
                    refreshControl={
                      <RefreshControl
                        colors={[currentTheme.main]}
                        refreshing={networkStatus === 4}
                        onRefresh={() => refetch()}
                      />
                    }
                    contentContainerStyle={{ paddingBottom: scale(130) }}
                  >
                    {/* Hero Welcome & Quick Access Strip */}
                    <View
                      style={{
                        marginHorizontal: scale(14),
                        marginTop: scale(12),
                        padding: scale(14),
                        borderRadius: scale(16),
                        backgroundColor:
                          themeContext.ThemeValue === 'Dark' ? '#18181B' : '#FFF1F4',
                        borderWidth: 1,
                        borderColor:
                          themeContext.ThemeValue === 'Dark' ? '#27272A' : '#FECDD3'
                      }}
                    >
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <View style={{ flex: 1, paddingRight: scale(8) }}>
                          <TextDefault H4 bolder textColor={currentTheme.fontMainColor}>
                            {getGreeting()}
                          </TextDefault>
                          <TextDefault
                            small
                            textColor={currentTheme.secondaryText}
                            numberOfLines={1}
                            style={{ marginTop: scale(2) }}
                          >
                            {restaurants.length} live kitchens & stores open near you
                          </TextDefault>
                        </View>
                        <View style={{ flexDirection: 'row', gap: scale(6) }}>
                          <TouchableOpacity
                            onPress={() =>
                              navigation.navigate(isLoggedIn ? 'MyOrders' : 'CreateAccount')
                            }
                            style={{
                              backgroundColor: currentTheme.themeBackground,
                              paddingHorizontal: scale(10),
                              paddingVertical: scale(6),
                              borderRadius: scale(12),
                              borderWidth: 1,
                              borderColor: currentTheme.borderColor || '#E5E7EB'
                            }}
                          >
                            <TextDefault small bolder textColor={currentTheme.fontMainColor}>
                              Orders
                            </TextDefault>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() =>
                              navigation.navigate(isLoggedIn ? 'Favourite' : 'CreateAccount')
                            }
                            style={{
                              backgroundColor: currentTheme.themeBackground,
                              paddingHorizontal: scale(10),
                              paddingVertical: scale(6),
                              borderRadius: scale(12),
                              borderWidth: 1,
                              borderColor: currentTheme.borderColor || '#E5E7EB'
                            }}
                          >
                            <TextDefault small bolder textColor={currentTheme.main}>
                              ♥ Saved
                            </TextDefault>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>

                    {/* Interactive Promo Banner Carousel */}
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{
                        paddingHorizontal: scale(14),
                        paddingTop: scale(12),
                        gap: scale(10)
                      }}
                    >
                      {PROMO_CARDS.map((promo) => {
                        const active = appliedPromo === promo.code
                        return (
                          <TouchableOpacity
                            key={promo.code}
                            activeOpacity={0.88}
                            onPress={() => handleSelectPromo(promo)}
                            style={{
                              width: scale(250),
                              backgroundColor: promo.bg,
                              borderRadius: scale(16),
                              padding: scale(14),
                              justifyContent: 'space-between'
                            }}
                          >
                            <View
                              style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <View
                                style={{
                                  backgroundColor: 'rgba(255,255,255,0.22)',
                                  paddingHorizontal: scale(8),
                                  paddingVertical: scale(3),
                                  borderRadius: scale(8)
                                }}
                              >
                                <TextDefault small bolder textColor='#FFFFFF'>
                                  {promo.badge}
                                </TextDefault>
                              </View>
                              <TextDefault small bolder textColor='#FFFFFF'>
                                {active ? '✓ READY' : `CODE: ${promo.code}`}
                              </TextDefault>
                            </View>
                            <View style={{ marginTop: scale(10) }}>
                              <TextDefault H4 bolder textColor='#FFFFFF'>
                                {promo.title}
                              </TextDefault>
                              <TextDefault small textColor='rgba(255,255,255,0.88)'>
                                {promo.subtitle}
                              </TextDefault>
                            </View>
                          </TouchableOpacity>
                        )
                      })}
                    </ScrollView>

                    <View style={styles().mainItemsContainer}>
                      <TouchableOpacity
                        style={styles().mainItem}
                        onPress={() =>
                          navigation.navigate('Menu', {
                            selectedType: 'restaurant'
                          })
                        }
                      >
                        <View>
                          <TextDefault
                            H4
                            bolder
                            textColor={currentTheme.fontThirdColor}
                            style={styles().ItemName}
                          >
                            {t('foodDelivery')}
                          </TextDefault>
                          <TextDefault
                            Normal
                            textColor={currentTheme.fontThirdColor}
                            style={styles().ItemDescription}
                          >
                            {t('OrderfoodLove')}
                          </TextDefault>
                        </View>
                        <Image
                          source={require('../../assets/images/ItemsList/menu-new.png')}
                          style={styles().popularMenuImg}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles().mainItem}
                        onPress={() =>
                          navigation.navigate('Menu', {
                            selectedType: 'grocery'
                          })
                        }
                      >
                        <View>
                          <TextDefault
                            H4
                            bolder
                            textColor={currentTheme.fontThirdColor}
                            style={styles().ItemName}
                          >
                            {t('grocery')}
                          </TextDefault>
                          <TextDefault
                            Normal
                            textColor={currentTheme.fontThirdColor}
                            style={styles().ItemDescription}
                          >
                            {t('essentialsDeliveredFast')}
                          </TextDefault>
                        </View>
                        <Image
                          source={require('../../assets/images/ItemsList/grocery-new.png')}
                          style={styles().popularMenuImg}
                        />
                      </TouchableOpacity>
                    </View>

                    {/* Cravings Visual Category Strip */}
                    <View style={{ marginBottom: scale(14) }}>
                      <TextDefault
                        H4
                        bolder
                        textColor={currentTheme.fontFourthColor}
                        style={{ paddingHorizontal: scale(14), marginBottom: scale(10) }}
                      >
                        What are you craving?
                      </TextDefault>
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: scale(14), gap: scale(12) }}
                      >
                        {CRAVING_CATEGORIES.map((cat) => {
                          const isSelected = selectedCategory === cat.key
                          return (
                            <TouchableOpacity
                              key={cat.key}
                              activeOpacity={0.8}
                              onPress={() => {
                                selectionTick()
                                setSelectedCategory(cat.key)
                              }}
                              style={{ alignItems: 'center', width: scale(64) }}
                            >
                              <View
                                style={{
                                  width: scale(58),
                                  height: scale(58),
                                  borderRadius: scale(29),
                                  padding: scale(2),
                                  borderWidth: isSelected ? 2.5 : 1,
                                  borderColor: isSelected
                                    ? currentTheme.main
                                    : currentTheme.borderColor || '#E5E7EB'
                                }}
                              >
                                <FallbackImage
                                  source={{ uri: cat.image }}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    borderRadius: scale(27)
                                  }}
                                  resizeMode='cover'
                                />
                              </View>
                              <TextDefault
                                small
                                bolder={isSelected}
                                numberOfLines={1}
                                textColor={
                                  isSelected ? currentTheme.main : currentTheme.fontMainColor
                                }
                                style={{ marginTop: scale(4) }}
                              >
                                {cat.label}
                              </TextDefault>
                            </TouchableOpacity>
                          )
                        })}
                      </ScrollView>
                    </View>

                    <View>
                      <View>
                        {isLoggedIn &&
                          recentOrderRestaurantsVar &&
                          recentOrderRestaurantsVar.length > 0 && (
                            <>
                              {orderLoading ? (
                                <MainLoadingUI />
                              ) : (
                                <MainRestaurantCard
                                  orders={recentOrderRestaurantsVar}
                                  loading={orderLoading}
                                  error={orderError}
                                  title={'Order it again'}
                                />
                              )}
                            </>
                          )}
                      </View>
                      <View>
                        {orderLoading ? (
                          <MainLoadingUI />
                        ) : (
                          <MainRestaurantCard
                            orders={mostOrderedRestaurantsVar}
                            loading={orderLoading}
                            error={orderError}
                            title={'Top Picks for you'}
                          />
                        )}
                      </View>
                    </View>
                    <View style={styles(currentTheme, hasActiveOrders).topBrandsMargin}>
                      {orderLoading ? <TopBrandsLoadingUI /> : <TopBrands />}
                    </View>

                    {/* Live Filtered Restaurants Feed Right on Home */}
                    <View style={{ marginTop: scale(14) }}>
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingHorizontal: scale(14),
                          marginBottom: scale(8)
                        }}
                      >
                        <TextDefault H4 bolder textColor={currentTheme.fontFourthColor}>
                          Nearby Kitchens & Stores ({filteredHomeRestaurants.length})
                        </TextDefault>
                        {(selectedCategory !== 'All' || activeChip !== 'All') && (
                          <TouchableOpacity
                            onPress={() => {
                              setSelectedCategory('All')
                              setActiveChip('All')
                            }}
                          >
                            <TextDefault small bolder textColor={currentTheme.main}>
                              Reset
                            </TextDefault>
                          </TouchableOpacity>
                        )}
                      </View>

                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{
                          paddingHorizontal: scale(14),
                          paddingBottom: scale(6),
                          gap: scale(8)
                        }}
                      >
                        {FILTER_CHIPS.map((chip) => {
                          const selected = activeChip === chip.key
                          return (
                            <TouchableOpacity
                              key={chip.key}
                              activeOpacity={0.8}
                              onPress={() => {
                                selectionTick()
                                setActiveChip(chip.key)
                              }}
                              style={{
                                paddingHorizontal: scale(12),
                                paddingVertical: scale(7),
                                borderRadius: scale(18),
                                backgroundColor: selected
                                  ? currentTheme.main
                                  : currentTheme.gray100 || '#F3F4F6',
                                borderWidth: 1,
                                borderColor: selected
                                  ? currentTheme.main
                                  : currentTheme.borderColor || '#E5E7EB'
                              }}
                            >
                              <TextDefault
                                small
                                bolder
                                textColor={selected ? '#FFFFFF' : currentTheme.fontMainColor}
                              >
                                {chip.label}
                              </TextDefault>
                            </TouchableOpacity>
                          )
                        })}
                      </ScrollView>

                      {loading ? (
                        <MainLoadingUI />
                      ) : filteredHomeRestaurants.length === 0 ? (
                        <View style={{ padding: scale(20), alignItems: 'center' }}>
                          <TextDefault bold textColor={currentTheme.secondaryText}>
                            No matching places for this filter — tap Reset to view all live places.
                          </TextDefault>
                        </View>
                      ) : (
                        filteredHomeRestaurants.map((item) => (
                          <Item key={item._id} item={item} />
                        ))
                      )}
                    </View>
                  </ScrollView>
                )}
              </View>
            </View>
          </View>
          <FloatingCartBar bottomOffset={hasActiveOrders ? 82 : 16} />
          <ActiveOrders onActiveOrdersChange={handleActiveOrdersChange} />

          <MainModalize
            modalRef={modalRef}
            currentTheme={currentTheme}
            isLoggedIn={isLoggedIn}
            addressIcons={addressIcons}
            modalHeader={modalHeader}
            modalFooter={modalFooter}
            setAddressLocation={setAddressLocation}
            profile={profile}
            location={location}
          />

        </View>
      </SafeAreaView>
    </>
  )
}

export default Main
