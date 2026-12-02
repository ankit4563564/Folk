import React, { useContext, useEffect, useLayoutEffect, useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native'
import { FontAwesome, Ionicons } from '@expo/vector-icons'
import { myOrders } from '../../apollo/queries'
import gql from 'graphql-tag'
import { useApolloClient } from '@apollo/client'
import UserContext from '../../context/User'
import OrdersContext from '../../context/Orders'
import ConfigurationContext from '../../context/Configuration'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import { theme } from '../../utils/themeColors'
import TextDefault from '../../components/Text/TextDefault/TextDefault'
import { FlashMessage } from '../../ui/FlashMessage/FlashMessage'
import analytics from '../../utils/analytics'
import { useTranslation } from 'react-i18next'
import { scale } from '../../utils/scaling'
import { getOrderById, markOrderPaid } from '../../localBackend/localStore'

const MYORDERS = gql`
  ${myOrders}
`

function StripeCheckout(props) {
  const Analytics = analytics()
  const { t } = useTranslation()
  const { clearCart } = useContext(UserContext)
  const { reFetchOrders } = useContext(OrdersContext)
  const configuration = useContext(ConfigurationContext)
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]
  const client = useApolloClient()

  const { _id, amount, email, currency } = props.route.params || {}
  const [displayAmount, setDisplayAmount] = useState(
    amount != null ? Number(amount).toFixed(2) : '0.00'
  )
  const [cardName, setCardName] = useState('Alex Morgan')
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242')
  const [expiry, setExpiry] = useState('12/28')
  const [cvc, setCvc] = useState('424')
  const [processing, setProcessing] = useState(false)

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerRight: null,
      title: t('stripeCheckout'),
      headerStyle: { backgroundColor: currentTheme.newheaderBG },
      headerTintColor: currentTheme.newFontcolor
    })
  }, [props.navigation])

  useEffect(() => {
    Analytics.track(Analytics.events.NAVIGATE_TO_STRIPE)
    if (amount == null && _id) {
      getOrderById(_id).then((o) => {
        if (o?.orderAmount != null) setDisplayAmount(Number(o.orderAmount).toFixed(2))
      })
    }
  }, [])

  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16)
    return digits.replace(/(.{4})/g, '$1 ').trim()
  }

  const handlePay = async () => {
    const digits = cardNumber.replace(/\D/g, '')
    if (!cardName.trim() || digits.length < 12 || expiry.length < 4 || cvc.length < 3) {
      FlashMessage({ message: 'Please enter valid card details' })
      return
    }
    setProcessing(true)
    try {
      await new Promise((res) => setTimeout(res, 1100))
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
      FlashMessage({ message: 'Payment successful!' })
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
      FlashMessage({ message: e?.message || 'Payment failed' })
      setProcessing(false)
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: currentTheme.themeBackground }]}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps='handled'>
        <View style={[styles.summaryCard, { backgroundColor: currentTheme.newheaderBG }]}>
          <View style={styles.rowBetween}>
            <View style={styles.brandRow}>
              <FontAwesome name='cc-stripe' size={scale(26)} color='#635BFF' />
              <TextDefault H4 bolder textColor={currentTheme.newFontcolor}>
                Card Payment
              </TextDefault>
            </View>
            <TextDefault H4 bolder textColor={currentTheme.main}>
              {configuration.currencySymbol || '$'}
              {displayAmount} {currency || ''}
            </TextDefault>
          </View>
          <TextDefault small textColor={currentTheme.fontSecondColor}>
            Order #{_id} {email ? `• ${email}` : ''}
          </TextDefault>
        </View>

        <View style={[styles.formCard, { backgroundColor: currentTheme.newheaderBG }]}>
          <TextDefault small bold textColor={currentTheme.fontSecondColor}>
            Cardholder Name
          </TextDefault>
          <TextInput
            value={cardName}
            onChangeText={setCardName}
            placeholder='Full name on card'
            placeholderTextColor={currentTheme.fontSecondColor}
            style={[styles.input, { color: currentTheme.newFontcolor }]}
          />

          <TextDefault small bold textColor={currentTheme.fontSecondColor}>
            Card Number
          </TextDefault>
          <TextInput
            value={cardNumber}
            onChangeText={(v) => setCardNumber(formatCardNumber(v))}
            keyboardType='numeric'
            placeholder='4242 4242 4242 4242'
            placeholderTextColor={currentTheme.fontSecondColor}
            style={[styles.input, { color: currentTheme.newFontcolor }]}
          />

          <View style={styles.halfRow}>
            <View style={styles.halfCol}>
              <TextDefault small bold textColor={currentTheme.fontSecondColor}>
                Expiry (MM/YY)
              </TextDefault>
              <TextInput
                value={expiry}
                onChangeText={(v) => setExpiry(v.slice(0, 5))}
                placeholder='12/28'
                placeholderTextColor={currentTheme.fontSecondColor}
                style={[styles.input, { color: currentTheme.newFontcolor }]}
              />
            </View>
            <View style={styles.halfCol}>
              <TextDefault small bold textColor={currentTheme.fontSecondColor}>
                CVC
              </TextDefault>
              <TextInput
                value={cvc}
                onChangeText={(v) => setCvc(v.replace(/\D/g, '').slice(0, 4))}
                keyboardType='numeric'
                secureTextEntry
                placeholder='424'
                placeholderTextColor={currentTheme.fontSecondColor}
                style={[styles.input, { color: currentTheme.newFontcolor }]}
              />
            </View>
          </View>

          <View style={styles.secureRow}>
            <Ionicons name='lock-closed' size={14} color='#10B981' />
            <TextDefault small textColor='#10B981'>
              Encrypted Test Checkout (Demo card pre-filled)
            </TextDefault>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          disabled={processing}
          onPress={handlePay}
          style={[styles.payBtn, { backgroundColor: currentTheme.main }]}
        >
          {processing ? (
            <ActivityIndicator color='#fff' />
          ) : (
            <TextDefault H4 bolder textColor='#fff'>
              Pay {configuration.currencySymbol || '$'}
              {displayAmount}
            </TextDefault>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          disabled={processing}
          onPress={() => props.navigation.goBack()}
          style={styles.cancelBtn}
        >
          <TextDefault bold textColor={currentTheme.fontSecondColor}>
            Cancel & Return to Checkout
          </TextDefault>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: scale(16), gap: scale(16) },
  summaryCard: {
    borderRadius: scale(12),
    padding: scale(16),
    gap: scale(8),
    borderWidth: 1,
    borderColor: '#333'
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: scale(10) },
  formCard: {
    borderRadius: scale(12),
    padding: scale(16),
    gap: scale(10),
    borderWidth: 1,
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
  halfRow: { flexDirection: 'row', gap: scale(12) },
  halfCol: { flex: 1, gap: scale(6) },
  secureRow: { flexDirection: 'row', alignItems: 'center', gap: scale(6), marginTop: scale(4) },
  payBtn: {
    borderRadius: scale(12),
    paddingVertical: scale(14),
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelBtn: {
    paddingVertical: scale(10),
    alignItems: 'center'
  }
})

export default StripeCheckout
