I am building a professional Delivery Management System called "MOTOMETER Nepal".

I want you to create a COMPLETE VENDOR PORTAL with all vendor pages and UI.

==================================================
TECH STACK
==================================================

Use my existing project stack:

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React
- next-themes
- App Router
- Responsive design
- Light and Dark mode

IMPORTANT:

This is a frontend UI implementation only.

Do NOT create:
- Backend APIs
- Database
- Authentication logic
- Real-time sockets
- Payment integration
- Real map API
- Real notification service

Use realistic mock/static data for now.

The architecture must be ready for future API integration.

==================================================
PROJECT CONTEXT
==================================================

MOTOMETER Nepal is a delivery management platform operating in Nepal, starting with Kathmandu Valley.

The platform connects:

Super Admin
    ↓
Vendors / Shopkeepers
    ↓
Riders
    ↓
Customers
    ↓
Deliveries

A Vendor is a shopkeeper/business that can:

- Manage their business
- Add/manage products
- Receive orders
- Manage customers
- Create delivery requests
- Choose bike or van delivery
- Select pickup and delivery locations
- Track deliveries
- View rider information
- View sales
- View reports
- Receive notifications

==================================================
VENDOR ROUTES
==================================================

Create the following vendor routes:

/vendor/dashboard

/vendor/orders
/vendor/orders/[id]

/vendor/products
/vendor/products/create
/vendor/products/[id]
/vendor/products/[id]/edit

/vendor/customers
/vendor/customers/[id]

/vendor/deliveries
/vendor/deliveries/create
/vendor/deliveries/[id]

/vendor/riders

/vendor/vehicles

/vendor/notifications

/vendor/reports

/vendor/settings

/vendor/profile

==================================================
VENDOR SIDEBAR
==================================================

Create a professional Vendor sidebar.

Top:

MOTOMETER Nepal

Vendor Portal

Navigation:

Dashboard

Business
- Orders
- Products
- Customers

Delivery
- Deliveries
- Riders
- Vehicles

Analytics
- Reports

Communication
- Notifications

Account
- Profile
- Settings

Bottom:

Store Status
● Open

Vendor Profile

Logout

Sidebar requirements:

- Collapsed / expanded mode
- Active menu item
- Icons
- Mobile responsive
- Light/dark mode
- Do not cause horizontal page overflow

==================================================
VENDOR HEADER
==================================================

Create a professional header.

Left:

Page title / breadcrumb

Right:

- Search
- Notifications
- Theme toggle
- Vendor profile dropdown

Vendor profile:

Kathmandu Mart
Vendor

Dropdown:

Profile
Settings
Help
Logout

==================================================
1. VENDOR DASHBOARD
==================================================

Route:

/vendor/dashboard

Create a professional dashboard.

Header:

"Good morning, Kathmandu Mart 👋"

Subtitle:

"Manage your store, orders and deliveries from one place."

Quick buttons:

+ Add Product

+ New Delivery

Statistics:

Today's Orders
48

Pending Orders
12

Active Deliveries
8

Today's Sales
Rs. 42,850

This Month's Sales
Rs. 8,42,500

Total Products
86

Total Customers
1,248

Completed Deliveries
1,156

Use attractive but compact statistic cards.

==================================================
ORDER OVERVIEW
==================================================

Create order status cards:

Pending
12

Processing
8

Ready for Delivery
6

Delivered
23

Cancelled
2

Use proper status colors.

==================================================
RECENT ORDERS
==================================================

Create responsive table:

Order ID
Customer
Items
Amount
Payment
Status
Date
Action

Example:

ORD-2048
Rahul Sharma
3 items
Rs. 2,450
Paid
Pending

ORD-2047
Sita Thapa
2 items
Rs. 1,850
COD
Processing

Actions:

View
Edit
More

==================================================
ACTIVE DELIVERIES
==================================================

Show active delivery cards.

Information:

Delivery ID
Order ID
Customer
Pickup
Destination
Rider
Vehicle
Status
ETA

Example:

DEL-10284

Customer:
Rahul Sharma

Pickup:
Baneshwor

Destination:
Thamel

Rider:
Amit Sharma

Vehicle:
Bike

Status:
On the Way

ETA:
25 min

Buttons:

Track
View Details

==================================================
SALES SUMMARY
==================================================

Create a professional sales section.

Show:

Today's Sales
Rs. 42,850

This Week
Rs. 2,85,400

This Month
Rs. 8,42,500

Total Sales
Rs. 21,84,500

Create a chart:

Daily
Weekly
Monthly

If chart library already exists, use it.

Do not install unnecessary dependencies.

Currency:

Rs.

==================================================
QUICK ACTIONS
==================================================

Create quick action cards:

Add Product

Create Order

Request Delivery

View Deliveries

View Customers

View Reports

==================================================
2. ORDERS PAGE
==================================================

Route:

/vendor/orders

Create complete order management UI.

Header:

Orders

"Manage customer orders and prepare them for delivery."

Buttons:

Export
Create Order

Statistics:

Total Orders
Pending
Processing
Ready
Delivered
Cancelled

Create searchable/filterable table.

Columns:

Order ID
Customer
Products
Quantity
Amount
Payment
Delivery
Status
Date
Action

Filters:

Search
Status
Payment Status
Date Range

Actions:

View
Edit
Cancel
Create Delivery

==================================================
3. ORDER DETAILS
==================================================

Route:

/vendor/orders/[id]

Create detailed order page.

Show:

Order ID
Order Date
Order Status
Payment Status

Customer Information:

Name
Phone
Email
Address

Order Items:

Product
Price
Quantity
Total

Order Summary:

Subtotal
Delivery Charge
Discount
Tax
Grand Total

Delivery Information:

Pickup Address
Delivery Address
Rider
Vehicle
Delivery Status
Estimated Delivery

Timeline:

Order Created
Order Confirmed
Preparing
Ready
Rider Assigned
Out for Delivery
Delivered

Buttons:

Confirm Order
Mark Ready
Create Delivery
Cancel Order

==================================================
4. PRODUCTS PAGE
==================================================

Route:

/vendor/products

Create product management page.

Header:

Products

Buttons:

+ Add Product

Statistics:

Total Products
Active
Out of Stock
Low Stock

Table:

Product Image
Product Name
SKU
Category
Price
Stock
Status
Created Date
Action

Search.

Filters:

Category
Status
Stock

Actions:

View
Edit
Delete
Toggle Active

==================================================
5. ADD PRODUCT
==================================================

Route:

/vendor/products/create

Create professional product form.

Fields:

Product Name
SKU
Category
Description
Price
Discount Price
Stock Quantity
Minimum Order Quantity
Maximum Order Quantity
Product Image
Status

Optional:

Weight
Dimensions
Brand
Barcode

Buttons:

Save Product
Save & Add Another
Cancel

Use shadcn form components.

Add proper validation UI but no backend validation.

==================================================
6. PRODUCT DETAILS
==================================================

Route:

/vendor/products/[id]

Show:

Product image
Product name
SKU
Category
Price
Stock
Status
Description

Sales information:

Total Sold
Total Orders
Revenue

Buttons:

Edit Product
Delete Product

==================================================
7. EDIT PRODUCT
==================================================

Route:

/vendor/products/[id]/edit

Reuse the Add Product form.

Pre-fill mock data.

Buttons:

Save Changes
Cancel

==================================================
8. CUSTOMERS PAGE
==================================================

Route:

/vendor/customers

Create customer management.

Statistics:

Total Customers
New This Month
Active Customers
Repeat Customers

Table:

Customer
Phone
Email
Location
Orders
Total Spent
Last Order
Status
Action

Search/filter.

==================================================
9. CUSTOMER DETAILS
==================================================

Route:

/vendor/customers/[id]

Show:

Customer profile

Name
Phone
Email
Address

Statistics:

Total Orders
Completed Orders
Cancelled Orders
Total Spent

Order history:

Order ID
Date
Amount
Status

Delivery history.

==================================================
10. DELIVERIES PAGE
==================================================

Route:

/vendor/deliveries

This is one of the most important vendor pages.

Show:

Total Deliveries
Pending
Assigned
On the Way
Delivered
Cancelled

Table:

Delivery ID
Order ID
Customer
Pickup
Destination
Rider
Vehicle
Status
ETA
Date
Action

Filters:

Status
Rider
Vehicle
Date

Actions:

View
Track
Cancel

==================================================
11. CREATE DELIVERY
==================================================

Route:

/vendor/deliveries/create

Create a professional multi-step delivery request form.

Step 1:

Select Order

Step 2:

Customer Information

Name
Phone
Email

Step 3:

Pickup Location

Pickup Address
Pickup Contact
Pickup Notes

Default pickup location should be the vendor/store location.

Step 4:

Delivery Location

Customer Address
Landmark
City
Area

Use Nepal/Kathmandu examples.

Step 5:

Package Details

Package Type
Weight
Quantity
Special Instructions

Step 6:

Choose Vehicle

Options:

Bike
Van

Show:

Vehicle type
Estimated capacity
Estimated delivery time
Estimated delivery charge

Step 7:

Delivery Summary

Order
Customer
Pickup
Destination
Package
Vehicle
Estimated Charge

Step 8:

Confirm Request

Button:

"Request Delivery"

After submission show a success state/modal.

==================================================
12. DELIVERY DETAILS
==================================================

Route:

/vendor/deliveries/[id]

Show:

Delivery ID
Order ID
Status

Pickup:

Vendor location

Destination:

Customer location

Rider:

Name
Phone
Vehicle
Vehicle Number

Delivery timeline:

Request Created
Rider Assigned
Pickup Confirmed
Picked Up
On the Way
Delivered

Buttons:

Track Delivery
Contact Rider
Cancel Delivery

Create a map-style placeholder.

Do NOT use Google Maps yet.

==================================================
13. RIDERS PAGE
==================================================

Route:

/vendor/riders

This page shows riders that can handle the vendor's deliveries.

Show:

Available Riders
On Delivery
Offline

Table:

Rider
Phone
Vehicle
Vehicle Number
Current Area
Status
Deliveries
Rating
Action

Example Kathmandu areas:

Baneshwor
Thamel
New Road
Koteshwor
Patan
Kalanki
Maharajgunj

Buttons:

View
Assign Delivery

==================================================
14. VEHICLES PAGE
==================================================

Route:

/vendor/vehicles

Show available delivery vehicles.

Types:

Bike
Van

Statistics:

Total Vehicles
Available
On Delivery
Maintenance

Table:

Vehicle Number
Type
Rider
Capacity
Status
Last Service
Action

==================================================
15. NOTIFICATIONS
==================================================

Route:

/vendor/notifications

Create complete notification center.

Categories:

Orders
Deliveries
Payments
System

Example:

New order received
Order ORD-2048 is ready
Rider Amit Sharma accepted delivery
Delivery DEL-10284 completed
Your product stock is low
New customer registered

Features:

Mark as read
Mark all as read
Delete
Filter

==================================================
16. REPORTS PAGE
==================================================

Route:

/vendor/reports

Create professional analytics page.

Filters:

Today
7 Days
30 Days
3 Months
Custom Range

Show:

Sales Report
Orders Report
Delivery Report
Product Performance
Customer Report

Statistics:

Total Revenue
Total Orders
Average Order Value
Completed Deliveries
Cancellation Rate

Charts:

Revenue
Orders
Delivery Performance
Top Products

Top Products table:

Product
Units Sold
Revenue
Orders

==================================================
17. PROFILE PAGE
==================================================

Route:

/vendor/profile

Create vendor profile page.

Business information:

Business Name
Owner Name
Phone
Email
Address
City
District
PAN/VAT Number
Business Registration Number

Store information:

Store Name
Store Logo
Store Address
Opening Time
Closing Time
Store Status

Buttons:

Edit Profile
Save Changes

==================================================
18. SETTINGS PAGE
==================================================

Route:

/vendor/settings

Create settings with tabs:

Account
Business
Notifications
Security
Delivery Preferences

Account:

Name
Email
Phone

Business:

Store Name
Address
Opening Hours

Notifications:

Order Notifications
Delivery Notifications
Promotion Notifications
Email Notifications

Security:

Change Password
Two Factor Authentication UI

Delivery Preferences:

Default Vehicle
Default Pickup Address
Delivery Instructions

==================================================
19. EMPTY STATES
==================================================

Every major page should have a professional empty state.

Examples:

No products found.

No orders found.

No active deliveries.

No notifications.

No customers found.

Include:

Icon
Message
Description
Action button

==================================================
20. LOADING STATES
==================================================

Create reusable skeleton loading components.

Use shadcn skeleton.

Examples:

Product table skeleton
Order table skeleton
Dashboard card skeleton
Delivery card skeleton

==================================================
21. ERROR STATES
==================================================

Create reusable error state UI.

Example:

"Something went wrong"

"Unable to load your orders. Please try again."

Button:

Try Again

==================================================
22. CONFIRMATION DIALOGS
==================================================

Use shadcn AlertDialog.

Create confirmation dialogs for:

Delete Product
Cancel Order
Cancel Delivery
Logout

==================================================
23. TOASTS
==================================================

Use the project's existing toast implementation.

Examples:

"Product created successfully."

"Order updated successfully."

"Delivery request submitted."

"Product deleted successfully."

"Delivery cancelled."

IMPORTANT:

If my project already has a toast implementation, reuse it.

Do NOT import a non-existing:

@/hooks/use-toast

unless that file actually exists.

==================================================
24. RESPONSIVE DESIGN
==================================================

Everything must work on:

Desktop
Laptop
Tablet
Mobile

Tables:

Use horizontal scrolling inside the table container.

Do NOT allow the entire page to overflow horizontally.

On mobile:

- Sidebar becomes drawer
- Tables scroll horizontally
- Cards stack
- Forms become one column
- Multi-step delivery form becomes mobile friendly

==================================================
25. DARK MODE
==================================================

Every page must fully support:

Light mode
Dark mode

Use Tailwind:

dark:

Dark background should be professional navy/slate.

Avoid pure black.

Ensure:

Text
Borders
Cards
Tables
Inputs
Dialogs
Dropdowns
Badges
Charts
Hover states

all work correctly in both themes.

==================================================
26. DESIGN SYSTEM
==================================================

MOTOMETER Nepal brand colors:

Primary:
#2A6CE7

Secondary:
#26D9F0

Navy:
#123A9C

Dark backgrounds:

#07111F
#0B1628
#111C2E

Use these colors carefully.

The design should feel:

Professional
Enterprise
Modern
Clean
Fast
Reliable

Avoid:

- Excessive gradients
- Excessive animations
- Too many colors
- Giant cards
- Unnecessary decorative elements
- Fake 3D graphics
- Poor contrast

==================================================
27. MOCK DATA
==================================================

Create realistic mock data.

Use Nepal-style:

Names:
Rahul Sharma
Sita Thapa
Amit KC
Prakash Rai
Anita Shrestha

Locations:

Kathmandu
Lalitpur
Bhaktapur
Thamel
New Road
Baneshwor
Koteshwor
Patan
Kalanki
Maharajgunj

Currency:

Rs.

Phone numbers should be mock/example numbers only.

Vehicle numbers should be mock/example numbers only.

Do not use real personal information.

==================================================
28. COMPONENT ARCHITECTURE
==================================================

Keep the code modular.

Suggested:

components/
└── vendor/
    ├── vendor-sidebar.tsx
    ├── vendor-header.tsx
    ├── vendor-stat-card.tsx
    ├── order-table.tsx
    ├── delivery-card.tsx
    ├── delivery-status.tsx
    ├── product-table.tsx
    ├── customer-table.tsx
    ├── rider-table.tsx
    ├── vehicle-table.tsx
    ├── sales-chart.tsx
    ├── delivery-timeline.tsx
    ├── empty-state.tsx
    ├── loading-state.tsx
    └── confirmation-dialog.tsx

lib/
└── mock/
    └── vendor-data.ts

types/
└── vendor.ts

==================================================
29. EXISTING PROJECT
==================================================

Before writing code:

FIRST inspect my existing project.

Check:

- app/layout.tsx
- app/globals.css
- existing dashboard layout
- dashboard-shell.tsx
- sidebar.tsx
- header.tsx
- theme-provider.tsx
- theme-toggle.tsx
- components/ui
- existing toast implementation
- tsconfig.json
- Tailwind configuration

IMPORTANT:

Do NOT create duplicate components.

If I already have:

Button
Card
Badge
Dialog
Input
Select
Table
Tabs
DropdownMenu
Sheet
Toast
Skeleton

reuse them.

Do not replace existing implementations unnecessarily.

==================================================
30. ROUTING
==================================================

The vendor pages should be under:

app/
└── (dashboard)/
    └── vendor/
        ├── dashboard/
        ├── orders/
        ├── products/
        ├── customers/
        ├── deliveries/
        ├── riders/
        ├── vehicles/
        ├── notifications/
        ├── reports/
        ├── profile/
        └── settings/

Use proper Next.js App Router conventions.

Dynamic routes:

orders/[id]
products/[id]
products/[id]/edit
customers/[id]
deliveries/[id]

==================================================
31. IMPORTANT BUSINESS RULE
==================================================

Remember:

The Vendor is NOT the Super Admin.

Vendor should NOT have access to:

- Other vendors
- Super Admin settings
- Platform-wide revenue
- All riders across the company
- All customers across the platform
- System configuration
- Platform-wide reports

Vendor can only see/manage their own:

Products
Orders
Customers
Deliveries
Available riders
Available vehicles
Reports
Business settings

==================================================
32. FINAL QUALITY REQUIREMENT
==================================================

The result should feel like a real production-ready Vendor Portal for a Kathmandu-based logistics company.

Do not make it look like a generic admin template.

Focus on:

Excellent UX
Professional UI
Clear information hierarchy
Fast workflows
Responsive design
Dark/light mode
Reusable components
Future API integration

Build all vendor pages with realistic mock data.

After implementation, check all imports and TypeScript errors.

Do not leave broken imports.

Do not use components that are not installed.

Do not use nonexistent files.

Do not modify unrelated Super Admin pages.

Do not implement backend functionality yet.