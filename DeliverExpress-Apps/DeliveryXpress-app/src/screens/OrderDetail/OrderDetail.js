import { TouchableOpacity, View, ScrollView, Dimensions, Share } from 'react-native'
import { MaterialIcons } from '@expo/vector-icons'
import TextDefault from '../../components/Text/TextDefault/TextDefault'
import { scale } from '../../utils/scaling'
import { alignment } from '../../utils/alignment'
import styles from './styles'
import React, { useContext, useEffect, useState, useRef } from 'react'
import Spinner from '../../components/Spinner/Spinner'
import OsmMapView from '../../components/OsmMapView/OsmMapView'
import { rider as riderQuery } from '../../apollo/queries'
import { subscriptionRiderLocation } from '../../apollo/subscriptions'
import TextError from '../../components/Text/TextError/TextError'
import ConfigurationContext from '../../context/Configuration'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import { theme } from '../../utils/themeColors'
import analytics from '../../utils/analytics'
import Detail from '../../components/OrderDetail/Detail/Detail'
import RestaurantMarker from '../../assets/SVG/restaurant-marker'
import CustomerMarker from '../../assets/SVG/customer-marker'
import TrackingRider from '../../components/OrderDetail/TrackingRider/TrackingRider'
import OrdersContext from '../../context/Orders'
import { mapStyle } from '../../utils/mapStyle'
import { useTranslation } from 'react-i18next'
import { HelpButton } from '../../components/Header/HeaderIcons/HeaderIcons'

import {
  ProgressBar,
  checkStatus
} from '../../components/Main/ActiveOrders/ProgressBar'
import { useNavigation } from '@react-navigation/native'
import { PriceRow } from '../../components/OrderDetail/PriceRow'
import { ORDER_STATUS_ENUM } from '../../utils/enums'
import { CancelModal } from '../../components/OrderDetail/CancelModal'
import Button from '../../components/Button/Button'
import { gql, useMutation, useQuery } from '@apollo/client'
import { cancelOrder as cancelOrderMutation } from '../../apollo/mutations'
import { FlashMessage } from '../../ui/FlashMessage/FlashMessage'
import { calulateRemainingTime } from '../../utils/customFunctions'
import { Instructions } from '../../components/Checkout/Instructions'
import useEnvVars from '../../../environment'
import LottieView from 'lottie-react-native'
const { height: HEIGHT, width: WIDTH } = Dimensions.get('screen')

const CANCEL_ORDER = gql`
  ${cancelOrderMutation}
`
const RIDER_Q = gql`
  ${riderQuery}
`
const RIDER_LOC_SUB = gql`
  ${subscriptionRiderLocation}
`

function OrderDetail(props) {
  const [cancelModalVisible, setCancelModalVisible] = useState(false)
  const Analytics = analytics()
  const id = props.route.params ? props.route.params._id : null
  const user = props.route.params ? props.route.params.user : null
  const { loadingOrders, errorOrders, orders } = useContext(OrdersContext)
  const configuration = useContext(ConfigurationContext)
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]
  const { t } = useTranslation()
  const navigation = useNavigation()
  const headerRef = useRef(false)
  const { GOOGLE_MAPS_KEY } = useEnvVars()
  const mapView = useRef(null)
  const [routeCoords, setRouteCoords] = useState(null)
  const [routeStats, setRouteStats] = useState(null)

  const [cancelOrder, { loading: loadingCancel }] = useMutation(CANCEL_ORDER, {
    onError,
    onCompleted:(data)=>
    {
     if(data.abortOrder.orderStatus === 'CANCELLED')
     {
        navigation.navigate("Main")
     }
    },
    variables: { abortOrderId: id }
  })

  useEffect(() => {
    async function Track() {
      await Analytics.track(Analytics.events.NAVIGATE_TO_ORDER_DETAIL, {
        orderId: id
      })
    }
    Track()
  }, [])

  const cancelModalToggle = () => {
    setCancelModalVisible(!cancelModalVisible)
  }
  function onError(error) {

    FlashMessage({
      message: error.message
    })
  }

  const order = orders?.find(o => o?._id === id)
  useEffect(() => {
    const rCoords = order?.restaurant?.location?.coordinates
    const dCoords = order?.deliveryAddress?.location?.coordinates
    if (!rCoords || !dCoords) return
    let cancelled = false
    const url = `https://router.project-osrm.org/route/v1/driving/${rCoords[0]},${rCoords[1]};${dCoords[0]},${dCoords[1]}?overview=full&geometries=geojson`
    fetch(url)
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return
        const route = json?.routes?.[0]
        const raw = route?.geometry?.coordinates
        if (Array.isArray(raw) && raw.length > 1) {
          setRouteCoords(raw.map(([lng, lat]) => [lat, lng]))
          setRouteStats({
            km: (Number(route.distance || 0) / 1000).toFixed(1),
            mins: Math.max(2, Math.round(Number(route.duration || 0) / 60))
          })
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [order?._id])
  const { data: riderData, subscribeToMore: subscribeRider } = useQuery(RIDER_Q, {
    variables: { id: order?.rider?._id },
    skip: !order?.rider?._id,
    fetchPolicy: 'network-only'
  })

  useEffect(() => {
    if (!order?.rider?._id) return
    const unsub = subscribeRider({
      document: RIDER_LOC_SUB,
      variables: { riderId: order.rider._id },
      updateQuery: (prev, { subscriptionData }) => {
        if (!subscriptionData.data) return prev
        return {
          rider: {
            ...prev?.rider,
            ...subscriptionData.data.subscriptionRiderLocation
          }
        }
      }
    })
    return () => {
      if (typeof unsub === 'function') unsub()
    }
  }, [order?.rider?._id])

  useEffect(() => {
    props.navigation.setOptions({
      headerRight: () => HelpButton({ iconBackground: currentTheme.main, navigation, t }),
      headerTitle: `${order ? order?.deliveryAddress?.deliveryAddress?.substr(0, 15) : ""}...`,
      headerTitleStyle: { color: currentTheme.newFontcolor },
      headerStyle: { backgroundColor: currentTheme.newheaderBG }
    })
  }, [orders])

  if (loadingOrders || !order) {
    return (
      <Spinner
        backColor={currentTheme.themeBackground}
        spinnerColor={currentTheme.main}
      />
    )
  }
  if (errorOrders) return <TextError text={JSON.stringify(errorOrders)} />

  const remainingTime = calulateRemainingTime(order)
  const {
    _id,
    restaurant,
    deliveryAddress,
    items,
    tipping: tip,
    taxationAmount: tax,
    orderAmount: total,
    deliveryCharges
  } = order
  const subTotal = total - tip - tax - deliveryCharges
  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          backgroundColor: currentTheme.themeBackground,
          paddingBottom: scale(150)
        }}
        showsVerticalScrollIndicator={false}
        overScrollMode='never'
      >
        {![ORDER_STATUS_ENUM.CANCELLED, ORDER_STATUS_ENUM.DELIVERED].includes(
          order.orderStatus
        ) && (
          <View style={{ height: HEIGHT * 0.38 }}>
            <OsmMapView
              ref={(c) => (mapView.current = c)}
              style={{ flex: 1 }}
              darkMode={themeContext.ThemeValue === 'Dark'}
              initialRegion={{
                latitude:
                  (+deliveryAddress.location.coordinates[1] +
                    +restaurant.location.coordinates[1]) /
                  2,
                longitude:
                  (+deliveryAddress.location.coordinates[0] +
                    +restaurant.location.coordinates[0]) /
                  2,
                latitudeDelta: 0.03,
                longitudeDelta: 0.03
              }}
              markers={[
                {
                  latitude: +restaurant.location.coordinates[1],
                  longitude: +restaurant.location.coordinates[0],
                  color: '#F59E0B',
                  emoji: '🍽️',
                  label: restaurant.name
                },
                {
                  latitude: +deliveryAddress.location.coordinates[1],
                  longitude: +deliveryAddress.location.coordinates[0],
                  color: '#10B981',
                  emoji: '🏠',
                  label: 'Delivery'
                },
                ...(riderData?.rider?.location?.coordinates
                  ? [
                      {
                        latitude: parseFloat(riderData.rider.location.coordinates[1]),
                        longitude: parseFloat(riderData.rider.location.coordinates[0]),
                        color: '#F72C5B',
                        emoji: '🛵',
                        label: order.rider?.name || 'Rider'
                      }
                    ]
                  : order.rider?.location?.coordinates
                    ? [
                        {
                          latitude: parseFloat(order.rider.location.coordinates[1]),
                          longitude: parseFloat(order.rider.location.coordinates[0]),
                          color: '#F72C5B',
                          emoji: '🛵',
                          label: order.rider?.name || 'Rider'
                        }
                      ]
                    : [])
              ]}
              routeLine={{
                origin: {
                  latitude: +restaurant.location.coordinates[1],
                  longitude: +restaurant.location.coordinates[0]
                },
                destination: {
                  latitude: +deliveryAddress.location.coordinates[1],
                  longitude: +deliveryAddress.location.coordinates[0]
                },
                coordinates: routeCoords,
                color: currentTheme.main
              }}
            />
            {routeStats && (
              <View
                style={{
                  position: 'absolute',
                  bottom: scale(10),
                  left: scale(10),
                  backgroundColor: 'rgba(17, 24, 39, 0.86)',
                  paddingHorizontal: scale(10),
                  paddingVertical: scale(6),
                  borderRadius: scale(12),
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: scale(6)
                }}
              >
                <MaterialIcons name='directions-bike' size={15} color='#34D399' />
                <TextDefault small bolder textColor='#FFFFFF'>
                  {routeStats.km} km live route • ~{routeStats.mins} min drive
                </TextDefault>
              </View>
            )}
          </View>
        )}
        {order.orderStatus !== ORDER_STATUS_ENUM.CANCELLED && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginHorizontal: scale(14),
              marginTop: scale(12),
              padding: scale(10),
              borderRadius: scale(12),
              backgroundColor: currentTheme.gray100 || '#F3F4F6'
            }}
          >
            {['PENDING', 'ACCEPTED', 'ASSIGNED', 'PICKED', 'DELIVERED'].map((st, idx) => {
              const orderFlow = ['PENDING', 'ACCEPTED', 'ASSIGNED', 'PICKED', 'DELIVERED']
              const currentIdx = orderFlow.indexOf(order.orderStatus)
              const done = currentIdx >= idx
              const labels = ['Placed', 'Preparing', 'Assigned', 'On Way', 'Delivered']
              return (
                <View key={st} style={{ alignItems: 'center', flex: 1 }}>
                  <View
                    style={{
                      width: scale(18),
                      height: scale(18),
                      borderRadius: scale(9),
                      backgroundColor: done ? currentTheme.main : '#D1D5DB',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <TextDefault small bolder textColor='#FFFFFF'>
                      {done ? '✓' : idx + 1}
                    </TextDefault>
                  </View>
                  <TextDefault
                    small
                    bolder={done}
                    textColor={done ? currentTheme.main : currentTheme.secondaryText}
                    style={{ marginTop: scale(4), fontSize: scale(9) }}
                    numberOfLines={1}
                  >
                    {labels[idx]}
                  </TextDefault>
                </View>
              )
            })}
          </View>
        )}
        <View
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            ...alignment.Pmedium
          }}
        >
          <OrderStatusImage status={order.orderStatus} />
          {order.orderStatus !== ORDER_STATUS_ENUM.DELIVERED && (
            <View
              style={{
                ...alignment.MTxSmall,
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              {![
                ORDER_STATUS_ENUM.PENDING,
                ORDER_STATUS_ENUM.CANCELLED
              ].includes(order.orderStatus) && (
                  <>
                    <TextDefault
                      style={{ ...alignment.MTxSmall }}
                      textColor={currentTheme.gray500}
                      H5
                    >
                      {t('estimatedDeliveryTime')}
                    </TextDefault>
                    <TextDefault
                      style={{ ...alignment.MTxSmall }}
                      Regular
                      textColor={currentTheme.gray900}
                      H1
                      bolder
                    >
                      {remainingTime}-{remainingTime + 5} {t('mins')}
                    </TextDefault>
                    <ProgressBar
                      configuration={configuration}
                      currentTheme={currentTheme}
                      item={order}
                      navigation={navigation}
                    />
                  </>
                )}
              <TextDefault
                H5
                style={{ ...alignment.Mmedium, textAlign: 'center' }}
                textColor={currentTheme.gray600}
                bold
              >
                {' '}
                {t(checkStatus(order.orderStatus).statusText)}
              </TextDefault>
            </View>
          )}
        </View>
        <Instructions title={'Instructions'} theme={currentTheme} message={order.instructions} />
        <Detail
          navigation={props.navigation}
          currencySymbol={configuration.currencySymbol}
          items={items}
          from={restaurant.name}
          orderNo={order.orderId}
          deliveryAddress={deliveryAddress.deliveryAddress}
          subTotal={subTotal}
          tip={tip}
          tax={tax}
          deliveryCharges={deliveryCharges}
          total={total}
          theme={currentTheme}
          id={_id}
          rider={order.rider}
          orderStatus={order.orderStatus}
        />
        <View style={{ marginHorizontal: scale(14), marginTop: scale(10), marginBottom: scale(14) }}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={async () => {
              const sym = configuration.currencySymbol || '₹'
              const itemLines = (items || [])
                .map(
                  (it) =>
                    `${it.quantity}x ${it.title} - ${sym}${(
                      Number(it.variation?.price || 0) * Number(it.quantity || 1)
                    ).toFixed(2)}`
                )
                .join('\n')
              const receiptText = [
                `Folk Order Receipt`,
                `Order: #${order.orderId}`,
                `Kitchen: ${restaurant.name}`,
                `Status: ${order.orderStatus} | Payment: ${order.paymentMethod} (${order.paymentStatus || 'PENDING'})`,
                `Deliver To: ${deliveryAddress.deliveryAddress}`,
                `---`,
                itemLines,
                `---`,
                `Subtotal: ${sym}${Number(subTotal || 0).toFixed(2)}`,
                `Delivery: ${sym}${Number(deliveryCharges || 0).toFixed(2)}`,
                `Tax: ${sym}${Number(tax || 0).toFixed(2)}`,
                `Tip: ${sym}${Number(tip || 0).toFixed(2)}`,
                `Total Paid/Payable: ${sym}${Number(total || 0).toFixed(2)}`
              ].join('\n')
              try {
                await Share.share({
                  title: `Receipt #${order.orderId}`,
                  message: receiptText
                })
              } catch (e) {}
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: scale(8),
              paddingVertical: scale(12),
              borderRadius: scale(12),
              borderWidth: 1,
              borderColor: currentTheme.main,
              backgroundColor: 'rgba(247, 44, 91, 0.08)'
            }}
          >
            <MaterialIcons name='receipt-long' size={20} color={currentTheme.main} />
            <TextDefault bolder textColor={currentTheme.main}>
              Download / Share Order Receipt
            </TextDefault>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <View style={styles().bottomContainer(currentTheme)}>
        <PriceRow
          theme={currentTheme}
          title={t('total')}
          currency={configuration.currencySymbol}
          price={total.toFixed(2)}
        />
        {order.orderStatus === ORDER_STATUS_ENUM.PENDING && (
          <View style={{ margin: scale(20) }}>
            <Button
              text={t('cancelOrder')}
              buttonProps={{ onPress: cancelModalToggle }}
              buttonStyles={styles().cancelButtonContainer(currentTheme)}
              textProps={{ textColor: currentTheme.red600 }}
              textStyles={{ ...alignment.Pmedium }}
            />
          </View>
        )}
      </View>
      <CancelModal
        theme={currentTheme}
        modalVisible={cancelModalVisible}
        setModalVisible={cancelModalToggle}
        cancelOrder={cancelOrder}
        loading={loadingCancel}
        orderStatus={order.orderStatus}
      />
    </View>
  )
}

export const OrderStatusImage = ({ status }) => {
  let imagePath = null;
  switch (status) {
    case ORDER_STATUS_ENUM.PENDING:
      imagePath = require('../../assets/SVG/order-placed.json')
      break
    case ORDER_STATUS_ENUM.ACCEPTED:
      imagePath = require('../../assets/SVG/order-tracking-preparing.json')
      break
    case ORDER_STATUS_ENUM.ASSIGNED:
      imagePath = require('../../assets/SVG/food-picked.json')
      break
    case ORDER_STATUS_ENUM.COMPLETED:
      imagePath = require('../../assets/SVG/place-order.json')
      break
    case ORDER_STATUS_ENUM.DELIVERED:
      imagePath = require('../../assets/SVG/place-order.json')
      break
  }

  if (!imagePath) return null

  return <LottieView
    style={{
      width: 250,
      height: 250
    }}
    source={imagePath}
    autoPlay
    loop
  />


}

export default OrderDetail
