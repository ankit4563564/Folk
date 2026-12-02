import React, {
  useState,
  useContext,
  useCallback,
  useLayoutEffect,
  useRef,
  useEffect
} from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import { LocationContext } from '../../context/Location'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { theme } from '../../utils/themeColors'
import TextDefault from '../../components/Text/TextDefault/TextDefault'
import styles from './styles'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import CustomMarker from '../../assets/SVG/imageComponents/CustomMarker'
import { customMapStyle } from '../../utils/customMapStyles'
import { useTranslation } from 'react-i18next'
import SearchModal from '../../components/Address/SearchModal'
import { Feather } from '@expo/vector-icons'
import ModalDropdown from '../../components/Picker/ModalDropdown'
import { useNavigation } from '@react-navigation/native'
import MapView from './MapView'
import screenOptions from './screenOptions'
import { useLocation } from '../../ui/hooks'
import UserContext from '../../context/User'
import { t } from 'i18n-js'
import useGeocoding from '../../ui/hooks/useGeocoding'

const LATITUDE = 33.699265
const LONGITUDE = 72.974575
const LATITUDE_DELTA = 0.2
const LONGITUDE_DELTA = 0.2

export default function AddNewAddress(props) {
  const { isLoggedIn } = useContext(UserContext)
  const { getAddress } = useGeocoding()
  const [searchModalVisible, setSearchModalVisible] = useState()
  const [cityModalVisible, setCityModalVisible] = useState(false)

  const { longitude, latitude, id, cityName } = props.route.params || {}
  const initLat = Number(latitude) || LATITUDE
  const initLng = Number(longitude) || LONGITUDE

  const [selectedValue, setSelectedValue] = useState({
    city: cityName || '',
    address: cityName || '',
    latitude: initLat,
    longitude: initLng
  })
  const { setLocation } = useContext(LocationContext)
  const mapRef = useRef()

  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]
  const inset = useSafeAreaInsets()
  const navigation = useNavigation()
  const { getCurrentLocation } = useLocation()

  const { t } = useTranslation()
  const setCurrentLocation = async () => {
    const { coords, error } = await getCurrentLocation()
    if (!error) {
      setCoordinates({
        latitude: coords.latitude,
        longitude: coords.longitude
      })
    }
  }

  useLayoutEffect(() => {
    navigation.setOptions(
      screenOptions({
        title: t('addAddress'),
        fontColor: currentTheme.newFontcolor,
        backColor: currentTheme.newheaderBG,
        iconColor: currentTheme.newIconColor,
        lineColor: currentTheme.newIconColor,
        setCurrentLocation
      })
    )
  }, [])

  const onRegionChangeComplete = useCallback(async (coordinates, fallbackCity = '') => {
    const lat = Number(coordinates?.latitude)
    const lng = Number(coordinates?.longitude)
    if (Number.isNaN(lat) || Number.isNaN(lng)) return
    try {
      const response = await getAddress(lat, lng)
      setSelectedValue((prev) => ({
        city: response?.city || fallbackCity || prev.city || 'Selected City',
        address:
          response?.formattedAddress ||
          fallbackCity ||
          prev.address ||
          `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        latitude: lat,
        longitude: lng
      }))
    } catch (e) {
      setSelectedValue((prev) => ({
        city: fallbackCity || prev.city || 'Selected City',
        address: fallbackCity || prev.address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        latitude: lat,
        longitude: lng
      }))
    }
  }, [getAddress])

  const setCoordinates = useCallback((location) => {
    const lat = Number(location?.latitude)
    const lng = Number(location?.longitude)
    if (Number.isNaN(lat) || Number.isNaN(lng)) return
    mapRef.current?.animateToRegion?.(
      {
        latitude: lat,
        longitude: lng,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05
      },
      350
    )
  }, [])

  const onSelectCity = (item) => {
    const lat = +item.latitude
    const lng = +item.longitude
    setSelectedValue({
      city: item.name || 'Selected City',
      address: item.name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      latitude: lat,
      longitude: lng
    })
    setCityModalVisible(false)
    setCoordinates({ latitude: lat, longitude: lng })
    onRegionChangeComplete({ latitude: lat, longitude: lng }, item.name)
  }

  useEffect(() => {
    onRegionChangeComplete({ longitude: initLng, latitude: initLat }, cityName || '')
  }, [])

  const onSelectLocation = () => {
    setLocation({
      label: 'Location',
      deliveryAddress: selectedValue.address,
      latitude: selectedValue.latitude,
      longitude: selectedValue.longitude,
      city: selectedValue.city
    })
    if (isLoggedIn) {
      navigation.navigate('SaveAddress', {
        locationData: {
          id,
          label: 'Location',
          deliveryAddress: selectedValue.address,
          latitude: selectedValue.latitude,
          longitude: selectedValue.longitude,
          city: selectedValue.city,
          prevScreen: props.route.params?.prevScreen || null
        }
      })
    } else {
      navigation.navigate('Main')
    }
  }

  return (
    <>
      <View style={styles().flex}>
        <View style={[styles().mapView, { height: '55%' }]}>
          <MapView
            ref={mapRef}
            initialRegion={{
              latitude: initLat,
              longitude: initLng,
              latitudeDelta: LATITUDE_DELTA,
              longitudeDelta: LONGITUDE_DELTA
            }}
            customMapStyle={
              themeContext.ThemeValue === 'Dark'
                ? customMapStyle
                : customMapStyle
            }
            onRegionChangeComplete={onRegionChangeComplete}
          />
          <View style={styles().mainContainer}>
            <CustomMarker
              width={40}
              height={40}
              transform={[{ translateY: -20 }]}
              translateY={-20}
            />
          </View>
        </View>
        <View style={styles(currentTheme).container2}>
          <TextDefault
            textColor={currentTheme.newFontcolor}
            H3
            bolder
            Left
            style={styles().addressHeading}
          >
            {t('addAddress')}
          </TextDefault>
          <CityModal
            theme={currentTheme}
            setCityModalVisible={setCityModalVisible}
            selectedValue={selectedValue.city}
            cityModalVisible={cityModalVisible}
            onSelect={onSelectCity}
            t={t}
          />

          <View style={[styles(currentTheme).textInput]}>
            <TouchableOpacity onPress={() => setSearchModalVisible(true)}>
              <Text
                style={{
                  color: currentTheme.newFontcolor,
                  overflow: 'scroll'
                }}
              >
                {selectedValue.address || t('address')}
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles(currentTheme).emptyButton}
            onPress={onSelectLocation}
            disabled={!selectedValue.address || !selectedValue.city}
          >
            <TextDefault textColor={currentTheme.buttonText} center H5>
              {t('saveBtn')}
            </TextDefault>
          </TouchableOpacity>
          <SearchModal
            visible={searchModalVisible}
            onClose={() => setSearchModalVisible(false)}
            onSubmit={(description, coords) => {
              setSearchModalVisible(false)
              const lat = Number(coords?.lat)
              const lng = Number(coords?.lng)
              const guessedCity =
                (description && description.split(',')[0]?.trim()) || 'Selected City'
              setSelectedValue((prev) => ({
                city: prev.city || guessedCity,
                address: description || prev.address,
                latitude: !Number.isNaN(lat) ? lat : prev.latitude,
                longitude: !Number.isNaN(lng) ? lng : prev.longitude
              }))
              setCoordinates({
                latitude: lat,
                longitude: lng
              })
              onRegionChangeComplete({ latitude: lat, longitude: lng }, guessedCity)
            }}
          />
        </View>
        <View style={{ paddingBottom: inset.bottom }} />
      </View>
    </>
  )
}

const CityModal = React.memo(
  function CityModal({
    theme,
    setCityModalVisible,
    selectedValue,
    cityModalVisible,
    onSelect,
    t
  }) {
    return (
      <View style={styles().dropdownContainer}>
        <TouchableOpacity
          style={styles().button1}
          onPress={() => {
            setCityModalVisible(true)
          }}
        >
          {selectedValue && (
            <Text style={styles(theme).cityField}>{selectedValue}</Text>
          )}
          {!selectedValue && (
            <Text style={styles(theme).cityField}>{t('selectCity')}</Text>
          )}
          <Feather
            name='chevron-down'
            size={18}
            color={theme.newIconColor}
            style={styles().icon1}
          />
        </TouchableOpacity>
        <ModalDropdown
          theme={theme}
          visible={cityModalVisible}
          onItemPress={onSelect}
          onClose={() => {
            setCityModalVisible(false)
          }}
        />
      </View>
    )
  },
  (prevProps, nextProps) => {
    return (
      prevProps.cityModalVisible === nextProps.cityModalVisible &&
      prevProps.selectedValue === nextProps.selectedValue
    )
  }
)
