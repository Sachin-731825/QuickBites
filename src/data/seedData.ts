import { MenuItem, Order, Outlet, PickupSlot, QuickBiteState } from '../types';
import { NK_FOOD_COURT_MENU } from './nkFoodCourtMenu';

export function formatTimeShort(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatSlotId(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Generates 12 upcoming 5-minute pickup slots starting from the next rounded 5-minute boundary.
 */
export function generatePickupSlots(baseTime = Date.now()): PickupSlot[] {
  const slots: PickupSlot[] = [];
  const fiveMinMs = 5 * 60 * 1000;
  const nextBoundary = Math.ceil(baseTime / fiveMinMs) * fiveMinMs;

  for (let i = 0; i < 12; i++) {
    const startMs = nextBoundary + i * fiveMinMs;
    const endMs = startMs + fiveMinMs;
    const startDate = new Date(startMs);
    const endDate = new Date(endMs);
    slots.push({
      id: formatSlotId(startDate),
      shortLabel: formatTimeShort(startDate),
      label: `${formatTimeShort(startDate)} – ${formatTimeShort(endDate)}`,
      startTimestamp: startMs,
    });
  }

  return slots;
}

export const INITIAL_OUTLETS: Outlet[] = [
  {
    id: 'out-nk-food-court',
    name: 'N.K Food Court',
    tagline: 'Neelkanth Refreshments (Since 2014) · Chaat, Chinese, South Indian, Shakes & More',
    location: 'Main Campus Plaza · 8:00 AM–5:30 PM & 7:00 PM–11:00 PM',
    cuisine: 'Multi-Cuisine Veg Court',
    isOpen: true,
    estimatedPrepMin: 7,
    maxOrdersPerSlot: 6,
    rating: 4.9,
    accentColor: '#2563EB',
    image:
      'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'out-north-quad',
    name: 'North Quad Kitchen',
    tagline: 'Fresh rice bowls, grilled wraps & hearty campus plates',
    location: 'North Academic Block · Ground Floor',
    cuisine: 'Bowls & Wraps',
    isOpen: true,
    estimatedPrepMin: 8,
    maxOrdersPerSlot: 5,
    rating: 4.8,
    accentColor: '#2563EB',
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'out-campus-brew',
    name: 'Campus Brew & Bites',
    tagline: 'Masala chai, iced coffees, Bombay grills & bakery picks',
    location: 'Central Library Plaza · Pavilion B',
    cuisine: 'Cafe, Chai & Bakery',
    isOpen: true,
    estimatedPrepMin: 5,
    maxOrdersPerSlot: 5,
    rating: 4.9,
    accentColor: '#0EA5E9',
    image:
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'out-spice-route',
    name: 'Spice Route Express',
    tagline: 'Hyderabadi biryani, crispy dosas, street chaat & desi combos',
    location: 'Engineering Hub · Food Court Stall 3',
    cuisine: 'Indian & Street Food',
    isOpen: true,
    estimatedPrepMin: 11,
    maxOrdersPerSlot: 4,
    rating: 4.7,
    accentColor: '#F97316',
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
  },
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  ...NK_FOOD_COURT_MENU,
  // North Quad Kitchen (8 items)
  {
    id: 'item-nq-1',
    outletId: 'out-north-quad',
    name: 'Mediterranean Falafel Bowl',
    description: 'Crispy herb falafel over warm quinoa, hummus, pickled cucumber & tahini drizzle.',
    price: 150,
    category: 'Meals & Bowls',
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 8,
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-nq-2',
    outletId: 'out-north-quad',
    name: 'Chargrilled Chicken Protein Bowl',
    description: 'Herb-marinated chicken breast, brown rice, roasted corn, avocado & garlic yogurt.',
    price: 185,
    category: 'Meals & Bowls',
    isVeg: false,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 10,
    image:
      'https://images.unsplash.com/photo-1546069901-d5bfd2cbfb1f?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-nq-3',
    outletId: 'out-north-quad',
    name: 'Crispy Paneer Caesar Wrap',
    description: 'Spiced seared paneer, romaine crunch, parmesan & house Caesar dressing in warm tortilla.',
    price: 130,
    category: 'Wraps & Rolls',
    isVeg: true,
    isAvailable: true,
    isPopular: false,
    prepTimeMin: 7,
    image:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-nq-4',
    outletId: 'out-north-quad',
    name: 'Smoky Chipotle Chicken Wrap',
    description: 'Pulled chipotle chicken, black beans, cheddar & salsa fresca pressed crisp.',
    price: 145,
    category: 'Wraps & Rolls',
    isVeg: false,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 8,
    image:
      'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-nq-5',
    outletId: 'out-north-quad',
    name: 'Loaded Peri-Peri Wedges',
    description: 'Golden skin-on potato wedges tossed in peri-peri spice with cooling ranch dip.',
    price: 85,
    category: 'Snacks',
    isVeg: true,
    isAvailable: true,
    isPopular: false,
    prepTimeMin: 5,
    image:
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-nq-6',
    outletId: 'out-north-quad',
    name: 'Power Lunch Combo',
    description: 'Any signature wrap paired with peri-peri wedges and a chilled mint lemonade.',
    price: 210,
    category: 'Combos',
    isVeg: true,
    isAvailable: false,
    isPopular: false,
    prepTimeMin: 10,
    image:
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-nq-7',
    outletId: 'out-north-quad',
    name: 'Rajma Chawal Comfort Bowl',
    description: 'Slow-simmered Punjabi red kidney bean curry over steamed basmati with pickled onions & papad.',
    price: 115,
    category: 'Meals & Bowls',
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 7,
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-nq-8',
    outletId: 'out-north-quad',
    name: 'Tandoori Chicken Tikka Bowl',
    description: 'Char-grilled smoky chicken tikka, jeera rice, mint-yogurt drizzle & kachumber salad.',
    price: 165,
    category: 'Meals & Bowls',
    isVeg: false,
    isAvailable: true,
    isPopular: false,
    prepTimeMin: 9,
    image:
      'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=700&q=80',
  },

  // Campus Brew & Bites (8 items)
  {
    id: 'item-cb-1',
    outletId: 'out-campus-brew',
    name: 'Pesto Mozzarella Panini',
    description: 'Melted fresh mozzarella, basil pesto, roasted tomatoes on artisan ciabatta.',
    price: 135,
    category: 'Sandwiches',
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 5,
    image:
      'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-cb-2',
    outletId: 'out-campus-brew',
    name: 'Smoked Turkey & Avocado Club',
    description: 'Sliced smoked turkey, mashed avocado, crisp greens & honey mustard on multigrain.',
    price: 160,
    category: 'Sandwiches',
    isVeg: false,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 6,
    image:
      'https://images.unsplash.com/photo-1553909489-cd47e0907980?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-cb-3',
    outletId: 'out-campus-brew',
    name: 'Iced Caramel Oat Latte',
    description: 'Double-shot dark espresso shaken over ice with velvety oat milk and sea-salt caramel.',
    price: 110,
    category: 'Beverages',
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 3,
    image:
      'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-cb-4',
    outletId: 'out-campus-brew',
    name: 'Matcha Berry Fizz',
    description: 'Ceremonial matcha layered over sparkling strawberry puree and ice.',
    price: 120,
    category: 'Beverages',
    isVeg: true,
    isAvailable: true,
    isPopular: false,
    prepTimeMin: 3,
    image:
      'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-cb-5',
    outletId: 'out-campus-brew',
    name: 'Butter Croissant & Jam',
    description: 'Flaky French-butter croissant warmed to order with strawberry compote.',
    price: 75,
    category: 'Snacks',
    isVeg: true,
    isAvailable: true,
    isPopular: false,
    prepTimeMin: 2,
    image:
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-cb-6',
    outletId: 'out-campus-brew',
    name: 'Morning Study Combo',
    description: 'Iced Caramel Oat Latte paired with a warm butter croissant or veggie panini half.',
    price: 165,
    category: 'Combos',
    isVeg: true,
    isAvailable: true,
    isPopular: false,
    prepTimeMin: 5,
    image:
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-cb-7',
    outletId: 'out-campus-brew',
    name: 'Adrak Elaichi Masala Chai',
    description: 'Freshly brewed Assam tea infused with crushed ginger, green cardamom & steamed milk.',
    price: 35,
    category: 'Beverages',
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 3,
    image:
      'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-cb-8',
    outletId: 'out-campus-brew',
    name: 'Bombay Masala Grill Sandwich',
    description: 'Triple-layered spiced potato masala, mint chutney, cucumber, tomato & Amul cheese grilled crisp.',
    price: 90,
    category: 'Sandwiches',
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 5,
    image:
      'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=700&q=80',
  },

  // Spice Route Express (10 items — Indian & Street Food focus)
  {
    id: 'item-sr-1',
    outletId: 'out-spice-route',
    name: 'Hyderabadi Chicken Dum Biryani',
    description: 'Fragrant saffron basmati layered with tender spiced chicken, caramelized onions & raita.',
    price: 190,
    category: 'Meals & Bowls',
    isVeg: false,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 10,
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-sr-2',
    outletId: 'out-spice-route',
    name: 'Paneer Tikka Kathi Roll',
    description: 'Charred tandoori paneer, pickled red onions & mint chutney rolled in flaky paratha.',
    price: 120,
    category: 'Wraps & Rolls',
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 9,
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-sr-3',
    outletId: 'out-spice-route',
    name: 'Butter Chicken Rice Box',
    description: 'Creamy tomato-fenugreek chicken curry served with jeera rice and warm naan bite.',
    price: 175,
    category: 'Meals & Bowls',
    isVeg: false,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 11,
    image:
      'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-sr-4',
    outletId: 'out-spice-route',
    name: 'Crispy Samosa Chaat',
    description: 'Crushed flaky samosas topped with spiced chickpeas, yogurt, tamarind & sev.',
    price: 70,
    category: 'Snacks',
    isVeg: true,
    isAvailable: true,
    isPopular: false,
    prepTimeMin: 6,
    image:
      'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-sr-5',
    outletId: 'out-spice-route',
    name: 'Mango Lassi Cooler',
    description: 'Chilled Alphonso mango yogurt smoothie finished with a pinch of cardamom.',
    price: 65,
    category: 'Beverages',
    isVeg: true,
    isAvailable: true,
    isPopular: false,
    prepTimeMin: 3,
    image:
      'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-sr-6',
    outletId: 'out-spice-route',
    name: 'Desi Break Feast Combo',
    description: 'Paneer Tikka Kathi Roll with Crispy Samosa (1 pc) and chilled Mango Lassi.',
    price: 195,
    category: 'Combos',
    isVeg: true,
    isAvailable: true,
    isPopular: false,
    prepTimeMin: 12,
    image:
      'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-sr-7',
    outletId: 'out-spice-route',
    name: 'Crispy Masala Dosa',
    description: 'Golden fermented rice-lentil crepe stuffed with spiced potato bhaji, coconut chutney & hot sambar.',
    price: 85,
    category: 'Meals & Bowls',
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 7,
    image:
      'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-sr-8',
    outletId: 'out-spice-route',
    name: 'Chole Bhature Plate',
    description: 'Fluffy golden bhaturas served with tangy Amritsari spiced chickpeas, pickle & onions.',
    price: 110,
    category: 'Meals & Bowls',
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 9,
    image:
      'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-sr-9',
    outletId: 'out-spice-route',
    name: 'Mumbai Vada Pav (2 pcs)',
    description: 'Hot batata vada tucked into soft toasted pav with spicy dry garlic chutney & fried green chilli.',
    price: 55,
    category: 'Snacks',
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    prepTimeMin: 4,
    image:
      'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'item-sr-10',
    outletId: 'out-spice-route',
    name: 'Butter Pav Bhaji',
    description: 'Slow-mashed spiced vegetable bhaji finished with butter, served with 2 toasted pav & lime.',
    price: 95,
    category: 'Meals & Bowls',
    isVeg: true,
    isAvailable: true,
    isPopular: false,
    prepTimeMin: 8,
    image:
      'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=700&q=80',
  },
];

export function createSeedState(): QuickBiteState {
  const now = Date.now();
  const slots = generatePickupSlots(now);
  const slot0 = slots[0];
  const slot1 = slots[1];
  const slot2 = slots[2];
  const slot3 = slots[3];

  const sampleOrders: Order[] = [
    {
      id: 'ord-seed-101',
      token: 'QB-101',
      outletId: 'out-north-quad',
      outletName: 'North Quad Kitchen',
      studentName: 'Aarav Mehta',
      studentId: 'STU-2041',
      items: [
        { menuItemId: 'item-nq-7', name: 'Rajma Chawal Comfort Bowl', price: 115, quantity: 1, isVeg: true },
      ],
      totalAmount: 115,
      pickupSlotId: slot0.id,
      pickupSlotLabel: slot0.label,
      pickupTimestamp: slot0.startTimestamp,
      status: 'Ready',
      createdAt: now - 16 * 60 * 1000,
      updatedAt: now - 2 * 60 * 1000,
    },
    {
      id: 'ord-seed-102',
      token: 'QB-102',
      outletId: 'out-campus-brew',
      outletName: 'Campus Brew & Bites',
      studentName: 'Maya Lin',
      studentId: 'STU-1988',
      items: [
        { menuItemId: 'item-cb-8', name: 'Bombay Masala Grill Sandwich', price: 90, quantity: 1, isVeg: true },
        { menuItemId: 'item-cb-7', name: 'Adrak Elaichi Masala Chai', price: 35, quantity: 1, isVeg: true },
      ],
      totalAmount: 125,
      pickupSlotId: slot0.id,
      pickupSlotLabel: slot0.label,
      pickupTimestamp: slot0.startTimestamp,
      status: 'Ready',
      createdAt: now - 14 * 60 * 1000,
      updatedAt: now - 1 * 60 * 1000,
    },
    {
      id: 'ord-seed-103',
      token: 'QB-103',
      outletId: 'out-spice-route',
      outletName: 'Spice Route Express',
      studentName: 'Rohan Kapoor',
      studentId: 'STU-3312',
      notes: 'Extra mint chutney please',
      items: [
        { menuItemId: 'item-sr-1', name: 'Hyderabadi Chicken Dum Biryani', price: 190, quantity: 1, isVeg: false },
      ],
      totalAmount: 190,
      pickupSlotId: slot0.id,
      pickupSlotLabel: slot0.label,
      pickupTimestamp: slot0.startTimestamp - 6 * 60 * 1000,
      status: 'Preparing',
      isDelayed: true,
      createdAt: now - 22 * 60 * 1000,
      updatedAt: now - 4 * 60 * 1000,
    },
    // Fill North Quad Kitchen slot1 to 5/5 capacity so smart capacity blocking is immediately active
    {
      id: 'ord-seed-104',
      token: 'QB-104',
      outletId: 'out-north-quad',
      outletName: 'North Quad Kitchen',
      studentName: 'Elena Cruz',
      studentId: 'STU-4105',
      items: [
        { menuItemId: 'item-nq-2', name: 'Chargrilled Chicken Protein Bowl', price: 185, quantity: 1, isVeg: false },
      ],
      totalAmount: 185,
      pickupSlotId: slot1.id,
      pickupSlotLabel: slot1.label,
      pickupTimestamp: slot1.startTimestamp,
      status: 'Preparing',
      createdAt: now - 10 * 60 * 1000,
      updatedAt: now - 3 * 60 * 1000,
    },
    {
      id: 'ord-seed-105',
      token: 'QB-105',
      outletId: 'out-north-quad',
      outletName: 'North Quad Kitchen',
      studentName: 'Noah Brooks',
      studentId: 'STU-2219',
      items: [
        { menuItemId: 'item-nq-3', name: 'Crispy Paneer Caesar Wrap', price: 130, quantity: 1, isVeg: true },
        { menuItemId: 'item-nq-5', name: 'Loaded Peri-Peri Wedges', price: 85, quantity: 1, isVeg: true },
      ],
      totalAmount: 215,
      pickupSlotId: slot1.id,
      pickupSlotLabel: slot1.label,
      pickupTimestamp: slot1.startTimestamp,
      status: 'Accepted',
      createdAt: now - 8 * 60 * 1000,
      updatedAt: now - 3 * 60 * 1000,
    },
    {
      id: 'ord-seed-106',
      token: 'QB-106',
      outletId: 'out-north-quad',
      outletName: 'North Quad Kitchen',
      studentName: 'Priya Nair',
      studentId: 'STU-3094',
      items: [
        { menuItemId: 'item-nq-4', name: 'Smoky Chipotle Chicken Wrap', price: 145, quantity: 1, isVeg: false },
      ],
      totalAmount: 145,
      pickupSlotId: slot1.id,
      pickupSlotLabel: slot1.label,
      pickupTimestamp: slot1.startTimestamp,
      status: 'Accepted',
      createdAt: now - 7 * 60 * 1000,
      updatedAt: now - 2 * 60 * 1000,
    },
    {
      id: 'ord-seed-107',
      token: 'QB-107',
      outletId: 'out-north-quad',
      outletName: 'North Quad Kitchen',
      studentName: 'Liam Chen',
      studentId: 'STU-1772',
      items: [
        { menuItemId: 'item-nq-1', name: 'Mediterranean Falafel Bowl', price: 150, quantity: 2, isVeg: true },
      ],
      totalAmount: 300,
      pickupSlotId: slot1.id,
      pickupSlotLabel: slot1.label,
      pickupTimestamp: slot1.startTimestamp,
      status: 'Placed',
      createdAt: now - 4 * 60 * 1000,
      updatedAt: now - 4 * 60 * 1000,
    },
    {
      id: 'ord-seed-108',
      token: 'QB-108',
      outletId: 'out-north-quad',
      outletName: 'North Quad Kitchen',
      studentName: 'Zara Khan',
      studentId: 'STU-2940',
      items: [
        { menuItemId: 'item-nq-8', name: 'Tandoori Chicken Tikka Bowl', price: 165, quantity: 1, isVeg: false },
      ],
      totalAmount: 165,
      pickupSlotId: slot1.id,
      pickupSlotLabel: slot1.label,
      pickupTimestamp: slot1.startTimestamp,
      status: 'Placed',
      createdAt: now - 2 * 60 * 1000,
      updatedAt: now - 2 * 60 * 1000,
    },
    {
      id: 'ord-seed-109',
      token: 'QB-109',
      outletId: 'out-campus-brew',
      outletName: 'Campus Brew & Bites',
      studentName: 'Daniel Park',
      studentId: 'STU-5011',
      items: [
        { menuItemId: 'item-cb-2', name: 'Smoked Turkey & Avocado Club', price: 160, quantity: 1, isVeg: false },
        { menuItemId: 'item-cb-4', name: 'Matcha Berry Fizz', price: 120, quantity: 1, isVeg: true },
      ],
      totalAmount: 280,
      pickupSlotId: slot2.id,
      pickupSlotLabel: slot2.label,
      pickupTimestamp: slot2.startTimestamp,
      status: 'Preparing',
      createdAt: now - 6 * 60 * 1000,
      updatedAt: now - 1 * 60 * 1000,
    },
    {
      id: 'ord-seed-110',
      token: 'QB-110',
      outletId: 'out-spice-route',
      outletName: 'Spice Route Express',
      studentName: 'Ananya Verma',
      studentId: 'STU-3820',
      items: [
        { menuItemId: 'item-sr-7', name: 'Crispy Masala Dosa', price: 85, quantity: 1, isVeg: true },
        { menuItemId: 'item-sr-5', name: 'Mango Lassi Cooler', price: 65, quantity: 1, isVeg: true },
      ],
      totalAmount: 150,
      pickupSlotId: slot3.id,
      pickupSlotLabel: slot3.label,
      pickupTimestamp: slot3.startTimestamp,
      status: 'Placed',
      createdAt: now - 1 * 60 * 1000,
      updatedAt: now - 1 * 60 * 1000,
    },
    {
      id: 'ord-seed-100',
      token: 'QB-100',
      outletId: 'out-spice-route',
      outletName: 'Spice Route Express',
      studentName: 'Samira Patel',
      studentId: 'STU-1024',
      items: [
        { menuItemId: 'item-sr-9', name: 'Mumbai Vada Pav (2 pcs)', price: 55, quantity: 2, isVeg: true },
      ],
      totalAmount: 110,
      pickupSlotId: slot0.id,
      pickupSlotLabel: slot0.label,
      pickupTimestamp: slot0.startTimestamp,
      status: 'Collected',
      createdAt: now - 35 * 60 * 1000,
      updatedAt: now - 12 * 60 * 1000,
    },
    {
      id: 'ord-seed-099',
      token: 'QB-099',
      outletId: 'out-campus-brew',
      outletName: 'Campus Brew & Bites',
      studentName: 'Lucas Meyer',
      studentId: 'STU-1142',
      items: [
        { menuItemId: 'item-cb-6', name: 'Morning Study Combo', price: 165, quantity: 1, isVeg: true },
      ],
      totalAmount: 165,
      pickupSlotId: slot0.id,
      pickupSlotLabel: slot0.label,
      pickupTimestamp: slot0.startTimestamp,
      status: 'Collected',
      createdAt: now - 40 * 60 * 1000,
      updatedAt: now - 18 * 60 * 1000,
    },
  ];

  return {
    outlets: INITIAL_OUTLETS,
    menuItems: INITIAL_MENU_ITEMS,
    orders: sampleOrders,
    cart: [],
    activeStudentOrderIds: ['ord-seed-101', 'ord-seed-107'],
    pickupSlots: slots,
    nextTokenNumber: 111,
    selectedVendorOutletId: 'all',
  };
}
