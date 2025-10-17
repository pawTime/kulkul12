# Stock Management System - Testing Checklist

## Features Implemented

### 1. Frontend Stock Management (Zustand + localStorage)
- ✅ Pure frontend implementation (no Supabase dependencies)
- ✅ Persistent storage via localStorage
- ✅ Real-time UI updates across components

### 2. Cashier Stock Dashboard (/cashier/stock)
- ✅ Search and filter by category
- ✅ Quick controls: +1, -1, direct input, toggle Sold Out
- ✅ Bulk actions: "Set All Available", "Reset Daily Stock"
- ✅ Export/Import JSON for backup/restore
- ✅ Toast notifications for stock changes

### 3. Menu Display Updates
- ✅ "Sold Out" badge with X icon overlay
- ✅ Disabled "Add to Cart" button with tooltip
- ✅ Opacity effect on sold-out items
- ✅ Real-time stock updates

### 4. Geolocation Guard (300m radius)
- ✅ Location permission request
- ✅ Haversine distance calculation
- ✅ Real-time position watching
- ✅ Status badges: verified/out-of-area/denied
- ✅ Blocks order placement when out of range

## Manual Test Checklist

### Stock Management Tests
- [ ] **Test 1**: Decrease stock to 0 → Menu shows "Sold Out" badge + X icon, Add button disabled
- [ ] **Test 2**: Toggle "Sold Out" → UI updates immediately across menu
- [ ] **Test 3**: Refresh page → Stock and status persist (localStorage)
- [ ] **Test 4**: Export JSON → Download file successfully
- [ ] **Test 5**: Import JSON → Restore stock from backup file
- [ ] **Test 6**: Bulk "Set All Available" → All items become available
- [ ] **Test 7**: "Reset Daily Stock" → All items reset to 50 stock

### Geolocation Tests
- [ ] **Test 8**: Mock location >300m → Order button disabled + "Out of area" banner shows distance
- [ ] **Test 9**: Mock location <300m → Order button enabled + "Location verified" badge
- [ ] **Test 10**: Deny location permission → "Location Required" banner appears
- [ ] **Test 11**: Place order with verified location → Stock decreases automatically

### Integration Tests
- [ ] **Test 12**: Add item to cart, reduce stock to 0 on another device → Item shows sold out
- [ ] **Test 13**: Place order → Stock decreases by ordered quantity
- [ ] **Test 14**: Search items in stock page → Filtering works correctly
- [ ] **Test 15**: Filter by category → Only selected category items show

## Environment Variables

Create `.env` file with venue coordinates:

```
VITE_VENUE_LAT=-8.6500
VITE_VENUE_LNG=115.2167
```

## Tech Stack
- **State**: Zustand with persist middleware
- **Storage**: localStorage (no backend)
- **Geolocation**: Navigator API + Haversine formula
- **UI**: React + Tailwind + shadcn/ui
- **TypeScript**: Strict mode enabled
