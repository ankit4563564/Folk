import AsyncStorage from '@react-native-async-storage/async-storage'

const WALLET_KEY = '@deliverxpress_wallet_v1'

const DEFAULT_WALLET = {
  balance: 50,
  transactions: [
    {
      id: 'tx_welcome',
      type: 'CREDIT',
      title: 'Folk Welcome Bonus',
      amount: 50,
      createdAt: new Date().toISOString()
    }
  ]
}

export async function getWallet() {
  try {
    const raw = await AsyncStorage.getItem(WALLET_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (typeof parsed?.balance === 'number') return parsed
    }
  } catch (e) {}
  await AsyncStorage.setItem(WALLET_KEY, JSON.stringify(DEFAULT_WALLET))
  return DEFAULT_WALLET
}

export async function creditWallet(amount, title = '5% Order Cashback') {
  const cleanAmt = Math.max(0, Number(Number(amount || 0).toFixed(2)))
  if (cleanAmt <= 0) return getWallet()
  const wallet = await getWallet()
  const updated = {
    balance: Number((wallet.balance + cleanAmt).toFixed(2)),
    transactions: [
      {
        id: `tx_${Date.now()}`,
        type: 'CREDIT',
        title,
        amount: cleanAmt,
        createdAt: new Date().toISOString()
      },
      ...(wallet.transactions || []).slice(0, 29)
    ]
  }
  await AsyncStorage.setItem(WALLET_KEY, JSON.stringify(updated))
  return updated
}

export async function debitWallet(amount, title = 'Applied on Order') {
  const wallet = await getWallet()
  const used = Math.min(
    wallet.balance,
    Math.max(0, Number(Number(amount || 0).toFixed(2)))
  )
  if (used <= 0) return { used: 0, wallet }
  const updated = {
    balance: Number((wallet.balance - used).toFixed(2)),
    transactions: [
      {
        id: `tx_${Date.now()}`,
        type: 'DEBIT',
        title,
        amount: used,
        createdAt: new Date().toISOString()
      },
      ...(wallet.transactions || []).slice(0, 29)
    ]
  }
  await AsyncStorage.setItem(WALLET_KEY, JSON.stringify(updated))
  return { used, wallet: updated }
}
