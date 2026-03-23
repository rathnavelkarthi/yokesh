const SANDBOX_BASE_URL = 'https://api.sandbox.co.in';

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  // Return cached token if still valid (with 5 min buffer)
  if (cachedToken && Date.now() < cachedToken.expiresAt - 5 * 60 * 1000) {
    return cachedToken.token;
  }

  const res = await fetch(`${SANDBOX_BASE_URL}/authenticate`, {
    method: 'POST',
    headers: {
      'x-api-key': process.env.SANDBOX_API_KEY!,
      'x-api-secret': process.env.SANDBOX_API_SECRET!,
    },
  });

  if (!res.ok) {
    throw new Error(`Sandbox auth failed: ${res.status}`);
  }

  const json = await res.json();
  const token = json.data.access_token;

  // Cache for 23 hours (token valid 24h)
  cachedToken = {
    token,
    expiresAt: Date.now() + 23 * 60 * 60 * 1000,
  };

  return token;
}

export interface GenerateOtpResponse {
  code: number;
  data: {
    reference_id: string;
    message: string;
  };
  timestamp: number;
  transaction_id: string;
}

export interface VerifyOtpResponse {
  code: number;
  data: {
    reference_id: string;
    status: string;
    message: string;
    name: string;
    date_of_birth: string;
    gender: string;
    address: {
      house: string;
      street: string;
      landmark: string;
      post_office: string;
      district: string;
      subdistrict: string;
      vtc: string;
      state: string;
      country: string;
      pincode: string;
    };
    care_of: string;
    photo: string; // base64
    year_of_birth: string;
  };
  timestamp: number;
  transaction_id: string;
}

export interface SandboxErrorResponse {
  code: number;
  message: string;
  timestamp: number;
  transaction_id: string;
}

export async function generateOtp(
  aadhaarNumber: string,
  reason: string = 'Voter support verification'
): Promise<GenerateOtpResponse> {
  const token = await getAccessToken();

  const res = await fetch(`${SANDBOX_BASE_URL}/kyc/aadhaar/okyc/otp`, {
    method: 'POST',
    headers: {
      Authorization: token,
      'x-api-key': process.env.SANDBOX_API_KEY!,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      '@entity': 'in.co.sandbox.kyc.aadhaar.okyc.otp.request',
      aadhaar_number: aadhaarNumber,
      consent: 'y',
      reason,
    }),
  });

  const json = await res.json();

  if (res.status === 422) {
    throw new Error(json.message || 'Invalid Aadhaar number');
  }
  if (res.status === 503) {
    throw new Error('Aadhaar service temporarily unavailable. Please try again.');
  }
  if (json.code !== 200) {
    throw new Error(json.message || 'Failed to generate OTP');
  }

  // Sandbox returns HTTP 200 for some errors — check message for known error patterns
  const msg = json.data?.message?.toLowerCase() || '';
  if (msg.includes('invalid aadhaar')) {
    throw new Error('Invalid Aadhaar number. Please check and try again.');
  }
  if (msg.includes('please try after')) {
    throw new Error('OTP already sent. Please wait 45 seconds before requesting again.');
  }

  return json;
}

export async function verifyOtp(
  referenceId: string,
  otp: string
): Promise<VerifyOtpResponse> {
  const token = await getAccessToken();

  const res = await fetch(`${SANDBOX_BASE_URL}/kyc/aadhaar/okyc/otp/verify`, {
    method: 'POST',
    headers: {
      Authorization: token,
      'x-api-key': process.env.SANDBOX_API_KEY!,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      '@entity': 'in.co.sandbox.kyc.aadhaar.okyc.request',
      reference_id: referenceId,
      otp,
    }),
  });

  const json = await res.json();

  if (res.status === 422) {
    throw new Error(json.message || 'Invalid OTP or reference');
  }
  if (res.status === 503) {
    throw new Error('Aadhaar service temporarily unavailable. Please try again.');
  }
  if (json.code !== 200) {
    throw new Error(json.message || 'OTP verification failed');
  }

  // Sandbox returns HTTP 200 for some errors — check message/status for known error patterns
  const msg = (json.data?.message || json.message || '').toLowerCase();
  if (msg.includes('invalid otp')) {
    throw new Error('Invalid OTP. Please check and try again.');
  }
  if (msg.includes('otp expired')) {
    throw new Error('OTP has expired. Please request a new OTP.');
  }
  if (msg.includes('invalid reference')) {
    throw new Error('Session expired. Please start over with your Aadhaar number.');
  }
  if (msg.includes('please try after')) {
    throw new Error('Please wait 30 seconds before trying again.');
  }

  return json;
}
