import { useState } from 'react';
import { PAYMENT_PLANS, initializePayment, initializeMobileMoneyPayment, getMobileMoneyProviders } from '../services/intasend';
import { useUser } from '../contexts/UserContext';
import toast from 'react-hot-toast';

export default function SubscriptionPlans() {
  const { user, userData, updateSubscription } = useUser();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [mobileProvider, setMobileProvider] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showMobileForm, setShowMobileForm] = useState(false);

  const mobileProviders = getMobileMoneyProviders();

  const handlePlanSelect = (planId) => {
    setSelectedPlan(planId);
  };

  const handlePaymentMethodChange = (method) => {
    setPaymentMethod(method);
    setShowMobileForm(method === 'mobile');
  };

  const handlePayment = async () => {
    if (!selectedPlan) {
      toast.error('Please select a plan first');
      return;
    }

    if (paymentMethod === 'mobile' && (!phoneNumber || !mobileProvider)) {
      toast.error('Please fill in all mobile money details');
      return;
    }

    setIsProcessing(true);

    try {
      let paymentResult;

      if (paymentMethod === 'card') {
        paymentResult = await initializePayment(
          selectedPlan,
          user.email,
          user.displayName
        );
      } else {
        paymentResult = await initializeMobileMoneyPayment(
          selectedPlan,
          user.email,
          user.displayName,
          phoneNumber,
          mobileProvider
        );
      }

      // Handle successful payment initiation
      if (paymentResult.payment_url) {
        // Redirect to IntaSend payment page
        window.location.href = paymentResult.payment_url;
      } else {
        // For testing purposes, update subscription immediately
        await updateSubscription(selectedPlan);
        toast.success('Payment initiated successfully!');
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Choose Your Plan</h2>
          <p className="text-gray-600">Unlock the full potential of MindMate with our premium plans</p>
        </div>

        {/* Current Plan Info */}
        {userData && (
          <div className="mb-8 bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Current Plan</h3>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xl font-bold text-gray-800">
                  {PAYMENT_PLANS[userData.subscription.plan.toUpperCase()]?.name || 'Basic'} Plan
                </h4>
                <p className="text-gray-600">
                  {userData.subscription.plan === 'basic' ? 'Free' : `$${PAYMENT_PLANS[userData.subscription.plan.toUpperCase()]?.price}/month`}
                </p>
              </div>
              <div className="text-right">
                <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                  Active
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Payment Method Selection */}
        <div className="mb-8 bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Payment Method</h3>
          <div className="flex space-x-4">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="paymentMethod"
                value="card"
                checked={paymentMethod === 'card'}
                onChange={(e) => handlePaymentMethodChange(e.target.value)}
                className="text-blue-600"
              />
              <span>Credit/Debit Card</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="paymentMethod"
                value="mobile"
                checked={paymentMethod === 'mobile'}
                onChange={(e) => handlePaymentMethodChange(e.target.value)}
                className="text-blue-600"
              />
              <span>Mobile Money</span>
            </label>
          </div>

          {/* Mobile Money Form */}
          {showMobileForm && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g., +254700000000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mobile Money Provider
                  </label>
                  <select
                    value={mobileProvider}
                    onChange={(e) => setMobileProvider(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select provider</option>
                    {mobileProviders.map((provider) => (
                      <option key={provider.id} value={provider.id}>
                        {provider.name} ({provider.country})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {Object.values(PAYMENT_PLANS).map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-white rounded-lg shadow-lg border-2 transition-all duration-200 ${
                selectedPlan === plan.id
                  ? 'border-blue-500 transform scale-105'
                  : userData?.subscription.plan === plan.id
                  ? 'border-green-500'
                  : 'border-gray-200 hover:border-blue-300'
              }`}
            >
              {plan.id === 'pro' && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                </div>
              )}

              {userData?.subscription.plan === plan.id && (
                <div className="absolute -top-3 right-4">
                  <span className="bg-green-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                    Current
                  </span>
                </div>
              )}

              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-800 mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-blue-600">${plan.price}</span>
                  {plan.price > 0 && <span className="text-gray-500">/month</span>}
                  {plan.price === 0 && <span className="text-gray-500">/forever</span>}
                </div>

                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center">
                      <svg
                        className="w-5 h-5 text-green-500 mr-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handlePlanSelect(plan.id)}
                  disabled={userData?.subscription.plan === plan.id}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                    userData?.subscription.plan === plan.id
                      ? 'bg-green-600 text-white cursor-not-allowed'
                      : selectedPlan === plan.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {userData?.subscription.plan === plan.id 
                    ? 'Current Plan' 
                    : selectedPlan === plan.id 
                    ? 'Selected' 
                    : 'Select Plan'
                  }
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Payment Button */}
        {selectedPlan && selectedPlan !== userData?.subscription.plan && (
          <div className="mt-8 text-center">
            <button
              onClick={handlePayment}
              disabled={isProcessing}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isProcessing ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Processing...
                </div>
              ) : (
                `Subscribe to ${PAYMENT_PLANS[selectedPlan.toUpperCase()]?.name} Plan`
              )}
            </button>
            <p className="text-sm text-gray-500 mt-2">
              Secure payment powered by IntaSend
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
