import React, { useContext, useEffect, useLayoutEffect, useState } from 'react'
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native'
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

const MYORDERS = gql`
  ${myOrders}
`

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
    profile?.email || 'demo@deliverxpress.com'
  )
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    Analytics.track(Analytics.events.NAVIGATE_TO_PAYPAL)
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

  const handlePayWithPaypal = async () => {
    if (!paypalEmail.includes('@')) {
      FlashMessage({ message: 'Please enter a valid PayPal email' })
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
      FlashMessage({ message: 'PayPal payment approved!' })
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
          <TextDefault H3 bolder textColor={currentTheme.main}>
            {configuration.currencySymbol || '$'}
            {displayAmount} {currency || ''}
          </TextDefault>
        </View>

        <TextDefault small bold textColor={currentTheme.fontSecondColor}>
          PayPal Account Email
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

        <View style={styles.secureRow}>
          <Ionicons name='shield-checkmark' size={15} color='#0070BA' />
          <TextDefault small textColor='#0070BA'>
            Instant Sandbox PayPal Authorization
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
            Pay Now with PayPal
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
    borderRadius: scale(12),
    padding: scale(16),
    gap: scale(12),
    borderWidth: 1,
    borderColor: '#333'
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: scale(12) },
  amountBox: {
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
  secureRow: { flexDirection: 'row', alignItems: 'center', gap: scale(6) },
  paypalBtn: {
    backgroundColor: '#0070BA',
    borderRadius: scale(12),
    paddingVertical: scale(14),
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelBtn: { paddingVertical: scale(10), alignItems: 'center' }
})

export default Paypal
