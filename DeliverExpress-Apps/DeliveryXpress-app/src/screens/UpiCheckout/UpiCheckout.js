import React, { useContext, useEffect, useLayoutEffect, useState } from 'react'
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import gql from 'graphql-tag'
import { useApolloClient } from '@apollo/client'
import { myOrders } from '../../apollo/queries'
import UserContext from '../../context/User'
import OrdersContext from '../../context/Orders'
import ConfigurationContext from '../../context/Configuration'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import { theme } from '../../utils/themeColors'
import TextDefault from '../../components/Text/TextDefault/TextDefault'
import { FlashMessage } from '../../ui/FlashMessage/FlashMessage'
import { scale } from '../../utils/scaling'
import { getOrderById, markOrderPaid } from '../../localBackend/localStore'

const UPI_STORAGE_KEY = '@deliverxpress_receiver_upi_id'

const MYORDERS = gql`
  ${myOrders}
`

export default function UpiCheckout(props) {
  const { clearCart } = useContext(UserContext)
  const { reFetchOrders } = useContext(OrdersContext)
  const configuration = useContext(ConfigurationContext)
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]
  const client = useApolloClient()

  const { _id, amount } = props.route.params || {}
  const [usdAmount, setUsdAmount] = useState(
    amount != null ? Number(amount) : 0
  )
  const [upiId, setUpiId] = useState('')
  const [utrRef, setUtrRef] = useState('')
  const [launchedUpi, setLaunchedUpi] = useState(false)
  const [confirming, setConfirming] = useState(false)

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerRight: null,
      title: 'UPI Payment (Free)',
      headerStyle: { backgroundColor: currentTheme.newheaderBG },
      headerTintColor: currentTheme.newFontcolor
    })
  }, [props.navigation])

  useEffect(() => {
    AsyncStorage.getItem(UPI_STORAGE_KEY)
      .then((saved) => {
        if (saved) setUpiId(saved)
      })
      .catch(() => {})
    if (amount == null && _id) {
      getOrderById(_id).then((o) => {
        if (o?.orderAmount != null) setUsdAmount(Number(o.orderAmount))
      })
    }
  }, [])

  const inrAmount = Math.max(1, Number((usdAmount || 0).toFixed(2)))
  const cleanUpi = upiId.trim()
  const isValidUpi = /^[\w.\-]+@[\w.\-]+$/.test(cleanUpi)

  const openUpiApp = async () => {
    if (!isValidUpi) {
      FlashMessage({ message: 'Enter a valid receiver UPI ID (e.g. name@okaxis)' })
      return
    }
    await AsyncStorage.setItem(UPI_STORAGE_KEY, cleanUpi).catch(() => {})
    const note = `Folk Order ${_id || ''}`.trim()
    const upiUrl =
      `upi://pay?pa=${encodeURIComponent(cleanUpi)}` +
      `&pn=${encodeURIComponent('Folk')}` +
      `&am=${encodeURIComponent(inrAmount.toFixed(2))}` +
      `&cu=INR` +
      `&tn=${encodeURIComponent(note)}`

    try {
      const supported = await Linking.canOpenURL(upiUrl)
      if (!supported) {
        FlashMessage({ message: 'No UPI app found on this device' })
        return
      }
      setLaunchedUpi(true)
      await Linking.openURL(upiUrl)
    } catch (err) {
      FlashMessage({ message: err?.message || 'Unable to open UPI app' })
    }
  }

  const handleConfirmPaid = async () => {
    setConfirming(true)
    try {
      const paidOrder = await markOrderPaid(_id)
      const result = await client.query({
        query: MYORDERS,
        fetchPolicy: 'network-only'
      })
      if (reFetchOrders) await reFetchOrders()
      const order =
        result?.data?.orders?.find((o) => o.orderId === _id || o._id === _id) ||
        paidOrder
      await clearCart()
      FlashMessage({
        message: utrRef.trim()
          ? `UPI Payment recorded (Ref: ${utrRef.trim()})`
          : 'UPI Payment confirmed!'
      })
      props.navigation.reset({
        routes: [
          { name: 'Main' },
          {
            name: 'OrderDetail',
            params: { _id: order?._id }
          }
        ]
      })
    } catch (e) {
      FlashMessage({ message: e?.message || 'Could not confirm order' })
      setConfirming(false)
    }
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: currentTheme.themeBackground }]}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps='handled'
    >
      <View style={[styles.card, { backgroundColor: currentTheme.newheaderBG }]}>
        <View style={styles.brandRow}>
          <MaterialCommunityIcons
            name='cellphone-nfc'
            size={scale(28)}
            color='#10B981'
          />
          <View style={{ flex: 1 }}>
            <TextDefault H4 bolder textColor={currentTheme.newFontcolor}>
              Pay via UPI (0% Fee)
            </TextDefault>
            <TextDefault small textColor={currentTheme.fontSecondColor}>
              Opens GPay, PhonePe, Paytm, or any UPI app
            </TextDefault>
          </View>
        </View>

        <View style={styles.amountRow}>
          <View>
            <TextDefault small textColor={currentTheme.fontSecondColor}>
              Order #{_id}
            </TextDefault>
            <TextDefault small textColor={currentTheme.fontSecondColor}>
              Live INR Payable
            </TextDefault>
          </View>
          <TextDefault H3 bolder textColor={currentTheme.main}>
            ₹{inrAmount.toFixed(2)}
          </TextDefault>
        </View>

        <TextDefault small bold textColor={currentTheme.fontSecondColor}>
          Receiver / Merchant UPI ID
        </TextDefault>
        <TextInput
          value={upiId}
          onChangeText={setUpiId}
          autoCapitalize='none'
          autoCorrect={false}
          placeholder='yourupi@okaxis / @ybl / @paytm'
          placeholderTextColor={currentTheme.fontSecondColor}
          style={[styles.input, { color: currentTheme.newFontcolor }]}
        />

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={openUpiApp}
          style={[
            styles.upiBtn,
            { backgroundColor: isValidUpi ? '#10B981' : '#555' }
          ]}
        >
          <Ionicons name='flash' size={18} color='#fff' />
          <TextDefault H4 bolder textColor='#fff'>
            Open UPI App & Pay ₹{inrAmount.toFixed(2)}
          </TextDefault>
        </TouchableOpacity>
      </View>

      <View style={[styles.card, { backgroundColor: currentTheme.newheaderBG }]}>
        <TextDefault bold textColor={currentTheme.newFontcolor}>
          {launchedUpi
            ? 'Completed payment in your UPI app?'
            : 'After paying in your UPI app'}
        </TextDefault>
        <TextInput
          value={utrRef}
          onChangeText={setUtrRef}
          placeholder='UPI Reference / UTR Number (optional)'
          placeholderTextColor={currentTheme.fontSecondColor}
          style={[styles.input, { color: currentTheme.newFontcolor }]}
        />
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={confirming}
          onPress={handleConfirmPaid}
          style={[styles.confirmBtn, { backgroundColor: currentTheme.main }]}
        >
          {confirming ? (
            <ActivityIndicator color='#fff' />
          ) : (
            <TextDefault H4 bolder textColor='#fff'>
              Confirm Payment & Track Order
            </TextDefault>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        disabled={confirming}
        onPress={() => props.navigation.goBack()}
        style={styles.cancelBtn}
      >
        <TextDefault bold textColor={currentTheme.fontSecondColor}>
          Cancel & Return to Checkout
        </TextDefault>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: scale(16), gap: scale(16) },
  card: {
    borderRadius: scale(12),
    padding: scale(16),
    gap: scale(12),
    borderWidth: 1,
    borderColor: '#333'
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: scale(12) },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(10),
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#333'
  },
  input: {
    borderWidth: 1,
    borderColor: '#555',
    borderRadius: scale(8),
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
    fontSize: scale(14)
  },
  upiBtn: {
    borderRadius: scale(10),
    paddingVertical: scale(13),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(8)
  },
  confirmBtn: {
    borderRadius: scale(10),
    paddingVertical: scale(13),
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelBtn: { paddingVertical: scale(10), alignItems: 'center' }
})
