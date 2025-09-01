# MindMate - AI-Powered Student Companion

MindMate is a comprehensive AI-powered study companion that helps students with homework, explanations, and learning support. The application features Google authentication, subscription-based access with IntaSend payment integration, and a modern React-based interface.

## Features

### 🎓 Core Features
- **AI Chat Interface**: Powered by Hugging Face's DialoGPT model
- **Google Authentication**: Secure login with Firebase Auth
- **Subscription Management**: Three-tier pricing model (Basic, Pro, Premium)
- **Usage Tracking**: Monitor message limits and usage statistics
- **Mobile Money Support**: IntaSend integration for African markets

### 💳 Payment Integration
- **Credit/Debit Cards**: Standard card payment processing
- **Mobile Money**: Support for M-Pesa, Airtel Money, MTN Mobile Money, and more
- **Subscription Plans**:
  - **Basic**: Free, 5 messages per day
  - **Pro**: $9.99/month, unlimited messages
  - **Premium**: $19.99/month, unlimited + advanced features

### 🎨 User Interface
- **Modern Design**: Clean, responsive UI with Tailwind CSS
- **Real-time Updates**: Live usage tracking and subscription status
- **Toast Notifications**: User-friendly feedback system
- **Loading States**: Smooth user experience with loading indicators

## Tech Stack

- **Frontend**: React 19, React Router DOM
- **Authentication**: Firebase Auth
- **Database**: Firestore
- **Payment Processing**: IntaSend API
- **AI Model**: Hugging Face Gradio Client
- **Styling**: Tailwind CSS
- **Notifications**: React Hot Toast

## Prerequisites

Before running this project, you'll need:

1. **Node.js** (v16 or higher)
2. **npm** or **yarn**
3. **Firebase Account** with a project set up
4. **IntaSend Account** for payment processing
5. **Hugging Face Account** (optional, for custom models)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mindmate
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   # Firebase Configuration
   REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   REACT_APP_FIREBASE_PROJECT_ID=your_project_id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   REACT_APP_FIREBASE_APP_ID=your_app_id

   # IntaSend Configuration
   REACT_APP_INTASEND_PUBLIC_KEY=your_intasend_public_key
   REACT_APP_INTASEND_SECRET_KEY=your_intasend_secret_key
   ```

4. **Firebase Setup**
   - Create a new Firebase project
   - Enable Authentication (Google provider)
   - Enable Firestore Database
   - Update the Firebase config in `src/firebase.js`

5. **IntaSend Setup**
   - Sign up for an IntaSend account
   - Get your API keys from the dashboard
   - Configure webhook endpoints (optional)

## Running the Application

### Development Mode
```bash
npm start
```
The app will open at `http://localhost:3000`

### Production Build
```bash
npm run build
```

### Testing
```bash
npm test
```

## Project Structure

```
src/
├── components/           # React components
│   ├── SubscriptionPlans.jsx
│   └── SubscriptionManager.jsx
├── contexts/            # React contexts
│   └── UserContext.jsx
├── services/            # API services
│   └── intasend.js
├── App.js              # Main app component
├── chat.jsx            # Chat interface
├── login.jsx           # Login page
├── firebase.js         # Firebase configuration
└── index.js            # App entry point
```

## Key Components

### UserContext
Manages user authentication state and subscription data across the application.

### Chat Interface
- Real-time AI conversations
- Message limit enforcement
- Usage tracking
- Subscription status display

### Subscription Management
- Plan selection and comparison
- Payment processing
- Usage analytics
- Payment history

## Payment Flow

1. **User selects a plan** from the subscription page
2. **Payment method selection** (Card or Mobile Money)
3. **IntaSend payment initiation** with plan details
4. **Payment processing** via IntaSend's secure platform
5. **Subscription activation** upon successful payment
6. **Usage tracking** and limit enforcement

## Mobile Money Support

The application supports multiple mobile money providers:
- **Kenya**: M-Pesa, Airtel Money, Orange Money
- **Uganda**: MTN Mobile Money
- **Ghana**: Vodafone Cash

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `REACT_APP_FIREBASE_API_KEY` | Firebase API key | Yes |
| `REACT_APP_FIREBASE_AUTH_DOMAIN` | Firebase auth domain | Yes |
| `REACT_APP_FIREBASE_PROJECT_ID` | Firebase project ID | Yes |
| `REACT_APP_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | Yes |
| `REACT_APP_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID | Yes |
| `REACT_APP_FIREBASE_APP_ID` | Firebase app ID | Yes |
| `REACT_APP_INTASEND_PUBLIC_KEY` | IntaSend public key | Yes |
| `REACT_APP_INTASEND_SECRET_KEY` | IntaSend secret key | Yes |

## Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push

### Netlify
1. Build the project: `npm run build`
2. Upload the `build` folder to Netlify
3. Configure environment variables

### Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

## Security Considerations

- **API Keys**: Never commit API keys to version control
- **Environment Variables**: Use environment variables for sensitive data
- **Firebase Rules**: Configure proper Firestore security rules
- **CORS**: Configure CORS settings for your domain
- **HTTPS**: Always use HTTPS in production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation

## Roadmap

- [ ] Advanced analytics dashboard
- [ ] Study schedule management
- [ ] Progress tracking
- [ ] Multi-language support
- [ ] Mobile app development
- [ ] Integration with learning management systems
- [ ] Advanced AI model options
- [ ] Group study features

---

**Note**: This is a hackathon project. For production use, additional security measures, error handling, and testing should be implemented.
