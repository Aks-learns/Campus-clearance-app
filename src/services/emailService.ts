import emailjs from 'emailjs-com';

// EmailJS Configuration - Using your credentials
const EMAILJS_SERVICE_ID = 'service_kpbbni5';
const EMAILJS_TEMPLATE_ID = 'template_03ddyyg';
const EMAILJS_PUBLIC_KEY = 'i7KY7eRWsmBLYpkRp';

// Initialize EmailJS
emailjs.init(EMAILJS_PUBLIC_KEY);

// Generate a random 6-digit OTP
export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Store OTPs temporarily
const otpStore: Map<string, { otp: string; expiresAt: number }> = new Map();

// Send OTP email using EmailJS
export const sendOTPEmail = async (email: string): Promise<{ success: boolean; otp?: string; error?: string }> => {
  try {
    const otp = generateOTP();
    
    // Store OTP with 10-minute expiry
    otpStore.set(email, {
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000
    });

    console.log('Sending OTP to:', email);
    console.log('OTP:', otp);

    // Send real email using EmailJS
    const templateParams = {
      to_email: email,
      otp: otp,
      expiry_time: '10 minutes',
      app_name: 'Campus Clearance'
    };

    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams,
      EMAILJS_PUBLIC_KEY
    );

    console.log('EmailJS Response:', response);
    
    if (response.status === 200) {
      console.log(`✅ OTP sent successfully to ${email}`);
      return { success: true, otp };
    } else {
      console.error('EmailJS returned non-200 status:', response.status);
      return { success: false, error: `Email service returned status ${response.status}` };
    }
  } catch (error: any) {
    console.error('Failed to send OTP:', error);
    console.error('Error details:', error.text || error.message);
    return { success: false, error: error.text || error.message || 'Failed to send OTP' };
  }
};

// Verify OTP
export const verifyOTP = (email: string, otp: string): boolean => {
  const stored = otpStore.get(email);
  
  if (!stored) {
    console.log('No OTP found for email:', email);
    return false;
  }
  
  // Check if OTP has expired
  if (Date.now() > stored.expiresAt) {
    console.log('OTP expired for email:', email);
    otpStore.delete(email);
    return false;
  }
  
  // Check if OTP matches
  if (stored.otp === otp) {
    console.log('OTP verified for email:', email);
    otpStore.delete(email); // Clear after successful verification
    return true;
  }
  
  console.log('OTP mismatch for email:', email);
  return false;
};

// Clear expired OTPs
export const clearExpiredOTPs = (): void => {
  const now = Date.now();
  for (const [email, data] of otpStore.entries()) {
    if (now > data.expiresAt) {
      otpStore.delete(email);
    }
  }
};

// Get stored OTP (for debugging)
export const getStoredOTP = (email: string): string | null => {
  const stored = otpStore.get(email);
  if (stored && Date.now() <= stored.expiresAt) {
    return stored.otp;
  }
  return null;
};
