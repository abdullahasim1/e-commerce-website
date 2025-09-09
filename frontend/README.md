# MegaMart - E-commerce Website

A modern, responsive e-commerce website built with React, Vite, and Tailwind CSS.

## Features

### 🛍️ **Core E-commerce Features**
- **Product Catalog**: Browse products with categories and search functionality
- **Product Details**: Detailed product pages with images, descriptions, and reviews
- **Shopping Cart**: Add, remove, and manage items with quantity controls
- **Checkout Process**: Multi-step checkout with shipping and payment information
- **User Authentication**: Login, registration, and account management
- **Social Login**: Google and Facebook OAuth integration

### 🎨 **Design & UX**
- **Responsive Design**: Mobile-first approach with responsive layouts
- **Modern UI**: Clean, professional design with consistent branding
- **Interactive Elements**: Hover effects, animations, and smooth transitions
- **Accessibility**: Proper focus states and semantic HTML

### 🔧 **Technical Features**
- **React Router**: Client-side routing for seamless navigation
- **Context API**: State management for cart and authentication
- **Local Storage**: Persistent cart and user session data
- **Component Architecture**: Reusable, modular components
- **Tailwind CSS**: Utility-first CSS framework for styling

## Pages

1. **Home** (`/`) - Featured products, categories, and promotions
2. **Product List** (`/products`) - Browse all products with filters and sorting
3. **Product Details** (`/product/:id`) - Individual product information
4. **Cart** (`/cart`) - Shopping cart management
5. **Checkout** (`/checkout`) - Secure checkout process
6. **Contact** (`/contact`) - Contact form and company information
7. **Login** (`/login`) - User authentication
8. **Register** (`/register`) - User registration
9. **Account** (`/account`) - User profile and order management

## Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn

### Social Login Setup
To enable Google and Facebook login, you'll need to:
1. Set up OAuth applications in Google Cloud Console and Facebook Developers
2. Configure environment variables (see `env.example` and `SOCIAL_LOGIN_SETUP.md`)
3. Update the social login service with your credentials

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd e-commerce-website
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` to view the application.

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Navbar.jsx      # Navigation component
│   └── Footer.jsx      # Footer component
├── contexts/           # React Context providers
│   ├── AuthContext.jsx # Authentication state
│   └── CartContext.jsx # Shopping cart state
├── data/              # Static data and utilities
│   └── products.js    # Product data and helper functions
├── pages/             # Page components
│   ├── Home.jsx       # Home page
│   ├── ProductList.jsx # Product listing page
│   ├── ProductDetails.jsx # Product detail page
│   ├── Cart.jsx       # Shopping cart page
│   ├── Checkout.jsx   # Checkout page
│   ├── Contact.jsx    # Contact page
│   ├── Login.jsx      # Login page
│   ├── Register.jsx   # Registration page
│   └── Account.jsx    # User account page
├── utils/             # Utility functions
├── App.jsx            # Main application component
├── main.jsx           # Application entry point
└── index.css          # Global styles
```

## Key Features Explained

### Shopping Cart
- Persistent cart data using localStorage
- Add/remove items with quantity controls
- Real-time total calculation
- Cart count indicator in navigation

### User Authentication
- Login/registration forms with validation
- Persistent user sessions
- Protected routes for account pages
- Social login with Google and Facebook OAuth

### Product Management
- Product filtering by category
- Search functionality
- Price range filtering
- Sorting by name, price, and rating

### Checkout Process
- Multi-step checkout flow
- Shipping information collection
- Payment method integration (UI only)
- Order confirmation

## Customization

### Adding Products
Edit `src/data/products.js` to add new products:

```javascript
{
  id: 9,
  name: "New Product",
  price: 99.99,
  category: "Electronics",
  image: "product-image-url",
  description: "Product description",
  rating: 4.5,
  reviews: 50,
  inStock: true,
  featured: false,
}
```

### Styling
The project uses Tailwind CSS. Custom styles can be added in `src/index.css` or by extending the Tailwind configuration.

### Payment Integration
To integrate real payment processing:
1. Replace the simulated payment in `Checkout.jsx`
2. Add payment gateway SDK (Stripe, PayPal, etc.)
3. Implement server-side payment processing

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please contact:
- Email: info@megamart.com
- Phone: +1 (555) 123-4567

---

**Note**: This is a demo application. For production use, implement proper security measures, backend APIs, and payment processing.
