import AsyncStorage from '@react-native-async-storage/async-storage'
import { creditWallet, debitWallet } from './walletStore'
import {
  fetchLiveRestaurantsNear,
  getAllRegisteredRestaurants,
  getRegisteredRestaurant
} from './livePlaces'
import {
  COUNTRIES_CITIES,
  COUPONS,
  CUISINES,
  DEMO_USER,
  INITIAL_CONFIGURATION,
  SEED_RESTAURANTS,
  TAXES,
  TIPS
} from './seedData'

const DB_KEY = '@deliverxpress_local_db_v1'

const listeners = {
  orderStatus: new Set(),
  riderLocation: new Set(),
  chatMessage: new Set()
}

let dbCache = null
let initPromise = null

function clone(val) {
  return JSON.parse(JSON.stringify(val))
}

function createInitialDb() {
  return {
    users: [clone(DEMO_USER)],
    currentUserId: null,
    orders: [],
    chats: {},
    nextOrderSeq: 1001
  }
}

export async function getDb() {
  if (dbCache) return dbCache
  if (!initPromise) {
    initPromise = (async () => {
      try {
        const raw = await AsyncStorage.getItem(DB_KEY)
        if (raw) {
          const parsed = JSON.parse(raw)
          if (parsed && Array.isArray(parsed.users) && parsed.users.length > 0) {
            dbCache = parsed
            return dbCache
          }
        }
      } catch (e) {
        // Fallback to clean seed DB
      }
      dbCache = createInitialDb()
      await saveDb()
      return dbCache
    })()
  }
  return initPromise
}

export async function saveDb() {
  if (!dbCache) return
  try {
    await AsyncStorage.setItem(DB_KEY, JSON.stringify(dbCache))
  } catch (e) {
    console.log('localStore save error:', e?.message)
  }
}

export function subscribeOrderStatus(cb) {
  listeners.orderStatus.add(cb)
  return () => listeners.orderStatus.delete(cb)
}

export function subscribeRiderLocation(cb) {
  listeners.riderLocation.add(cb)
  return () => listeners.riderLocation.delete(cb)
}

export function subscribeChatMessage(cb) {
  listeners.chatMessage.add(cb)
  return () => listeners.chatMessage.delete(cb)
}

function emitOrderStatus(order) {
  listeners.orderStatus.forEach((cb) => {
    try {
      cb(clone(order))
    } catch (e) {}
  })
}

function emitRiderLocation(riderId, coords) {
  listeners.riderLocation.forEach((cb) => {
    try {
      cb({
        __typename: 'Rider',
        _id: riderId,
        location: { __typename: 'Point', coordinates: coords }
      })
    } catch (e) {}
  })
}

function emitChatMessage(orderId, msg) {
  listeners.chatMessage.forEach((cb) => {
    try {
      cb(orderId, clone(msg))
    } catch (e) {}
  })
}

function makePositionedRestaurant(rest, lat, lng) {
  const baseLat = typeof lat === 'number' && !Number.isNaN(lat) ? lat : 28.6139
  const baseLng = typeof lng === 'number' && !Number.isNaN(lng) ? lng : 77.209
  const copy = clone(rest)
  if (
    rest.offsetLat == null &&
    rest.offsetLng == null &&
    rest.location?.coordinates?.length === 2
  ) {
    return copy
  }
  copy.location = {
    __typename: 'Point',
    coordinates: [
      Number((baseLng + (rest.offsetLng || 0.005)).toFixed(6)),
      Number((baseLat + (rest.offsetLat || 0.005)).toFixed(6))
    ]
  }
  return copy
}

export async function getCurrentUser(token) {
  const db = await getDb()
  let user = null
  if (token && token.startsWith('local-token-')) {
    const uid = token.replace('local-token-', '')
    user = db.users.find((u) => u._id === uid) || null
  }
  if (!user && db.currentUserId) {
    user = db.users.find((u) => u._id === db.currentUserId) || null
  }
  if (!user && token) {
    user = db.users[0]
  }
  return user
}

function formatUserProfile(user) {
  return {
    __typename: 'User',
    _id: user._id,
    name: user.name,
    phone: user.phone || '',
    phoneIsVerified: !!user.phoneIsVerified,
    email: user.email,
    emailIsVerified: !!user.emailIsVerified,
    notificationToken: user.notificationToken || '',
    isActive: user.isActive !== false,
    isOrderNotification: user.isOrderNotification !== false,
    isOfferNotification: user.isOfferNotification !== false,
    favourite: user.favourite || [],
    addresses: (user.addresses || []).map((a) => ({
      __typename: 'Address',
      ...a,
      location: {
        __typename: 'Point',
        coordinates: a.location?.coordinates || [77.209, 28.6139]
      }
    }))
  }
}

export function getConfigurationData() {
  return clone(INITIAL_CONFIGURATION)
}

export function getCitiesByIso(iso) {
  const key = (iso || 'IN').toUpperCase()
  const cities = COUNTRIES_CITIES[key] || COUNTRIES_CITIES.IN
  return {
    __typename: 'Country',
    id: 1,
    name: key,
    cities: clone(cities)
  }
}

export async function getRestaurantsList({
  latitude,
  longitude,
  shopType,
  preview = false
}) {
  const live = await fetchLiveRestaurantsNear(latitude, longitude, shopType)
  const filtered =
    live && live.length > 0
      ? live.map((r) => makePositionedRestaurant(r, latitude, longitude))
      : SEED_RESTAURANTS.filter((r) =>
          shopType ? r.shopType === shopType : true
        ).map((r) => makePositionedRestaurant(r, latitude, longitude))

  const offers = [
    {
      __typename: 'Offer',
      _id: 'offer_1',
      name: '20% Off Welcome Feast',
      tag: 'WELCOME20',
      restaurants: filtered.slice(0, 3).map((r) => r._id)
    }
  ]

  const sections = [
    {
      __typename: 'Section',
      _id: 'sec_1',
      name: 'Top Picks for you',
      restaurants: filtered.slice(0, 4).map((r) => r._id)
    },
    {
      __typename: 'Section',
      _id: 'sec_2',
      name: 'Trending Near You',
      restaurants: filtered.slice(1, 5).map((r) => r._id)
    }
  ]

  if (preview) {
    return {
      __typename: 'NearByDataPreview',
      offers,
      sections,
      restaurants: filtered.map((r) => ({
        ...r,
        __typename: 'RestaurantPreview'
      }))
    }
  }

  return {
    __typename: 'NearByData',
    offers,
    sections,
    restaurants: filtered
  }
}

export function getRestaurantById(id) {
  const found =
    getRegisteredRestaurant(id) ||
    SEED_RESTAURANTS.find((r) => r._id === id) ||
    SEED_RESTAURANTS[0]
  return clone(found)
}

export async function getTopRatedPreview(latitude, longitude) {
  const live = await fetchLiveRestaurantsNear(latitude, longitude)
  const source = live && live.length > 0 ? live : SEED_RESTAURANTS
  return source.slice(0, 4).map((r) => ({
    ...makePositionedRestaurant(r, latitude, longitude),
    __typename: 'RestaurantPreview'
  }))
}

export async function getRecentOrderRestaurants(latitude, longitude, token) {
  const db = await getDb()
  const user = await getCurrentUser(token)
  if (!user) return []
  const seen = new Set()
  const list = []
  db.orders
    .filter((o) => o.user?._id === user._id)
    .forEach((o) => {
      const rid = o.restaurant?._id
      if (rid && !seen.has(rid)) {
        seen.add(rid)
        const full =
          getRegisteredRestaurant(rid) ||
          SEED_RESTAURANTS.find((r) => r._id === rid)
        if (full) {
          list.push({
            ...makePositionedRestaurant(full, latitude, longitude),
            __typename: 'RestaurantPreview'
          })
        }
      }
    })
  return list
}

export async function getMostOrderedPreview(latitude, longitude) {
  const live = await fetchLiveRestaurantsNear(latitude, longitude)
  const source = live && live.length > 0 ? live : SEED_RESTAURANTS
  const picks = [source[0], source[2], source[1]].filter(Boolean)
  return picks.map((r) => ({
    ...makePositionedRestaurant(r, latitude, longitude),
    __typename: 'RestaurantPreview'
  }))
}

export async function getUserFavourites(latitude, longitude, token) {
  const user = await getCurrentUser(token)
  const favIds = user?.favourite || []
  const pool = [...getAllRegisteredRestaurants(), ...SEED_RESTAURANTS]
  const seen = new Set()
  return pool
    .filter((r) => {
      if (!favIds.includes(r._id) || seen.has(r._id)) return false
      seen.add(r._id)
      return true
    })
    .map((r) => makePositionedRestaurant(r, latitude, longitude))
}

export function getPopularItems(restaurantId) {
  const rest = getRestaurantById(restaurantId)
  const firstCat = rest.categories?.[0]
  const items = firstCat?.foods || []
  return items.slice(0, 2).map((f, idx) => ({
    __typename: 'PopularItem',
    id: f._id,
    count: 25 - idx * 6
  }))
}

export function getRelatedItems(itemId, restaurantId) {
  const rest = getRestaurantById(restaurantId)
  const allFoods = (rest.categories || []).flatMap((c) => c.foods || [])
  return allFoods.filter((f) => f._id !== itemId).slice(0, 3).map((f) => f._id)
}

export async function emailExistCheck(email) {
  const db = await getDb()
  const norm = (email || '').trim().toLowerCase()
  const existing = db.users.find((u) => u.email.toLowerCase() === norm)
  if (existing) {
    return {
      __typename: 'User',
      _id: existing._id,
      email: existing.email,
      userType: existing.userType || 'default'
    }
  }
  return {
    __typename: 'User',
    _id: null,
    email: null,
    userType: null
  }
}

export async function phoneExistCheck(phone) {
  const db = await getDb()
  const norm = (phone || '').trim()
  const existing = db.users.find((u) => u.phone === norm)
  if (existing) {
    return {
      __typename: 'User',
      _id: existing._id,
      phone: existing.phone,
      userType: existing.userType || 'default'
    }
  }
  return {
    __typename: 'User',
    _id: null,
    phone: null,
    userType: null
  }
}

export async function loginUser({ email, password, type, name, notificationToken, picture }) {
  const db = await getDb()
  const normEmail = (email || '').trim().toLowerCase()

  if (type === 'google' || type === 'apple') {
    let user = db.users.find((u) => u.email.toLowerCase() === normEmail)
    let isNewUser = false
    if (!user) {
      isNewUser = true
      user = {
        _id: `user_${Date.now()}`,
        name: name || normEmail.split('@')[0] || 'Folk User',
        email: normEmail,
        password: '',
        phone: '+919876543210',
        phoneIsVerified: true,
        emailIsVerified: true,
        isActive: true,
        isOrderNotification: true,
        isOfferNotification: true,
        notificationToken: notificationToken || '',
        userType: type,
        favourite: [],
        addresses: clone(DEMO_USER.addresses)
      }
      db.users.push(user)
    } else if (notificationToken) {
      user.notificationToken = notificationToken
    }
    db.currentUserId = user._id
    await saveDb()
    return {
      __typename: 'AuthData',
      userId: user._id,
      token: `local-token-${user._id}`,
      tokenExpiration: 30,
      isActive: user.isActive !== false,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      isNewUser
    }
  }

  const user = db.users.find((u) => u.email.toLowerCase() === normEmail)
  if (!user || user.password !== password) {
    throw new Error('Invalid email or password')
  }
  if (notificationToken) user.notificationToken = notificationToken
  db.currentUserId = user._id
  await saveDb()
  return {
    __typename: 'AuthData',
    userId: user._id,
    token: `local-token-${user._id}`,
    tokenExpiration: 30,
    isActive: user.isActive !== false,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    isNewUser: false
  }
}

export async function registerUser({ phone, email, password, name, notificationToken }) {
  const db = await getDb()
  const normEmail = (email || '').trim().toLowerCase()
  const existing = db.users.find((u) => u.email.toLowerCase() === normEmail)
  if (existing) {
    throw new Error('An account with this email already exists')
  }
  const user = {
    _id: `user_${Date.now()}`,
    name: name || 'New Customer',
    email: normEmail,
    password: password || '',
    phone: phone || '+919876543210',
    phoneIsVerified: true,
    emailIsVerified: true,
    isActive: true,
    isOrderNotification: true,
    isOfferNotification: true,
    notificationToken: notificationToken || '',
    userType: 'default',
    favourite: [],
    addresses: []
  }
  db.users.push(user)
  db.currentUserId = user._id
  await saveDb()
  return {
    __typename: 'AuthData',
    userId: user._id,
    token: `local-token-${user._id}`,
    tokenExpiration: 30,
    name: user.name,
    email: user.email,
    phone: user.phone
  }
}

export async function updateUserData(token, { name, phone, phoneIsVerified, emailIsVerified }) {
  const db = await getDb()
  const user = await getCurrentUser(token)
  if (!user) throw new Error('User not found')
  if (name != null) user.name = name
  if (phone != null) user.phone = phone
  if (phoneIsVerified != null) user.phoneIsVerified = phoneIsVerified
  if (emailIsVerified != null) user.emailIsVerified = emailIsVerified
  await saveDb()
  return {
    __typename: 'User',
    _id: user._id,
    name: user.name,
    phone: user.phone,
    phoneIsVerified: !!user.phoneIsVerified,
    emailIsVerified: !!user.emailIsVerified
  }
}

export async function updateUserNotificationPrefs(token, { offerNotification, orderNotification }) {
  const user = await getCurrentUser(token)
  if (!user) throw new Error('User not found')
  user.isOfferNotification = offerNotification
  user.isOrderNotification = orderNotification
  await saveDb()
  return formatUserProfile(user)
}

export async function createUserAddress(token, addressInput) {
  const user = await getCurrentUser(token)
  if (!user) throw new Error('Please log in first')
  user.addresses = (user.addresses || []).map((a) => ({ ...a, selected: false }))
  const newAddr = {
    __typename: 'Address',
    _id: `addr_${Date.now()}`,
    label: addressInput.label || 'Location',
    deliveryAddress: addressInput.deliveryAddress || 'Selected Location',
    details: addressInput.details || '',
    location: {
      __typename: 'Point',
      coordinates: [
        Number(addressInput.longitude) || 77.209,
        Number(addressInput.latitude) || 28.6139
      ]
    },
    selected: true
  }
  user.addresses.unshift(newAddr)
  await saveDb()
  return formatUserProfile(user)
}

export async function editUserAddress(token, addressInput) {
  const user = await getCurrentUser(token)
  if (!user) throw new Error('Please log in first')
  user.addresses = (user.addresses || []).map((a) => {
    if (a._id !== addressInput._id) return { ...a, selected: false }
    return {
      ...a,
      label: addressInput.label || a.label,
      deliveryAddress: addressInput.deliveryAddress || a.deliveryAddress,
      details: addressInput.details !== undefined ? addressInput.details : a.details,
      location: {
        __typename: 'Point',
        coordinates: [
          Number(addressInput.longitude) || a.location.coordinates[0],
          Number(addressInput.latitude) || a.location.coordinates[1]
        ]
      },
      selected: true
    }
  })
  await saveDb()
  return formatUserProfile(user)
}

export async function deleteUserAddress(token, id) {
  const user = await getCurrentUser(token)
  if (!user) throw new Error('Please log in first')
  user.addresses = (user.addresses || []).filter((a) => a._id !== id)
  if (user.addresses.length && !user.addresses.some((a) => a.selected)) {
    user.addresses[0].selected = true
  }
  await saveDb()
  return formatUserProfile(user)
}

export async function selectUserAddress(token, id) {
  const user = await getCurrentUser(token)
  if (!user) throw new Error('Please log in first')
  user.addresses = (user.addresses || []).map((a) => ({
    ...a,
    selected: a._id === id
  }))
  await saveDb()
  return formatUserProfile(user)
}

export async function toggleFavouriteRestaurant(token, restaurantId) {
  const user = await getCurrentUser(token)
  if (!user) throw new Error('Please log in first')
  const favs = user.favourite || []
  if (favs.includes(restaurantId)) {
    user.favourite = favs.filter((id) => id !== restaurantId)
  } else {
    user.favourite = [...favs, restaurantId]
  }
  await saveDb()
  return formatUserProfile(user)
}

export function validateCoupon(code) {
  const norm = (code || '').trim().toUpperCase()
  const found = COUPONS.find((c) => c.title === norm)
  if (!found) {
    throw new Error('Invalid coupon code. Try WELCOME20 or SAVE10')
  }
  return clone(found)
}

function scheduleOrderLifecycle(orderId) {
  const transitions = [
    { delay: 4000, status: 'ACCEPTED', field: 'acceptedAt' },
    { delay: 8000, status: 'ASSIGNED', field: 'assignedAt' },
    { delay: 12000, status: 'PICKED', field: 'pickedAt' },
    { delay: 32000, status: 'DELIVERED', field: 'deliveredAt' }
  ]

  transitions.forEach(({ delay, status, field }) => {
    setTimeout(async () => {
      const db = await getDb()
      const order = db.orders.find((o) => o._id === orderId)
      if (!order || order.orderStatus === 'CANCELLED' || order.orderStatus === 'DELIVERED') return
      order.orderStatus = status
      order[field] = new Date().toISOString()
      if (status === 'DELIVERED') {
        order.paidAmount = order.orderAmount
        order.paymentStatus = 'PAID'
        if (!order.cashbackCredited) {
          order.cashbackCredited = true
          const cashback = Math.max(5, Number((order.orderAmount * 0.05).toFixed(2)))
          await creditWallet(cashback, `5% Cashback (${order.orderId})`)
        }
      }
      await saveDb()
      emitOrderStatus(order)
    }, delay)
  })

  // Move rider smoothly from restaurant toward delivery location during PICKED phase
  const steps = 8
  for (let i = 1; i <= steps; i++) {
    setTimeout(async () => {
      const db = await getDb()
      const order = db.orders.find((o) => o._id === orderId)
      if (!order || order.orderStatus !== 'PICKED') return
      const [rLng, rLat] = order.restaurant.location.coordinates
      const [dLng, dLat] = order.deliveryAddress.location.coordinates
      const t = i / steps
      const curCoords = [
        Number((rLng + (dLng - rLng) * t).toFixed(6)),
        Number((rLat + (dLat - rLat) * t).toFixed(6))
      ]
      order.rider.location = { __typename: 'Point', coordinates: curCoords }
      emitRiderLocation(order.rider._id, curCoords)
    }, 12000 + i * 2200)
  }
}

export async function createOrder(token, vars) {
  const db = await getDb()
  const user = (await getCurrentUser(token)) || db.users[0]
  const restBase = getRestaurantById(vars.restaurant)
  const destLat = Number(vars.address?.latitude) || 28.6139
  const destLng = Number(vars.address?.longitude) || 77.209
  const rest = makePositionedRestaurant(restBase, destLat, destLng)

  let itemsSubtotal = 0
  const items = (vars.orderInput || []).map((inp, idx) => {
    const allFoods = (rest.categories || []).flatMap((c) => c.foods || [])
    const matchedFood =
      allFoods.find((f) => f._id === inp.food) ||
      allFoods[0] ||
      makeFood(inp.food || `food_${idx}`, 'Signature Dish', '', '', 10)
    const variation =
      (matchedFood.variations || []).find((v) => v._id === inp.variation) ||
      matchedFood.variations?.[0] ||
      { _id: 'v1', title: 'Regular', price: 10, discounted: 0 }

    const resolvedAddons = (inp.addons || []).map((a) => {
      const restAddon = (rest.addons || []).find((ra) => ra._id === a._id)
      const opts = (a.options || []).map((optId) => {
        const foundOpt = (rest.options || []).find((o) => o._id === optId)
        return foundOpt
          ? { __typename: 'Option', ...foundOpt }
          : { __typename: 'Option', _id: optId, title: 'Addon', description: '', price: 1 }
      })
      const optSum = opts.reduce((s, o) => s + Number(o.price || 0), 0)
      itemsSubtotal += optSum * (inp.quantity || 1)
      return {
        __typename: 'OrderAddon',
        _id: a._id,
        title: restAddon?.title || 'Addons',
        description: restAddon?.description || '',
        quantityMinimum: restAddon?.quantityMinimum || 0,
        quantityMaximum: restAddon?.quantityMaximum || 5,
        options: opts
      }
    })

    const unitPrice = Number(variation.price || 0)
    itemsSubtotal += unitPrice * (inp.quantity || 1)

    return {
      __typename: 'OrderItem',
      _id: `oi_${Date.now()}_${idx}`,
      id: `oi_${Date.now()}_${idx}`,
      title: matchedFood.title,
      food: matchedFood._id,
      description: matchedFood.description || '',
      image: matchedFood.image || '',
      quantity: inp.quantity || 1,
      specialInstructions: inp.specialInstructions || '',
      variation: {
        __typename: 'Variation',
        _id: variation._id,
        id: variation._id,
        title: variation.title,
        price: unitPrice,
        discounted: Number(variation.discounted || 0)
      },
      addons: resolvedAddons
    }
  })

  let discountedSubtotal = itemsSubtotal
  if (vars.couponCode) {
    const coup = COUPONS.find((c) => c.title === vars.couponCode.toUpperCase())
    if (coup) {
      discountedSubtotal = itemsSubtotal * (1 - coup.discount / 100)
    }
  }

  const deliveryCharges = vars.isPickedUp ? 0 : Number(vars.deliveryCharges || 0)
  const taxationAmount = Number(vars.taxationAmount || 0)
  const tipping = Number(vars.tipping || 0)
  let grossTotal = discountedSubtotal + deliveryCharges + taxationAmount + tipping
  let walletApplied = 0
  try {
    const rawWalletReq = await AsyncStorage.getItem('@deliverxpress_pending_wallet_use')
    if (rawWalletReq) {
      await AsyncStorage.removeItem('@deliverxpress_pending_wallet_use')
      const reqAmt = Number(rawWalletReq) || 0
      if (reqAmt > 0 && grossTotal > 1) {
        const res = await debitWallet(Math.min(reqAmt, grossTotal - 1), 'Applied at Checkout')
        walletApplied = res.used || 0
      }
    }
  } catch (e) {}
  const orderAmount = Number(Math.max(1, grossTotal - walletApplied).toFixed(2))

  const orderNum = db.nextOrderSeq++
  const nowIso = new Date().toISOString()
  const expectedIso = new Date(Date.now() + 25 * 60 * 1000).toISOString()
  const orderIdStr = `${rest.orderPrefix || 'DX'}-${orderNum}`
  const orderMongoId = `ord_${Date.now()}`

  const order = {
    __typename: 'Order',
    _id: orderMongoId,
    id: orderMongoId,
    orderId: orderIdStr,
    restaurant: {
      __typename: 'Restaurant',
      _id: rest._id,
      name: rest.name,
      image: rest.image,
      address: rest.address,
      slug: rest.slug,
      location: rest.location
    },
    deliveryAddress: {
      __typename: 'DeliveryAddress',
      id: vars.address?.id || `da_${Date.now()}`,
      label: vars.address?.label || 'Location',
      deliveryAddress: vars.address?.deliveryAddress || 'Selected Delivery Address',
      details: vars.address?.details || '',
      location: {
        __typename: 'Location',
        coordinates: [destLng, destLat]
      }
    },
    items,
    user: {
      __typename: 'User',
      _id: user._id,
      name: user.name,
      phone: user.phone || '+919876543210'
    },
    rider: {
      __typename: 'Rider',
      _id: 'rider_1',
      name: 'Aarav Sharma',
      phone: '+919800112233',
      location: rest.location
    },
    review: null,
    paymentMethod: vars.paymentMethod || 'COD',
    paymentStatus: vars.paymentMethod === 'COD' ? 'PENDING' : 'PENDING',
    paidAmount: 0,
    orderAmount,
    orderStatus: 'PENDING',
    status: 'PENDING',
    orderDate: vars.orderDate || nowIso,
    expectedTime: expectedIso,
    completionTime: expectedIso,
    preparationTime: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    isPickedUp: !!vars.isPickedUp,
    tipping,
    taxationAmount,
    deliveryCharges,
    instructions: vars.instructions || '',
    createdAt: nowIso,
    acceptedAt: null,
    assignedAt: null,
    pickedAt: null,
    deliveredAt: null,
    cancelledAt: null,
    reason: ''
  }

  db.orders.unshift(order)
  db.chats[orderMongoId] = [
    {
      __typename: 'ChatMessage',
      id: `msg_welcome_${Date.now()}`,
      message: `Hi ${user.name}! Your order ${orderIdStr} from ${rest.name} is received. Message me anytime here!`,
      user: { __typename: 'ChatUser', id: 'rider_1', name: 'Aarav Sharma (Rider)' },
      createdAt: nowIso
    }
  ]
  await saveDb()

  // Start automatic status & tracking progression immediately for COD (or after payment for Card/PayPal)
  if (order.paymentMethod === 'COD') {
    scheduleOrderLifecycle(orderMongoId)
  }

  return clone(order)
}

export async function markOrderPaid(orderIdOrCode) {
  const db = await getDb()
  const order = db.orders.find(
    (o) => o._id === orderIdOrCode || o.orderId === orderIdOrCode
  )
  if (!order) return null
  order.paidAmount = order.orderAmount
  order.paymentStatus = 'PAID'
  if (!order.cashbackCredited) {
    order.cashbackCredited = true
    const cashback = Math.max(5, Number((order.orderAmount * 0.05).toFixed(2)))
    await creditWallet(cashback, `5% Cashback (${order.orderId})`)
  }
  await saveDb()
  scheduleOrderLifecycle(order._id)
  return clone(order)
}

export async function getOrdersForUser(token) {
  const db = await getDb()
  const user = await getCurrentUser(token)
  if (!user) return []
  return clone(db.orders.filter((o) => o.user?._id === user._id))
}

export async function getOrderById(id) {
  const db = await getDb()
  const order = db.orders.find((o) => o._id === id || o.orderId === id)
  return order ? clone(order) : null
}

export async function abortOrderById(id) {
  const db = await getDb()
  const order = db.orders.find((o) => o._id === id)
  if (!order) throw new Error('Order not found')
  order.orderStatus = 'CANCELLED'
  order.cancelledAt = new Date().toISOString()
  await saveDb()
  emitOrderStatus(order)
  return { __typename: 'Order', _id: order._id, orderStatus: 'CANCELLED' }
}

export async function addReviewToOrder({ order: orderId, rating, description }) {
  const db = await getDb()
  const order = db.orders.find((o) => o._id === orderId)
  if (!order) throw new Error('Order not found')
  const rev = {
    __typename: 'Review',
    _id: `rev_${Date.now()}`,
    rating,
    description: description || '',
    createdAt: String(Date.now()),
    order: {
      __typename: 'Order',
      _id: order._id,
      user: order.user
    }
  }
  order.review = rev
  const rest =
    getRegisteredRestaurant(order.restaurant?._id) ||
    SEED_RESTAURANTS.find((r) => r._id === order.restaurant?._id)
  if (rest?.reviewData) {
    rest.reviewData.reviews = [rev, ...(rest.reviewData.reviews || [])]
    rest.reviewData.total = rest.reviewData.reviews.length
    const sum = rest.reviewData.reviews.reduce((s, r) => s + Number(r.rating || 5), 0)
    rest.reviewData.ratings = Number((sum / rest.reviewData.total).toFixed(1))
    rest.reviewAverage = String(rest.reviewData.ratings)
    rest.reviewCount = rest.reviewData.total
  }
  await saveDb()
  return clone(order)
}

export async function getChatMessages(orderId) {
  const db = await getDb()
  return clone(db.chats[orderId] || [])
}

export async function postChatMessage(token, orderId, messageInput) {
  const db = await getDb()
  const user = (await getCurrentUser(token)) || db.users[0]
  if (!db.chats[orderId]) db.chats[orderId] = []
  const msg = {
    __typename: 'ChatMessage',
    id: `msg_${Date.now()}`,
    message: messageInput?.message || '',
    user: {
      __typename: 'ChatUser',
      id: user._id,
      name: user.name
    },
    createdAt: new Date().toISOString()
  }
  db.chats[orderId].push(msg)
  await saveDb()
  emitChatMessage(orderId, msg)

  setTimeout(async () => {
    const reply = {
      __typename: 'ChatMessage',
      id: `msg_reply_${Date.now()}`,
      message: 'Got it! I am heading towards your delivery location now.',
      user: { __typename: 'ChatUser', id: 'rider_1', name: 'Aarav Sharma (Rider)' },
      createdAt: new Date().toISOString()
    }
    const latestDb = await getDb()
    if (!latestDb.chats[orderId]) latestDb.chats[orderId] = []
    latestDb.chats[orderId].push(reply)
    await saveDb()
    emitChatMessage(orderId, reply)
  }, 1500)

  return {
    __typename: 'ChatMessageResponse',
    success: true,
    message: 'Sent',
    data: clone(msg)
  }
}

export { formatUserProfile }
