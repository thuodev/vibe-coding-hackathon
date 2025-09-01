import axios from 'axios';

// IntaSend API configuration
const INTASEND_API_URL = 'https://api.intasend.com/v1';
const INTASEND_SECRET_KEY = process.env.REACT_APP_INTASEND_SECRET_KEY;

// Create axios instance for IntaSend API
const intasendAPI = axios.create({
  baseURL: INTASEND_API_URL,
  headers: {
    'Authorization': `Bearer ${INTASEND_SECRET_KEY}`,
    'Content-Type': 'application/json',
  },
});

// Payment plans
export const PAYMENT_PLANS = {
  BASIC: {
    id: 'basic',
    name: 'Basic',
    price: 0,
    features: [
      '5 AI conversations per day',
      'Basic study assistance',
      'Standard response time'
    ],
    limit: 5
  },
  PRO: {
    id: 'pro',
    name: 'Pro',
    price: 9.99,
    features: [
      'Unlimited AI conversations',
      'Advanced study assistance',
      'Priority response time',
      'Study analytics',
      'Export conversations'
    ],
    limit: -1 // unlimited
  },
  PREMIUM: {
    id: 'premium',
    name: 'Premium',
    price: 19.99,
    features: [
      'Everything in Pro',
      'Personalized learning plans',
      '24/7 priority support',
      'Advanced analytics',
      'Custom study schedules'
    ],
    limit: -1
  }
};

// Initialize payment
export const initializePayment = async (planId, userEmail, userName) => {
  try {
    const plan = PAYMENT_PLANS[planId.toUpperCase()];
    if (!plan) {
      throw new Error('Invalid plan selected');
    }

    const response = await intasendAPI.post('/payment/initiate/', {
      amount: plan.price,
      currency: 'USD',
      payment_method: 'CARD',
      payment_reference: `mindmate-${planId}-${Date.now()}`,
      customer: {
        email: userEmail,
        name: userName,
      },
      metadata: {
        plan_id: planId,
        user_email: userEmail,
        subscription_type: 'monthly'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Payment initialization error:', error);
    throw new Error('Failed to initialize payment');
  }
};

// Initialize mobile money payment
export const initializeMobileMoneyPayment = async (planId, userEmail, userName, phoneNumber, provider) => {
  try {
    const plan = PAYMENT_PLANS[planId.toUpperCase()];
    if (!plan) {
      throw new Error('Invalid plan selected');
    }

    const response = await intasendAPI.post('/payment/initiate/', {
      amount: plan.price,
      currency: 'USD',
      payment_method: 'MOBILE_MONEY',
      payment_reference: `mindmate-${planId}-${Date.now()}`,
      customer: {
        email: userEmail,
        name: userName,
        phone: phoneNumber,
      },
      metadata: {
        plan_id: planId,
        user_email: userEmail,
        subscription_type: 'monthly',
        mobile_provider: provider
      }
    });

    return response.data;
  } catch (error) {
    console.error('Mobile money payment initialization error:', error);
    throw new Error('Failed to initialize mobile money payment');
  }
};

// Check payment status
export const checkPaymentStatus = async (paymentId) => {
  try {
    const response = await intasendAPI.get(`/payment/${paymentId}/`);
    return response.data;
  } catch (error) {
    console.error('Payment status check error:', error);
    throw new Error('Failed to check payment status');
  }
};

// Get payment history
export const getPaymentHistory = async (userEmail) => {
  try {
    const response = await intasendAPI.get('/payment/', {
      params: {
        customer_email: userEmail,
        limit: 10
      }
    });
    return response.data;
  } catch (error) {
    console.error('Payment history error:', error);
    throw new Error('Failed to fetch payment history');
  }
};

// Cancel subscription
export const cancelSubscription = async (subscriptionId) => {
  try {
    const response = await intasendAPI.post(`/subscription/${subscriptionId}/cancel/`);
    return response.data;
  } catch (error) {
    console.error('Subscription cancellation error:', error);
    throw new Error('Failed to cancel subscription');
  }
};

// Get available mobile money providers
export const getMobileMoneyProviders = () => {
  return [
    { id: 'mpesa', name: 'M-Pesa', country: 'Kenya' },
    { id: 'airtel_money', name: 'Airtel Money', country: 'Kenya' },
    { id: 'orange_money', name: 'Orange Money', country: 'Kenya' },
    { id: 'mtn_momo', name: 'MTN Mobile Money', country: 'Uganda' },
    { id: 'vodafone_cash', name: 'Vodafone Cash', country: 'Ghana' },
  ];
};
