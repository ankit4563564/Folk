import {
  ApolloClient,
  InMemoryCache,
  createHttpLink,
  ApolloLink,
  Observable,
  concat,
  split
} from '@apollo/client'
import {
  offsetLimitPagination,
  getMainDefinition
} from '@apollo/client/utilities'
import { WebSocketLink } from '@apollo/client/link/ws'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { calculateDistance } from '../utils/customFunctions'
import { localApolloLink } from '../localBackend/localApolloLink'

/**
 * Flip to false when connecting to a live production GraphQL server
 * (configured via REMOTE_GRAPHQL_URL / REMOTE_WS_URL below).
 */
export const USE_LOCAL_BACKEND = true
const REMOTE_GRAPHQL_URL = 'https://deliverxpress-api.up.railway.app/graphql'
const REMOTE_WS_URL = 'wss://deliverxpress-api.up.railway.app/graphql'

const setupApollo = () => {
  const cache = new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          _id: {
            keyArgs: ['string']
          },
          orders: offsetLimitPagination()
        }
      },
      Category: {
        fields: {
          foods: {
            merge(_existing, incoming) {
              return incoming
            }
          }
        }
      },
      Food: {
        fields: {
          variations: {
            merge(_existing, incoming) {
              return incoming
            }
          }
        }
      },
      Restaurant: {
        fields: {
          distanceWithCurrentLocation: {
            read(_existing, {variables, field, readField}) {
              const restaurantLocation = readField('location')
              const coords = restaurantLocation?.coordinates
              if (!coords || variables?.latitude == null || variables?.longitude == null) return 0
              const distance = calculateDistance(coords[0], coords[1], variables.latitude, variables.longitude)
              return distance
            }
          },
          freeDelivery: {
            read(_existing) {
              const randomValue = Math.random() * 10;
              return randomValue > 5
            }
          },
          acceptVouchers: {
            read(_existing) {
              const randomValue = Math.random() * 10;
              return randomValue < 5
            }
          },
        }
      }
    }
  })

  let link = localApolloLink
  if (!USE_LOCAL_BACKEND) {
    const httpLink = createHttpLink({ uri: REMOTE_GRAPHQL_URL })
    const wsLink = new WebSocketLink({
      uri: REMOTE_WS_URL,
      options: { reconnect: true }
    })
    const authLink = new ApolloLink(
      (operation, forward) =>
        new Observable((observer) => {
          let handle
          AsyncStorage.getItem('token')
            .then((token) => {
              operation.setContext({
                headers: { authorization: token ? `Bearer ${token}` : '' }
              })
              handle = forward(operation).subscribe({
                next: observer.next.bind(observer),
                error: observer.error.bind(observer),
                complete: observer.complete.bind(observer)
              })
            })
            .catch(observer.error.bind(observer))
          return () => {
            if (handle) handle.unsubscribe()
          }
        })
    )
    link = split(
      ({ query }) => {
        const def = getMainDefinition(query)
        return def.kind === 'OperationDefinition' && def.operation === 'subscription'
      },
      wsLink,
      concat(authLink, httpLink)
    )
  }

  const client = new ApolloClient({
    link,
    cache,
    resolvers: {}
  })

  return client
}

export default setupApollo
