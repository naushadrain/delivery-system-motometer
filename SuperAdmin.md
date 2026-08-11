I am building a professional Delivery Management System called "MOTOMETER Nepal" using:

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React icons
- next-themes for light/dark mode

The system is designed for a delivery company operating in Kathmandu, Nepal.

I already have:
- Authentication layout
- Dashboard shell
- Sidebar
- Header
- Theme provider
- Light/Dark mode
- shadcn/ui components

Now I want you to build the COMPLETE SUPER ADMIN dashboard UI.

IMPORTANT:
- UI only for now.
- Do not create backend/API/database functionality.
- Use realistic static/mock data.
- Do not break my existing layout, sidebar, header, theme provider, or routing.
- Reuse existing shadcn/ui components whenever possible.
- Follow the existing MOTOMETER Nepal blue/cyan branding.
- The UI must look professional, modern, clean, responsive, and suitable for a real Nepalese delivery company.
- It must work perfectly in both light and dark mode.
- Do not use excessive gradients.
- Do not use huge cards that waste screen space.
- Use proper spacing, typography, borders, hover states, loading-friendly layouts, and responsive tables.
- Use Lucide icons instead of manually created SVG icons.

==================================================
SUPER ADMIN SIDEBAR
==================================================

The Super Admin sidebar should contain:

Dashboard

Management
- Vendors
- Riders
- Vehicles
- Products
- Customers

Operations
- Orders
- Deliveries
- Notifications

Analytics
- Reports

System
- Settings

At the bottom:
- Admin profile
- Role: Super Admin
- Logout

The sidebar must support collapsed and expanded states.

==================================================
1. SUPER ADMIN DASHBOARD
==================================================

Create a professional dashboard landing page.

Header section:

"Good morning, Admin 👋"

Subtitle:

"Here's what's happening across your delivery network today."

Show:
- Current date
- Quick action button: New Delivery
- Live Activity button

Statistics cards:

1. Total Vendors
2. Active Riders
3. Total Vehicles
4. Today's Orders
5. Pending Deliveries
6. On the Way
7. Completed Deliveries
8. Today's Revenue

Each card should show:
- Icon
- Main number
- Percentage/change
- Comparison text
- Proper dark/light styling

Example:

Total Vendors
128
+12.5%
from last month

==================================================
2. DELIVERY OVERVIEW
==================================================

Create a delivery status overview section.

Show four cards:

Pending
42

Assigned
28

On the Way
56

Delivered
216

Add a visual progress/status representation.

==================================================
3. RECENT ORDERS
==================================================

Create a responsive table.

Columns:

Order ID
Vendor
Customer
Items
Amount
Payment
Status
Date
Action

Example statuses:

Pending
Processing
Ready
Out for Delivery
Delivered
Cancelled

Use shadcn Badge.

Add:
- Search
- Status filter
- Date filter
- View All button

==================================================
4. ACTIVE DELIVERIES
==================================================

Show currently active deliveries.

Columns/cards:

Delivery ID
Vendor
Customer
Pickup
Destination
Rider
Vehicle
Status
Estimated Time
Action

Example:

DEL-10284
Kathmandu Mart
Rahul Sharma
Baneshwor
Thamel
Amit Sharma
Bike
On the Way
25 min

Include "Track" button.

==================================================
5. RIDER AVAILABILITY
==================================================

Create a Rider Availability section.

Show:

Total Riders
64

Available
28

On Delivery
36

Offline
8

Then show a list/table:

Rider
Vehicle
Current Location
Status
Last Active

Statuses:

Available
On Delivery
Offline

Use colored status indicators.

==================================================
6. VENDOR OVERVIEW
==================================================

Create a Vendor Overview section.

Show:

Total Vendors
128

Active Vendors
112

Pending Approval
8

Suspended
8

Create a table:

Vendor Name
Owner
Phone
Location
Orders Today
Status
Action

Example Kathmandu locations:

New Road
Baneshwor
Koteshwor
Kalanki
Maharajgunj
Lalitpur
Bhaktapur
Thamel

==================================================
7. VEHICLE / FLEET OVERVIEW
==================================================

Create a fleet overview.

Show:

Total Vehicles
82

Bikes
58

Vans
18

Available
6

Maintenance
4

Create a small vehicle list:

Vehicle Number
Type
Assigned Rider
Status
Last Service
Action

Vehicle types:

Bike
Van

Statuses:

Available
Assigned
On Delivery
Maintenance
Inactive

==================================================
8. REVENUE SUMMARY
==================================================

Create a Revenue Summary section.

Show:

Today's Revenue
Rs. 84,250

This Week
Rs. 5,42,800

This Month
Rs. 21,84,500

Total Revenue
Rs. 1,82,45,600

Create a professional chart using a suitable chart library if already installed.

If no chart library is installed, create a clean CSS-based visual instead of installing unnecessary dependencies.

Chart options:
- Daily revenue
- Weekly revenue
- Monthly revenue

Currency should be Nepalese Rupees (Rs.).

==================================================
9. DELIVERY PERFORMANCE
==================================================

Create performance metrics:

Delivery Success Rate
94.8%

Average Delivery Time
42 min

Cancelled Deliveries
2.4%

Failed Deliveries
1.8%

Customer Satisfaction
4.7 / 5

Use progress bars or small visual indicators.

==================================================
10. NOTIFICATIONS
==================================================

Create a Recent Notifications section.

Examples:

New vendor registration received
Vendor Kathmandu Mart submitted a delivery request
Rider Amit Sharma completed delivery DEL-10284
Vehicle BA 12 PA 3456 requires maintenance
New order received from City Electronics

Show:
- Notification icon
- Message
- Time
- Read/unread state

==================================================
11. QUICK ACTIONS
==================================================

Create a Quick Actions section.

Buttons:

Add Vendor
Add Rider
Add Vehicle
Add Product
Create Delivery
View Orders
View Reports

Use shadcn Button.

==================================================
12. RECENT ACTIVITY
==================================================

Create a timeline/activity feed.

Examples:

Admin approved Kathmandu Mart vendor
Amit Sharma accepted delivery DEL-10284
City Electronics created order ORD-2048
Vehicle BA 12 PA 3456 assigned to Ramesh KC
New rider registration submitted

Each activity should show:
- Icon
- Description
- User
- Time

==================================================
13. KATHMANDU DELIVERY AREA
==================================================

Because this system operates in Kathmandu Valley, include a Delivery Area section.

Show popular service areas:

Kathmandu
Lalitpur
Bhaktapur
Baneshwor
Thamel
New Road
Koteshwor
Kalanki
Maharajgunj
Patan

Show:
- Active deliveries by area
- Number of vendors
- Number of riders

Do not implement a real map yet.

Create a clean placeholder/map-style UI that can later be replaced with Google Maps or another map provider.

==================================================
14. RESPONSIVE DESIGN
==================================================

The dashboard must work on:

Desktop
Laptop
Tablet
Mobile

For tables on mobile:
- Use horizontal scrolling
OR
- Convert rows into responsive cards.

Do not allow the entire page to overflow horizontally.

==================================================
15. DARK MODE
==================================================

Every component must support:

Light mode
Dark mode

Use Tailwind dark: classes.

The dark theme should use a professional dark navy/slate background rather than pure black.

Make sure:
- Cards
- Tables
- Dropdowns
- Dialogs
- Badges
- Inputs
- Buttons
- Text
- Borders
- Hover states

all look correct in dark mode.

==================================================
16. DESIGN SYSTEM
==================================================

Use MOTOMETER Nepal branding.

Primary:
#2A6CE7

Secondary:
#26D9F0

Dark navy:
#123A9C

Use these colors carefully.

Preferred design:

- White/slate cards in light mode
- Dark navy/slate cards in dark mode
- Rounded corners
- Subtle borders
- Subtle shadows
- Clean typography
- Compact dashboard layout
- Professional enterprise SaaS appearance

Avoid:
- Excessive gradients
- Excessive animations
- Huge typography
- Too many colors
- Unnecessary decorative elements

==================================================
17. COMPONENT STRUCTURE
==================================================

Keep the code modular.

Create reusable components where appropriate.

Suggested structure:

components/
├── dashboard/
│   ├── stat-card.tsx
│   ├── delivery-overview.tsx
│   ├── recent-orders.tsx
│   ├── active-deliveries.tsx
│   ├── rider-availability.tsx
│   ├── vendor-overview.tsx
│   ├── fleet-overview.tsx
│   ├── revenue-summary.tsx
│   ├── delivery-performance.tsx
│   ├── notifications.tsx
│   ├── quick-actions.tsx
│   ├── recent-activity.tsx
│   └── delivery-areas.tsx

app/
└── (dashboard)/
    └── dashboard/
        └── page.tsx

Do not duplicate large blocks of JSX unnecessarily.

==================================================
18. MOCK DATA
==================================================

Create realistic mock data in a separate file if useful.

Use Nepal-style:
- Names
- Phone numbers
- Vehicle numbers
- Kathmandu locations
- NPR currency

Do not use real people's personal information.

==================================================
19. IMPORTANT EXISTING PROJECT RULES
==================================================

Before changing anything:

1. Inspect my existing project structure.
2. Inspect existing sidebar.tsx.
3. Inspect existing header.tsx.
4. Inspect dashboard-shell.tsx.
5. Inspect theme-provider.tsx.
6. Inspect existing shadcn components.
7. Reuse existing components.
8. Do not recreate components that already exist.
9. Do not modify unrelated pages.
10. Do not change my authentication flow.
11. Do not change the existing theme system.
12. Do not introduce unnecessary packages.

If a required shadcn component is missing, use the existing project conventions and add only the necessary component.

==================================================
FINAL REQUIREMENT
==================================================

Build the Super Admin dashboard as a production-quality UI.

The final page should feel like a real delivery company administration platform, not a simple demo dashboard.

The dashboard should provide a clear overview of:

Vendors
Riders
Vehicles
Orders
Deliveries
Customers
Revenue
Notifications
Performance
Delivery areas

Keep the architecture ready for future API integration.

Do not implement API calls yet.
Do not implement authentication logic yet.
Do not implement database logic yet.

Only build the frontend UI and mock data.

Super Admin
│
├── Dashboard
│
├── Vendors
│   ├── Vendor List
│   ├── Add Vendor
│   ├── Vendor Details
│   └── Vendor Orders
│
├── Riders
│   ├── Rider List
│   ├── Add Rider
│   ├── Rider Details
│   └── Rider Performance
│
├── Vehicles
│   ├── Vehicle List
│   ├── Add Vehicle
│   └── Maintenance
│
├── Products
│
├── Orders
│
├── Deliveries
│   ├── All Deliveries
│   ├── Pending
│   ├── Assigned
│   ├── On The Way
│   └── Completed
│
├── Customers
│
├── Notifications
│
├── Reports
│
└── Settings