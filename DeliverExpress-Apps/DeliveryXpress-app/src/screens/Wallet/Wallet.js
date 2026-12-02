import React, { useContext, useEffect, useLayoutEffect, useState } from 'react'
import {
  FlatList,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { MaterialIcons, Ionicons } from '@expo/vector-icons'
import { HeaderBackButton } from '@react-navigation/elements'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import { theme } from '../../utils/themeColors'
import TextDefault from '../../components/Text/TextDefault/TextDefault'
import { scale } from '../../utils/scaling'
import { creditWallet, getWallet } from '../../localBackend/walletStore'
import { FlashMessage } from '../../ui/FlashMessage/FlashMessage'
import { lightImpact, successFeedback } from '../../utils/haptics'
import AsyncStorage from '@react-native-async-storage/async-storage'

const CLAIMED_BONUS_KEY = '@deliverxpress_wallet_bonus_claimed'

export default function Wallet({ navigation }) {
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]
  const isDark = themeContext.ThemeValue === 'Dark'
  const [wallet, setWallet] = useState({ balance: 0, transactions: [] })
  const [bonusClaimed, setBonusClaimed] = useState(false)

  const loadWallet = async () => {
    const [w, claimed] = await Promise.all([
      getWallet(),
      AsyncStorage.getItem(CLAIMED_BONUS_KEY)
    ])
    setWallet(w)
    setBonusClaimed(claimed === 'true')
  }

  useEffect(() => {
    const unsub = navigation.addListener('focus', loadWallet)
    loadWallet()
    return unsub
  }, [navigation])

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'DX Wallet & Cashback',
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

  const handleClaimCashbackPass = async () => {
    if (bonusClaimed) return
    successFeedback()
    await AsyncStorage.setItem(CLAIMED_BONUS_KEY, 'true')
    const updated = await creditWallet(25, 'VIP Loyalty Bonus')
    setWallet(updated)
    setBonusClaimed(true)
    FlashMessage({ message: '₹25 DX Cash added to your wallet!' })
  }

  return (
    <SafeAreaView
      edges={['bottom', 'left', 'right']}
      style={{ flex: 1, backgroundColor: currentTheme.themeBackground }}
    >
      <ScrollView
        contentContainerStyle={{ padding: scale(16), paddingBottom: scale(40) }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.balanceCard}>
          <View style={styles.balanceRow}>
            <View>
              <TextDefault small bold textColor='rgba(255,255,255,0.8)'>
                AVAILABLE DX CASH
              </TextDefault>
              <TextDefault H1 bolder textColor='#FFFFFF' style={{ marginTop: scale(4) }}>
                ₹{Number(wallet.balance || 0).toFixed(2)}
              </TextDefault>
            </View>
            <View style={styles.walletIconBox}>
              <Ionicons name='wallet' size={28} color='#FFFFFF' />
            </View>
          </View>
          <TextDefault small textColor='rgba(255,255,255,0.88)' style={{ marginTop: scale(10) }}>
            Earn 5% instant DX Cashback on every paid & delivered order. Toggle DX Wallet in Checkout anytime!
          </TextDefault>

          <View style={styles.cardActions}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                lightImpact()
                navigation.navigate('Main')
              }}
              style={styles.primaryPill}
            >
              <TextDefault small bolder textColor='#F72C5B'>
                Order & Earn 5%
              </TextDefault>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={bonusClaimed}
              onPress={handleClaimCashbackPass}
              style={[
                styles.secondaryPill,
                bonusClaimed && { opacity: 0.65 }
              ]}
            >
              <TextDefault small bolder textColor='#FFFFFF'>
                {bonusClaimed ? 'VIP Bonus Claimed ✓' : 'Claim +₹25 Bonus'}
              </TextDefault>
            </TouchableOpacity>
          </View>
        </View>

        <TextDefault
          H4
          bolder
          textColor={currentTheme.fontMainColor}
          style={{ marginTop: scale(20), marginBottom: scale(10) }}
        >
          Recent Transactions ({(wallet.transactions || []).length})
        </TextDefault>

        <FlatList
          data={wallet.transactions || []}
          scrollEnabled={false}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <TextDefault textColor={currentTheme.secondaryText}>
              No wallet transactions yet.
            </TextDefault>
          }
          renderItem={({ item }) => {
            const isCredit = item.type === 'CREDIT'
            return (
              <View
                style={[
                  styles.txRow,
                  {
                    backgroundColor: isDark ? '#18181B' : '#FFFFFF',
                    borderColor: isDark ? '#27272A' : '#E5E7EB'
                  }
                ]}
              >
                <View
                  style={[
                    styles.txBadge,
                    {
                      backgroundColor: isCredit
                        ? 'rgba(16,185,129,0.14)'
                        : 'rgba(247,44,91,0.12)'
                    }
                  ]}
                >
                  <MaterialIcons
                    name={isCredit ? 'south-west' : 'north-east'}
                    size={18}
                    color={isCredit ? '#10B981' : '#F72C5B'}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <TextDefault bolder textColor={currentTheme.fontMainColor}>
                    {item.title}
                  </TextDefault>
                  <TextDefault small textColor={currentTheme.secondaryText}>
                    {new Date(item.createdAt).toLocaleString()}
                  </TextDefault>
                </View>
                <TextDefault
                  H5
                  bolder
                  textColor={isCredit ? '#10B981' : '#F72C5B'}
                >
                  {isCredit ? '+' : '-'}₹{Number(item.amount || 0).toFixed(2)}
                </TextDefault>
              </View>
            )
          }}
        />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  balanceCard: {
    borderRadius: scale(18),
    padding: scale(18),
    backgroundColor: '#111827',
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 4
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  walletIconBox: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(14),
    backgroundColor: '#F72C5B',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cardActions: {
    flexDirection: 'row',
    gap: scale(10),
    marginTop: scale(14)
  },
  primaryPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: scale(14),
    paddingVertical: scale(9),
    borderRadius: scale(12)
  },
  secondaryPill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: scale(14),
    paddingVertical: scale(9),
    borderRadius: scale(12)
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(12),
    borderRadius: scale(14),
    borderWidth: 1,
    marginBottom: scale(10),
    gap: scale(10)
  },
  txBadge: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(10),
    alignItems: 'center',
    justifyContent: 'center'
  }
})
