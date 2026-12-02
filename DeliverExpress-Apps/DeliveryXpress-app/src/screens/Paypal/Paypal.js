import React, { useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { WebView } from 'react-native-webview'
import { FontAwesome, Ionicons } from '@expo/vector-icons'
import gql from 'graphql-tag'
import { myOrders } from '../../apollo/queries'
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
const PAYPAL_CLIENT_STORAGE_KEY = '@folk_paypal_client_id'
const INR_TO_USD = 85

function Paypal(props) {
  const Analytics = analytics()
  const { t } = useTranslation()
  const { clearCart, profile } = useContext(UserContext)
  const { reFetchOrders } = useContext(OrdersContext)
  const configuration = useContext(ConfigurationContext)
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]
  const client = useApolloClient()

  const { _id, amount, currency } = props.route.params || {}
  const [displayAmount, setDisplayAmount] = useState(
    amount != null ? Number(amount).toFixed(2) : '0.00'
  )
  const [paypalEmail, setPaypalEmail] = useState(
    profile?.email || 'demo@folk.app'
  )
  const [customClientId, setCustomClientId] = useState('')
  const [showSdkWebView, setShowSdkWebView] = useState(false)
  const [processing, setProcessing] = useState(false)

  const configClientId =
    configuration?.clientId &&
    !configuration.clientId.includes('local_deliverxpress')
      ? configuration.clientId
      : ''
  const activeClientId = (customClientId || configClientId || '').trim()
  const hasRealClientId = activeClientId.length > 16

  const activeCurrency = currency || configuration?.currency || 'INR'
  const paypalUsdAmount = useMemo(() => {
    const num = Number(displayAmount || 0)
    if (activeCurrency === 'INR') {
      return Math.max(0.5, num / INR_TO_USD).toFixed(2)
    }
    return Math.max(0.5, num).toFixed(2)
  }, [displayAmount, activeCurrency])

  useEffect(() => {
    Analytics.track(Analytics.events.NAVIGATE_TO_PAYPAL)
    AsyncStorage.getItem(PAYPAL_CLIENT_STORAGE_KEY)
      .then((saved) => {
        if (saved) setCustomClientId(saved)
      })
      .catch(() => {})
    if (amount == null && _id) {
      getOrderById(_id).then((o) => {
        if (o?.orderAmount != null) setDisplayAmount(Number(o.orderAmount).toFixed(2))
      })
    }
  }, [])

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerRight: null,
      title: t('paypalCheckout'),
      headerStyle: { backgroundColor: currentTheme.newheaderBG },
      headerTintColor: currentTheme.newFontcolor
    })
  }, [props.navigation])

  const finalizePaidOrder = async (msg = 'PayPal payment approved!') => {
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
      FlashMessage({ message: e?.message || 'PayPal payment failed' })
      setProcessing(false)
    }
  }

  const handlePayWithPaypal = async () => {
    if (hasRealClientId) {
      await AsyncStorage.setItem(PAYPAL_CLIENT_STORAGE_KEY, activeClientId).catch(() => {})
      setShowSdkWebView(true)
      return
    }
    if (!paypalEmail.includes('@')) {
      FlashMessage({ message: 'Please enter a valid PayPal email' })
      return
    }
    setProcessing(true)
    await new Promise((res) => setTimeout(res, 1100))
    await finalizePaidOrder('PayPal Sandbox payment approved!')
  }

  const paypalSdkHtml = useMemo(() => {
    if (!hasRealClientId) return ''
    const sdkCurrency = activeCurrency === 'INR' ? 'USD' : activeCurrency
    return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    body { font-family: -apple-system, sans-serif; margin: 0; padding: 20px; background: #f8fafc; }
    .box { background: #fff; border-radius: 14px; padding: 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); }
    h3 { margin: 0 0 6px; color: #0f172a; }
    p { margin: 0 0 16px; color: #475569; font-size: 14px; }
  </style>
</head>
<body>
  <div class="box">
    <h3>Folk PayPal Checkout</h3>
    <p>Order #${_id || ''} • $${paypalUsdAmount} ${sdkCurrency}</p>
    <div id="paypal-button-container"></div>
  </div>
  <script src="https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(activeClientId)}&currency=${encodeURIComponent(sdkCurrency)}"></script>
  <script>
    if (window.paypal) {
      paypal.Buttons({
        createOrder: function(data, actions) {
          return actions.order.create({
            purchase_units: [{
              description: "Folk Order #${_id || ''}",
              amount: { value: "${paypalUsdAmount}" }
            }]
          });
        },
        onApprove: function(data, actions) {
          return actions.order.capture().then(function(details) {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'SUCCESS', details: details }));
          });
        },
        onCancel: function() {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'CANCEL' }));
        },
        onError: function(err) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ERROR', message: String(err) }));
        }
      }).render('#paypal-button-container');
    } else {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ERROR', message: 'Failed to load PayPal SDK. Check Client ID & internet.' }));
    }
  </script>
</body>
</html>`
  }, [activeClientId, hasRealClientId, _id, paypalUsdAmount, activeCurrency])

  if (showSdkWebView && hasRealClientId) {
    return (
      <View style={{ flex: 1, backgroundColor: currentTheme.themeBackground }}>
        <WebView
          source={{ html: paypalSdkHtml }}
          javaScriptEnabled
          domStorageEnabled
          startInLoadingState
          onMessage={async (event) => {
            try {
              const payload = JSON.parse(event.nativeEvent.data)
              if (payload.type === 'SUCCESS') {
                setShowSdkWebView(false)
                await finalizePaidOrder('PayPal payment captured!')
              } else if (payload.type === 'CANCEL') {
                setShowSdkWebView(false)
                FlashMessage({ message: 'PayPal payment cancelled' })
              } else if (payload.type === 'ERROR') {
                setShowSdkWebView(false)
                FlashMessage({ message: payload.message || 'PayPal SDK error' })
              }
            } catch (e) {}
          }}
        />
        <TouchableOpacity
          onPress={() => setShowSdkWebView(false)}
          style={[styles.cancelBtn, { margin: scale(12) }]}
        >
          <TextDefault bold textColor={currentTheme.fontSecondColor}>
            Back to PayPal Options
          </TextDefault>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: currentTheme.themeBackground }]}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps='handled'
    >
      <View style={[styles.card, { backgroundColor: currentTheme.newheaderBG }]}>
        <View style={styles.brandRow}>
          <FontAwesome name='paypal' size={scale(28)} color='#0070BA' />
          <View>
            <TextDefault H4 bolder textColor={currentTheme.newFontcolor}>
              PayPal Express Checkout
            </TextDefault>
            <TextDefault small textColor={currentTheme.fontSecondColor}>
              Order #{_id}
            </TextDefault>
          </View>
        </View>

        <View style={styles.amountBox}>
          <TextDefault textColor={currentTheme.fontSecondColor}>Amount Due</TextDefault>
          <View style={{ alignItems: 'flex-end' }}>
            <TextDefault H3 bolder textColor={currentTheme.main}>
              {configuration.currencySymbol || '₹'}
              {displayAmount} {activeCurrency}
            </TextDefault>
            {activeCurrency === 'INR' && hasRealClientId && (
              <TextDefault small textColor={currentTheme.fontSecondColor}>
                (≈ ${paypalUsdAmount} USD via PayPal)
              </TextDefault>
            )}
          </View>
        </View>

        <TextDefault small bold textColor={currentTheme.fontSecondColor}>
          PayPal Client ID (Sandbox or Live — optional for live SDK)
        </TextDefault>
        <TextInput
          value={customClientId}
          onChangeText={setCustomClientId}
          autoCapitalize='none'
          placeholder='Paste PayPal Client ID for live WebView SDK...'
          placeholderTextColor={currentTheme.fontSecondColor}
          style={[styles.input, { color: currentTheme.newFontcolor, marginBottom: scale(10) }]}
        />

        {!hasRealClientId && (
          <>
            <TextDefault small bold textColor={currentTheme.fontSecondColor}>
              PayPal Account Email (Sandbox Mode)
            </TextDefault>
            <TextInput
              value={paypalEmail}
              onChangeText={setPaypalEmail}
              autoCapitalize='none'
              keyboardType='email-address'
              placeholder='you@example.com'
              placeholderTextColor={currentTheme.fontSecondColor}
              style={[styles.input, { color: currentTheme.newFontcolor }]}
            />
          </>
        )}

        <View style={styles.secureRow}>
          <Ionicons name='shield-checkmark' size={15} color='#0070BA' />
          <TextDefault small textColor='#0070BA'>
            {hasRealClientId
              ? 'Live PayPal Smart Buttons SDK Ready'
              : 'Instant Sandbox Authorization (or paste PayPal Client ID above)'}
          </TextDefault>
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={0.8}
        disabled={processing}
        onPress={handlePayWithPaypal}
        style={styles.paypalBtn}
      >
        {processing ? (
          <ActivityIndicator color='#fff' />
        ) : (
          <TextDefault H4 bolder textColor='#fff'>
            {hasRealClientId ? 'Open PayPal Checkout' : 'Pay Now with PayPal'}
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
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: scale(16), gap: scale(16) },
  card: {
    borderRadius: scale(14),
    padding: scale(16),
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
    marginBottom: scale(14)
  },
  amountBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(12),
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: scale(14)
  },
  input: {
    marginTop: scale(6),
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: scale(10),
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
    fontSize: scale(14)
  },
  secureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    marginTop: scale(12)
  },
  paypalBtn: {
    backgroundColor: '#0070BA',
    borderRadius: scale(12),
    paddingVertical: scale(15),
    alignItems: 'center'
  },
  cancelBtn: {
    paddingVertical: scale(10),
    alignItems: 'center'
  }
})

export default Paypal
