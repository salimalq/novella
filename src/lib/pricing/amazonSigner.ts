import { createHash, createHmac } from "node:crypto";

/**
 * Minimal AWS Signature V4 signer for Amazon Product Advertising API v5.
 * Hand-rolled (no third-party SDK) so nothing but the Node `crypto` module
 * ever touches your secret key. Implements the documented SigV4 algorithm:
 * https://webservices.amazon.com/paapi5/documentation/without-sdk.html
 */

const SERVICE = "ProductAdvertisingAPI";

function hmac(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data, "utf8").digest();
}

function hash(data: string): string {
  return createHash("sha256").update(data, "utf8").digest("hex");
}

export interface SignedRequest {
  url: string;
  headers: Record<string, string>;
  body: string;
}

export function signPaapiRequest(params: {
  accessKey: string;
  secretKey: string;
  host: string;
  region: string;
  path: string;
  target: string;
  payload: Record<string, unknown>;
}): SignedRequest {
  const { accessKey, secretKey, host, region, path, target, payload } = params;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const body = JSON.stringify(payload);

  const canonicalHeaders =
    `content-encoding:amz-1.0\n` +
    `content-type:application/json; charset=utf-8\n` +
    `host:${host}\n` +
    `x-amz-date:${amzDate}\n` +
    `x-amz-target:${target}\n`;
  const signedHeaders = "content-encoding;content-type;host;x-amz-date;x-amz-target";

  const canonicalRequest = [
    "POST",
    path,
    "",
    canonicalHeaders,
    signedHeaders,
    hash(body),
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${SERVICE}/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, credentialScope, hash(canonicalRequest)].join("\n");

  const kDate = hmac(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, SERVICE);
  const kSigning = hmac(kService, "aws4_request");
  const signature = hmac(kSigning, stringToSign).toString("hex");

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return {
    url: `https://${host}${path}`,
    body,
    headers: {
      "content-encoding": "amz-1.0",
      "content-type": "application/json; charset=utf-8",
      host,
      "x-amz-date": amzDate,
      "x-amz-target": target,
      Authorization: authorization,
    },
  };
}
