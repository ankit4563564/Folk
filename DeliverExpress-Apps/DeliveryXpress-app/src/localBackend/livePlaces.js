import axios from 'axios'
import { IMAGES, SEED_RESTAURANTS } from './seedData'

const cacheByArea = new Map()
const restaurantRegistry = new Map()

SEED_RESTAURANTS.forEach((r) => restaurantRegistry.set(r._id, r))

const ALL_DAY_TIMES = [{ __typename: 'Timings', startTime: ['00', '00'], endTime: ['23', '59'] }]
const ALL_WEEK_OPEN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day) => ({
  __typename: 'OpeningTimes',
  day,
  times: ALL_DAY_TIMES
}))

const OPTIONS_INR = [
  { __typename: 'Option', _id: 'opt_cheese', title: 'Extra Cheese', description: 'Rich melted cheese', price: 45 },
  { __typename: 'Option', _id: 'opt_dip', title: 'Garlic Mayo Dip', description: 'House creamy dip', price: 25 },
  { __typename: 'Option', _id: 'opt_fries', title: 'Masala Fries', description: 'Crispy spiced fries', price: 89 },
  { __typename: 'Option', _id: 'opt_drink', title: 'Mint Masala Soda', description: 'Chilled 330ml', price: 59 }
]

const ADDONS_INR = [
  {
    __typename: 'Addon',
    _id: 'addon_toppings',
    title: 'Add Extras',
    description: 'Customize your dish',
    quantityMinimum: 0,
    quantityMaximum: 2,
    options: ['opt_cheese', 'opt_dip']
  },
  {
    __typename: 'Addon',
    _id: 'addon_sides',
    title: 'Sides & Drinks',
    description: 'Make it a full meal',
    quantityMinimum: 0,
    quantityMaximum: 2,
    options: ['opt_fries', 'opt_drink']
  }
]

function makeFood(id, title, description, image, price, discounted = 0, addonIds = ['addon_toppings', 'addon_sides']) {
  return {
    __typename: 'Food',
    _id: id,
    title,
    description,
    image,
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    variations: [
      {
        __typename: 'Variation',
        _id: `${id}_v1`,
        title: 'Regular',
        price,
        discounted,
        addons: addonIds
      },
      {
        __typename: 'Variation',
        _id: `${id}_v2`,
        title: 'Large / Meal',
        price: Math.round(price + 110),
        discounted: discounted > 0 ? discounted : 30,
        addons: addonIds
      }
    ]
  }
}

function buildMenuProfile(name, type, shopType) {
  const lower = `${name} ${type}`.toLowerCase()
  if (shopType === 'grocery' || /mart|supermarket|grocery|fresh|store|kirana/.test(lower)) {
    return {
      image: IMAGES.grocery1,
      cuisines: ['Groceries', 'Daily Essentials'],
      deliveryTime: 18,
      categories: [
        {
          __typename: 'Category',
          _id: `${name}_cat1`,
          title: 'Fresh Produce & Staples',
          foods: [
            makeFood(`${name}_g1`, 'Fresh Farm Veggie Basket (2 kg)', 'Tomatoes, onions, potatoes, greens & coriander.', IMAGES.grocery1, 189, 20, []),
            makeFood(`${name}_g2`, 'Organic Salad & Greens Pack', 'Ready-to-eat mixed greens, avocado & cucumber.', IMAGES.salad1, 149, 0, []),
            makeFood(`${name}_g3`, 'Breakfast Essentials Combo', 'Artisan bread, farm eggs (6) & fresh butter.', IMAGES.breakfast1, 219, 30, [])
          ]
        }
      ]
    }
  }
  if (/pizza|domino|pizzeria|italian/.test(lower)) {
    return {
      image: IMAGES.pizza1,
      cuisines: ['Pizza', 'Italian'],
      deliveryTime: 25,
      categories: [
        {
          __typename: 'Category',
          _id: `${name}_cat1`,
          title: 'Woodfire Pizzas',
          foods: [
            makeFood(`${name}_p1`, 'Margherita Classica', 'San Marzano sauce, fresh mozzarella & sweet basil.', IMAGES.pizza2, 279, 40),
            makeFood(`${name}_p2`, 'Smoked Pepperoni & Cheese', 'Loaded mozzarella, spiced pepperoni & oregano.', IMAGES.pizza1, 369, 0),
            makeFood(`${name}_p3`, 'Farmhouse Paneer Feast', 'Roasted peppers, paneer tikka, olives & cheddar.', IMAGES.pizza3, 329, 30)
          ]
        }
      ]
    }
  }
  if (/burger|fast_food|kfc|mcdonald|grill|social/.test(lower)) {
    return {
      image: IMAGES.burger1,
      cuisines: ['Burgers', 'Fast Food'],
      deliveryTime: 22,
      categories: [
        {
          __typename: 'Category',
          _id: `${name}_cat1`,
          title: 'Signature Burgers',
          foods: [
            makeFood(`${name}_b1`, 'Double Smash Cheese Burger', 'Double seared patties, melted cheddar & house sauce.', IMAGES.burger1, 249, 30),
            makeFood(`${name}_b2`, 'CrispyPeri Chicken Burger', 'Crunchy fried chicken fillet, slaw & garlic aioli.', IMAGES.burger2, 219, 0)
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat2`,
          title: 'Sweet & Sides',
          foods: [
            makeFood(`${name}_b3`, 'Golden Berry Waffle Stack', 'Crisp Belgian waffle with maple syrup & berries.', IMAGES.breakfast1, 179, 20)
          ]
        }
      ]
    }
  }
  if (/cafe|coffee|bakery|sweet|dessert|patisserie|tea/.test(lower)) {
    return {
      image: IMAGES.dessert1,
      cuisines: ['Cafe', 'Desserts'],
      deliveryTime: 20,
      categories: [
        {
          __typename: 'Category',
          _id: `${name}_cat1`,
          title: 'Bakery & Cafe Specials',
          foods: [
            makeFood(`${name}_c1`, 'Glazed Donut Assorted Box (4 pcs)', 'Warm chocolate, strawberry & vanilla glazed donuts.', IMAGES.dessert1, 229, 30, []),
            makeFood(`${name}_c2`, 'Classic Pancake & Berry Stack', 'Fluffy buttermilk pancakes with honey & cream.', IMAGES.breakfast1, 199, 0, [])
          ]
        }
      ]
    }
  }
  if (/sushi|asian|chinese|noodle|momos|japanese|thai/.test(lower)) {
    return {
      image: IMAGES.sushi1,
      cuisines: ['Asian', 'Sushi'],
      deliveryTime: 28,
      categories: [
        {
          __typename: 'Category',
          _id: `${name}_cat1`,
          title: 'Sushi & Bowls',
          foods: [
            makeFood(`${name}_s1`, 'Salmon Avocado Roll (8 pcs)', 'Fresh salmon maki with wasabi & pickled ginger.', IMAGES.sushi1, 449, 50),
            makeFood(`${name}_s2`, 'Sesame Avocado Poke Bowl', 'Seasoned rice, edamame, avocado & citrus soy.', IMAGES.salad1, 319, 0)
          ]
        }
      ]
    }
  }
  return {
    image: IMAGES.indian1,
    cuisines: ['Indian', 'North Indian'],
    deliveryTime: 25,
    categories: [
      {
        __typename: 'Category',
        _id: `${name}_cat1`,
        title: 'Chef Specials & Meals',
        foods: [
          makeFood(`${name}_i1`, 'Royal Butter Chicken & Naan', 'Creamy tomato makhani gravy served with 2 butter naans.', IMAGES.indian1, 329, 40),
          makeFood(`${name}_i2`, 'Hyderabadi Dum Biryani', 'Aromatic saffron basmati rice cooked with spices & raita.', IMAGES.indian2, 279, 0),
          makeFood(`${name}_i3`, 'Crispy Loaded Burger Combo', 'House special burger with seasoned fries.', IMAGES.burger1, 229, 20)
        ]
      }
    ]
  }
}

function formatOsmAddress(place) {
  const a = place.address || {}
  const parts = [a.road, a.neighbourhood || a.suburb || a.locality, a.city || a.town || a.state_district]
    .filter(Boolean)
  if (parts.length > 0) return parts.join(', ')
  return (place.display_name || 'Nearby Location').split(',').slice(0, 3).join(', ')
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export async function fetchLiveRestaurantsNear(latitude, longitude, shopType) {
  const lat = Number(latitude) || 28.6139
  const lng = Number(longitude) || 77.209
  const isGrocery = shopType === 'grocery'
  const cacheKey = `${lat.toFixed(2)}_${lng.toFixed(2)}_${isGrocery ? 'grocery' : 'restaurant'}`

  if (cacheByArea.has(cacheKey)) {
    return cacheByArea.get(cacheKey)
  }

  const delta = 0.06
  const viewbox = `${(lng - delta).toFixed(4)},${(lat + delta).toFixed(4)},${(lng + delta).toFixed(4)},${(lat - delta).toFixed(4)}`
  const queries = isGrocery ? ['supermarket', 'grocery'] : ['restaurant', 'cafe']

  try {
    const responses = await Promise.all(
      queries.map((q) =>
        axios
          .get(
            `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
              q
            )}&limit=8&viewbox=${viewbox}&bounded=1&addressdetails=1`,
            { headers: { 'User-Agent': 'DeliverXpress/1.1.7' }, timeout: 6000 }
          )
          .then((r) => (Array.isArray(r.data) ? r.data : []))
          .catch(() => [])
      )
    )

    const seenNames = new Set()
    const combined = responses.flat().filter((p) => {
      const n = (p.name || p.address?.amenity || p.address?.shop || '').trim()
      if (!n || seenNames.has(n.toLowerCase())) return false
      seenNames.add(n.toLowerCase())
      return true
    })

    if (combined.length > 0) {
      const mapped = combined.slice(0, 10).map((place, idx) => {
        const pLat = parseFloat(place.lat)
        const pLng = parseFloat(place.lon)
        const name = (place.name || place.address?.amenity || place.address?.shop || 'Local Kitchen').trim()
        const id = `osm_${place.place_id}`
        const profile = buildMenuProfile(name, place.type || '', isGrocery ? 'grocery' : 'restaurant')
        const dist = haversineKm(lat, lng, pLat, pLng)
        const deliveryTime = Math.max(15, Math.min(45, Math.round(15 + dist * 4)))
        const rating = Number((4.3 + ((idx * 17) % 7) * 0.1).toFixed(1))

        const restaurantObj = {
          __typename: 'Restaurant',
          _id: id,
          orderId: 200 + idx,
          orderPrefix: 'DX',
          name,
          image: profile.image,
          address: formatOsmAddress(place),
          username: id,
          password: '',
          deliveryTime,
          minimumOrder: 99,
          sections: idx % 2 === 0 ? ['Top Picks for you'] : ['Trending Near You'],
          rating,
          reviewCount: 35 + idx * 14,
          reviewAverage: rating,
          isActive: true,
          isAvailable: true,
          slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          stripeDetailsSubmitted: true,
          commissionRate: 10,
          tax: 5,
          notificationToken: '',
          enableNotification: true,
          shopType: isGrocery ? 'grocery' : 'restaurant',
          cuisines: profile.cuisines,
          keywords: profile.cuisines.map((c) => c.toLowerCase()),
          tags: ['Live Nearby'],
          location: { __typename: 'Point', coordinates: [pLng, pLat] },
          openingTimes: ALL_WEEK_OPEN,
          zone: { __typename: 'Zone', _id: 'zone_1', title: 'Local Zone', tax: 5 },
          options: OPTIONS_INR,
          addons: ADDONS_INR,
          reviewData: {
            __typename: 'ReviewData',
            total: 1,
            ratings: rating,
            reviews: [
              {
                __typename: 'Review',
                _id: `rev_${id}`,
                rating: 5,
                description: `Freshly prepared & fast delivery from ${name}.`,
                createdAt: '2026-12-01T12:00:00.000Z',
                order: {
                  __typename: 'Order',
                  _id: `ord_${id}`,
                  user: { __typename: 'User', _id: 'u_local', name: 'Verified Customer', email: '' }
                }
              }
            ]
          },
          categories: profile.categories
        }

        restaurantRegistry.set(id, restaurantObj)
        return restaurantObj
      })

      cacheByArea.set(cacheKey, mapped)
      return mapped
    }
  } catch (e) {
    // Fall back to positioned seed catalog
  }

  return null
}

export function getRegisteredRestaurant(id) {
  return restaurantRegistry.get(id) || null
}

export function getAllRegisteredRestaurants() {
  return Array.from(restaurantRegistry.values())
}
