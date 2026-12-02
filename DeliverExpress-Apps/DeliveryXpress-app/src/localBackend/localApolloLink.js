import { ApolloLink, Observable } from '@apollo/client'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getOperationName } from '@apollo/client/utilities'
import {
  abortOrderById,
  addReviewToOrder,
  createOrder,
  createUserAddress,
  deleteUserAddress,
  editUserAddress,
  emailExistCheck,
  formatUserProfile,
  getChatMessages,
  getCitiesByIso,
  getConfigurationData,
  getCurrentUser,
  getDb,
  getMostOrderedPreview,
  getOrderById,
  getOrdersForUser,
  getPopularItems,
  getRecentOrderRestaurants,
  getRelatedItems,
  getRestaurantById,
  getRestaurantsList,
  getTopRatedPreview,
  getUserFavourites,
  loginUser,
  phoneExistCheck,
  postChatMessage,
  registerUser,
  saveDb,
  selectUserAddress,
  subscribeChatMessage,
  subscribeOrderStatus,
  subscribeRiderLocation,
  toggleFavouriteRestaurant,
  updateUserData,
  updateUserNotificationPrefs,
  validateCoupon
} from './localStore'
import { CUISINES, TAXES, TIPS } from './seedData'

async function resolveOperation(operation) {
  const opName = getOperationName(operation.query) || ''
  const vars = operation.variables || {}
  const def = operation.query?.definitions?.find(
    (d) => d.kind === 'OperationDefinition'
  )
  const firstField = def?.selectionSet?.selections?.[0]?.name?.value || ''
  const token = await AsyncStorage.getItem('token')

  // Queries
  if (firstField === 'configuration') {
    return { configuration: getConfigurationData() }
  }
  if (firstField === 'profile') {
    const user = await getCurrentUser(token)
    if (!user) throw new Error('Not authenticated')
    return { profile: formatUserProfile(user) }
  }
  if (firstField === 'getCountryByIso') {
    return { getCountryByIso: getCitiesByIso(vars.iso) }
  }
  if (firstField === 'nearByRestaurants') {
    return {
      nearByRestaurants: await getRestaurantsList({
        latitude: vars.latitude,
        longitude: vars.longitude,
        shopType: vars.shopType,
        preview: false
      })
    }
  }
  if (firstField === 'nearByRestaurantsPreview') {
    return {
      nearByRestaurantsPreview: await getRestaurantsList({
        latitude: vars.latitude,
        longitude: vars.longitude,
        shopType: vars.shopType,
        preview: true
      })
    }
  }
  if (firstField === 'topRatedVendorsPreview') {
    return {
      topRatedVendorsPreview: await getTopRatedPreview(
        vars.latitude,
        vars.longitude
      )
    }
  }
  if (firstField === 'recentOrderRestaurantsPreview') {
    return {
      recentOrderRestaurantsPreview: await getRecentOrderRestaurants(
        vars.latitude,
        vars.longitude,
        token
      )
    }
  }
  if (firstField === 'mostOrderedRestaurantsPreview') {
    return {
      mostOrderedRestaurantsPreview: await getMostOrderedPreview(
        vars.latitude,
        vars.longitude
      )
    }
  }
  if (firstField === 'restaurant') {
    return { restaurant: getRestaurantById(vars.id) }
  }
  if (firstField === 'popularItems') {
    return { popularItems: getPopularItems(vars.restaurantId) }
  }
  if (firstField === 'relatedItems') {
    return { relatedItems: getRelatedItems(vars.itemId, vars.restaurantId) }
  }
  if (firstField === 'cuisines') {
    return { cuisines: CUISINES }
  }
  if (firstField === 'taxes') {
    return { taxes: TAXES }
  }
  if (firstField === 'tips') {
    return { tips: TIPS }
  }
  if (firstField === 'userFavourite') {
    return {
      userFavourite: await getUserFavourites(
        vars.latitude,
        vars.longitude,
        token
      )
    }
  }
  if (firstField === 'orders') {
    return { orders: await getOrdersForUser(token) }
  }
  if (firstField === 'order') {
    return { order: await getOrderById(vars.id) }
  }
  if (firstField === 'rider') {
    const db = await getDb()
    const active = db.orders.find((o) => o.rider?._id === vars.id)
    return {
      rider: active?.rider || {
        __typename: 'Rider',
        _id: vars.id || 'rider_1',
        location: { __typename: 'Point', coordinates: [77.209, 28.6139] }
      }
    }
  }
  if (firstField === 'chat') {
    return { chat: await getChatMessages(vars.order) }
  }

  // Mutations
  if (firstField === 'emailExist') {
    return { emailExist: await emailExistCheck(vars.email) }
  }
  if (firstField === 'phoneExist') {
    return { phoneExist: await phoneExistCheck(vars.phone) }
  }
  if (firstField === 'sendOtpToEmail') {
    return { sendOtpToEmail: { __typename: 'OtpResult', result: true } }
  }
  if (firstField === 'sendOtpToPhoneNumber') {
    return { sendOtpToPhoneNumber: { __typename: 'OtpResult', result: true } }
  }
  if (firstField === 'forgotPassword') {
    return { forgotPassword: { __typename: 'OtpResult', result: true } }
  }
  if (firstField === 'resetPassword') {
    const db = await getDb()
    const u = db.users.find(
      (usr) => usr.email.toLowerCase() === (vars.email || '').toLowerCase()
    )
    if (u && vars.password) {
      u.password = vars.password
      await saveDb()
    }
    return { resetPassword: { __typename: 'OtpResult', result: true } }
  }
  if (firstField === 'changePassword') {
    const user = await getCurrentUser(token)
    if (!user) throw new Error('Not authenticated')
    if (user.password && user.password !== vars.oldPassword) {
      throw new Error('Current password is incorrect')
    }
    user.password = vars.newPassword
    await saveDb()
    return { changePassword: true }
  }
  if (firstField === 'login') {
    return { login: await loginUser(vars) }
  }
  if (firstField === 'createUser') {
    return { createUser: await registerUser(vars) }
  }
  if (firstField === 'updateUser') {
    return { updateUser: await updateUserData(token, vars) }
  }
  if (firstField === 'updateNotificationStatus') {
    return {
      updateNotificationStatus: await updateUserNotificationPrefs(token, vars)
    }
  }
  if (firstField === 'pushToken') {
    const user = await getCurrentUser(token)
    if (user) {
      user.notificationToken = vars.token || ''
      await saveDb()
      return {
        pushToken: {
          __typename: 'User',
          _id: user._id,
          notificationToken: user.notificationToken
        }
      }
    }
    return { pushToken: null }
  }
  if (firstField === 'createAddress') {
    return { createAddress: await createUserAddress(token, vars.addressInput) }
  }
  if (firstField === 'editAddress') {
    return { editAddress: await editUserAddress(token, vars.addressInput) }
  }
  if (firstField === 'deleteAddress') {
    return { deleteAddress: await deleteUserAddress(token, vars.id) }
  }
  if (firstField === 'selectAddress') {
    return { selectAddress: await selectUserAddress(token, vars.id) }
  }
  if (firstField === 'addFavourite') {
    return { addFavourite: await toggleFavouriteRestaurant(token, vars.id) }
  }
  if (firstField === 'coupon') {
    return { coupon: validateCoupon(vars.coupon) }
  }
  if (firstField === 'placeOrder') {
    return { placeOrder: await createOrder(token, vars) }
  }
  if (firstField === 'abortOrder') {
    return { abortOrder: await abortOrderById(vars.abortOrderId) }
  }
  if (firstField === 'reviewOrder') {
    return { reviewOrder: await addReviewToOrder(vars) }
  }
  if (firstField === 'sendChatMessage') {
    return {
      sendChatMessage: await postChatMessage(token, vars.orderId, vars.messageInput)
    }
  }
  if (firstField === 'Deactivate') {
    const db = await getDb()
    const u = db.users.find(
      (usr) => usr.email.toLowerCase() === (vars.email || '').toLowerCase()
    )
    if (u) {
      u.isActive = vars.isActive
      await saveDb()
    }
    return { Deactivate: { __typename: 'User', isActive: !!vars.isActive } }
  }

  console.warn(`Unhandled local GraphQL operation: ${opName || firstField}`)
  return {}
}

export const localApolloLink = new ApolloLink((operation) => {
  const def = operation.query?.definitions?.find(
    (d) => d.kind === 'OperationDefinition'
  )
  const isSubscription = def?.operation === 'subscription'
  const firstField = def?.selectionSet?.selections?.[0]?.name?.value || ''
  const vars = operation.variables || {}

  return new Observable((observer) => {
    if (!isSubscription) {
      resolveOperation(operation)
        .then((data) => {
          observer.next({ data })
          observer.complete()
        })
        .catch((err) => {
          observer.error(err)
        })
      return () => {}
    }

    if (firstField === 'orderStatusChanged') {
      const unsub = subscribeOrderStatus((order) => {
        if (!vars.userId || order.user?._id === vars.userId) {
          observer.next({
            data: {
              orderStatusChanged: {
                __typename: 'OrderStatusChanged',
                userId: order.user?._id,
                origin: order.orderStatus === 'PENDING' ? 'new' : 'update',
                order
              }
            }
          })
        }
      })
      return unsub
    }

    if (firstField === 'subscriptionOrder') {
      const unsub = subscribeOrderStatus((order) => {
        if (!vars.id || order._id === vars.id) {
          observer.next({
            data: {
              subscriptionOrder: {
                __typename: 'Order',
                _id: order._id,
                orderStatus: order.orderStatus,
                rider: order.rider,
                completionTime: order.completionTime,
                preparationTime: order.preparationTime
              }
            }
          })
        }
      })
      return unsub
    }

    if (firstField === 'subscriptionRiderLocation') {
      const unsub = subscribeRiderLocation((rider) => {
        if (!vars.riderId || rider._id === vars.riderId) {
          observer.next({ data: { subscriptionRiderLocation: rider } })
        }
      })
      return unsub
    }

    if (firstField === 'subscriptionNewMessage') {
      const unsub = subscribeChatMessage((orderId, msg) => {
        if (!vars.order || orderId === vars.order) {
          observer.next({ data: { subscriptionNewMessage: msg } })
        }
      })
      return unsub
    }

    return () => {}
  })
})
