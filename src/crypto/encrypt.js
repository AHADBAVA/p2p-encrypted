import nacl from "tweetnacl";
import naclUtil from "tweetnacl-util";

export function encryptMessage(message, theirPublicKey, mySecretKey) {
  const nonce = nacl.randomBytes(24);

  const encrypted = nacl.box(
    naclUtil.decodeUTF8(message),
    nonce,
    naclUtil.decodeBase64(theirPublicKey),
    naclUtil.decodeBase64(mySecretKey)
  );

  return {
    nonce: naclUtil.encodeBase64(nonce),
    cipher: naclUtil.encodeBase64(encrypted),
  };
}

export function decryptMessage(payload, theirPublicKey, mySecretKey) {
  const decrypted = nacl.box.open(
    naclUtil.decodeBase64(payload.cipher),
    naclUtil.decodeBase64(payload.nonce),
    naclUtil.decodeBase64(theirPublicKey),
    naclUtil.decodeBase64(mySecretKey)
  );

  return naclUtil.encodeUTF8(decrypted);
}
