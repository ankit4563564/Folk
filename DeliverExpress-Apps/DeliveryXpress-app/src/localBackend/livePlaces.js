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
  { __typename: 'Option', _id: 'opt_cheese', title: 'Extra Mozzarella / Cheese', description: 'Rich melted cheese layer', price: 45 },
  { __typename: 'Option', _id: 'opt_butter', title: 'Amul Butter / Desi Ghee', description: 'Finish with pure butter or ghee', price: 30 },
  { __typename: 'Option', _id: 'opt_dip', title: 'Garlic Mayo & Mint Dip', description: 'House creamy dip + mint chutney', price: 25 },
  { __typename: 'Option', _id: 'opt_naan', title: 'Butter Naan (1 pc)', description: 'Tandoor-baked soft naan brushed with butter', price: 49 },
  { __typename: 'Option', _id: 'opt_raita', title: 'Boondi Raita (250ml)', description: 'Chilled spiced yogurt with crispy boondi', price: 59 },
  { __typename: 'Option', _id: 'opt_fries', title: 'Peri-Peri Masala Fries', description: 'Crispy golden skin-on fries', price: 89 },
  { __typename: 'Option', _id: 'opt_drink', title: 'Mint Masala Soda (330ml)', description: 'Chilled nimbu-pudina fizz', price: 59 },
  { __typename: 'Option', _id: 'opt_gulab', title: 'Hot Gulab Jamun (2 pcs)', description: 'Cardamom rose-syrup khoya dumplings', price: 69 }
]

const ADDONS_INR = [
  {
    __typename: 'Addon',
    _id: 'addon_toppings',
    title: 'Customize & Extras',
    description: 'Upgrade your dish',
    quantityMinimum: 0,
    quantityMaximum: 2,
    options: ['opt_cheese', 'opt_butter', 'opt_dip']
  },
  {
    __typename: 'Addon',
    _id: 'addon_indian_sides',
    title: 'Breads & Raita',
    description: 'Pair with freshly baked bread or raita',
    quantityMinimum: 0,
    quantityMaximum: 2,
    options: ['opt_naan', 'opt_raita', 'opt_gulab']
  },
  {
    __typename: 'Addon',
    _id: 'addon_sides',
    title: 'Sides & Beverages',
    description: 'Make it a complete meal',
    quantityMinimum: 0,
    quantityMaximum: 2,
    options: ['opt_fries', 'opt_drink']
  }
]

function makeFood(
  id,
  title,
  description,
  image,
  price,
  discounted = 0,
  addonIds = ['addon_toppings', 'addon_sides'],
  variationLabels = ['Regular', 'Large / Full']
) {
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
        title: variationLabels[0],
        price,
        discounted,
        addons: addonIds
      },
      {
        __typename: 'Variation',
        _id: `${id}_v2`,
        title: variationLabels[1],
        price: Math.round(price + 110),
        discounted: discounted > 0 ? discounted : 30,
        addons: addonIds
      }
    ]
  }
}

function buildMenuProfile(name, type, shopType) {
  const lower = `${name} ${type}`.toLowerCase()
  const indianAddons = ['addon_toppings', 'addon_indian_sides']

  if (shopType === 'grocery' || /mart|supermarket|grocery|fresh|store|kirana|bazaar/.test(lower)) {
    return {
      image: IMAGES.grocery1,
      cuisines: ['Groceries', 'Fresh Produce', 'Daily Essentials'],
      deliveryTime: 18,
      categories: [
        {
          __typename: 'Category',
          _id: `${name}_cat1`,
          title: 'Fresh Vegetables & Fruits',
          foods: [
            makeFood(`${name}_g1`, 'Daily Sabzi Combo Basket (2.5 kg)', 'Farm-fresh tomatoes, onions, potatoes, green chillies & coriander.', IMAGES.grocery1, 189, 25, [], ['2.5 kg Pack', '5 kg Family Pack']),
            makeFood(`${name}_g2`, 'Hydroponic Salad & Greens Pack', 'Crisp lettuce, English cucumber, bell peppers & baby spinach.', IMAGES.salad1, 149, 0, [], ['250g Pack', '500g Pack']),
            makeFood(`${name}_g3`, 'Seasonal Fresh Fruit Box', 'Sweet apples, bananas, pomegranate & papaya.', IMAGES.grocery1, 249, 30, [], ['1.5 kg Box', '3 kg Box'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat2`,
          title: 'Dairy, Bread & Breakfast',
          foods: [
            makeFood(`${name}_g4`, 'Morning Breakfast Essentials', 'Multigrain bread, 6 farm eggs, Amul butter (100g) & milk (1L).', IMAGES.breakfast1, 239, 30, [], ['Standard Pack', 'Family Pack']),
            makeFood(`${name}_g5`, 'Fresh Malai Paneer & Curd Combo', 'Soft malai paneer (200g) + thick matka dahi (400g).', IMAGES.paneer1, 169, 15, [], ['Single Combo', 'Double Combo'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat3`,
          title: 'Beverages & Quick Snacks',
          foods: [
            makeFood(`${name}_g6`, 'Cold Brew & Artisanal Tea Pack', '250g roasted coffee or Assam CTC masala chai blend.', IMAGES.coffee1, 279, 40, [], ['250g Pack', '500g Pack']),
            makeFood(`${name}_g7`, 'Sparkling Mint Cooler (4-Pack)', 'Refreshing mint-lime sparkling cans for instant chills.', IMAGES.drink1, 199, 20, [], ['4 Cans', '8 Cans'])
          ]
        }
      ]
    }
  }

  if (/pizza|domino|pizzeria|italian|pasta|oven/.test(lower)) {
    return {
      image: IMAGES.pizza1,
      cuisines: ['Pizza', 'Italian', 'Pasta', 'Fast Food'],
      deliveryTime: 25,
      categories: [
        {
          __typename: 'Category',
          _id: `${name}_cat1`,
          title: 'Bestselling Woodfire Pizzas',
          foods: [
            makeFood(`${name}_p1`, 'Margherita Classica [Veg]', 'Hand-stretched sourdough, San Marzano tomato sauce, fresh mozzarella & sweet basil.', IMAGES.pizza2, 279, 40, ['addon_toppings', 'addon_sides'], ['Medium (10")', 'Large (12")']),
            makeFood(`${name}_p2`, 'Farmhouse Paneer Tikka Pizza [Veg]', 'Char-grilled tandoori paneer, roasted peppers, red onions, black olives & cheddar.', IMAGES.pizza3, 349, 40, ['addon_toppings', 'addon_sides'], ['Medium (10")', 'Large (12")']),
            makeFood(`${name}_p3`, 'Smoked Pepperoni & Double Cheese', 'Loaded aged mozzarella, crispy smoked pepperoni, oregano & chilli flakes.', IMAGES.pizza1, 399, 30, ['addon_toppings', 'addon_sides'], ['Medium (10")', 'Large (12")']),
            makeFood(`${name}_p4`, 'Fiery Peri-Peri Veg Overload [Veg]', 'Jalapenos, sweet corn, paprika, capsicum & molten cheese burst crust.', IMAGES.pizza2, 329, 0, ['addon_toppings', 'addon_sides'], ['Medium (10")', 'Large (12")'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat2`,
          title: 'Creamy Pastas & Garlic Breads',
          foods: [
            makeFood(`${name}_p5`, 'Penne Arrabbiata & Pink Sauce [Veg]', 'Slow-simmered spicy tomato-cream sauce, olives, parmesan & garlic herb toast.', IMAGES.pasta1, 269, 30, ['addon_toppings', 'addon_sides'], ['Regular Bowl', 'Family Bowl']),
            makeFood(`${name}_p6`, 'Cheesy Stuffed Garlic Bread (4 pcs)', 'Warm oven-baked garlic breadsticks stuffed with mozzarella & sweet corn.', IMAGES.pizza3, 179, 20, ['addon_toppings'], ['4 pcs', '8 pcs'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat3`,
          title: 'Desserts & Coolers',
          foods: [
            makeFood(`${name}_p7`, 'Choco Lava & Glazed Donut Box', 'Warm molten chocolate center paired with glazed artisan donuts.', IMAGES.dessert1, 189, 20, [], ['2 pcs', '4 pcs']),
            makeFood(`${name}_p8`, 'Mint Lime Fizz Cooler', 'Zesty lime & crushed mint cooler served chilled.', IMAGES.drink1, 99, 0, [], ['330ml', '500ml'])
          ]
        }
      ]
    }
  }

  if (/burger|fast_food|kfc|mcdonald|grill|social|wings|fries/.test(lower)) {
    return {
      image: IMAGES.burger1,
      cuisines: ['Burgers', 'American', 'Fast Food', 'Shakes'],
      deliveryTime: 22,
      categories: [
        {
          __typename: 'Category',
          _id: `${name}_cat1`,
          title: 'Signature Smash Burgers',
          foods: [
            makeFood(`${name}_b1`, 'Double Smash Cheese Burger', 'Double seared patties, melted aged cheddar, caramelized onions & house burger sauce.', IMAGES.burger1, 249, 30, ['addon_toppings', 'addon_sides'], ['Single Burger', 'Meal + Fries & Drink']),
            makeFood(`${name}_b2`, 'Crispy Peri-Peri Chicken Burger', 'Crunchy buttermilk fried chicken fillet, slaw, jalapenos & smoky garlic aioli.', IMAGES.burger2, 229, 20, ['addon_toppings', 'addon_sides'], ['Single Burger', 'Meal + Fries & Drink']),
            makeFood(`${name}_b3`, 'Truffle Mushroom & Paneer Burger [Veg]', 'Crispy herb-crusted paneer patty, sauteed mushrooms & truffle mayo.', IMAGES.burger1, 219, 0, ['addon_toppings', 'addon_sides'], ['Single Burger', 'Meal + Fries & Drink'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat2`,
          title: 'Loaded Fries & Crispy Bites',
          foods: [
            makeFood(`${name}_b4`, 'Cheese Loaded Peri-Peri Fries [Veg]', 'Crispy skin-on fries drenched in warm cheddar sauce & jalapenos.', IMAGES.fries1, 159, 20, ['addon_toppings'], ['Regular', 'Large Shareable']),
            makeFood(`${name}_b5`, 'Smoky Tandoori Wings (6 pcs)', 'Crispy wings glazed in spicy smoky BBQ & peri-peri rub.', IMAGES.tikka1, 249, 30, ['addon_toppings'], ['6 pcs', '12 pcs'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat3`,
          title: 'Waffles, Donuts & Coolers',
          foods: [
            makeFood(`${name}_b6`, 'Belgian Berry Waffle Stack [Veg]', 'Crisp golden Belgian waffle with whipped cream, maple syrup & berries.', IMAGES.breakfast1, 189, 20, [], ['Single Stack', 'Double Stack']),
            makeFood(`${name}_b7`, 'Classic Cold Brew Shake', 'Creamy espresso & Belgian chocolate shake.', IMAGES.coffee1, 139, 0, [], ['300ml', '450ml'])
          ]
        }
      ]
    }
  }

  if (/cafe|coffee|bakery|sweet|dessert|patisserie|tea|chai|mithai|bakers/.test(lower)) {
    return {
      image: IMAGES.coffee1,
      cuisines: ['Cafe', 'Bakery', 'Desserts', 'Beverages'],
      deliveryTime: 20,
      categories: [
        {
          __typename: 'Category',
          _id: `${name}_cat1`,
          title: 'Artisan Coffee & Masala Chai',
          foods: [
            makeFood(`${name}_c1`, 'Hazelnut Iced Latte [Veg]', 'Double-shot 100% Arabica espresso over ice with roasted hazelnut & velvety milk.', IMAGES.coffee1, 179, 20, [], ['Regular (300ml)', 'Grande (450ml)']),
            makeFood(`${name}_c2`, 'Adrak Elaichi Kulhad Chai Flask', 'Slow-brewed Assam tea infused with crushed ginger & green cardamom (serves 2-3).', IMAGES.coffee1, 149, 0, [], ['250ml Flask', '500ml Flask']),
            makeFood(`${name}_c3`, 'Fresh Mint Lemon Cooler [Veg]', 'Sparkling lemon-mint refresher with rock salt.', IMAGES.drink1, 119, 0, [], ['330ml', '500ml'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat2`,
          title: 'Bakery & Desserts',
          foods: [
            makeFood(`${name}_c4`, 'Assorted Glazed Donut Box [Veg]', 'Warm Belgian chocolate, strawberry & vanilla bean glazed donuts.', IMAGES.dessert1, 239, 30, [], ['Box of 4', 'Box of 6']),
            makeFood(`${name}_c5`, 'Fluffy Buttermilk Pancake Stack [Veg]', '3 golden pancakes with wildflower honey, butter & fresh berries.', IMAGES.breakfast1, 209, 20, [], ['3 Pancakes', '5 Pancakes'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat3`,
          title: 'Savoury Cafe Bites',
          foods: [
            makeFood(`${name}_c6`, 'Avocado & Herb Toast Bowl [Veg]', 'Toasted sourdough topped with smashed avocado, cherry tomatoes & feta.', IMAGES.salad1, 229, 0, ['addon_toppings'], ['Regular', 'Extra Avocado']),
            makeFood(`${name}_c7`, 'Crispy Peri-Peri Cafe Fries [Veg]', 'Golden fries served with garlic aioli & ketchup.', IMAGES.fries1, 139, 15, ['addon_toppings'], ['Regular', 'Large'])
          ]
        }
      ]
    }
  }

  if (/sushi|asian|chinese|noodle|momos|japanese|thai|wok|tibetan|dragon/.test(lower)) {
    return {
      image: IMAGES.noodles1,
      cuisines: ['Chinese', 'Asian', 'Momos', 'Sushi'],
      deliveryTime: 26,
      categories: [
        {
          __typename: 'Category',
          _id: `${name}_cat1`,
          title: 'Steamed & Tandoori Momos',
          foods: [
            makeFood(`${name}_a1`, 'Classic Paneer & Veg Steamed Momos (8 pcs)', 'Delicate thin-wrap dumplings stuffed with spiced paneer, cabbage & ginger.', IMAGES.momos1, 169, 20, ['addon_toppings'], ['8 pcs', '12 pcs']),
            makeFood(`${name}_a2`, 'Crispy Kurkure Chicken Momos (8 pcs)', 'Crunchy golden-fried chicken momos tossed with schezwan chutney.', IMAGES.momos1, 219, 25, ['addon_toppings'], ['8 pcs', '12 pcs'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat2`,
          title: 'Wok Noodles, Rice & Bowls',
          foods: [
            makeFood(`${name}_a3`, 'Street-Style Chilli Garlic Hakka Noodles [Veg]', 'High-flame wok-tossed noodles with crisp veggies, burnt garlic & soy.', IMAGES.noodles1, 219, 20, ['addon_sides'], ['Half Bowl', 'Full Bowl']),
            makeFood(`${name}_a4`, 'Salmon Avocado Sushi Roll (8 pcs)', 'Fresh Atlantic salmon, avocado & sushi rice with wasabi & pickled ginger.', IMAGES.sushi1, 449, 50, [], ['8 pcs', '16 pcs']),
            makeFood(`${name}_a5`, 'Sesame Teriyaki Poke Bowl [Veg]', 'Seasoned rice, edamame, crispy tofu, avocado & citrus soy glaze.', IMAGES.salad1, 299, 30, [], ['Regular Bowl', 'Large Bowl'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat3`,
          title: 'Asian Coolers',
          foods: [
            makeFood(`${name}_a6`, 'Yuzu Mint Iced Cooler [Veg]', 'Chilled citrus-mint refresher.', IMAGES.drink1, 119, 0, [], ['330ml', '500ml'])
          ]
        }
      ]
    }
  }

  if (/dosa|idli|south|udupi|sagar|saravana|carnatic|madras/.test(lower)) {
    return {
      image: IMAGES.dosa1,
      cuisines: ['South Indian', 'Dosa', 'Idli', 'Filter Coffee'],
      deliveryTime: 22,
      categories: [
        {
          __typename: 'Category',
          _id: `${name}_cat1`,
          title: 'Crispy Dosas & Uttapam',
          foods: [
            makeFood(`${name}_si1`, 'Mysore Ghee Roast Masala Dosa [Veg]', 'Paper-crisp fermented crepe roasted in pure ghee with spicy red chutney & aloo masala.', IMAGES.dosa1, 179, 20, ['addon_toppings'], ['Regular', 'Family Paper Dosa']),
            makeFood(`${name}_si2`, 'Butter Paneer Cheese Dosa [Veg]', 'Crispy dosa stuffed with spiced paneer bhurji, butter & mozzarella.', IMAGES.dosa1, 219, 25, ['addon_toppings'], ['Regular', 'Jumbo']),
            makeFood(`${name}_si3`, 'Rava Onion Masala Dosa [Veg]', 'Lacy semolina crepe studded with onions, curry leaves & sambar.', IMAGES.dosa1, 189, 0, ['addon_toppings'], ['Regular', 'Large'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat2`,
          title: 'Idli, Vada & Combos',
          foods: [
            makeFood(`${name}_si4`, 'Podi Ghee Idli & Medu Vada Combo [Veg]', '3 pillowy steamed idlis + 1 crispy medu vada with sambar & 3 chutneys.', IMAGES.dosa1, 149, 15, [], ['Standard Combo', 'Double Combo']),
            makeFood(`${name}_si5`, 'Traditional South Indian Mini Meals [Veg]', 'Sambar rice, curd rice, poriyal, papad & sweet kesari.', IMAGES.indian2, 229, 30, [], ['Regular Meal', 'Full Thali'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat3`,
          title: 'Filter Coffee & Sweets',
          foods: [
            makeFood(`${name}_si6`, 'Kumbakonam Degree Filter Coffee [Veg]', 'Authentic brass-filter decoction brewed with frothy milk.', IMAGES.coffee1, 89, 0, [], ['150ml Flask', '300ml Flask'])
          ]
        }
      ]
    }
  }

  if (/biryani|mughlai|kebab|behrouz|nawab|hyderabadi|tandoor|karim/.test(lower)) {
    return {
      image: IMAGES.indian2,
      cuisines: ['Biryani', 'Mughlai', 'Kebabs', 'North Indian'],
      deliveryTime: 27,
      categories: [
        {
          __typename: 'Category',
          _id: `${name}_cat1`,
          title: 'Royal Dum Biryanis',
          foods: [
            makeFood(`${name}_bi1`, 'Hyderabadi Chicken Dum Biryani', 'Long-grain saffron basmati rice slow-cooked on dum with spiced chicken, mint & burhani raita.', IMAGES.indian2, 319, 40, indianAddons, ['Single (500g)', 'Handi (1 kg)']),
            makeFood(`${name}_bi2`, 'Subz Zafrani Paneer Dum Biryani [Veg]', 'Char-grilled paneer cubes & vegetables layered with aromatic basmati rice & raita.', IMAGES.indian2, 279, 30, indianAddons, ['Single (500g)', 'Handi (1 kg)']),
            makeFood(`${name}_bi3`, 'Lucknowi Mutton Galouti Biryani', 'Melt-in-mouth tender mutton pieces slow-cooked with kewra & saffron rice.', IMAGES.indian2, 419, 50, indianAddons, ['Single (500g)', 'Handi (1 kg)'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat2`,
          title: 'Tandoori Kebabs & Curries',
          foods: [
            makeFood(`${name}_bi4`, 'Smoky Chicken Tikka Kebab (8 pcs)', 'Charcoal-grilled boneless chicken marinated in yogurt, Kashmiri chilli & kasuri methi.', IMAGES.tikka1, 329, 30, indianAddons, ['Half (6 pcs)', 'Full (12 pcs)']),
            makeFood(`${name}_bi5`, 'Old Delhi Butter Chicken & 2 Naans', 'Silky tomato-butter makhani gravy with tandoori chicken tikka & 2 butter naans.', IMAGES.indian1, 359, 40, indianAddons, ['Regular Bowl', 'Family Pack'])
          ]
        },
        {
          __typename: 'Category',
          _id: `${name}_cat3`,
          title: 'Shahi Desserts & Drinks',
          foods: [
            makeFood(`${name}_bi6`, 'Warm Gulab Jamun & Phirni Combo [Veg]', '2 saffron-cardamom gulab jamuns paired with chilled matka phirni.', IMAGES.dessert1, 139, 20, [], ['Regular', 'Family Pack']),
            makeFood(`${name}_bi7`, 'Mint Masala Chaas / Cooler [Veg]', 'Cooling spiced buttermilk or mint soda.', IMAGES.drink1, 79, 0, [], ['300ml', '500ml'])
          ]
        }
      ]
    }
  }

  // Rich North Indian / Multi-Cuisine Default (matches local Indian restaurants & dhabas)
  return {
    image: IMAGES.indian1,
    cuisines: ['North Indian', 'Biryani', 'Tandoor', 'Chinese'],
    deliveryTime: 25,
    categories: [
      {
        __typename: 'Category',
        _id: `${name}_cat1`,
        title: 'Recommended Chef Specials',
        foods: [
          makeFood(`${name}_i1`, 'Royal Butter Chicken & 2 Butter Naan', 'Creamy tomato-cashew makhani gravy with smoky tandoori chicken & 2 crisp butter naans.', IMAGES.indian1, 329, 40, indianAddons, ['Regular Combo', 'Jumbo Combo']),
          makeFood(`${name}_i2`, 'Paneer Butter Masala Thali [Veg]', 'Rich paneer makhani, dal makhani, jeera rice, 2 butter naans, raita & gulab jamun.', IMAGES.paneer1, 299, 30, indianAddons, ['Executive Thali', 'Maharaja Thali']),
          makeFood(`${name}_i3`, 'Hyderabadi Dum Biryani + Raita', 'Aromatic saffron basmati rice layered with whole spices, caramelized onions & boondi raita.', IMAGES.indian2, 279, 20, indianAddons, ['Single (500g)', 'Family Handi (1kg)'])
        ]
      },
      {
        __typename: 'Category',
        _id: `${name}_cat2`,
        title: 'Tandoori Starters & Snacks',
        foods: [
          makeFood(`${name}_i4`, 'Tandoori Paneer Tikka Platter [Veg]', 'Char-grilled cottage cheese cubes marinated in hung curd, ajwain & bell peppers.', IMAGES.tikka1, 259, 25, indianAddons, ['6 pcs', '10 pcs']),
          makeFood(`${name}_i5`, 'Steamed Veg & Paneer Momos (8 pcs)', 'Hot dumplings served with fiery red chilli-garlic chutney.', IMAGES.momos1, 159, 15, ['addon_toppings'], ['8 pcs', '12 pcs']),
          makeFood(`${name}_i6`, 'Chilli Garlic Hakka Noodles [Veg]', 'Street-style smoky wok noodles tossed with crisp vegetables.', IMAGES.noodles1, 199, 20, ['addon_sides'], ['Half', 'Full'])
        ]
      },
      {
        __typename: 'Category',
        _id: `${name}_cat3`,
        title: 'Rich Curries, Dal & Breads',
        foods: [
          makeFood(`${name}_i7`, '24-Hour Slow-Cooked Dal Makhani [Veg]', 'Black urad lentils simmered overnight with cream, white butter & fenugreek.', IMAGES.indian1, 239, 20, indianAddons, ['Half (300ml)', 'Full (550ml)']),
          makeFood(`${name}_i8`, 'Garlic Butter Naan Basket (3 pcs) [Veg]', 'Freshly baked tandoori naans topped with roasted garlic & Amul butter.', IMAGES.naan1, 149, 0, ['addon_toppings'], ['3 pcs', '6 pcs'])
        ]
      },
      {
        __typename: 'Category',
        _id: `${name}_cat4`,
        title: 'Beverages & Mithai',
        foods: [
          makeFood(`${name}_i9`, 'Cold Coffee & Berry Waffle Treat [Veg]', 'Chilled espresso shake paired with a warm glazed dessert.', IMAGES.coffee1, 179, 20, [], ['Regular', 'Large']),
          makeFood(`${name}_i10`, 'Fresh Nimbu Pudina Masala Soda [Veg]', 'Tangy spiced lemon-mint cooler.', IMAGES.drink1, 79, 0, [], ['330ml', '500ml'])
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
  const queries = isGrocery ? ['supermarket', 'grocery'] : ['restaurant', 'cafe', 'fast_food']

  try {
    const responses = await Promise.all(
      queries.map((q) =>
        axios
          .get(
            `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
              q
            )}&limit=10&viewbox=${viewbox}&bounded=1&addressdetails=1`,
            { headers: { 'User-Agent': 'FolkApp/1.2.0' }, timeout: 6000 }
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
      const mapped = combined.slice(0, 14).map((place, idx) => {
        const pLat = parseFloat(place.lat)
        const pLng = parseFloat(place.lon)
        const name = (place.name || place.address?.amenity || place.address?.shop || 'Local Kitchen').trim()
        const id = `osm_${place.place_id}`
        const profile = buildMenuProfile(name, place.type || '', isGrocery ? 'grocery' : 'restaurant')
        const dist = haversineKm(lat, lng, pLat, pLng)
        const deliveryTime = Math.max(15, Math.min(45, Math.round(15 + dist * 4)))
        const rating = Number((4.2 + ((idx * 17) % 8) * 0.1).toFixed(1))

        const restaurantObj = {
          __typename: 'Restaurant',
          _id: id,
          orderId: 200 + idx,
          orderPrefix: 'FK',
          name,
          image: profile.image,
          address: formatOsmAddress(place),
          username: id,
          password: '',
          deliveryTime,
          minimumOrder: 99,
          sections: idx % 2 === 0 ? ['Top Picks for you', 'Trending Near You'] : ['Trending Near You'],
          rating,
          reviewCount: 48 + idx * 19,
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
          tags: idx % 3 === 0 ? ['Best Seller', 'Fast Delivery'] : ['Top Rated', 'Free Delivery on ₹199+'],
          location: { __typename: 'Point', coordinates: [pLng, pLat] },
          openingTimes: ALL_WEEK_OPEN,
          zone: { __typename: 'Zone', _id: 'zone_1', title: 'Local Zone', tax: 5 },
          options: OPTIONS_INR,
          addons: ADDONS_INR,
          reviewData: {
            __typename: 'ReviewData',
            total: 3,
            ratings: rating,
            reviews: [
              {
                __typename: 'Review',
                _id: `rev_${id}_1`,
                rating: 5,
                description: `Freshly prepared & piping hot delivery from ${name}. Packaging was spill-proof!`,
                createdAt: '2026-12-01T18:30:00.000Z',
                order: {
                  __typename: 'Order',
                  _id: `ord_${id}_1`,
                  user: { __typename: 'User', _id: 'u_local_1', name: 'Aarav Sharma', email: '' }
                }
              },
              {
                __typename: 'Review',
                _id: `rev_${id}_2`,
                rating: 5,
                description: `Great portions and authentic taste. Definitely ordering again on Folk.`,
                createdAt: '2026-11-28T13:15:00.000Z',
                order: {
                  __typename: 'Order',
                  _id: `ord_${id}_2`,
                  user: { __typename: 'User', _id: 'u_local_2', name: 'Priya Verma', email: '' }
                }
              },
              {
                __typename: 'Review',
                _id: `rev_${id}_3`,
                rating: 4,
                description: `Delivered in ${deliveryTime} mins. Value for money combos!`,
                createdAt: '2026-11-24T20:05:00.000Z',
                order: {
                  __typename: 'Order',
                  _id: `ord_${id}_3`,
                  user: { __typename: 'User', _id: 'u_local_3', name: 'Rohan Mehta', email: '' }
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
