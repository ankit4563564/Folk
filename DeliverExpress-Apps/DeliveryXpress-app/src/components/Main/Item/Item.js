import React, { useContext } from 'react'
import { View, Image, TouchableOpacity } from 'react-native'
import styles from './styles'
import ConfigurationContext from '../../../context/Configuration'
import { useNavigation } from '@react-navigation/native'
import ThemeContext from '../../../ui/ThemeContext/ThemeContext'
import { theme } from '../../../utils/themeColors'
import TextDefault from '../../Text/TextDefault/TextDefault'
import { alignment } from '../../../utils/alignment'
import { AntDesign, Ionicons, MaterialIcons, Feather } from '@expo/vector-icons'
import { scale } from '../../../utils/scaling'
import { DAYS } from '../../../utils/enums'
import { profile, FavouriteRestaurant } from '../../../apollo/queries'
import { addFavouriteRestaurant } from '../../../apollo/mutations'
import UserContext from '../../../context/User'
import gql from 'graphql-tag'
import { useMutation } from '@apollo/client'
import Spinner from '../../Spinner/Spinner'
import { FlashMessage } from '../../../ui/FlashMessage/FlashMessage'
import { useTranslation } from 'react-i18next'
import FallbackImage from '../../FallbackImage/FallbackImage'
import { LocationContext } from '../../../context/Location'
import { calculateDistance } from '../../../utils/customFunctions'

const ADD_FAVOURITE = gql`
  ${addFavouriteRestaurant}
`
const PROFILE = gql`
  ${profile}
`
const FAVOURITERESTAURANTS = gql`
  ${FavouriteRestaurant}
`

function Item(props) {
  const { t } = useTranslation()
  const navigation = useNavigation()
  const { profile } = useContext(UserContext)
  const heart = profile ? profile.favourite.includes(props.item._id) : false
  const item = props.item
  const configuration = useContext(ConfigurationContext)
  const { location } = useContext(LocationContext)
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]

  const coords = item?.location?.coordinates
  const distanceKm =
    coords?.length === 2 && location?.latitude && location?.longitude
      ? calculateDistance(
          Number(location.latitude),
          Number(location.longitude),
          Number(coords[1]),
          Number(coords[0])
        ).toFixed(1)
      : null
  const [mutate, { loading: loadingMutation }] = useMutation(ADD_FAVOURITE, {
    onCompleted,
    refetchQueries: [PROFILE,FAVOURITERESTAURANTS ]
  })
  const { isAvailable, openingTimes } = item
  const isOpen = () => {
    const date = new Date()
    const day = date.getDay()
    const hours = date.getHours()
    const minutes = date.getMinutes()
    const todaysTimings = openingTimes.find(o => o.day === DAYS[day])
    if (todaysTimings === undefined) return false
    const times = todaysTimings.times.filter(
      t =>
        hours >= Number(t.startTime[0]) &&
        minutes >= Number(t.startTime[1]) &&
        hours <= Number(t.endTime[0]) &&
        minutes <= Number(t.endTime[1])
    )
    return times.length > 0
  }

  function onCompleted() {
    FlashMessage({ message: t('favouritelistUpdated') })
  }
  return (
    <TouchableOpacity
      style={{ padding: scale(10) }}
      activeOpacity={1}
      onPress={() => navigation.navigate('Restaurant', { ...item })}>
      <View key={item._id} style={styles().mainContainer}>
        <View style={[styles(currentTheme).restaurantContainer]}>
          <View style={styles().imageContainer}>
            <FallbackImage
              resizeMode="cover"
              source={{ uri: item.image }}
              style={styles().img}
            />
            <View style={styles().overlayRestaurantContainer}>
              <TouchableOpacity
                activeOpacity={0.7}
                disabled={loadingMutation}
                style={styles(currentTheme).favOverlay}
                onPress={() => {
                  if (!profile) {
                    FlashMessage({ message: 'Please sign in to save favourites' })
                    navigation.navigate('CreateAccount')
                    return
                  }
                  mutate({ variables: { id: item._id } })
                }}>
                {loadingMutation ? (
                  <Spinner size={'small'} backColor={'transparent'} spinnerColor={currentTheme.iconColorDark} />
                ) : (
                  <AntDesign
                    name={heart ? 'heart' : 'hearto'}
                    size={scale(15)}
                    color="black"
                  />
                )}
              </TouchableOpacity>
              {(!isAvailable || !isOpen()) && (
                <View style={{ ...styles().featureOverlay, top: 40 }}>
                  <TextDefault
                    style={[
                      styles(currentTheme).featureText,
                      {
                        ...alignment.MTxSmall,
                        ...alignment.PLsmall,
                        ...alignment.PRsmall,
                        ...alignment.PTxSmall,
                        ...alignment.PBxSmall
                      }
                    ]}
                    textColor={currentTheme.fontWhite}
                    numberOfLines={1}
                    small
                    bold
                    uppercase>
                    {t('Closed')}
                  </TextDefault>
                </View>
              )}
              <View style={styles(currentTheme).deliveryRestaurantOverlay}>
                <TextDefault
                  textColor="#FFFFFF"
                  numberOfLines={1}
                  small
                  bolder
                  center>
                  ⚡ {item.deliveryTime + ' '}
                  {t('min')}
                </TextDefault>
              </View>
            </View>
          </View>
          <View style={styles().descriptionContainer}>
            <View style={styles().aboutRestaurant}>
              <TextDefault
                style={{ width: '70%' }}
                H4
                numberOfLines={1}
                textColor={currentTheme.fontThirdColor}
                bolder>
                {item.name}
              </TextDefault>
              <View style={[styles().aboutRestaurant, { width: '30%', justifyContent: 'flex-end', alignItems: 'center' }]}>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: '#10B981',
                  paddingHorizontal: scale(6),
                  paddingVertical: scale(2),
                  borderRadius: scale(6)
                }}>
                  <Feather name="star" size={12} color="#FFFFFF" />
                  <TextDefault
                    textColor="#FFFFFF"
                    small
                    bolder
                    style={{ marginLeft: scale(3) }}>
                    {item.reviewAverage}
                  </TextDefault>
                </View>
                <TextDefault
                  textColor={currentTheme.fontNewColor}
                  style={{ marginLeft: scale(4) }}
                  small>
                  ({item.reviewCount})
                </TextDefault>
              </View>
            </View>
            <TextDefault
              style={styles().offerCategoty}
              numberOfLines={1}
            bold
            Normal
            textColor={currentTheme.fontNewColor}
            >
              {item?.tags?.join(',')}
            </TextDefault>
            <View style={styles().priceRestaurant}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                  justifyContent: 'center',
                  marginRight: 18
                }}>
                <AntDesign name="clockcircleo" size={16}
                color={currentTheme.fontNewColor} />
                <TextDefault
                  textColor={currentTheme.fontNewColor}
                  numberOfLines={1}
                  bold
                  Normal>
                  {item.deliveryTime + ' '}
                  {t('min')}
                </TextDefault>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  justifyContent: 'center',
                  marginRight: 10
                }}>
                <MaterialIcons name="directions-bike" size={16}
                color={currentTheme.fontNewColor}/>
                <TextDefault
                  style={styles().offerCategoty}
                  textColor={currentTheme.fontNewColor}
                numberOfLines={1}
                bold
                Normal>
                  {distanceKm ? `${distanceKm} km` : null}
                  {distanceKm && item.minimumOrder ? ' • ' : ''}
                  {item.minimumOrder
                    ? `Min ${configuration.currencySymbol || '₹'}${item.minimumOrder}`
                    : 'Free Delivery'}
                </TextDefault>
              </View>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  )
}

export default Item
