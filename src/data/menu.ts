export type MenuItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  available: boolean;
  description?: string;
};

export const initialMenuData: MenuItem[] = [
  // ALL DAY FAV
  { id: "1", name: "CAESAR SID CHICK", category: "ALL DAY FAV", price: 100000, stock: 50, available: true },
  { id: "2", name: "CAESAR SID CLASSIC", category: "ALL DAY FAV", price: 100000, stock: 50, available: true },
  { id: "3", name: "CAESAR SID PRAWN", category: "ALL DAY FAV", price: 100000, stock: 50, available: true },
  
  // SWEETS
  { id: "4", name: "ASSORTED GELATO", category: "SWEETS", price: 100000, stock: 50, available: true },
  { id: "5", name: "FRIED BANANA", category: "SWEETS", price: 100000, stock: 50, available: true },
  { id: "6", name: "FRUIT PLATTER", category: "SWEETS", price: 100000, stock: 50, available: true },
  
  // BURGER & SANDWICH
  { id: "7", name: "CAESAR WRAP", category: "BURGER & SANDWICH", price: 100000, stock: 50, available: true },
  { id: "8", name: "CLUB SANDWICH", category: "BURGER & SANDWICH", price: 100000, stock: 50, available: true },
  { id: "9", name: "GOURMET HOTDOG", category: "BURGER & SANDWICH", price: 100000, stock: 50, available: true },
  
  // PIZZA & PASTA
  { id: "10", name: "MARGHERITA PIZZA", category: "PIZZA & PASTA", price: 100000, stock: 50, available: true },
  { id: "11", name: "CARBONARA PASTA", category: "PIZZA & PASTA", price: 100000, stock: 50, available: true },
  { id: "12", name: "PEPPERONI PIZZA", category: "PIZZA & PASTA", price: 100000, stock: 50, available: true },
  
  // MAIN COURSE
  { id: "13", name: "GRILLED CHICKEN", category: "MAIN COURSE", price: 100000, stock: 50, available: true },
  { id: "14", name: "BEEF STEAK", category: "MAIN COURSE", price: 100000, stock: 50, available: true },
  { id: "15", name: "FISH & CHIPS", category: "MAIN COURSE", price: 100000, stock: 50, available: true },
  
  // ICE CREAM
  { id: "16", name: "VANILLA SUNDAE", category: "ICE CREAM", price: 100000, stock: 50, available: true },
  { id: "17", name: "CHOCOLATE DELIGHT", category: "ICE CREAM", price: 100000, stock: 50, available: true },
  { id: "18", name: "STRAWBERRY BLAST", category: "ICE CREAM", price: 100000, stock: 50, available: true },
  
  // KULKUL SPECIAL
  { id: "19", name: "CHOCONUT", category: "KULKUL SPECIAL", price: 100000, stock: 50, available: true },
  { id: "20", name: "RAPASKA", category: "KULKUL SPECIAL", price: 100000, stock: 50, available: true },
  { id: "21", name: "SWEETEST MOMENT", category: "KULKUL SPECIAL", price: 100000, stock: 50, available: true },
  
  // DISCOVERY SIG
  { id: "22", name: "APEROL SPRITZ", category: "DISCOVERY SIG", price: 100000, stock: 50, available: true },
  { id: "23", name: "BALI TEMPTATION", category: "DISCOVERY SIG", price: 100000, stock: 50, available: true },
  { id: "24", name: "BANANA RAMA", category: "DISCOVERY SIG", price: 100000, stock: 50, available: true },
  
  // CLASSIC COCKT
  { id: "25", name: "CAIPIROSKA", category: "CLASSIC COCKT", price: 100000, stock: 50, available: true },
  { id: "26", name: "MAI TAI", category: "CLASSIC COCKT", price: 100000, stock: 50, available: true },
  { id: "27", name: "LONG ISLAND", category: "CLASSIC COCKT", price: 100000, stock: 50, available: true },
];
