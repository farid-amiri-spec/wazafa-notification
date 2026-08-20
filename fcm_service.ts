// FCM V1 API Service for Wazafa AI
export class FCMService {
  private projectId: string;
  private clientEmail: string;
  private privateKey: string;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor(projectId: string, clientEmail: string, privateKey: string) {
    this.projectId = projectId;
    this.clientEmail = clientEmail;
    this.privateKey = privateKey;
  }

  // Get OAuth2 access token
  private async getAccessToken(): Promise<string> {
    const now = Date.now();
    if (this.accessToken && now < this.tokenExpiry) {
      return this.accessToken;
    }

    const header = {
      alg: "RS256",
      typ: "JWT",
    };

    const nowSeconds = Math.floor(now / 1000);
    const claimSet = {
      iss: this.clientEmail,
      scope: "https://www.googleapis.com/auth/firebase.messaging",
      aud: "https://oauth2.googleapis.com/token",
      iat: nowSeconds,
      exp: nowSeconds + 3600,
    };

    const base64Encode = (obj: object): string => {
      const json = JSON.stringify(obj);
      return btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    };

    const jwt = `${base64Encode(header)}.${base64Encode(claimSet)}`;

    // Import private key
    const privateKeyPEM = this.privateKey.replace(/\\n/g, "\n");
    const cryptoKey = await crypto.subtle.importKey(
      "pkcs8",
      this.pemToArrayBuffer(privateKeyPEM),
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["sign"],
    );

    const signature = await crypto.subtle.sign(
      "RSASSA-PKCS1-v1_5",
      cryptoKey,
      new TextEncoder().encode(jwt),
    );

    const signatureBase64 = btoa(
      String.fromCharCode(...new Uint8Array(signature)),
    ).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

    const signedJWT = `${jwt}.${signatureBase64}`;

    // Exchange JWT for access token
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: signedJWT,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to get access token: ${error}`);
    }

    const data = await response.json();
    this.accessToken = data.access_token;
    this.tokenExpiry = now + (data.expires_in * 1000);
    return this.accessToken;
  }

  private pemToArrayBuffer(pem: string): ArrayBuffer {
    const base64 = pem
      .replace("-----BEGIN PRIVATE KEY-----", "")
      .replace("-----END PRIVATE KEY-----", "")
      .replace(/\s/g, "");

    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  // Send FCM V1 message to single device
  async sendToDevice(token: string, notification: any, data?: any): Promise<any> {
    const accessToken = await this.getAccessToken();

    const message: any = {
      message: {
        token: token,
        notification: {
          title: notification.title,
          body: notification.body,
        },
      },
    };

    if (data && Object.keys(data).length > 0) {
      message.message.data = data;
    }

    const response = await fetch(
      `https://fcm.googleapis.com/v1/projects/${this.projectId}/messages:send`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(message),
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(`FCM send failed: ${JSON.stringify(result)}`);
    }

    return result;
  }

  // Send FCM V1 message to topic
  async sendToTopic(topic: string, notification: any, data?: any): Promise<any> {
    const accessToken = await this.getAccessToken();

    const message: any = {
      message: {
        topic: topic,
        notification: {
          title: notification.title,
          body: notification.body,
        },
      },
    };

    if (data && Object.keys(data).length > 0) {
      message.message.data = data;
    }

    const response = await fetch(
      `https://fcm.googleapis.com/v1/projects/${this.projectId}/messages:send`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(message),
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(`FCM topic send failed: ${JSON.stringify(result)}`);
    }

    return result;
  }

  // Subscribe device to topic
  async subscribeToTopic(tokens: string[], topic: string): Promise<any> {
    const accessToken = await this.getAccessToken();

    const response = await fetch(
      `https://fcm.googleapis.com/v1/projects/${this.projectId}/subscriptions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          registration_tokens: tokens,
          topic: topic,
        }),
      },
    );

    return await response.json();
  }

  // Unsubscribe device from topic
  async unsubscribeFromTopic(tokens: string[], topic: string): Promise<any> {
    const accessToken = await this.getAccessToken();

    const response = await fetch(
      `https://fcm.googleapis.com/v1/projects/${this.projectId}/subscriptions:batchRemove`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          registration_tokens: tokens,
          topic: topic,
        }),
      },
    );

    return await response.json();
  }
}
