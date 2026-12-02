import React, { useContext, useEffect, useLayoutEffect, useState } from 'react'
import {
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { HeaderBackButton } from '@react-navigation/elements'
import { MaterialIcons, Ionicons } from '@expo/vector-icons'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import { theme } from '../../utils/themeColors'
import TextDefault from '../../components/Text/TextDefault/TextDefault'
import OrdersContext from '../../context/Orders'
import { scale } from '../../utils/scaling'
import { getWallet } from '../../localBackend/walletStore'
import { selectionTick } from '../../utils/haptics'

export default function Notifications({ navigation }) {
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]
  const isDark = themeContext.ThemeValue === 'Dark'
  const { orders } = useContext(OrdersContext)
  const [walletTx, setWalletTx] = useState([])

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Notifications',
      headerTitleAlign: 'center',
      headerStyle: { backgroundColor: currentTheme.newheaderBG, elevation: 0 },
      headerTitleStyle: { color: currentTheme.newFontcolor, fontWeight: 'bold' },
      headerLeft: () => (
        <HeaderBackButton
          truncatedLabel=''
          backImage={() => (
            <MaterialIcons
              name='arrow-back'
              size={25}
              color={currentTheme.newIconColor}
            />
          )}
          onPress={() => navigation.goBack()}
        />
      )
    })
  }, [navigation, currentTheme])

  useEffect(() => {
    getWallet()
      .then((w) => setWalletTx(w?.transactions || []))
      .catch(() => {})
  }, [])

  const orderItems = (orders || []).slice(0, 10).map((o) => ({
    id: `ord_notif_${o._id}`,
    icon: o.orderStatus === 'DELIVERED' ? 'check-circle' : 'delivery-dining',
    color: o.orderStatus === 'CANCELLED' ? '#EF4444' : '#10B981',
    title: `Order #${o.orderId} • ${o.orderStatus}`,
    body: `${o.restaurant?.name || 'Kitchen'} • ₹${Number(o.orderAmount || 0).toFixed(2)}`,
    time: new Date(o.createdAt || Date.now()).toLocaleString(),
    onPress: () => navigation.navigate('OrderDetail', { _id: o._id })
  }))

  const walletItems = (walletTx || []).slice(0, 5).map((tx) => ({
    id: `wal_notif_${tx.id}`,
    icon: 'account-balance-wallet',
    color: tx.type === 'CREDIT' ? '#6366F1' : '#F59E0B',
    title: tx.title,
    body: `${tx.type === 'CREDIT' ? '+' : '-'}₹${Number(tx.amount || 0).toFixed(2)} DX Cash`,
    time: new Date(tx.createdAt || Date.now()).toLocaleString(),
    onPress: () => navigation.navigate('Wallet')
  }))

  const promoItems = [
    {
      id: 'promo_welcome',
      icon: 'local-offer',
      color: '#F72C5B',
      title: 'Flat 20% OFF with WELCOME20',
      body: 'Tap to browse live kitchens and apply at Checkout',
      time: 'Active Offer',
      onPress: () => navigation.navigate('Main')
    }
  ]

  const feed = [...orderItems, ...walletItems, ...promoItems]

  return (
    <SafeAreaView
      edges={['bottom', 'left', 'right']}
      style={{ flex: 1, backgroundColor: currentTheme.themeBackground }}
    >
      <FlatList
        data={feed}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: scale(14), paddingBottom: scale(30) }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: scale(60) }}>
            <Ionicons
              name='notifications-off-outline'
              size={48}
              color={currentTheme.secondaryText}
            />
            <TextDefault
              H5
              bold
              textColor={currentTheme.secondaryText}
              style={{ marginTop: scale(10) }}
            >
              No notifications yet
            </TextDefault>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              selectionTick()
              item.onPress && item.onPress()
            }}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? '#18181B' : '#FFFFFF',
                borderColor: isDark ? '#27272A' : '#E5E7EB'
              }
            ]}
          >
            <View style={[styles.iconWrap, { backgroundColor: `${item.color}18` }]}>
              <MaterialIcons name={item.icon} size={22} color={item.color} />
            </View>
            <View style={{ flex: 1 }}>
              <TextDefault bolder textColor={currentTheme.fontMainColor}>
                {item.title}
              </TextDefault>
              <TextDefault
                small
                textColor={currentTheme.secondaryText}
                style={{ marginTop: scale(2) }}
              >
                {item.body}
              </TextDefault>
              <TextDefault
                small
                textColor={currentTheme.fontFifthColor || currentTheme.secondaryText}
                style={{ marginTop: scale(4), fontSize: scale(10) }}
              >
                {item.time}
              </TextDefault>
            </View>
            <MaterialIcons
              name='chevron-right'
              size={20}
              color={currentTheme.secondaryText}
            />
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(12),
    borderRadius: scale(14),
    borderWidth: 1,
    marginBottom: scale(10),
    gap: scale(12)
  },
  iconWrap: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center'
  }
})
