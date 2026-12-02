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
import AsyncStorage from '@react-native-async-storage/async-storage'
import { WebView } from 'react-native-webview'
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
import { successFeedback } from '../../utils/haptics'

const MYORDERS = gql`
  ${myOrders}
`
const STRIPE_LINK_STORAGE_KEY = '@folk_stripe_payment_link'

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
  const [stripeLink, setStripeLink] = useState('')
  const [showStripeWebView, setShowStripeWebView] = useState(false)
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
    AsyncStorage.getItem(STRIPE_LINK_STORAGE_KEY)
      .then((saved) => {
        if (saved) setStripeLink(saved)
      })
      .catch(() => {})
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

  const completePaidOrder = async (msg = 'Payment successful!') => {
    setProcessing(true)
    try {
      successFeedback()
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
      FlashMessage({ message: msg })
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

  const cleanLink = stripeLink.trim()
  const hasStripeLink = /^https:\/\/.+/i.test(cleanLink)

  const handleOpenLiveStripeLink = async () => {
    if (!hasStripeLink) {
      FlashMessage({ message: 'Enter a valid https:// Stripe Payment Link or Checkout URL' })
      return
    }
    await AsyncStorage.setItem(STRIPE_LINK_STORAGE_KEY, cleanLink).catch(() => {})
    setShowStripeWebView(true)
  }

  const handlePay = async () => {
    const digits = cardNumber.replace(/\D/g, '')
    if (!cardName.trim() || digits.length < 12 || expiry.length < 4 || cvc.length < 3) {
      FlashMessage({ message: 'Please enter valid card details' })
      return
    }
    setProcessing(true)
    await new Promise((res) => setTimeout(res, 1100))
    await completePaidOrder('Sandbox Card payment approved!')
  }

  if (showStripeWebView && hasStripeLink) {
    const sep = cleanLink.includes('?') ? '&' : '?'
    const checkoutUri = `${cleanLink}${sep}client_reference_id=${encodeURIComponent(_id || '')}${
      email ? `&prefilled_email=${encodeURIComponent(email)}` : ''
    }`
    return (
      <View style={{ flex: 1, backgroundColor: currentTheme.themeBackground }}>
        <WebView
          source={{ uri: checkoutUri }}
          javaScriptEnabled
          domStorageEnabled
          startInLoadingState
          onNavigationStateChange={(nav) => {
            const url = (nav?.url || '').toLowerCase()
            if (url.includes('success') || url.includes('checkout/session/complete')) {
              setShowStripeWebView(false)
              completePaidOrder('Live Stripe payment completed!')
            }
          }}
        />
        <View style={styles.webActions}>
          <TouchableOpacity
            onPress={() => {
              setShowStripeWebView(false)
              completePaidOrder('Stripe payment confirmed!')
            }}
            style={[styles.payBtn, { flex: 1, paddingVertical: scale(12) }]}
          >
            <TextDefault bolder textColor='#fff'>
              I Completed Payment ✓
            </TextDefault>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowStripeWebView(false)}
            style={[styles.cancelBtn, { paddingHorizontal: scale(14) }]}
          >
            <TextDefault bold textColor={currentTheme.fontSecondColor}>
              Back
            </TextDefault>
          </TouchableOpacity>
        </View>
      </View>
    )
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
              {configuration.currencySymbol || '₹'}
              {displayAmount} {currency || configuration.currency || 'INR'}
            </TextDefault>
          </View>
          <TextDefault small textColor={currentTheme.fontSecondColor}>
            Order #{_id} {email ? `• ${email}` : ''}
          </TextDefault>
        </View>

        <View style={[styles.formCard, { backgroundColor: currentTheme.newheaderBG }]}>
          <TextDefault small bold textColor={currentTheme.fontSecondColor}>
            Live Stripe Payment Link (optional — for real Stripe Checkout)
          </TextDefault>
          <TextInput
            value={stripeLink}
            onChangeText={setStripeLink}
            autoCapitalize='none'
            placeholder='https://buy.stripe.com/...'
            placeholderTextColor={currentTheme.fontSecondColor}
            style={[styles.input, { color: currentTheme.newFontcolor }]}
          />
          {hasStripeLink && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleOpenLiveStripeLink}
              style={[styles.payBtn, { backgroundColor: '#0EA5E9', marginTop: scale(10) }]}
            >
              <TextDefault bolder textColor='#fff'>
                Open Live Stripe Checkout →
              </TextDefault>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              props.navigation.replace('Paypal', { _id, amount: displayAmount, currency })
            }
            style={styles.paypalAltBtn}
          >
            <FontAwesome name='paypal' size={16} color='#0070BA' />
            <TextDefault small bolder textColor='#0070BA'>
              Pay Live with Debit / Credit Card via PayPal SDK →
            </TextDefault>
          </TouchableOpacity>
        </View>

        <View style={[styles.formCard, { backgroundColor: currentTheme.newheaderBG }]}>
          <TextDefault small bold textColor={currentTheme.fontSecondColor}>
            Sandbox Test Card (No real charge without backend sk_live key)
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
            <Ionicons name='lock-closed' size={15} color='#10B981' />
            <TextDefault small textColor='#10B981'>
              Sandbox Card Simulator • Use PayPal SDK or UPI for Live Charges
            </TextDefault>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          disabled={processing}
          onPress={handlePay}
          style={styles.payBtn}
        >
          {processing ? (
            <ActivityIndicator color='#fff' />
          ) : (
            <TextDefault H4 bolder textColor='#fff'>
              Pay {configuration.currencySymbol || '₹'}
              {displayAmount} (Sandbox Card)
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
  scroll: { padding: scale(16), gap: scale(14) },
  summaryCard: {
    borderRadius: scale(14),
    padding: scale(16),
    gap: scale(8),
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: scale(10) },
  formCard: {
    borderRadius: scale(14),
    padding: scale(16),
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: scale(10),
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
    marginTop: scale(6),
    marginBottom: scale(12),
    fontSize: scale(14)
  },
  halfRow: { flexDirection: 'row', gap: scale(12) },
  halfCol: { flex: 1 },
  secureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    marginTop: scale(4)
  },
  paypalAltBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(8),
    paddingVertical: scale(11),
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: '#0070BA',
    backgroundColor: 'rgba(0, 112, 186, 0.08)'
  },
  payBtn: {
    backgroundColor: '#635BFF',
    borderRadius: scale(12),
    paddingVertical: scale(15),
    alignItems: 'center'
  },
  cancelBtn: {
    paddingVertical: scale(10),
    alignItems: 'center'
  },
  webActions: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(12),
    gap: scale(10)
  }
})

export default StripeCheckout
