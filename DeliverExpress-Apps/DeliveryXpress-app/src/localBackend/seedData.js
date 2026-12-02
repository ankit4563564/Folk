const ALL_DAY_TIMES = [{ __typename: 'Timings', startTime: ['00', '00'], endTime: ['23', '59'] }]
const ALL_WEEK_OPEN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(
  (day) => ({
    __typename: 'OpeningTimes',
    day,
    times: ALL_DAY_TIMES
  })
)

export const IMAGES = {
  burger1: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
  burger2: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&q=80',
  fries1: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&q=80',
  pizza1: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80',
  pizza2: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80',
  pizza3: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80',
  pasta1: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600&q=80',
  indian1: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80',
  indian2: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80',
  paneer1: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&q=80',
  naan1: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80',
  dosa1: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&q=80',
  tikka1: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&q=80',
  noodles1: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&q=80',
  momos1: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&q=80',
  sushi1: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&q=80',
  salad1: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80',
  dessert1: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=80',
  coffee1: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80',
  drink1: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&q=80',
  grocery1: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80',
  breakfast1: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&q=80'
}

export const INITIAL_CONFIGURATION = {
  __typename: 'Configuration',
  _id: 'config_deliverxpress_1',
  currency: 'INR',
  currencySymbol: '₹',
  deliveryRate: 15,
  twilioEnabled: false,
  androidClientID: '533905644782-gafdp7uimaqs44doeegj7hs117jdfkaj.apps.googleusercontent.com',
  iOSClientID: '',
  appAmplitudeApiKey: '',
  googleApiKey: '',
  expoClientID: '',
  customerAppSentryUrl: '',
  termsAndConditions: 'https://deliverxpress.netlify.app/',
  privacyPolicy: 'https://deliverxpress.netlify.app/',
  testOtp: '111111',
  skipMobileVerification: true,
  skipEmailVerification: true,
  publishableKey: 'pk_test_local_deliverxpress',
  clientId: 'BAAhaC93lfaPbf9SXi_GNh9gBGQhUHRJ-Lkb8OgTndW26Nl5WAHyQKixxtaRnJOHmL53o6xvDMcFq4MInM',
  googleMapLibraries: 'places',
  googlePlacesApiBaseUrl: ''
}

export const CUISINES = [
  { __typename: 'Cuisine', _id: 'cui_1', name: 'Burgers', description: 'Gourmet smash burgers & fries' },
  { __typename: 'Cuisine', _id: 'cui_2', name: 'Pizza', description: 'Woodfire artisanal pizzas' },
  { __typename: 'Cuisine', _id: 'cui_3', name: 'Indian', description: 'Rich curries, biryani & naan' },
  { __typename: 'Cuisine', _id: 'cui_4', name: 'Japanese', description: 'Fresh sushi & poke bowls' },
  { __typename: 'Cuisine', _id: 'cui_5', name: 'Desserts', description: 'Waffles, cakes & shakes' },
  { __typename: 'Cuisine', _id: 'cui_6', name: 'Groceries', description: 'Fresh produce & daily essentials' }
]

export const TIPS = {
  __typename: 'Tipping',
  _id: 'tips_1',
  tipVariations: [5, 10, 15, 20],
  enabled: true
}

export const TAXES = {
  __typename: 'Taxation',
  _id: 'tax_1',
  taxationCharges: 5,
  enabled: true
}

export const COUPONS = [
  { __typename: 'Coupon', _id: 'coup_1', title: 'WELCOME20', discount: 20, enabled: true },
  { __typename: 'Coupon', _id: 'coup_2', title: 'SAVE10', discount: 10, enabled: true },
  { __typename: 'Coupon', _id: 'coup_3', title: 'DELIVER50', discount: 50, enabled: true },
  { __typename: 'Coupon', _id: 'coup_4', title: 'FREEDEL', discount: 15, enabled: true }
]

export const COUNTRIES_CITIES = {
  IN: [
    { __typename: 'City', id: 1001, name: 'New Delhi', latitude: '28.6139', longitude: '77.2090' },
    { __typename: 'City', id: 1002, name: 'Delhi', latitude: '28.6519', longitude: '77.2315' },
    { __typename: 'City', id: 1003, name: 'Mumbai', latitude: '19.0760', longitude: '72.8777' },
    { __typename: 'City', id: 1004, name: 'Bengaluru', latitude: '12.9716', longitude: '77.5946' },
    { __typename: 'City', id: 1005, name: 'Hyderabad', latitude: '17.3850', longitude: '78.4867' },
    { __typename: 'City', id: 1006, name: 'Chennai', latitude: '13.0827', longitude: '80.2707' },
    { __typename: 'City', id: 1007, name: 'Pune', latitude: '18.5204', longitude: '73.8567' },
    { __typename: 'City', id: 1008, name: 'Kolkata', latitude: '22.5726', longitude: '88.3639' },
    { __typename: 'City', id: 1009, name: 'Jaipur', latitude: '26.9124', longitude: '75.7873' },
    { __typename: 'City', id: 1010, name: 'Ahmedabad', latitude: '23.0225', longitude: '72.5714' },
    { __typename: 'City', id: 1011, name: 'Gurugram', latitude: '28.4595', longitude: '77.0266' },
    { __typename: 'City', id: 1012, name: 'Noida', latitude: '28.5355', longitude: '77.3910' },
    { __typename: 'City', id: 1013, name: 'Chandigarh', latitude: '30.7333', longitude: '76.7794' },
    { __typename: 'City', id: 1014, name: 'Lucknow', latitude: '26.8467', longitude: '80.9462' },
    { __typename: 'City', id: 1015, name: 'Kochi', latitude: '9.9312', longitude: '76.2673' }
  ],
  US: [
    { __typename: 'City', id: 2001, name: 'New York', latitude: '40.7128', longitude: '-74.0060' },
    { __typename: 'City', id: 2002, name: 'San Francisco', latitude: '37.7749', longitude: '-122.4194' },
    { __typename: 'City', id: 2003, name: 'Los Angeles', latitude: '34.0522', longitude: '-118.2437' },
    { __typename: 'City', id: 2004, name: 'Chicago', latitude: '41.8781', longitude: '-87.6298' },
    { __typename: 'City', id: 2005, name: 'Austin', latitude: '30.2672', longitude: '-97.7431' }
  ],
  PK: [
    { __typename: 'City', id: 3001, name: 'Islamabad', latitude: '33.6844', longitude: '73.0479' },
    { __typename: 'City', id: 3002, name: 'Lahore', latitude: '31.5204', longitude: '74.3587' },
    { __typename: 'City', id: 3003, name: 'Karachi', latitude: '24.8607', longitude: '67.0011' }
  ],
  GB: [
    { __typename: 'City', id: 4001, name: 'London', latitude: '51.5072', longitude: '-0.1276' },
    { __typename: 'City', id: 4002, name: 'Manchester', latitude: '53.4808', longitude: '-2.2426' }
  ],
  AE: [
    { __typename: 'City', id: 5001, name: 'Dubai', latitude: '25.2048', longitude: '55.2708' },
    { __typename: 'City', id: 5002, name: 'Abu Dhabi', latitude: '24.4539', longitude: '54.3773' }
  ]
}

export const DEMO_USER = {
  _id: 'user_demo_1',
  name: 'Alex Morgan',
  email: 'demo@deliverxpress.com',
  password: '123456',
  phone: '+919876543210',
  phoneIsVerified: true,
  emailIsVerified: true,
  isActive: true,
  isOrderNotification: true,
  isOfferNotification: true,
  notificationToken: '',
  userType: 'default',
  favourite: ['rest_taus', 'rest_pizza'],
  addresses: [
    {
      __typename: 'Address',
      _id: 'addr_home_1',
      label: 'Home',
      deliveryAddress: 'Connaught Place, New Delhi',
      details: 'Block B, Apartment 204',
      location: { __typename: 'Point', coordinates: [77.2167, 28.6315] },
      selected: true
    },
    {
      __typename: 'Address',
      _id: 'addr_work_1',
      label: 'Work',
      deliveryAddress: 'Cyber Hub, Gurugram',
      details: 'Tower A, Floor 5',
      location: { __typename: 'Point', coordinates: [77.0888, 28.4950] },
      selected: false
    }
  ]
}

function makeFood(id, title, description, image, price, discounted = 0, addonIds = []) {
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
        price: Math.round(price * 20),
        discounted: Math.round(discounted * 20),
        addons: addonIds
      },
      {
        __typename: 'Variation',
        _id: `${id}_v2`,
        title: 'Large Combo',
        price: Math.round((price + 4) * 20),
        discounted: Math.round((discounted > 0 ? discounted : 1) * 20),
        addons: addonIds
      }
    ]
  }
}

const SHARED_OPTIONS = [
  { __typename: 'Option', _id: 'opt_cheese', title: 'Extra Cheddar Cheese', description: 'Melted aged cheddar slice', price: 45 },
  { __typename: 'Option', _id: 'opt_jalapeno', title: 'Pickled Jalapenos', description: 'Crisp spicy jalapenos', price: 29 },
  { __typename: 'Option', _id: 'opt_fries', title: 'Crispy Seasoned Fries', description: 'Golden skin-on fries', price: 89 },
  { __typename: 'Option', _id: 'opt_dip', title: 'Smoky Garlic Aioli', description: 'House-made garlic dip', price: 25 },
  { __typename: 'Option', _id: 'opt_cola', title: 'Chilled Craft Cola', description: '330ml ice-cold can', price: 59 }
]

const SHARED_ADDONS = [
  {
    __typename: 'Addon',
    _id: 'addon_toppings',
    title: 'Extra Toppings',
    description: 'Customize your dish',
    quantityMinimum: 0,
    quantityMaximum: 2,
    options: ['opt_cheese', 'opt_jalapeno']
  },
  {
    __typename: 'Addon',
    _id: 'addon_sides',
    title: 'Make It a Meal',
    description: 'Add sides & dips',
    quantityMinimum: 0,
    quantityMaximum: 3,
    options: ['opt_fries', 'opt_dip', 'opt_cola']
  }
]

export const SEED_RESTAURANTS = [
  {
    __typename: 'Restaurant',
    _id: 'rest_taus',
    orderId: 101,
    orderPrefix: 'DX-T',
    name: 'Taus Gourmet Burgers',
    image: IMAGES.burger1,
    address: '24 Central Avenue, Market Square',
    username: 'taus',
    password: '',
    deliveryTime: 20,
    minimumOrder: 5,
    sections: ['Top Picks for you', 'Trending Near You'],
    rating: 4.8,
    reviewCount: 142,
    reviewAverage: 4.8,
    isActive: true,
    isAvailable: true,
    slug: 'taus-gourmet-burgers',
    stripeDetailsSubmitted: true,
    commissionRate: 10,
    tax: 5,
    notificationToken: '',
    enableNotification: true,
    shopType: 'restaurant',
    cuisines: ['Burgers', 'American'],
    keywords: ['burger', 'fries', 'beef', 'chicken'],
    tags: ['Best Seller', 'Fast Delivery'],
    offsetLat: 0.008,
    offsetLng: 0.007,
    location: { __typename: 'Point', coordinates: [77.216, 28.621] },
    openingTimes: ALL_WEEK_OPEN,
    zone: { __typename: 'Zone', _id: 'zone_1', title: 'Metro Zone', tax: 5 },
    options: SHARED_OPTIONS,
    addons: SHARED_ADDONS,
    reviewData: {
      __typename: 'ReviewData',
      total: 2,
      ratings: 4.8,
      reviews: [
        {
          __typename: 'Review',
          _id: 'rev_1',
          rating: 5,
          description: 'Double smash burger arrived hot and super juicy!',
          createdAt: '2026-11-28T14:20:00.000Z',
          order: { __typename: 'Order', _id: 'ord_seed_1', user: { __typename: 'User', _id: 'u_s1', name: 'Priya K.', email: 'priya@example.com' } }
        },
        {
          __typename: 'Review',
          _id: 'rev_2',
          rating: 4.5,
          description: 'Crisp brioche bun and amazing smoky garlic dip.',
          createdAt: '2026-11-29T18:10:00.000Z',
          order: { __typename: 'Order', _id: 'ord_seed_2', user: { __typename: 'User', _id: 'u_s2', name: 'Rohan M.', email: 'rohan@example.com' } }
        }
      ]
    },
    categories: [
      {
        __typename: 'Category',
        _id: 'cat_taus_1',
        title: 'Signature Burgers',
        foods: [
          makeFood('food_taus_1', 'Double Beef Smash Burger', 'Two seared beef patties, aged cheddar, caramelized onions & house sauce on toasted brioche.', IMAGES.burger1, 11.99, 2.0, ['addon_toppings', 'addon_sides']),
          makeFood('food_taus_2', 'Crispy Truffle Chicken Burger', 'Buttermilk fried chicken thigh, truffle mayo, crisp slaw & pickles.', IMAGES.burger2, 10.49, 0, ['addon_toppings', 'addon_sides'])
        ]
      },
      {
        __typename: 'Category',
        _id: 'cat_taus_2',
        title: 'Sides & Shakes',
        foods: [
          makeFood('food_taus_3', 'Loaded Waffle & Maple Stack', 'Golden crispy waffle with maple butter & berries.', IMAGES.breakfast1, 7.99, 1.0, ['addon_sides'])
        ]
      }
    ]
  },
  {
    __typename: 'Restaurant',
    _id: 'rest_pizza',
    orderId: 102,
    orderPrefix: 'DX-P',
    name: 'Crust & Craft Pizza',
    image: IMAGES.pizza1,
    address: '12 High Street, Culinary District',
    username: 'crust',
    password: '',
    deliveryTime: 25,
    minimumOrder: 8,
    sections: ['Top Picks for you'],
    rating: 4.7,
    reviewCount: 98,
    reviewAverage: 4.7,
    isActive: true,
    isAvailable: true,
    slug: 'crust-and-craft-pizza',
    stripeDetailsSubmitted: true,
    commissionRate: 10,
    tax: 5,
    notificationToken: '',
    enableNotification: true,
    shopType: 'restaurant',
    cuisines: ['Pizza', 'Italian'],
    keywords: ['pizza', 'pasta', 'margherita', 'pepperoni'],
    tags: ['Woodfired'],
    offsetLat: -0.006,
    offsetLng: 0.009,
    location: { __typename: 'Point', coordinates: [77.218, 28.608] },
    openingTimes: ALL_WEEK_OPEN,
    zone: { __typename: 'Zone', _id: 'zone_1', title: 'Metro Zone', tax: 5 },
    options: SHARED_OPTIONS,
    addons: SHARED_ADDONS,
    reviewData: {
      __typename: 'ReviewData',
      total: 1,
      ratings: 4.7,
      reviews: [
        {
          __typename: 'Review',
          _id: 'rev_3',
          rating: 5,
          description: 'Authentic blistered sourdough crust!',
          createdAt: '2026-11-30T19:00:00.000Z',
          order: { __typename: 'Order', _id: 'ord_seed_3', user: { __typename: 'User', _id: 'u_s3', name: 'Neha S.', email: 'neha@example.com' } }
        }
      ]
    },
    categories: [
      {
        __typename: 'Category',
        _id: 'cat_piz_1',
        title: 'Woodfire Pizzas',
        foods: [
          makeFood('food_piz_1', 'Neapolitan Margherita', 'San Marzano tomatoes, fresh buffalo mozzarella & sweet basil.', IMAGES.pizza2, 12.99, 1.5, ['addon_toppings', 'addon_sides']),
          makeFood('food_piz_2', 'Smoked Pepperoni Feast', 'Double crispy pepperoni, mozzarella blend & hot honey drizzle.', IMAGES.pizza1, 14.99, 0, ['addon_toppings', 'addon_sides']),
          makeFood('food_piz_3', 'Four Cheese Bianca', 'Mozzarella, gorgonzola, parmesan & roasted garlic cream.', IMAGES.pizza3, 13.49, 0, ['addon_toppings'])
        ]
      }
    ]
  },
  {
    __typename: 'Restaurant',
    _id: 'rest_indian',
    orderId: 103,
    orderPrefix: 'DX-S',
    name: 'Spice Route Kitchen',
    image: IMAGES.indian1,
    address: '88 Heritage Lane, City Center',
    username: 'spiceroute',
    password: '',
    deliveryTime: 30,
    minimumOrder: 6,
    sections: ['Trending Near You'],
    rating: 4.9,
    reviewCount: 215,
    reviewAverage: 4.9,
    isActive: true,
    isAvailable: true,
    slug: 'spice-route-kitchen',
    stripeDetailsSubmitted: true,
    commissionRate: 10,
    tax: 5,
    notificationToken: '',
    enableNotification: true,
    shopType: 'restaurant',
    cuisines: ['Indian', 'Biryani'],
    keywords: ['biryani', 'curry', 'butter chicken', 'naan'],
    tags: ['Chef Special'],
    offsetLat: 0.009,
    offsetLng: -0.006,
    location: { __typename: 'Point', coordinates: [77.203, 28.622] },
    openingTimes: ALL_WEEK_OPEN,
    zone: { __typename: 'Zone', _id: 'zone_1', title: 'Metro Zone', tax: 5 },
    options: SHARED_OPTIONS,
    addons: SHARED_ADDONS,
    reviewData: {
      __typename: 'ReviewData',
      total: 1,
      ratings: 4.9,
      reviews: []
    },
    categories: [
      {
        __typename: 'Category',
        _id: 'cat_ind_1',
        title: 'Royal Curries & Biryani',
        foods: [
          makeFood('food_ind_1', 'Old Delhi Butter Chicken', 'Char-grilled chicken tikka simmered in rich tomato makhani gravy with garlic naan.', IMAGES.indian1, 13.99, 2.0, ['addon_sides']),
          makeFood('food_ind_2', 'Hyderabadi Dum Biryani', 'Saffron basmati rice slow-cooked with aromatic spices, mint & raita.', IMAGES.indian2, 12.49, 0, ['addon_sides'])
        ]
      }
    ]
  },
  {
    __typename: 'Restaurant',
    _id: 'rest_sushi',
    orderId: 104,
    orderPrefix: 'DX-R',
    name: 'Tokyo Roll & Bowl',
    image: IMAGES.sushi1,
    address: '45 Blossom Plaza',
    username: 'tokyoroll',
    password: '',
    deliveryTime: 25,
    minimumOrder: 10,
    sections: ['Top Picks for you'],
    rating: 4.6,
    reviewCount: 74,
    reviewAverage: 4.6,
    isActive: true,
    isAvailable: true,
    slug: 'tokyo-roll-bowl',
    stripeDetailsSubmitted: true,
    commissionRate: 10,
    tax: 5,
    notificationToken: '',
    enableNotification: true,
    shopType: 'restaurant',
    cuisines: ['Japanese', 'Healthy'],
    keywords: ['sushi', 'poke', 'bowl', 'salmon'],
    tags: ['Fresh Daily'],
    offsetLat: -0.007,
    offsetLng: -0.008,
    location: { __typename: 'Point', coordinates: [77.201, 28.606] },
    openingTimes: ALL_WEEK_OPEN,
    zone: { __typename: 'Zone', _id: 'zone_1', title: 'Metro Zone', tax: 5 },
    options: SHARED_OPTIONS,
    addons: SHARED_ADDONS,
    reviewData: { __typename: 'ReviewData', total: 0, ratings: 4.6, reviews: [] },
    categories: [
      {
        __typename: 'Category',
        _id: 'cat_sus_1',
        title: 'Sushi & Poke Bowls',
        foods: [
          makeFood('food_sus_1', 'Salmon Avocado Nigiri Platter', '8-piece fresh Atlantic salmon nigiri & maki with pickled ginger & wasabi.', IMAGES.sushi1, 15.99, 2.0, ['addon_sides']),
          makeFood('food_sus_2', 'Rainbow Harvest Poke Bowl', 'Avocado, edamame, sesame greens & citrus ponzu dressing.', IMAGES.salad1, 11.99, 0, ['addon_sides'])
        ]
      }
    ]
  },
  {
    __typename: 'Restaurant',
    _id: 'rest_bakery',
    orderId: 105,
    orderPrefix: 'DX-B',
    name: 'Sweet Tooth Patisserie',
    image: IMAGES.dessert1,
    address: '7 Rose Garden Arcade',
    username: 'sweettooth',
    password: '',
    deliveryTime: 18,
    minimumOrder: 4,
    sections: ['Trending Near You'],
    rating: 4.8,
    reviewCount: 64,
    reviewAverage: 4.8,
    isActive: true,
    isAvailable: true,
    slug: 'sweet-tooth-patisserie',
    stripeDetailsSubmitted: true,
    commissionRate: 10,
    tax: 5,
    notificationToken: '',
    enableNotification: true,
    shopType: 'restaurant',
    cuisines: ['Desserts', 'Bakery'],
    keywords: ['dessert', 'cake', 'donut', 'waffle'],
    tags: ['Sweet Treats'],
    offsetLat: 0.005,
    offsetLng: -0.004,
    location: { __typename: 'Point', coordinates: [77.205, 28.618] },
    openingTimes: ALL_WEEK_OPEN,
    zone: { __typename: 'Zone', _id: 'zone_1', title: 'Metro Zone', tax: 5 },
    options: SHARED_OPTIONS,
    addons: SHARED_ADDONS,
    reviewData: { __typename: 'ReviewData', total: 0, ratings: 4.8, reviews: [] },
    categories: [
      {
        __typename: 'Category',
        _id: 'cat_bak_1',
        title: 'Artisan Desserts',
        foods: [
          makeFood('food_bak_1', 'Glazed Berry Donut Box (4 pcs)', 'Warm brioche donuts topped with strawberry & dark chocolate glaze.', IMAGES.dessert1, 8.99, 1.0, []),
          makeFood('food_bak_2', 'Buttermilk Pancake Stack', 'Fluffy pancakes layered with whipped cream & seasonal berries.', IMAGES.breakfast1, 9.49, 0, [])
        ]
      }
    ]
  },
  {
    __typename: 'Restaurant',
    _id: 'rest_grocery',
    orderId: 106,
    orderPrefix: 'DX-G',
    name: 'FreshMart Express Grocery',
    image: IMAGES.grocery1,
    address: '101 Green Market Road',
    username: 'freshmart',
    password: '',
    deliveryTime: 15,
    minimumOrder: 5,
    sections: ['Top Picks for you'],
    rating: 4.7,
    reviewCount: 112,
    reviewAverage: 4.7,
    isActive: true,
    isAvailable: true,
    slug: 'freshmart-express-grocery',
    stripeDetailsSubmitted: true,
    commissionRate: 8,
    tax: 2,
    notificationToken: '',
    enableNotification: true,
    shopType: 'grocery',
    cuisines: ['Groceries', 'Organic'],
    keywords: ['grocery', 'fruit', 'vegetables', 'organic', 'salad'],
    tags: ['15 Min Express'],
    offsetLat: -0.004,
    offsetLng: 0.005,
    location: { __typename: 'Point', coordinates: [77.214, 28.610] },
    openingTimes: ALL_WEEK_OPEN,
    zone: { __typename: 'Zone', _id: 'zone_1', title: 'Metro Zone', tax: 2 },
    options: [],
    addons: [],
    reviewData: { __typename: 'ReviewData', total: 0, ratings: 4.7, reviews: [] },
    categories: [
      {
        __typename: 'Category',
        _id: 'cat_gro_1',
        title: 'Fresh Produce & Bowls',
        foods: [
          makeFood('food_gro_1', 'Organic Farm Produce Basket', 'Fresh seasonal greens, avocados, cherry tomatoes & herbs.', IMAGES.grocery1, 14.99, 2.0, []),
          makeFood('food_gro_2', 'Ready-to-Eat Mediterranean Salad Pack', 'Pre-washed quinoa, greens, feta & olive dressing.', IMAGES.salad1, 8.49, 0, [])
        ]
      }
    ]
  }
]
