import React, { useContext, useMemo } from 'react'
import { View, TouchableOpacity, StyleSheet } from 'react-native'
import { MaterialIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import UserContext from '../../context/User'
import ConfigurationContext from '../../context/Configuration'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import { theme } from '../../utils/themeColors'
import TextDefault from '../Text/TextDefault/TextDefault'
import { useRestaurant } from '../../ui/hooks'
import { scale } from '../../utils/scaling'

/**
 * Sticky floating cart summary bar shown on discovery screens whenever items are in cart.
 */
export default function FloatingCartBar({ bottomOffset = 14 }) {
  const navigation = useNavigation()
  const { cart, cartCount, restaurant: restaurantId } = useContext(UserContext)
  const configuration = useContext(ConfigurationContext)
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]
  const { data } = useRestaurant(restaurantId)

  const summary = useMemo(() => {
    if (!cart || cart.length === 0) return null
    const rest = data?.restaurant
    const foods = rest?.categories?.flatMap((c) => c.foods || []) || []
    let total = 0
    cart.forEach((item) => {
      const food = foods.find((f) => f._id === item._id)
      const variation = food?.variations?.find((v) => v._id === item.variation?._id)
      let itemPrice = Number(variation?.price || item.price || 0)
      if (item.addons && rest?.options) {
        item.addons.forEach((a) => {
          a.options?.forEach((o) => {
            const opt = rest.options.find((ro) => ro._id === o._id)
            if (opt) itemPrice += Number(opt.price || 0)
          })
        })
      }
      total += itemPrice * (item.quantity || 1)
    })
    return {
      restaurantName: rest?.name || 'Your Cart',
      total: total.toFixed(0)
    }
  }, [cart, data])

  if (!cartCount || cartCount <= 0 || !summary) return null

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => navigation.navigate('Cart')}
      style={[
        styles.container,
        {
          bottom: scale(bottomOffset),
          backgroundColor: currentTheme.main,
          shadowColor: '#000'
        }
      ]}
    >
      <View style={styles.leftRow}>
        <View style={styles.badge}>
          <MaterialIcons name='shopping-bag' size={scale(18)} color='#FFFFFF' />
        </View>
        <View style={{ flex: 1 }}>
          <TextDefault small bold textColor='rgba(255,255,255,0.9)' numberOfLines={1}>
            {summary.restaurantName}
          </TextDefault>
          <TextDefault bolder H5 textColor='#FFFFFF' numberOfLines={1}>
            {cartCount} {cartCount === 1 ? 'item' : 'items'} • {configuration.currencySymbol || '₹'}
            {summary.total}
          </TextDefault>
        </View>
      </View>

      <View style={styles.ctaPill}>
        <TextDefault small bolder textColor='#111827'>
          View Cart
        </TextDefault>
        <MaterialIcons name='arrow-forward' size={scale(15)} color='#111827' />
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: scale(14),
    right: scale(14),
    borderRadius: scale(16),
    paddingHorizontal: scale(14),
    paddingVertical: scale(11),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    zIndex: 40
  },
  leftRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    marginRight: scale(10)
  },
  badge: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(10),
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  ctaPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: scale(12),
    paddingVertical: scale(7),
    borderRadius: scale(12),
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4)
  }
})
